
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const city = searchParams.get("city");
    const cuisine = searchParams.get("cuisine");
    const veg = searchParams.get("veg");
    const minRating = Number(searchParams.get("minRating") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 100000);

    const restaurants = await prisma.restaurant.findMany({
      where: {
        ...(city && { city:city }),
        ...(cuisine && { cuisine: { contains: cuisine } }),
        isOpen: true,
        rating: { gte: minRating },
        dishes: {
          some: {
            price: { lte: maxPrice },
            ...(veg === "true" && { vegType: "veg" }),
          },
        },
      },
      include: {
        dishes: true,
      },
      orderBy: {
        rating: "desc",
      },
    });

    return NextResponse.json({ restaurants });
  } catch (error) {
    console.error("Restaurant search error:", error);
    return NextResponse.json(
      { error: "Could not search restaurants" },
      { status: 500 }
    );
  }
}
