import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp } from "../annotations.js";

export function registerTeamsTools(server: McpServer) {
  server.tool(
    "boldtrail_create_team",
    "Create a new team in BoldTrail.",
    {
      name: z.string().describe("Name of the team"),
      officeId: z.number().optional().describe("Office ID to associate the team with"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/team",
          body: params,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_get_team",
    "Get a specific team by ID from BoldTrail.",
    {
      teamId: z.number().describe("The team ID to retrieve"),
    },
    readOnly,
    async ({ teamId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/team/${teamId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_update_team",
    "Update an existing team in BoldTrail.",
    {
      teamId: z.number().describe("The team ID to update"),
      name: z.string().optional().describe("Name of the team"),
    },
    updateOp,
    async ({ teamId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/team/${teamId}`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_delete_team",
    "Delete a team from BoldTrail.",
    {
      teamId: z.number().describe("The team ID to delete"),
    },
    deleteOp,
    async ({ teamId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/team/${teamId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_add_user_to_team",
    "Add a user to a team in BoldTrail.",
    {
      teamId: z.number().describe("The team ID"),
      userId: z.number().describe("The user ID to add to the team"),
    },
    updateOp,
    async ({ teamId, userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: `/v2/public/team/${teamId}/user`,
          body: { userId },
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_remove_user_from_team",
    "Remove a user from a team in BoldTrail.",
    {
      teamId: z.number().describe("The team ID"),
      userId: z.number().describe("The user ID to remove from the team"),
    },
    deleteOp,
    async ({ teamId, userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/team/${teamId}/user/${userId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_list_teams",
    "List all teams in BoldTrail with optional pagination.",
    {
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/teams",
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
