import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, updateOp, deleteOp } from "../annotations.js";

export function registerSuperAccountTools(server: McpServer) {
  server.tool(
    "boldtrail_list_accounts",
    "List all accounts in BoldTrail super account.",
    {
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/superaccount/accounts",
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
    "boldtrail_list_all_users",
    "List all users across accounts in BoldTrail super account.",
    {
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
      accountId: z.number().optional().describe("Filter by account ID"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/superaccount/users",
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
    "boldtrail_get_super_entities",
    "Get all entities in BoldTrail super account.",
    {},
    readOnly,
    async (_params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/superaccount/entities",
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_get_users_on_vacation",
    "Get all users currently on vacation in BoldTrail super account.",
    {},
    readOnly,
    async (_params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/superaccount/vacations/all",
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_transfer_contact",
    "Transfer a contact to a different account in BoldTrail super account.",
    {
      contactId: z.number().describe("The contact ID to transfer"),
      toAccountId: z.number().describe("The destination account ID"),
      toAgentId: z.number().optional().describe("The destination agent ID within the account"),
    },
    updateOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: "/v2/public/superaccount/transfer/contact",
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
    "boldtrail_archive_contact",
    "Archive one or more contacts in BoldTrail super account.",
    {
      contactIds: z.array(z.number()).describe("Array of contact IDs to archive"),
    },
    updateOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/superaccount/contacts/archive",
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
    "boldtrail_delete_contacts_bulk",
    "⚠️ DESTRUCTIVE: Permanently delete one or more contacts in BoldTrail super account. This action cannot be undone. Confirm with the user before proceeding.",
    {
      contactIds: z.array(z.number()).describe("Array of contact IDs to delete"),
    },
    deleteOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: "/v2/public/superaccount/contacts/delete",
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
    "boldtrail_refresh_campaigns",
    "Refresh campaigns in BoldTrail super account.",
    {
      accountId: z.number().optional().describe("Account ID to refresh campaigns for"),
    },
    updateOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: "/v2/public/superaccount/campaigns/refresh",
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
    "boldtrail_refresh_templates",
    "Refresh templates in BoldTrail super account.",
    {
      accountId: z.number().optional().describe("Account ID to refresh templates for"),
    },
    updateOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: "/v2/public/superaccount/templates/refresh",
          body: params,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );
}
