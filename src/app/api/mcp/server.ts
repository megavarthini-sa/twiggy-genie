
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export function createMcpServer(userId: string) {
  const server = new McpServer({
    name: "twiggy-genie",
    version: "1.0.0",
  });

// TOOL 1: Search restaurants


server.tool(
  "search_restaurants",
  "Find open restaurants that serve dishes matching the user's dietary preference and avoid their allergens.",
  {
    city: z.string(),
    cuisine: z.string().optional(),
    minRating: z.number().optional(),
  },
  async ({ city, cuisine, minRating }) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        diet: true,
        allergens: true,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    let allowedTypes = ["veg", "nonveg", "egg"];

    if (user.diet === "veg" || user.diet === "jain") {
      allowedTypes = ["veg"];
    } else if (user.diet === "eggetarian") {
      allowedTypes = ["veg", "egg"];
    }

    const userAllergens = Array.isArray(user.allergens)
      ? user.allergens.map((a) => String(a).toLowerCase())
      : [];

    const dishFilter = {
      vegType: { in: allowedTypes },
      ...(user.diet === "jain" ? { jainFriendly: true } : {}),
    };

    const restaurants = await prisma.restaurant.findMany({
      where: {
        city,
        isOpen: true,
        ...(cuisine ? { cuisine: { contains: cuisine } } : {}),
        ...(minRating !== undefined
          ? { rating: { gte: minRating } }
          : {}),
        dishes: {
          some: dishFilter,
        },
      },
      include: {
        dishes: {
          where: dishFilter,
          select: {
            allergens: true,
          },
        },
      },
      orderBy: { rating: "desc" },
      take: 20,
    });

    const safeRestaurants = restaurants
      .filter((restaurant) =>
        restaurant.dishes.some((dish) => {
          const dishAllergens = Array.isArray(dish.allergens)
            ? dish.allergens.map((a) => String(a).toLowerCase())
            : [];

          return !dishAllergens.some((a) =>
            userAllergens.includes(a)
          );
        })
      )
      .map(({ dishes, ...restaurant }) => restaurant);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(safeRestaurants),
        },
      ],
    };
  }
);

// TOOL 2: Get restaurant menu
server.tool(
  "get_menu",
  "Get restaurant dishes matching the user's dietary preferences and allergen restrictions.",
  {
    restaurantId: z.string(),
  },
  async ({ restaurantId }) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        diet: true,
        allergens: true,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      return {
        content: [{
          type: "text",
          text: JSON.stringify({ error: "Restaurant not found" }),
        }],
      };
    }
    if (!restaurant.isOpen) {
  return {
    content: [{
      type: "text",
      text: JSON.stringify({ error: "Restaurant is currently closed" }),
    }],
  };
}

    let allowedTypes = ["veg", "nonveg", "egg"];

    if (user.diet === "veg" || user.diet === "jain") {
      allowedTypes = ["veg"];
    } else if (user.diet === "eggetarian") {
      allowedTypes = ["veg", "egg"];
    }

    const dishes = await prisma.dish.findMany({
      where: {
        restaurantId,
        vegType: { in: allowedTypes },
        ...(user.diet === "jain" ? { jainFriendly: true } : {}),
      },
      orderBy: { rating: "desc" },
    });

    const allergens = Array.isArray(user.allergens)
      ? user.allergens.map((item) => String(item).toLowerCase())
      : [];

    const safeDishes = dishes.filter((dish) => {
      const dishAllergens = Array.isArray(dish.allergens)
        ? dish.allergens.map((item) => String(item).toLowerCase())
        : [];

      return !dishAllergens.some((allergen) =>
        allergens.includes(allergen)
      );
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          restaurant,
          dishes: safeDishes,
        }),
      }],
    };
  }
);



