import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  const restaurantsPath = path.join(process.cwd(), "data", "restaurants.json");
  const dishesPath = path.join(process.cwd(), "data", "dishes.json");

  const restaurants = JSON.parse(
    fs.readFileSync(restaurantsPath, "utf-8")
  );

  const dishes = JSON.parse(
    fs.readFileSync(dishesPath, "utf-8")
  );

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

  console.log("Importing dishes...");

  for (const dish of dishes) {
    await prisma.dish.upsert({
      where: { id: dish.id },
      update: {},
      create: {
        id: dish.id,
        restaurantId: dish.restaurant_id,
        name: dish.name,
        vegType: dish.veg_type,
        jainFriendly: dish.jain_friendly,
        spiceLevel: dish.spice_level,
        allergens: dish.allergens,
        price: dish.price,
        prepMinutes: dish.prep_minutes,
        rating: dish.rating,
      },
    });
  }

  console.log(`Imported ${restaurants.length} restaurants.`);
  console.log(`Imported ${dishes.length} dishes.`);
}

main()
  .catch((error) => {
    console.error("Dataset import failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });