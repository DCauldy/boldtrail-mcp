import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp } from "../annotations.js";

export function registerListingsTools(server: McpServer) {
  server.tool(
    "boldtrail_create_manual_listing",
    "Create a new manual listing in BoldTrail.",
    {
      address: z.string().describe("Street address of the listing"),
      city: z.string().describe("City"),
      state: z.string().describe("State"),
      zip: z.string().describe("ZIP code"),
      price: z.number().optional().describe("Listing price"),
      beds: z.number().optional().describe("Number of bedrooms"),
      baths: z.number().optional().describe("Number of bathrooms"),
      sqft: z.number().optional().describe("Square footage"),
      propertyType: z.string().optional().describe("Property type"),
      status: z.string().optional().describe("Listing status"),
      description: z.string().optional().describe("Listing description"),
      userId: z.number().optional().describe("User ID to associate the listing with"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/manuallisting",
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
    "boldtrail_get_manual_listing",
    "Get a specific manual listing by ID from BoldTrail.",
    {
      manualListingId: z.number().describe("The manual listing ID to retrieve"),
    },
    readOnly,
    async ({ manualListingId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/manuallisting/${manualListingId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_update_manual_listing",
    "Update an existing manual listing in BoldTrail.",
    {
      manualListingId: z.number().describe("The manual listing ID to update"),
      address: z.string().optional().describe("Street address of the listing"),
      city: z.string().optional().describe("City"),
      state: z.string().optional().describe("State"),
      zip: z.string().optional().describe("ZIP code"),
      price: z.number().optional().describe("Listing price"),
      beds: z.number().optional().describe("Number of bedrooms"),
      baths: z.number().optional().describe("Number of bathrooms"),
      sqft: z.number().optional().describe("Square footage"),
      propertyType: z.string().optional().describe("Property type"),
      status: z.string().optional().describe("Listing status"),
      description: z.string().optional().describe("Listing description"),
    },
    updateOp,
    async ({ manualListingId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/manuallisting/${manualListingId}`,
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
    "boldtrail_delete_manual_listing",
    "Delete a manual listing from BoldTrail.",
    {
      manualListingId: z.number().describe("The manual listing ID to delete"),
    },
    deleteOp,
    async ({ manualListingId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/manuallisting/${manualListingId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_list_manual_listings",
    "List all manual listings in BoldTrail with optional pagination.",
    {
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
      userId: z.number().optional().describe("Filter by user ID"),
    },
    readOnly,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/manuallistings",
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
    "boldtrail_get_listing_property_types",
    "Get available property types for manual listings in BoldTrail.",
    {},
    readOnly,
    async (_params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: "/v2/public/manuallisting/propertytypes",
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );
}