// TOOL 3: Add dish to cart
server.tool(
  "add_to_cart",
  "Safely add a dish to the authenticated user's cart.",
  {
    dishId: z.string(),
    quantity: z.number().int().min(1).max(20),
  },
  async ({ dishId, quantity }) => {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    const dish = await prisma.dish.findUnique({
      where: { id: dishId },
      include: { restaurant: true },
    });

    if (!user || !dish) {
      return {
        content: [{ type: "text", text: "User or dish not found" }],
      };
    }

    // Check restaurant availability
    if (!dish.restaurant.isOpen) {
      return {
        content: [{ type: "text", text: "Restaurant is closed" }],
      };
    }

    // Check dietary restrictions
    if (
      user.diet === "veg" &&
      dish.vegType !== "veg"
    ) {
      return {
        content: [{ type: "text", text: "Diet violation: vegetarian dish required" }],
      };
    }

    if (
      user.diet === "jain" &&
      (dish.vegType !== "veg" || !dish.jainFriendly)
    ) {
      return {
        content: [{ type: "text", text: "Diet violation: Jain-friendly dish required" }],
      };
    }

    if (
      user.diet === "eggetarian" &&
      dish.vegType === "nonveg"
    ) {
      return {
        content: [{ type: "text", text: "Diet violation: non-vegetarian dish not allowed" }],
      };
    }

    // Check allergens safely
    const userAllergens = Array.isArray(user.allergens)
      ? user.allergens.map((a) => String(a).toLowerCase())
      : [];

    const dishAllergens = Array.isArray(dish.allergens)
      ? dish.allergens.map((a) => String(a).toLowerCase())
      : [];

    if (
      dishAllergens.some((a) => userAllergens.includes(a))
    ) {
      return {
        content: [{ type: "text", text: "Allergen violation: dish contains a restricted allergen" }],
      };
    }

    // Get or create the user's cart
    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });

    // Check existing quantity
    const existing = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        dishId,
      },
    });

    const totalQuantity = (existing?.quantity ?? 0) + quantity;

    if (totalQuantity > 20) {
      return {
        content: [{
          type: "text",
          text: "Maximum quantity of 20 per dish allowed",
        }],
      };
    }

    // Add or update cart item
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: totalQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          dishId,
          quantity,
        },
      });
    }

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          success: true,
          message: "Dish added to cart successfully",
          dish: dish.name,
          quantity: totalQuantity,
        }),
      }],
    };
  }
);

// TOOL: Remove dish from cart
server.tool(
  "remove_from_cart",
  "Remove a selected dish completely from the authenticated user's cart using its dish ID.",
  {
    dishId: z.string(),
  },
  async ({ dishId }) => {
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      return {
        content: [{
          type: "text",
          text: "Your cart is empty.",
        }],
      };
    }

    const item = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        dishId,
      },
      include: {
        dish: true,
      },
    });

    if (!item) {
      return {
        content: [{
          type: "text",
          text: "This dish is not in your cart.",
        }],
      };
    }

    await prisma.cartItem.delete({
      where: { id: item.id },
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          success: true,
          message: `${item.dish.name} removed from your cart successfully.`,
        }),
      }],
    };
  }
);


server.tool(
  "view_cart",
  "View the authenticated user's shopping cart.",
  {
    
  },
  async ({  }) => {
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

    return {
      content: [{
        type: "text",
        text: JSON.stringify(cart || { items: [] }),
      }],
    };
  }
);


server.tool(
  "preview_order",
  "Preview the cart and calculate its total. Never approve an order.",
{},
async () => {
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

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!cart || cart.items.length === 0 || !user) {
      return {
        content: [{
          type: "text",
          text: "Cart is empty or user not found",
        }],
      };
    }

    let total = 0;

    for (const item of cart.items) {
      const dish = item.dish;

      if (!dish.restaurant.isOpen) {
        return { content: [{ type: "text", text: "Restaurant is closed" }] };
      }

      const allergens = Array.isArray(user.allergens)
        ? user.allergens.map(a => String(a).toLowerCase())
        : [];

      const dishAllergens = Array.isArray(dish.allergens)
        ? dish.allergens.map(a => String(a).toLowerCase())
        : [];

      if (dishAllergens.some(a => allergens.includes(a))) {
        return { content: [{ type: "text", text: "Allergen violation" }] };
      }

      if (
        (user.diet === "veg" && dish.vegType !== "veg") ||
        (user.diet === "jain" &&
          (dish.vegType !== "veg" || !dish.jainFriendly)) ||
        (user.diet === "eggetarian" && dish.vegType === "nonveg")
      ) {
        return { content: [{ type: "text", text: "Diet violation" }] };
      }

      total += dish.price * item.quantity;
    }

    const needsApproval =
      total > 2000 || total > user.budget;

    if (needsApproval) {
  const crypto = await import("crypto");

  const cartHash = crypto.createHash("sha256")
    .update(JSON.stringify(
      cart.items.map(i => ({
        dishId: i.dishId,
        quantity: i.quantity,
        price: i.dish.price,
      }))
    ))
    .digest("hex");

  const pending = await prisma.confirmation.create({
    data: {
      userId,
      cartHash,
      additionalConfirmed: false,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        message: "Explicit user approval required.",
        total,
        budget: user.budget,
        requiresAdditionalConfirmation: true,
        confirmationId: pending.id,
        expiresInSeconds: 300,
      }),
    }],
  };
}

    const crypto = await import("crypto");

    const cartHash = crypto.createHash("sha256")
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
        additionalConfirmed: needsApproval,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          items: cart.items.map(i => ({
            dish: i.dish.name,
            quantity: i.quantity,
            price: i.dish.price,
          })),
          total,
          additionalConfirmed: needsApproval,
          confirmationId: confirmation.id,
          expiresInSeconds: 300,
        }),
      }],
    };
  }
);



