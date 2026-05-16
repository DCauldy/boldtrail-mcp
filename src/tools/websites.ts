import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp } from "../annotations.js";

export function registerWebsitesTools(server: McpServer) {
  server.tool(
    "boldtrail_create_testimonial",
    "Create a new testimonial for a website in BoldTrail.",
    {
      websiteId: z.number().describe("The website ID to associate the testimonial with"),
      author: z.string().describe("Author of the testimonial"),
      content: z.string().describe("Content of the testimonial"),
      rating: z.number().optional().describe("Rating for the testimonial"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/testimonial",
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
    "boldtrail_get_testimonial",
    "Get a specific testimonial by ID from BoldTrail.",
    {
      testimonialId: z.number().describe("The testimonial ID to retrieve"),
    },
    readOnly,
    async ({ testimonialId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/testimonial/${testimonialId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_update_testimonial",
    "Update an existing testimonial in BoldTrail.",
    {
      testimonialId: z.number().describe("The testimonial ID to update"),
      author: z.string().optional().describe("Author of the testimonial"),
      content: z.string().optional().describe("Content of the testimonial"),
      rating: z.number().optional().describe("Rating for the testimonial"),
    },
    updateOp,
    async ({ testimonialId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/testimonial/${testimonialId}`,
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
    "boldtrail_delete_testimonial",
    "Delete a testimonial from BoldTrail.",
    {
      testimonialId: z.number().describe("The testimonial ID to delete"),
    },
    deleteOp,
    async ({ testimonialId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/testimonial/${testimonialId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_list_testimonials",
    "List testimonials for a specific website in BoldTrail.",
    {
      websiteId: z.number().describe("The website ID to list testimonials for"),
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
    },
    readOnly,
    async ({ websiteId, ...params }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/website/${websiteId}/testimonials`,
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
    "boldtrail_get_office_website",
    "Get the website for a specific office in BoldTrail.",
    {
      officeId: z.number().describe("The office ID to get the website for"),
    },
    readOnly,
    async ({ officeId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/website/office/${officeId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_get_team_website",
    "Get the website for a specific team in BoldTrail.",
    {
      teamId: z.number().describe("The team ID to get the website for"),
    },
    readOnly,
    async ({ teamId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/website/team/${teamId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  server.tool(
    "boldtrail_get_user_website_info",
    "Get website information for a specific user in BoldTrail.",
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
}
