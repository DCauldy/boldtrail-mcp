import type { Response } from "express";
import type { OAuthServerProvider, AuthorizationParams } from "@modelcontextprotocol/sdk/server/auth/provider.js";
import type { OAuthRegisteredClientsStore } from "@modelcontextprotocol/sdk/server/auth/clients.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import type {
  OAuthClientInformationFull,
  OAuthTokens,
  OAuthTokenRevocationRequest,
} from "@modelcontextprotocol/sdk/shared/auth.js";
import { randomUUID } from "node:crypto";
import { decrypt } from "./crypto.js";
import { createLogger } from "../logger.js";
import {
  saveClient,
  getClient,
  getAuthCode,
  deleteAuthCode,
  saveAccessToken,
  getAccessToken,
  deleteAccessToken,
  saveRefreshToken,
  getRefreshToken,
  deleteRefreshToken,
  generateToken,
} from "./store.js";
import { getAuthorizePage } from "./pages.js";

const logger = createLogger("boldtrail-mcp");

/**
 * Clients store backed by Vercel KV. Supports dynamic client registration.
 */
class KvClientsStore implements OAuthRegisteredClientsStore {
  async getClient(clientId: string): Promise<OAuthClientInformationFull | undefined> {
    return getClient(clientId);
  }

  async registerClient(
    client: Omit<OAuthClientInformationFull, "client_id" | "client_id_issued_at">
  ): Promise<OAuthClientInformationFull> {
    const full: OAuthClientInformationFull = {
      ...client,
      client_id: randomUUID(),
      client_id_issued_at: Math.floor(Date.now() / 1000),
    };
    await saveClient(full);
    return full;
  }
}

/**
 * OAuth server provider for the BoldTrail MCP server.
 * API token only auth — no upstream OAuth.
 */
export class BoldTrailOAuthProvider implements OAuthServerProvider {
  readonly clientsStore = new KvClientsStore();

  async authorize(
    client: OAuthClientInformationFull,
    params: AuthorizationParams,
    res: Response
  ): Promise<void> {
    const html = getAuthorizePage(
      client.client_id,
      params.redirectUri,
      params.state,
      params.codeChallenge,
    );
    res.setHeader("Content-Type", "text/html");
    res.end(html);
  }

  async challengeForAuthorizationCode(
    _client: OAuthClientInformationFull,
    authorizationCode: string
  ): Promise<string> {
    const data = await getAuthCode(authorizationCode);
    if (!data) {
      throw new Error("Invalid or expired authorization code");
    }
    return data.codeChallenge;
  }

  async exchangeAuthorizationCode(
    _client: OAuthClientInformationFull,
    authorizationCode: string
  ): Promise<OAuthTokens> {
    const data = await getAuthCode(authorizationCode);
    if (!data) {
      throw new Error("Invalid or expired authorization code");
    }

    // Clean up the auth code (single use)
    await deleteAuthCode(authorizationCode);

    const accessToken = generateToken();
    const refreshToken = generateToken();
    const expiresIn = 3600; // 1 hour

    await saveAccessToken(accessToken, {
      clientId: data.clientId,
      encryptedApiKey: data.encryptedApiKey,
      authType: "apikey",
      scopes: [],
      expiresAt: Math.floor(Date.now() / 1000) + expiresIn,
    });

    await saveRefreshToken(refreshToken, {
      clientId: data.clientId,
      encryptedApiKey: data.encryptedApiKey,
      authType: "apikey",
      scopes: [],
    });

    return {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: expiresIn,
      refresh_token: refreshToken,
    };
  }

  async exchangeRefreshToken(
    _client: OAuthClientInformationFull,
    refreshToken: string
  ): Promise<OAuthTokens> {
    const data = await getRefreshToken(refreshToken);
    if (!data) {
      throw new Error("Invalid or expired refresh token");
    }

    // Rotate: delete old refresh token, issue new pair
    await deleteRefreshToken(refreshToken);

    const newAccessToken = generateToken();
    const newRefreshToken = generateToken();
    const expiresIn = 3600;

    await saveAccessToken(newAccessToken, {
      clientId: data.clientId,
      encryptedApiKey: data.encryptedApiKey,
      authType: "apikey",
      scopes: data.scopes,
      expiresAt: Math.floor(Date.now() / 1000) + expiresIn,
    });

    await saveRefreshToken(newRefreshToken, {
      clientId: data.clientId,
      encryptedApiKey: data.encryptedApiKey,
      authType: "apikey",
      scopes: data.scopes,
    });

    return {
      access_token: newAccessToken,
      token_type: "Bearer",
      expires_in: expiresIn,
      refresh_token: newRefreshToken,
    };
  }

  async verifyAccessToken(token: string): Promise<AuthInfo> {
    const data = await getAccessToken(token);
    if (!data) {
      throw new Error("Invalid or expired access token");
    }

    if (data.expiresAt < Math.floor(Date.now() / 1000)) {
      await deleteAccessToken(token);
      throw new Error("Access token has expired");
    }

    const boldtrailToken = decrypt(data.encryptedApiKey);

    return {
      token,
      clientId: data.clientId,
      scopes: data.scopes,
      expiresAt: data.expiresAt,
      extra: { boldtrailToken, authType: "apikey" },
    };
  }

  async revokeToken(
    _client: OAuthClientInformationFull,
    request: OAuthTokenRevocationRequest
  ): Promise<void> {
    if (request.token_type_hint === "refresh_token") {
      await deleteRefreshToken(request.token);
    } else {
      await deleteAccessToken(request.token);
    }
  }
}
