import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createMcpServer } from "./server";
import { getUserIdFromRequest } from "@/lib/auth";

export async function POST(request: Request) {
  const userId = getUserIdFromRequest(request);

  if (!userId) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const server = createMcpServer(userId);

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    return await transport.handleRequest(request);
  } catch (error) {
    console.error("MCP error:", error);

    return Response.json(
      { error: "MCP server error" },
      { status: 500 }
    );
  } finally {
    await server.close();
  }
}

export async function GET() {
  return new Response("Use POST for MCP requests.", {
    status: 405,
  });
}

export async function DELETE() {
  return new Response(null, { status: 405 });
}