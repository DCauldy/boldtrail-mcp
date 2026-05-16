import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { mcpAuthRouter } from "@modelcontextprotocol/sdk/server/auth/router.js";
import { requireBearerAuth } from "@modelcontextprotocol/sdk/server/auth/middleware/bearerAuth.js";
import { kv } from "@vercel/kv";
import { createLogger, requestInstrumentation } from "./logger.js";

import { BoldTrailOAuthProvider } from "./auth/provider.js";
import { encrypt } from "./auth/crypto.js";
import {
  saveAuthCode,
  generateAuthCode,
  getClient,
} from "./auth/store.js";
import { getAuthorizePage } from "./auth/pages.js";

import { registerOfficesTools } from "./tools/offices.js";
import { registerTeamsTools } from "./tools/teams.js";
import { registerUsersTools } from "./tools/users.js";
import { registerContactsTools } from "./tools/contacts.js";
import { registerSearchAlertsTools } from "./tools/search-alerts.js";
import { registerListingsTools } from "./tools/listings.js";
import { registerOpenHousesTools } from "./tools/open-houses.js";
import { registerTransactionsTools } from "./tools/transactions.js";
import { registerWebsitesTools } from "./tools/websites.js";
import { registerSuperAccountTools } from "./tools/super-account.js";

import { AIM_FAVICON_BUF, AIM_LOGO_SVG, BOLDTRAIL_LOGO_SVG } from "./branding.js";

/**
 * Creates a fresh McpServer instance with all tools registered.
 * Called per-request because Vercel serverless functions are ephemeral.
 */
export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "boldtrail",
    version: "1.0.0",
  });

  registerOfficesTools(server);
  registerTeamsTools(server);
  registerUsersTools(server);
  registerContactsTools(server);
  registerSearchAlertsTools(server);
  registerListingsTools(server);
  registerOpenHousesTools(server);
  registerTransactionsTools(server);
  registerWebsitesTools(server);
  registerSuperAccountTools(server);

  return server;
}

// --- Express app setup ---

const serverUrl = (process.env.SERVER_URL || "http://localhost:3000").trim();
const provider = new BoldTrailOAuthProvider();

const app = express();

// CORS — restrict to known origins
const allowedOrigins = [
  serverUrl,
  "https://claude.ai",
  "https://console.anthropic.com",
  "http://localhost:3000",
  "http://localhost:5173",
];
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, curl, MCP clients)
    if (!origin) return callback(null, true);
    if (allowedOrigins.some((o) => origin.startsWith(o))) return callback(null, true);
    callback(null, false);
  },
  credentials: true,
}));

const logger = createLogger("boldtrail-mcp");
app.use(requestInstrumentation());

// Rate limiting backed by Vercel KV (no extra dependencies)
async function checkRateLimit(key: string, maxAttempts: number, windowSeconds: number): Promise<boolean> {
  const kvKey = `boldtrail-ratelimit:${key}`;
  const current = await kv.incr(kvKey);
  if (current === 1) {
    await kv.expire(kvKey, windowSeconds);
  }
  return current <= maxAttempts;
}

function rateLimiter(prefix: string, maxAttempts: number, windowSeconds: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() || req.ip || "unknown";
    const allowed = await checkRateLimit(`${prefix}:${ip}`, maxAttempts, windowSeconds);
    if (!allowed) {
      res.status(429).json({ error: "Too many requests. Please try again later." });
      return;
    }
    next();
  };
}

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", server: "boldtrail-mcp" });
});

// AiM branding assets (must be public, no auth)
app.get("/favicon.png", (_req, res) => {
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.send(AIM_FAVICON_BUF);
});
app.get("/favicon.ico", (_req, res) => {
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.send(AIM_FAVICON_BUF);
});
app.get("/logo.svg", (_req, res) => {
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.send(AIM_LOGO_SVG);
});
app.get("/product-logo.svg", (_req, res) => {
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.send(BOLDTRAIL_LOGO_SVG);
});

// OAuth metadata with logo_uri (registered before mcpAuthRouter so it takes priority)
app.get("/.well-known/oauth-authorization-server", (_req, res) => {
  res.json({
    issuer: serverUrl.endsWith("/") ? serverUrl : serverUrl + "/",
    authorization_endpoint: `${serverUrl}/authorize`,
    token_endpoint: `${serverUrl}/token`,
    registration_endpoint: `${serverUrl}/register`,
    revocation_endpoint: `${serverUrl}/revoke`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    token_endpoint_auth_methods_supported: ["client_secret_post", "none"],
    code_challenge_methods_supported: ["S256"],
    service_documentation: "https://developer.insiderealestate.com/publicv2/reference",
  });
});

// OAuth routes (authorize, token, register, revoke)
app.use(
  mcpAuthRouter({
    provider,
    issuerUrl: new URL(serverUrl),
    baseUrl: new URL(serverUrl),
    serviceDocumentationUrl: new URL("https://developer.insiderealestate.com/publicv2/reference"),
  })
);

