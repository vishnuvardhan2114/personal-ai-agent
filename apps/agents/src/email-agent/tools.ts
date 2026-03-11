/**
 * Email agent tools: Gmail search, create draft, and send email.
 * Uses OAuth2 credentials stored in MongoDB per session.
 * Sending requires user approval in chat (interrupt after tools).
 */
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { google } from "googleapis";
import { MongoClient } from "mongodb";
import { RunnableConfig } from "@langchain/core/runnables";
import "dotenv/config";

let mongoClient: MongoClient | null = null;

async function getMongoClient(): Promise<MongoClient> {
  if (!mongoClient) {
    mongoClient = new MongoClient(process.env.MONGODB_URI!);
    await mongoClient.connect();
  }
  return mongoClient;
}

async function getGmailAuth(sessionId: string) {
  if (!sessionId) {
    throw new Error(
      "No session ID provided. Connect Gmail in the Integrations settings first.",
    );
  }

  const clientId = process.env.GMAIL_CLIENT_ID;
  const clientSecret = process.env.GMAIL_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("GMAIL_CLIENT_ID or GMAIL_CLIENT_SECRET not configured.");
  }

  const client = await getMongoClient();
  const db = client.db();
  const integration = await db
    .collection("user_integrations")
    .findOne({ sessionId, provider: "gmail" });

  if (!integration || !integration.refreshToken) {
    throw new Error(
      "Gmail not connected for this session. Connect Gmail in the Integrations settings first.",
    );
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: integration.refreshToken });
  return oauth2Client;
}

/** Build a simple MIME message and return base64url-encoded raw for Gmail API. */
function buildRawMessage(to: string, subject: string, body: string): string {
  const lines = [
    `To: ${to}`,
    `Subject: ${subject.replace(/\r?\n/g, " ")}`,
    "Content-Type: text/plain; charset=utf-8",
    "",
    body,
  ];
  const raw = lines.join("\r\n");
  return Buffer.from(raw, "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

const searchEmails = tool(
  async ({ query }: { query: string }, config: RunnableConfig) => {
    const sessionId = config?.configurable?.sessionId ?? "";
    const auth = await getGmailAuth(sessionId);
    const gmail = google.gmail({ version: "v1", auth });
    const res = await gmail.users.messages.list({
      userId: "me",
      q: query,
      maxResults: 10,
    });
    const count = res.data.messages?.length ?? 0;
    return `Found ${count} email(s) matching "${query}".`;
  },
  {
    name: "search_emails",
    description:
      "Search Gmail for emails by query (e.g. 'from:someone', 'subject:invoice', 'is:unread').",
    schema: z.object({
      query: z.string().describe("Gmail search query"),
    }),
  },
);

const createDraft = tool(
  async (
    {
      to,
      subject,
      body,
    }: {
      to: string;
      subject: string;
      body: string;
    },
    config: RunnableConfig,
  ) => {
    const sessionId = config?.configurable?.sessionId ?? "";
    const auth = await getGmailAuth(sessionId);
    const gmail = google.gmail({ version: "v1", auth });
    const raw = buildRawMessage(to, subject, body);
    const draft = await gmail.users.drafts.create({
      userId: "me",
      requestBody: {
        message: { raw },
      },
    });
    const id = draft.data.id;
    return `Draft created (ID: ${id}). To: ${to}, Subject: ${subject}. The user can edit or send it from Gmail, or ask you to send it (which will require their approval in this chat).`;
  },
  {
    name: "create_draft",
    description:
      "Create an email draft in Gmail. Use this to show the user a draft before sending. The draft appears in their Gmail drafts; you can later use send_email to send (with user approval).",
    schema: z.object({
      to: z.string().describe("Recipient email address"),
      subject: z.string().describe("Email subject"),
      body: z.string().describe("Email body (plain text)"),
    }),
  },
);

const sendEmail = tool(
  async (
    {
      to,
      subject,
      body,
    }: {
      to: string;
      subject: string;
      body: string;
    },
    config: RunnableConfig,
  ) => {
    const sessionId = config?.configurable?.sessionId ?? "";
    const auth = await getGmailAuth(sessionId);
    const gmail = google.gmail({ version: "v1", auth });
    const raw = buildRawMessage(to, subject, body);
    await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw },
    });
    return `Email sent successfully to ${to} with subject "${subject}".`;
  },
  {
    name: "send_email",
    description:
      "Send an email via Gmail. Only use after the user has approved sending (e.g. after showing a draft or confirming they want to send). Requires user approval in chat before running.",
    schema: z.object({
      to: z.string().describe("Recipient email address"),
      subject: z.string().describe("Email subject"),
      body: z.string().describe("Email body (plain text)"),
    }),
  },
);

export const TOOLS = [searchEmails, createDraft, sendEmail];
