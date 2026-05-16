import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp, sendMessage } from "../annotations.js";

export function registerSearchAlertsTools(server: McpServer) {
  server.tool(
    "boldtrail_get_contact_search_alerts",
    "Get all search alerts for a contact in BoldTrail.",
    {
      contactId: z.number().describe("The contact ID"),
    },
    readOnly,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/searchalert`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_add_search_alert",
    "Add a new search alert for a contact in BoldTrail.",
    {
      contactId: z.number().describe("The contact ID"),
      name: z.string().optional().describe("Name of the search alert"),
      minPrice: z.number().optional().describe("Minimum price"),
      maxPrice: z.number().optional().describe("Maximum price"),
      minBeds: z.number().optional().describe("Minimum number of bedrooms"),
      maxBeds: z.number().optional().describe("Maximum number of bedrooms"),
      minBaths: z.number().optional().describe("Minimum number of bathrooms"),
      maxBaths: z.number().optional().describe("Maximum number of bathrooms"),
      propertyTypes: z.array(z.string()).optional().describe("Property types to include"),
      cities: z.array(z.string()).optional().describe("Cities to include"),
      zip: z.string().optional().describe("ZIP code"),
    },
    createOp,
    async ({ contactId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: `/v2/public/contact/${contactId}/searchalert`,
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
    "boldtrail_update_search_alert",
    "Update an existing search alert for a contact in BoldTrail.",
    {
      contactId: z.number().describe("The contact ID"),
      searchAlertNumber: z.number().describe("The search alert number to update"),
      name: z.string().optional().describe("Name of the search alert"),
      minPrice: z.number().optional().describe("Minimum price"),
      maxPrice: z.number().optional().describe("Maximum price"),
      minBeds: z.number().optional().describe("Minimum number of bedrooms"),
      maxBeds: z.number().optional().describe("Maximum number of bedrooms"),
      minBaths: z.number().optional().describe("Minimum number of bathrooms"),
      maxBaths: z.number().optional().describe("Maximum number of bathrooms"),
      propertyTypes: z.array(z.string()).optional().describe("Property types to include"),
      cities: z.array(z.string()).optional().describe("Cities to include"),
      zip: z.string().optional().describe("ZIP code"),
    },
    updateOp,
    async ({ contactId, searchAlertNumber, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/searchalert/${searchAlertNumber}`,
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
    "boldtrail_delete_search_alert",
    "Delete a search alert for a contact in BoldTrail.",
    {
      contactId: z.number().describe("The contact ID"),
      searchAlertNumber: z.number().describe("The search alert number to delete"),
    },
    deleteOp,
    async ({ contactId, searchAlertNumber }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/contact/${contactId}/searchalert/${searchAlertNumber}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_send_search_alert_results",
    "Send search alert results to a contact in BoldTrail.",
    {
      contactId: z.number().describe("The contact ID"),
      searchAlertNumber: z.number().describe("The search alert number to send"),
    },
    sendMessage,
    async ({ contactId, searchAlertNumber }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: `/v2/public/contact/${contactId}/searchalert/${searchAlertNumber}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_get_search_alert_results",
    "Get the results of a search alert for a contact in BoldTrail.",
    {
      contactId: z.number().describe("The contact ID"),
      searchAlertNumber: z.number().describe("The search alert number"),
    },
    readOnly,
    async ({ contactId, searchAlertNumber }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/searchalert/${searchAlertNumber}/results`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );
}
