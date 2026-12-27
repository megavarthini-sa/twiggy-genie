
import { NextResponse } from "next/server";
import { generateGeminiResponse } from "@/lib/gemini";
import { getUserIdFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { connectToTwiggyMCP } from "@/lib/mcp-client";

export async function POST(request: Request) {
  try {
    const token = request.headers
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "");

    const userId = getUserIdFromRequest(request);

    if (!token || !userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const message = body.message;
    const history=Array.isArray(body.history)?body.history:[];

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Only an exact affirmative response counts as approval.
    const approvalMessages = ["yes", "yes, approve", "i approve", "confirm"];
    const normalizedMessage = message.trim().toLowerCase();

    if (approvalMessages.includes(normalizedMessage)) {
      const pending = await prisma.confirmation.findFirst({
        where: {
          userId,
          additionalConfirmed: false,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
      });

      if (pending) {
        const updated = await prisma.confirmation.updateMany({
          where: {
            id: pending.id,
            userId,
            additionalConfirmed: false,
            usedAt: null,
            expiresAt: { gt: new Date() },
          },
          data: { additionalConfirmed: true },
        });

        if (updated.count !== 1) {
          return NextResponse.json({
            reply: "Your confirmation could not be processed. Please preview your order again.",
          });
        }

        const client = await connectToTwiggyMCP(token);

        try {
          const result = await client.callTool({
            name: "place_order",
            arguments: { confirmationId: pending.id },
          });

                    const reply = Array.isArray(result.content)
            ? result.content
                .filter((item: any) => item.type === "text")
                .map((item: any) => item.text)
                .join("\n")
            : "Order processing completed.";


          return NextResponse.json({ reply });
        } finally {
          await client.close();
        }
      }
    }

    const reply = await generateGeminiResponse(message, token,history);

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Unable to generate a response" },
      { status: 500 }
    );
  }
}
