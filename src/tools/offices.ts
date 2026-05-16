import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp } from "../annotations.js";

export function registerOfficesTools(server: McpServer) {
  server.tool(
    "boldtrail_create_office",
    "Create a new office in BoldTrail.",
    {
      name: z.string().describe("Name of the office"),
      address: z.string().optional().describe("Street address"),
      city: z.string().optional().describe("City"),
      state: z.string().optional().describe("State"),
      zip: z.string().optional().describe("ZIP code"),
      phone: z.string().optional().describe("Phone number"),
      email: z.string().optional().describe("Email address"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/office",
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
    "boldtrail_get_office",
    "Get a specific office by ID from BoldTrail.",
    {
      officeId: z.number().describe("The office ID to retrieve"),
    },
    readOnly,
    async ({ officeId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/office/${officeId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_update_office",
    "Update an existing office in BoldTrail.",
    {
      officeId: z.number().describe("The office ID to update"),
      name: z.string().optional().describe("Name of the office"),
      address: z.string().optional().describe("Street address"),
      city: z.string().optional().describe("City"),
      state: z.string().optional().describe("State"),
      zip: z.string().optional().describe("ZIP code"),
      phone: z.string().optional().describe("Phone number"),
      email: z.string().optional().describe("Email address"),
    },
    updateOp,
    async ({ officeId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/office/${officeId}`,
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
    "boldtrail_delete_office",
    "Delete an office from BoldTrail.",
    {
      officeId: z.number().describe("The office ID to delete"),
    },
    deleteOp,
    async ({ officeId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/office/${officeId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_add_user_to_office",
    "Add a user to an office in BoldTrail.",
    {
      officeId: z.number().describe("The office ID"),
      userId: z.number().describe("The user ID to add to the office"),
    },
    updateOp,
    async ({ officeId, userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: `/v2/public/office/${officeId}/user`,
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
    "boldtrail_update_office_user",
    "Update a user's role within an office in BoldTrail.",
    {
      officeId: z.number().describe("The office ID"),
      userId: z.number().describe("The user ID to update"),
      role: z.string().optional().describe("The role to assign to the user"),
    },
    updateOp,
    async ({ officeId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/office/${officeId}/user`,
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
    "boldtrail_remove_user_from_office",
    "Remove a user from an office in BoldTrail.",
    {
      officeId: z.number().describe("The office ID"),
      userId: z.number().describe("The user ID to remove from the office"),
    },
    deleteOp,
    async ({ officeId, userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/office/${officeId}/user/${userId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_list_offices",
    "List all offices in BoldTrail with optional pagination.",
    {
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/offices",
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
