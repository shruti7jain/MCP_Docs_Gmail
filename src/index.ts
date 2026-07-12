import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";
import cors from "cors";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { DraftEmailSchema, SendEmailSchema, draftEmail, sendEmail } from "./tools/gmail.js";
import { AppendToDocSchema, appendToDoc } from "./tools/docs.js";
import { zodToJsonSchema } from "zod-to-json-schema";

const server = new Server(
  {
    name: "mcp-server-gmail-docs",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "draft_email",
        description: "Draft an email in Gmail",
        inputSchema: zodToJsonSchema(DraftEmailSchema),
      },
      {
        name: "send_email",
        description: "Send an email directly via Gmail",
        inputSchema: zodToJsonSchema(SendEmailSchema),
      },
      {
        name: "append_to_doc",
        description: "Append text to a Google Doc",
        inputSchema: zodToJsonSchema(AppendToDocSchema),
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "draft_email": {
        const parsed = DraftEmailSchema.safeParse(args);
        if (!parsed.success) throw new Error(parsed.error.message);
        const { to, subject, body } = parsed.data;
        const result = await draftEmail(to, subject, body);
        return { content: [{ type: "text", text: `Draft created successfully. Draft ID: ${result.id}` }] };
      }
      case "send_email": {
        const parsed = SendEmailSchema.safeParse(args);
        if (!parsed.success) throw new Error(parsed.error.message);
        const { to, subject, body } = parsed.data;
        const result = await sendEmail(to, subject, body);
        return { content: [{ type: "text", text: `Email sent successfully. Message ID: ${result.id}` }] };
      }
      case "append_to_doc": {
        const parsed = AppendToDocSchema.safeParse(args);
        if (!parsed.success) throw new Error(parsed.error.message);
        const { documentId, text } = parsed.data;
        await appendToDoc(documentId, text);
        return { content: [{ type: "text", text: "Text appended successfully." }] };
      }
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${error instanceof Error ? error.message : String(error)}` }],
      isError: true,
    };
  }
});

async function main() {
  const port = process.env.PORT;

  if (port) {
    const app = express();
    app.use(cors());

    let transport: SSEServerTransport;

    app.get("/sse", async (req, res) => {
      transport = new SSEServerTransport("/message", res);
      await server.connect(transport);
    });

    app.post("/message", async (req, res) => {
      if (!transport) {
        res.status(400).send("No active SSE connection.");
        return;
      }
      await transport.handlePostMessage(req, res);
    });

    app.listen(port, () => {
      console.error(`Gmail & Docs MCP Server running on SSE at http://localhost:${port}`);
    });
  } else {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Gmail & Docs MCP Server running on stdio");
  }
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
