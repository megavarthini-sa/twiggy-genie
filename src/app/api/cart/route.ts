
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserIdFromRequest } from "@/lib/auth";

export async function GET(request: Request) {
  const userId = getUserIdFromRequest(request);

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          dish: {
            include: { restaurant: true },
          },
        },
      },
    },
  });

  return NextResponse.json({ cart });
}

export async function POST(request: Request) {
  try {
    const userId = getUserIdFromRequest(request);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { dishId, quantity = 1 } = await request.json();

    if (
      typeof dishId !== "string" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return NextResponse.json({ error: "Invalid dish or quantity" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    const dish = await prisma.dish.findUnique({
      where: { id: dishId },
      include: { restaurant: true },
    });

    if (!user || !dish) {
      return NextResponse.json({ error: "User or dish not found" }, { status: 404 });
    }

    if (!dish.restaurant.isOpen) {
      return NextResponse.json({ error: "Restaurant is closed" }, { status: 400 });
    }

    const allergens = user.allergens as string[];
    const containsAllergen = dish.allergens as string[];

    if (containsAllergen.some(a => allergens.some(
      u => u.toLowerCase() === a.toLowerCase()
    ))) {
      return NextResponse.json({ error: "Dish contains your allergen" }, { status: 400 });
    }

    if (
      user.diet === "veg" && dish.vegType !== "veg" ||
      user.diet === "jain" && !dish.jainFriendly ||
      user.diet === "eggetarian" && dish.vegType === "nonveg"
    ) {
      return NextResponse.json({ error: "Dish does not match your diet" }, { status: 400 });
    }

    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    const existing = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, dishId },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, dishId, quantity },
      });
    }

    return NextResponse.json({ message: "Item added to cart" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not update cart" }, { status: 500 });
  }
}
