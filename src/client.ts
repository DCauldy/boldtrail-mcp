import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import type { ToolResponse } from "./types.js";

const BASE_URL = "https://api.kvcore.com";

function getApiToken(opts?: { apiToken?: string }): string {
  const token = opts?.apiToken || process.env.BOLDTRAIL_API_TOKEN;
  if (!token) {
    throw new Error("BOLDTRAIL_API_TOKEN environment variable is not set");
  }
  return token;
}

export interface RequestOptions {
  method?: string;
  path: string;
  params?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  apiToken?: string;
}

export function getBoldTrailAuthOptions(authInfo?: AuthInfo): { apiToken?: string } {
  if (!authInfo?.extra) return {};
  return { apiToken: authInfo.extra.boldtrailToken as string | undefined };
}

export async function boldtrailRequest(options: RequestOptions): Promise<unknown> {
  const { method = "GET", path, params, body, apiToken } = options;

  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = {
    "Authorization": `Bearer ${getApiToken({ apiToken })}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  const response = await fetch(url.toString(), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: controller.signal,
  }).finally(() => clearTimeout(timeout));

  if (response.status === 204) {
    return { success: true };
  }

  const text = await response.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    data = { rawResponse: text };
  }

  if (!response.ok) {
    const err = data as Record<string, unknown>;
    throw new Error(
      JSON.stringify({
        status: response.status,
        message: err?.message ?? err?.error ?? response.statusText,
        success: false,
      })
    );
  }

  return data;
}

export function success(data: unknown): ToolResponse {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
  };
}

export function error(err: unknown): ToolResponse {
  const message = err instanceof Error ? err.message : String(err);
  return {
    content: [{ type: "text", text: message }],
    isError: true,
  };
}
