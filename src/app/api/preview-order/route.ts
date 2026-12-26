
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdFromRequest } from "@/lib/auth";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            dish: { include: { restaurant: true } },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let total = 0;

    for (const item of cart.items) {
      const dish = item.dish;

      if (!dish.restaurant.isOpen) {
        return NextResponse.json({ error: `${dish.restaurant.name} is closed` }, { status: 400 });
      }

      const allergens = user.allergens as string[];
      const dishAllergens = dish.allergens as string[];

      if (dishAllergens.some(a => allergens.some(
        u => u.toLowerCase() === a.toLowerCase()
      ))) {
        return NextResponse.json({ error: `Allergen violation: ${dish.name}` }, { status: 400 });
      }

      if (
        user.diet === "veg" && dish.vegType !== "veg" ||
        user.diet === "jain" && !dish.jainFriendly ||
        user.diet === "eggetarian" && dish.vegType === "nonveg"
      ) {
        return NextResponse.json({ error: `Diet violation: ${dish.name}` }, { status: 400 });
      }

      total += dish.price * item.quantity;
    }

    if (total > 2000) {
      return NextResponse.json({
        requiresAdditionalConfirmation: true,
        total,
        message: "Your order exceeds ₹2,000. Please confirm again.",
      }, { status: 200 });
    }

    if (total > user.budget) {
      return NextResponse.json({
        requiresBudgetConfirmation: true,
        total,
        budget: user.budget,
        message: "Your order exceeds your saved budget. Please review it.",
      }, { status: 200 });
    }

    const cartHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(
        cart.items.map(i => ({
          dishId: i.dishId,
          quantity: i.quantity,
          price: i.dish.price,
        }))
      ))
      .digest("hex");

    const confirmation = await prisma.confirmation.create({
      data: {
        userId,
        cartHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });

    return NextResponse.json({
      message: "Review your order and confirm before placing it.",
      items: cart.items.map(i => ({
        dish: i.dish.name,
        restaurant: i.dish.restaurant.name,
        quantity: i.quantity,
        price: i.dish.price,
      })),
      total,
      confirmationId: confirmation.id,
      expiresInSeconds: 300,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Preview failed" }, { status: 500 });
  }
}
