import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp } from "../annotations.js";

export function registerUsersTools(server: McpServer) {
  // 1. Create User
  server.tool(
    "boldtrail_create_user",
    "Create a new user in BoldTrail/kvCORE.",
    {
      email: z.string().describe("Email address of the user (required)"),
      firstName: z.string().optional().describe("First name of the user"),
      lastName: z.string().optional().describe("Last name of the user"),
      phone: z.string().optional().describe("Phone number of the user"),
      role: z.string().optional().describe("Role of the user"),
      officeId: z.number().optional().describe("Office ID to assign the user to"),
      teamId: z.number().optional().describe("Team ID to assign the user to"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/user",
          body: params,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 2. Get User
  server.tool(
    "boldtrail_get_user",
    "Get a specific user by ID from BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to retrieve"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 3. Update User
  server.tool(
    "boldtrail_update_user",
    "Update an existing user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to update"),
      firstName: z.string().optional().describe("First name"),
      lastName: z.string().optional().describe("Last name"),
      phone: z.string().optional().describe("Phone number"),
      email: z.string().optional().describe("Email address"),
      role: z.string().optional().describe("Role of the user"),
      status: z.string().optional().describe("Status of the user"),
    },
    updateOp,
    async ({ userId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/user/${userId}`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 4. Delete User
  server.tool(
    "boldtrail_delete_user",
    "Delete a user from BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to delete"),
    },
    deleteOp,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/user/${userId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 5. List Users
  server.tool(
    "boldtrail_list_users",
    "List users in BoldTrail/kvCORE with optional filters. Returns paginated results.",
    {
      page: z.number().optional().describe("Page number for pagination"),
      limit: z.number().optional().describe("Number of results per page"),
      status: z.number().optional().describe("Filter by status: 1=Active, 0=Roster Only"),
      since: z.string().optional().describe("Filter users created/updated since this date"),
      before: z.string().optional().describe("Filter users created/updated before this date"),
      mlsId: z.string().optional().describe("Filter by MLS ID"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/users",
          params: params as Record<string, string | number | boolean | undefined>,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 6. Get User Vacation
  server.tool(
    "boldtrail_get_user_vacation",
    "Get vacation status for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to get vacation status for"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/vacation`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 7. Update User Vacation
  server.tool(
    "boldtrail_update_user_vacation",
    "Update vacation status for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to update vacation for"),
      isOnVacation: z.boolean().describe("Whether the user is on vacation"),
      startDate: z.string().optional().describe("Vacation start date"),
      endDate: z.string().optional().describe("Vacation end date"),
    },
    updateOp,
    async ({ userId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/user/${userId}/vacation`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 8. Get User Extended
  server.tool(
    "boldtrail_get_user_extended",
    "Get extended profile information for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to get extended info for"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/ext`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 9. Update User Extended
  server.tool(
    "boldtrail_update_user_extended",
    "Update extended profile information for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to update extended info for"),
      bio: z.string().optional().describe("User biography"),
      designations: z.string().optional().describe("User designations"),
      specialties: z.string().optional().describe("User specialties"),
      serviceAreas: z.string().optional().describe("User service areas"),
    },
    updateOp,
    async ({ userId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/user/${userId}/ext`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 10. Get User Website
  server.tool(
    "boldtrail_get_user_website",
    "Get website information for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to get website info for"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/website`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 11. Get User Entities
  server.tool(
    "boldtrail_get_user_entities",
    "Get entities associated with a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to get entities for"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/entities`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 12. Get User Pipeline
  server.tool(
    "boldtrail_get_user_pipeline",
    "Get pipeline information for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to get pipeline for"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/pipeline`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 13. Get User Tasks
  server.tool(
    "boldtrail_get_user_tasks",
    "Get tasks for a user in BoldTrail/kvCORE. Returns paginated results.",
    {
      userId: z.number().describe("The user ID to get tasks for"),
      page: z.number().optional().describe("Page number for pagination"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async ({ userId, ...params }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/tasks`,
          params: params as Record<string, string | number | boolean | undefined>,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 14. Get User Calls
  server.tool(
    "boldtrail_get_user_calls",
    "Get call history for a user in BoldTrail/kvCORE. Returns paginated results.",
    {
      userId: z.number().describe("The user ID to get calls for"),
      page: z.number().optional().describe("Page number for pagination"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async ({ userId, ...params }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/calls`,
          params: params as Record<string, string | number | boolean | undefined>,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 15. Get Agent Success
  server.tool(
    "boldtrail_get_agent_success",
    "Get agent success metrics for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to get agent success metrics for"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user/${userId}/agent-success`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 16. Get Upcoming Deleted Users
  server.tool(
    "boldtrail_get_upcoming_deleted_users",
    "Get list of users scheduled for upcoming deletion in BoldTrail/kvCORE.",
    {},
    readOnly,
    async (_params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/user/upcoming-deleted",
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 17. Set User Deletion Date
  server.tool(
    "boldtrail_set_user_deletion_date",
    "Set a deletion date for a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to schedule for deletion"),
      deletionDate: z.string().describe("The date the user will be deleted"),
    },
    updateOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/user/upcoming-deleted",
          body: params,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 18. List Languages
  server.tool(
    "boldtrail_list_languages",
    "List all available languages in BoldTrail/kvCORE.",
    {},
    readOnly,
    async (_params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/languages",
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 19. Get User Languages
  server.tool(
    "boldtrail_get_user_languages",
    "Get languages assigned to a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to get languages for"),
    },
    readOnly,
    async ({ userId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/user-languages/${userId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 20. Update User Languages
  server.tool(
    "boldtrail_update_user_languages",
    "Update languages assigned to a user in BoldTrail/kvCORE.",
    {
      userId: z.number().describe("The user ID to update languages for"),
      languages: z.array(z.string()).describe("Array of language codes to assign to the user"),
    },
    updateOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/user-languages",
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