// Custom callback endpoint: validates BoldTrail API token, stores auth code, redirects
app.post("/auth/callback", rateLimiter("auth-callback", 10, 300), express.urlencoded({ extended: false }), async (req, res) => {
  res.on("finish", () => {
    logger.info("Request completed", {
      ...logger.fromReq(req),
      statusCode: res.statusCode,
      durationMs: req.startTime ? Date.now() - req.startTime : undefined,
    });
  });
  try {
    const { apiKey, client_id, redirect_uri, code_challenge, state } = req.body;

    if (!apiKey || !client_id || !redirect_uri || !code_challenge) {
      res.status(400).send(
        getAuthorizePage(client_id || "", redirect_uri || "", state, code_challenge || "", "All fields are required.")
      );
      return;
    }

    // Validate redirect_uri against registered client
    const client = await getClient(client_id);
    if (!client) {
      res.status(400).send(
        getAuthorizePage(client_id, redirect_uri, state, code_challenge, "Unknown client. Please try connecting again.")
      );
      return;
    }
    if (!client.redirect_uris.includes(redirect_uri)) {
      res.status(400).send(
        getAuthorizePage(client_id, redirect_uri, state, code_challenge, "Invalid redirect URI.")
      );
      return;
    }

    // Validate the API token against BoldTrail /v2/public/users endpoint
    const testRes = await fetch("https://api.kvcore.com/v2/public/users", {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        Accept: "application/json",
      },
    });

    if (!testRes.ok) {
      res.status(400).send(
        getAuthorizePage(client_id, redirect_uri, state, code_challenge, "Invalid API token. Please check your token and try again.")
      );
      return;
    }

    // Encrypt the API token and generate an auth code
    const encryptedApiKey = encrypt(apiKey);
    const code = generateAuthCode();

    await saveAuthCode(code, {
      clientId: client_id,
      redirectUri: redirect_uri,
      codeChallenge: code_challenge,
      encryptedApiKey,
      authType: "apikey",
      state,
    });

    // Redirect back to Claude with the authorization code
    const redirectUrl = new URL(redirect_uri);
    redirectUrl.searchParams.set("code", code);
    if (state) redirectUrl.searchParams.set("state", state);

    res.redirect(302, redirectUrl.toString());
  } catch (err) {
    logger.error("Auth callback error", { ...logger.fromReq(req), error: String(err) });
    res.status(500).send("Internal server error during authentication. Please try again.");
  }
});

// Bearer auth middleware for MCP endpoint
const bearerAuth = requireBearerAuth({ verifier: provider });

// MCP endpoint — stateless: new transport + server per request
app.all("/mcp", bearerAuth, async (req, res) => {
  res.on("finish", () => {
    logger.info("Request completed", {
      ...logger.fromReq(req),
      statusCode: res.statusCode,
      durationMs: req.startTime ? Date.now() - req.startTime : undefined,
    });
  });
  try {
    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);

    res.on("close", () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });
  } catch (err) {
    logger.error("MCP request error", { ...logger.fromReq(req), error: String(err) });
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

// Landing page
app.get("/", (_req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BoldTrail MCP Server</title>
  <link rel="icon" type="image/png" href="/favicon.png" />
  <link rel="apple-touch-icon" href="/favicon.png" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f5f5;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 20px;
    }
    .card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      padding: 40px;
      max-width: 540px;
      width: 100%;
    }
    h1 { font-size: 24px; margin-bottom: 8px; color: #1a1a1a; }
    .subtitle { color: #666; margin-bottom: 24px; font-size: 15px; line-height: 1.6; }
    .status { display: inline-block; background: #e6f4ea; color: #1e7e34; padding: 4px 12px; border-radius: 20px; font-size: 13px; font-weight: 600; margin-bottom: 20px; }
    h2 { font-size: 16px; margin-bottom: 12px; color: #333; }
    ol { padding-left: 20px; margin-bottom: 24px; }
    li { margin-bottom: 10px; font-size: 14px; color: #555; line-height: 1.5; }
    code { background: #f0f0f0; padding: 2px 6px; border-radius: 4px; font-size: 13px; }
    .footer { font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 16px; }
    a { color: #4a90d9; }
  </style>
</head>
<body>
  <div class="card">
    <div style="display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 24px;">
      <img src="/logo.svg" alt="AiM Marketing Academy" style="height: 44px;" />
      <span style="font-size: 22px; color: #bbb; font-weight: 300;">&times;</span>
      <img src="/product-logo.svg" alt="BoldTrail" style="height: 32px;" />
    </div>
    <span class="status">Online</span>
    <h1>BoldTrail MCP Server</h1>
    <p class="subtitle">This is a Model Context Protocol (MCP) server that connects Claude to your BoldTrail (kvCORE) account. It provides 100+ tools for managing contacts, users, teams, transactions, listings, and more.</p>
    <h2>Connect with Claude Desktop</h2>
    <ol>
      <li>Open <strong>Claude Desktop</strong> &rarr; Settings &rarr; MCP Servers</li>
      <li>Click <strong>Add Custom Connector</strong></li>
      <li>Enter the server URL: <code>${serverUrl}/mcp</code></li>
      <li>Complete the OAuth flow by entering your <strong>BoldTrail API token</strong></li>
    </ol>
    <div class="footer">
      <a href="https://developer.insiderealestate.com/publicv2/reference" target="_blank">BoldTrail API Documentation</a>
    </div>
  </div>
</body>
</html>`);
});

// Default export for Vercel serverless runtime
export default app;

// Named export for local usage
export { app };

// Start server when run directly (not imported by Vercel)
const port = process.env.PORT || 3000;
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  app.listen(port, () => {
    logger.info("Server started", { port: Number(port) });
  });
}
