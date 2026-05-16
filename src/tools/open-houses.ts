import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly } from "../annotations.js";

export function registerOpenHousesTools(server: McpServer) {
  server.tool(
    "boldtrail_get_open_houses",
    "Get open houses within a date range from BoldTrail.",
    {
      startDate: z.string().describe("Start date for the range (e.g. YYYY-MM-DD)"),
      endDate: z.string().describe("End date for the range (e.g. YYYY-MM-DD)"),
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/openhouse",
          params: params as Record<string, string | number | boolean | undefined>,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_get_open_house_contacts",
    "Get contacts who visited an open house by hashtag from BoldTrail.",
    {
      hashtag: z.string().describe("The open house hashtag identifier"),
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/openhouse/contacts",
          params: params as Record<string, string | number | boolean | undefined>,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );
}
