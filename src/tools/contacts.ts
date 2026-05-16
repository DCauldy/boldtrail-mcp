import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { boldtrailRequest, getBoldTrailAuthOptions, success, error } from "../client.js";
import { readOnly, createOp, updateOp, deleteOp, sendMessage } from "../annotations.js";

export function registerContactsTools(server: McpServer) {
  // 1. Create Contact
  server.tool(
    "boldtrail_create_contact",
    "Create a new contact in BoldTrail CRM.",
    {
      email: z.string().optional().describe("Email address of the contact"),
      firstName: z.string().optional().describe("First name of the contact"),
      lastName: z.string().optional().describe("Last name of the contact"),
      phone: z.string().optional().describe("Phone number"),
      source: z.string().optional().describe("Lead source"),
      status: z.number().optional().describe("Contact status: 0=New, 1=Client, 2=Closed, 3=Sphere, 4=Active, 5=Contract, 7=Prospect"),
      assignedAgentId: z.number().optional().describe("Agent ID to assign the contact to"),
      dealType: z.string().optional().describe("Deal type: buyer, seller, or renter"),
      tags: z.array(z.string()).optional().describe("Tags to apply to the contact"),
    },
    createOp,
    async (params, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: "/v2/public/contact",
          body: params,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 2. Get Contact
  server.tool(
    "boldtrail_get_contact",
    "Get a specific contact by ID from BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID to retrieve"),
    },
    readOnly,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 3. Update Contact
  server.tool(
    "boldtrail_update_contact",
    "Update an existing contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID to update"),
      firstName: z.string().optional().describe("First name"),
      lastName: z.string().optional().describe("Last name"),
      email: z.string().optional().describe("Email address"),
      phone: z.string().optional().describe("Phone number"),
      status: z.number().optional().describe("Contact status: 0=New, 1=Client, 2=Closed, 3=Sphere, 4=Active, 5=Contract, 7=Prospect"),
      assignedAgentId: z.number().optional().describe("Agent ID to assign the contact to"),
      dealType: z.string().optional().describe("Deal type: buyer, seller, or renter"),
      source: z.string().optional().describe("Lead source"),
    },
    updateOp,
    async ({ contactId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 4. Delete Contact
  server.tool(
    "boldtrail_delete_contact",
    "Delete a contact from BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID to delete"),
    },
    deleteOp,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/contact/${contactId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 5. List Contacts
  server.tool(
    "boldtrail_list_contacts",
    "List contacts in BoldTrail CRM with optional filters and pagination.",
    {
      page: z.number().optional().describe("Page number"),
      limit: z.number().optional().describe("Number of results per page"),
      email: z.string().optional().describe("Filter by email address"),
      firstName: z.string().optional().describe("Filter by first name"),
      lastName: z.string().optional().describe("Filter by last name"),
      status: z.number().optional().describe("Filter by status: 0=New, 1=Client, 2=Closed, 3=Sphere, 4=Active, 5=Contract, 7=Prospect"),
      assignedAgentId: z.number().optional().describe("Filter by assigned agent ID"),
      source: z.string().optional().describe("Filter by lead source"),
      updatedAt: z.string().optional().describe("Filter contacts updated after this timestamp"),
      includeArchived: z.number().optional().describe("Include archived contacts: 0 or 1"),
    },
    readOnly,
    async ({ page, limit, email, firstName, lastName, status, assignedAgentId, source, updatedAt, includeArchived }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const params: Record<string, string | number | boolean | undefined> = {};
        if (page !== undefined) params.page = page;
        if (limit !== undefined) params.limit = limit;
        if (email !== undefined) params["filter[email]"] = email;
        if (firstName !== undefined) params["filter[first_name]"] = firstName;
        if (lastName !== undefined) params["filter[last_name]"] = lastName;
        if (status !== undefined) params["filter[status]"] = status;
        if (assignedAgentId !== undefined) params["filter[assigned_agent_id]"] = assignedAgentId;
        if (source !== undefined) params["filter[source]"] = source;
        if (updatedAt !== undefined) params["filter[updated_at]"] = updatedAt;
        if (includeArchived !== undefined) params["filter[include_archived]"] = includeArchived;
        const data = await boldtrailRequest({
          path: "/v2/public/contacts",
          params,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 6. Get Contact Calls
  server.tool(
    "boldtrail_get_contact_calls",
    "Get all call records for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
    },
    readOnly,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/action/call`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 7. Log Contact Call
  server.tool(
    "boldtrail_log_contact_call",
    "Log a call for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      notes: z.string().optional().describe("Call notes"),
      duration: z.number().optional().describe("Call duration in seconds"),
      direction: z.string().optional().describe("Call direction: inbound or outbound"),
      outcome: z.string().optional().describe("Call outcome"),
    },
    createOp,
    async ({ contactId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/action/call`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 8. Get Contact Call
  server.tool(
    "boldtrail_get_contact_call",
    "Get a specific call record for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      actionId: z.number().describe("The call action ID"),
    },
    readOnly,
    async ({ contactId, actionId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/action/call/${actionId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 9. Update Contact Call
  server.tool(
    "boldtrail_update_contact_call",
    "Update a call record for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      actionId: z.number().describe("The call action ID to update"),
      notes: z.string().optional().describe("Call notes"),
      outcome: z.string().optional().describe("Call outcome"),
    },
    updateOp,
    async ({ contactId, actionId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/action/call/${actionId}`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 10. Get Contact Notes
  server.tool(
    "boldtrail_get_contact_notes",
    "Get all notes for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
    },
    readOnly,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/action/note`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 11. Add Contact Note
  server.tool(
    "boldtrail_add_contact_note",
    "Add a note to a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      note: z.string().describe("The note content"),
    },
    createOp,
    async ({ contactId, note }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/action/note`,
          body: { note },
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 12. Get Contact Note
  server.tool(
    "boldtrail_get_contact_note",
    "Get a specific note for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      actionId: z.number().describe("The note action ID"),
    },
    readOnly,
    async ({ contactId, actionId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/action/note/${actionId}`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 13. Update Contact Note
  server.tool(
    "boldtrail_update_contact_note",
    "Update a note for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      actionId: z.number().describe("The note action ID to update"),
      note: z.string().describe("The updated note content"),
    },
    updateOp,
    async ({ contactId, actionId, note }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/action/note/${actionId}`,
          body: { note },
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 14. Send Contact Email
  server.tool(
    "boldtrail_send_contact_email",
    "⚠️ SENDS REAL MESSAGE: Send an email to a contact in BoldTrail CRM. This delivers a real email. Confirm with the user before proceeding.",
    {
      contactId: z.number().describe("The contact ID"),
      subject: z.string().describe("Email subject"),
      body: z.string().describe("Email body content"),
      templateId: z.number().optional().describe("Email template ID to use"),
    },
    sendMessage,
    async ({ contactId, ...emailBody }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/email`,
          body: emailBody,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 15. Send Contact Text
  server.tool(
    "boldtrail_send_contact_text",
    "⚠️ SENDS REAL MESSAGE: Send a text message (SMS) to a contact in BoldTrail CRM. This delivers a real text. Confirm with the user before proceeding.",
    {
      contactId: z.number().describe("The contact ID"),
      message: z.string().describe("Text message content"),
    },
    sendMessage,
    async ({ contactId, message }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/text`,
          body: { message },
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 16. Get Contact Listing Views
  server.tool(
    "boldtrail_get_contact_listing_views",
    "Get listing views for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
    },
    readOnly,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/listingviews`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 17. Get Contact Market Reports
  server.tool(
    "boldtrail_get_contact_market_reports",
    "Get market reports for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
    },
    readOnly,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/marketreport`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 18. Get Contact Tags
  server.tool(
    "boldtrail_get_contact_tags",
    "Get tags for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
    },
    readOnly,
    async ({ contactId }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          path: `/v2/public/contact/${contactId}/tags`,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 19. Add Contact Tags
  server.tool(
    "boldtrail_add_contact_tags",
    "Add tags to a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      tags: z.array(z.string()).describe("Tags to add to the contact"),
    },
    updateOp,
    async ({ contactId, tags }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "PUT",
          path: `/v2/public/contact/${contactId}/tags`,
          body: { tags },
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 20. Remove Contact Tags
  server.tool(
    "boldtrail_remove_contact_tags",
    "Remove tags from a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      tags: z.array(z.string()).describe("Tags to remove from the contact"),
    },
    updateOp,
    async ({ contactId, tags }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "DELETE",
          path: `/v2/public/contact/${contactId}/tags`,
          body: { tags },
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 21. Create Showing Request
  server.tool(
    "boldtrail_create_showing_request",
    "Create a showing request (appointment) for a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      listingId: z.string().optional().describe("The listing ID for the showing"),
      date: z.string().optional().describe("Date of the showing"),
      time: z.string().optional().describe("Time of the showing"),
      notes: z.string().optional().describe("Additional notes for the showing request"),
    },
    createOp,
    async ({ contactId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: `/v2/public/contact/${contactId}/appointment`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );

  // 22. Ask Question
  server.tool(
    "boldtrail_ask_question",
    "Submit a question on behalf of a contact in BoldTrail CRM.",
    {
      contactId: z.number().describe("The contact ID"),
      question: z.string().describe("The question to ask"),
      listingId: z.string().optional().describe("The listing ID the question relates to"),
    },
    createOp,
    async ({ contactId, ...body }, extra) => {
      try {
        const authOpts = getBoldTrailAuthOptions(extra.authInfo);
        const data = await boldtrailRequest({
          method: "POST",
          path: `/v2/public/${contactId}/question`,
          body,
          ...authOpts,
        });
        return success(data);
      } catch (e) {
        return error(e);
      }
    }
  );
}
