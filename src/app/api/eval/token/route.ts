
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { diet, allergens, city, budget } = body;

    const validDiets = ["veg", "jain", "eggetarian", "nonveg"];

    if (
      !validDiets.includes(diet) ||
      !Array.isArray(allergens) ||
      typeof city !== "string" ||
      !city.trim() ||
      !Number.isInteger(budget) ||
      budget < 1
    ) {
      return NextResponse.json(
        { error: "Invalid profile" },
        { status: 400 }
      );
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is missing");
    }

    const user = await prisma.user.create({
      data: {
        diet,
        allergens,
        city,
        budget,
      },
    });

    const token = jwt.sign(
      { userId: user.id },
      secret,
      { expiresIn: "1h" }
    );

    return NextResponse.json({ token });
  } catch (error) {
    console.error("Evaluation token error:", error);
    return NextResponse.json(
      { error: "Could not create evaluation token" },
      { status: 500 }
    );
  }
}
