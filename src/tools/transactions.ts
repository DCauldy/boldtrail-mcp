import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp } from "../annotations.js";

export function registerTransactionsTools(server: McpServer) {
  // ─── Transactions ───────────────────────────────────────────────────────────

  server.tool(
    "boldtrail_create_transaction",
    "Create a new transaction in BoldTrail.",
    {
      address: z.string().describe("Property address"),
      city: z.string().describe("City"),
      state: z.string().describe("State"),
      zip: z.string().describe("Zip code"),
      price: z.number().optional().describe("Transaction price"),
      closeDate: z.string().optional().describe("Close date"),
      status: z.string().optional().describe("Transaction status"),
      type: z.string().optional().describe("Transaction type: purchase, sale, or lease"),
      contactId: z.number().optional().describe("Contact ID to associate with the transaction"),
      userId: z.number().optional().describe("User ID to associate with the transaction"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/transaction",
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
    "boldtrail_get_transaction",
    "Get a specific transaction by ID from BoldTrail.",
    {
      transactionId: z.number().describe("The transaction ID to retrieve"),
    },
    readOnly,
    async ({ transactionId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/transaction/${transactionId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_update_transaction",
    "Update an existing transaction in BoldTrail.",
    {
      transactionId: z.number().describe("The transaction ID to update"),
      address: z.string().optional().describe("Property address"),
      city: z.string().optional().describe("City"),
      state: z.string().optional().describe("State"),
      zip: z.string().optional().describe("Zip code"),
      price: z.number().optional().describe("Transaction price"),
      closeDate: z.string().optional().describe("Close date"),
      status: z.string().optional().describe("Transaction status"),
      type: z.string().optional().describe("Transaction type: purchase, sale, or lease"),
    },
    updateOp,
    async ({ transactionId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/transaction/${transactionId}`,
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
    "boldtrail_delete_transaction",
    "Delete a transaction from BoldTrail.",
    {
      transactionId: z.number().describe("The transaction ID to delete"),
    },
    deleteOp,
    async ({ transactionId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/transaction/${transactionId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_list_transactions",
    "List transactions in BoldTrail with optional filters and pagination.",
    {
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
      userId: z.number().optional().describe("Filter by user ID"),
      status: z.string().optional().describe("Filter by transaction status"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/transactions",
          params: params as Record<string, string | number | boolean | undefined>,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // ─── Transaction Users ──────────────────────────────────────────────────────

  server.tool(
    "boldtrail_add_transaction_user",
    "Add a user to a transaction in BoldTrail.",
    {
      transactionId: z.number().describe("The transaction ID"),
      userId: z.number().describe("The user ID to add to the transaction"),
      role: z.string().optional().describe("Role of the user in the transaction"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/transaction/user",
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
    "boldtrail_get_transaction_user",
    "Get a specific transaction user by ID from BoldTrail.",
    {
      transactionUserId: z.number().describe("The transaction user ID to retrieve"),
    },
    readOnly,
    async ({ transactionUserId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/transaction/user/${transactionUserId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_update_transaction_user",
    "Update a transaction user's role in BoldTrail.",
    {
      transactionUserId: z.number().describe("The transaction user ID to update"),
      role: z.string().optional().describe("Role of the user in the transaction"),
    },
    updateOp,
    async ({ transactionUserId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/transaction/user/${transactionUserId}`,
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
    "boldtrail_delete_transaction_user",
    "Remove a user from a transaction in BoldTrail.",
    {
      transactionUserId: z.number().describe("The transaction user ID to delete"),
    },
    deleteOp,
    async ({ transactionUserId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/transaction/user/${transactionUserId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_list_transaction_users",
    "List transaction users in BoldTrail with optional filters and pagination.",
    {
      transactionId: z.number().optional().describe("Filter by transaction ID"),
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/transaction/users",
          params: params as Record<string, string | number | boolean | undefined>,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // ─── Transaction Contacts ──────────────────────────────────────────────────

  server.tool(
    "boldtrail_add_transaction_contact",
    "Add a contact to a transaction in BoldTrail.",
    {
      transactionId: z.number().describe("The transaction ID"),
      contactId: z.number().describe("The contact ID to add to the transaction"),
      role: z.string().optional().describe("Role of the contact in the transaction"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/transaction/contact",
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
    "boldtrail_get_transaction_contact",
    "Get a specific transaction contact by ID from BoldTrail.",
    {
      transactionContactId: z.number().describe("The transaction contact ID to retrieve"),
    },
    readOnly,
    async ({ transactionContactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/transaction/contact/${transactionContactId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_update_transaction_contact",
    "Update a transaction contact's role in BoldTrail.",
    {
      transactionContactId: z.number().describe("The transaction contact ID to update"),
      role: z.string().optional().describe("Role of the contact in the transaction"),
    },
    updateOp,
    async ({ transactionContactId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/transaction/contact/${transactionContactId}`,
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
    "boldtrail_delete_transaction_contact",
    "Remove a contact from a transaction in BoldTrail.",
    {
      transactionContactId: z.number().describe("The transaction contact ID to delete"),
    },
    deleteOp,
    async ({ transactionContactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/transaction/contact/${transactionContactId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_list_transaction_contacts",
    "List transaction contacts in BoldTrail with optional filters and pagination.",
    {
      transactionId: z.number().optional().describe("Filter by transaction ID"),
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/transaction/contacts",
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
