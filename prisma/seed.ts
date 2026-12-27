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

  for (let i = 0; i < dishes.length; i += 100) {
  const batch = dishes.slice(i, i + 100);

  await prisma.dish.createMany({
    data: batch.map((dish:any) => ({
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
    })),
    skipDuplicates: true,
  });

  console.log(`Imported ${Math.min(i + 100, dishes.length)} / ${dishes.length} dishes`);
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