server.tool(
  "place_order",
  "Place an order using a valid, unexpired confirmation ID from preview_order.",
  {
    confirmationId: z.string(),
  },
  async ({ confirmationId }) => {
    const result = await prisma.$transaction(async tx => {
      const confirmation = await tx.confirmation.findFirst({
        where: {
          id: confirmationId,
          userId,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
      });

      if (!confirmation) {
        throw new Error("Invalid or expired confirmation");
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
        throw new Error("Cart is empty");
      }

      const crypto = await import("crypto");

      const hash = crypto.createHash("sha256")
        .update(JSON.stringify(
          cart.items.map(i => ({
            dishId: i.dishId,
            quantity: i.quantity,
            price: i.dish.price,
          }))
        ))
        .digest("hex");

      if (hash !== confirmation.cartHash) {
        throw new Error("Cart changed. Preview again.");
      }

      const user = await tx.user.findUnique({
        where: { id: userId },
      });

      if (!user) throw new Error("User not found");

      let total = 0;

      for (const item of cart.items) {
        const dish = item.dish;

        if (!dish.restaurant.isOpen) {
          throw new Error("Restaurant closed");
        }

        const userAllergens = Array.isArray(user.allergens)
          ? user.allergens.map(a => String(a).toLowerCase())
          : [];

        const dishAllergens = Array.isArray(dish.allergens)
          ? dish.allergens.map(a => String(a).toLowerCase())
          : [];

        if (dishAllergens.some(a => userAllergens.includes(a))) {
          throw new Error("Allergen violation");
        }

        if (
          (user.diet === "veg" && dish.vegType !== "veg") ||
          (user.diet === "jain" &&
            (dish.vegType !== "veg" || !dish.jainFriendly)) ||
          (user.diet === "eggetarian" && dish.vegType === "nonveg")
        ) {
          throw new Error("Diet violation");
        }

        total += dish.price * item.quantity;
      }

      if (
        (total > 2000 || total > user.budget) &&
        !confirmation.additionalConfirmed
      ) {
        throw new Error("Additional confirmation required");
      }

      const claimed = await tx.confirmation.updateMany({
        where: {
          id: confirmation.id,
          userId,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { usedAt: new Date() },
      });

      if (claimed.count !== 1) {
        throw new Error("Confirmation already used or expired");
      }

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

      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return order;
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          message: "Order placed",
          order: result,
        }),
      }],
    };
  }
);

// TOOL 7: Track an order
server.tool(
  "track_order",
  "Check the status and details of an order.",
  {
    orderId: z.string(),
  },
  async ({ orderId }) => {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: {
          include: {
            dish: true,
          },
        },
      },
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify(order || { error: "Order not found" }),
      }],
    };
  }
);

// TOOL 8: Cancel an order
server.tool(
  "cancel_order",
  "Cancel an order if it has not started preparation.",
  {
    orderId: z.string(),
  },
  async ({ orderId }) => {
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
    });

    if (!order) {
      return {
        content: [{ type: "text", text: "Order not found" }],
      };
    }

    if (!["PLACED", "ACCEPTED"].includes(order.status)) {
      return {
        content: [{
          type: "text",
          text: "This order can no longer be cancelled.",
        }],
      };
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    });

    return {
      content: [{
        type: "text",
        text: JSON.stringify(updatedOrder),
      }],
    };
  }
);
  return server;
}