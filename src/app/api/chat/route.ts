
import { NextResponse } from "next/server";
import { generateGeminiResponse } from "@/lib/gemini";
import { getUserIdFromRequest } from "@/lib/auth";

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

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const reply = await generateGeminiResponse(message, token);

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Unable to generate a response" },
      { status: 500 }
    );
  }
}
