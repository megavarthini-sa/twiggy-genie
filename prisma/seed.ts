import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

function getDishImage(dishName: string): string {
  const name = dishName.toLowerCase();

  if (name.includes("dosa"))
    return "https://unsplash.com";
  if (name.includes("idli") || name.includes("vada"))
    return "https://unsplash.com";
  if (name.includes("biryani") || name.includes("pulao"))
    return "https://unsplash.com";
  if (name.includes("paneer"))
    return "https://unsplash.com";
  if (name.includes("chicken") || name.includes("tikka") || name.includes("kebab"))
    return "https://unsplash.com";
  if (name.includes("naan") || name.includes("roti") || name.includes("paratha"))
    return "https://unsplash.com";
  if (name.includes("pizza"))
    return "https://unsplash.com";
  if (name.includes("burger"))
    return "https://unsplash.com";
  if (name.includes("pasta") || name.includes("noodles"))
    return "https://unsplash.com";
  if (name.includes("fried rice") || name.includes("rice"))
    return "https://unsplash.com";
  if (name.includes("curry") || name.includes("masala") || name.includes("dal"))
    return "https://unsplash.com";
  if (name.includes("cake") || name.includes("brownie") || name.includes("gulab") || name.includes("sweet") || name.includes("dessert"))
    return "https://unsplash.com";
  if (name.includes("coffee") || name.includes("tea") || name.includes("chai") || name.includes("juice") || name.includes("shake"))
    return "https://unsplash.com";

  const fallbacks = [
    "https://unsplash.com",
    "https://unsplash.com",
    "https://unsplash.com",
    "https://unsplash.com",
  ];
  return fallbacks[dishName.length % fallbacks.length];
}

async function main() {
  const restaurantsPath = path.join(process.cwd(), "data", "restaurants.json");
  const dishesPath = path.join(process.cwd(), "data", "dishes.json");

  const restaurants = JSON.parse(fs.readFileSync(restaurantsPath, "utf-8"));
  const dishes = JSON.parse(fs.readFileSync(dishesPath, "utf-8"));

  console.log("Importing restaurants...");
  for (const restaurant of restaurants) {
    await prisma.restaurant.upsert({
      where: { id: restaurant.id },
      update: {},
      create: {
        id: restaurant.id,
        name: restaurant.name,
        city: restaurant.city,
        cuisine: restaurant.cuisine,
        description: restaurant.description,
        lat: restaurant.lat,
        lng: restaurant.lng,
        rating: restaurant.rating,
        openHours: restaurant.open_hours,
        isOpen: restaurant.is_open,
        priceBand: restaurant.price_band,
      },
    });
  }

  console.log("Updating dishes with imageUrl...");
  for (let i = 0; i < dishes.length; i++) {
    const dish = dishes[i];
    const imageUrl = getDishImage(dish.name);

    await prisma.dish.upsert({
      where: { id: dish.id },
      update: { imageUrl },
      create: {
        id: dish.id,
        restaurantId: dish.restaurant_id,
        name: dish.name,
        imageUrl,
        vegType: dish.veg_type,
        jainFriendly: dish.jain_friendly,
        spiceLevel: dish.spice_level,
        allergens: dish.allergens,
        price: dish.price,
        prepMinutes: dish.prep_minutes,
        rating: dish.rating,
      },
    });

    if ((i + 1) % 100 === 0 || i + 1 === dishes.length) {
      console.log(`Processed ${i + 1} / ${dishes.length} dishes`);
    }
  }

  console.log("Done! All dishes now have image URLs.");
}

main()
  .catch((error) => {
    console.error("Dataset import failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
