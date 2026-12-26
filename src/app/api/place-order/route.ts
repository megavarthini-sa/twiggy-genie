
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

    const { confirmationId } = await request.json();

    if (typeof confirmationId !== "string") {
      return NextResponse.json({ error: "Confirmation ID required" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const confirmation = await tx.confirmation.findFirst({
        where: {
          id: confirmationId,
          userId,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
      });

      if (!confirmation) {
        throw new Error("INVALID_CONFIRMATION");
      }

      const cart = await tx.cart.findUnique({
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
        throw new Error("EMPTY_CART");
      }

      const cartHash = crypto.createHash("sha256")
        .update(JSON.stringify(
          cart.items.map(i => ({
            dishId: i.dishId,
            quantity: i.quantity,
            price: i.dish.price,
          }))
        ))
        .digest("hex");

      if (cartHash !== confirmation.cartHash) {
        throw new Error("CART_CHANGED");
      }

      const user = await tx.user.findUnique({ where: { id: userId } });

      if (!user) throw new Error("USER_NOT_FOUND");

      let total = 0;

      for (const item of cart.items) {
        const dish = item.dish;

        if (!dish.restaurant.isOpen) throw new Error("RESTAURANT_CLOSED");

        const allergens = user.allergens as string[];
        const dishAllergens = dish.allergens as string[];

        if (dishAllergens.some(a => allergens.some(
          u => u.toLowerCase() === a.toLowerCase()
        ))) throw new Error("ALLERGEN_VIOLATION");

        if (
          user.diet === "veg" && dish.vegType !== "veg" ||
          user.diet === "jain" && !dish.jainFriendly ||
          user.diet === "eggetarian" && dish.vegType === "nonveg"
        ) throw new Error("DIET_VIOLATION");

        total += dish.price * item.quantity;
      }

      if (total > 2000) throw new Error("ADDITIONAL_CONFIRMATION_REQUIRED");
      if (total > user.budget) throw new Error("BUDGET_CONFIRMATION_REQUIRED");

      const order = await tx.order.create({
        data: {
          userId,
          total,
          items: {
            create: cart.items.map(i => ({
              dishId: i.dishId,
              quantity: i.quantity,
              price: i.dish.price,
            })),
          },
        },
      });

      await tx.confirmation.update({
        where: { id: confirmation.id },
        data: { usedAt: new Date() },
      });

      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return order;
    });

    return NextResponse.json({
      message: "Order placed successfully",
      order: result,
    }, { status: 201 });

  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    const errors: Record<string, string> = {
      INVALID_CONFIRMATION: "Invalid, expired, or already used confirmation ID",
      EMPTY_CART: "Your cart is empty",
      CART_CHANGED: "Your cart changed. Please preview again.",
      USER_NOT_FOUND: "User not found",
      RESTAURANT_CLOSED: "Restaurant is closed",
      ALLERGEN_VIOLATION: "Your order contains an allergen",
      DIET_VIOLATION: "Your order violates your diet",
      ADDITIONAL_CONFIRMATION_REQUIRED: "Order exceeds ₹2,000. Additional confirmation required.",
      BUDGET_CONFIRMATION_REQUIRED: "Order exceeds your saved budget. Review and confirm again.",
    };

    return NextResponse.json({
      error: errors[message] || "Could not place order",
    }, {
      status: message in errors ? 400 : 500,
    });
  }
}
