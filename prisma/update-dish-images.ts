import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const imageRules = [
      {
    words: ["chettinad", "chicken", "tandoori", "grill"],
    url: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600",
  },
  {
    words: ["upma", "pongal", "khichdi"],
    url: "https://images.unsplash.com/photo-1547592180-85f173990554?w=600",
  },
  {
    words: ["chilli paneer", "chili paneer", "manchurian"],
    url: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600",
  },
  {
    words: ["dosa", "dosai", "uttapam"],
    url: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600",
  },
  {
    words: ["idli", "idly", "vada", "medu vada", "pongal"],
    url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600",
  },
  {
    words: ["biryani", "biriyani", "pulao"],
    url: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600",
  },
  {
    words: ["rice", "fried rice", "lemon rice", "curd rice"],
    url: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600",
  },
  {
    words: ["pizza"],
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
  },
  {
    words: ["burger"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
  },
  {
    words: ["noodles", "noodle", "chow mein", "manchurian"],
    url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600",
  },
  {
    words: ["pasta", "macaroni"],
    url: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=600",
  },
  {
    words: ["cake", "pastry", "brownie"],
    url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600",
  },
  {
    words: ["ice cream", "kulfi"],
    url: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600",
  },
  {
    words: ["sandwich", "wrap", "roll"],
    url: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600",
  },
  {
    words: ["paneer", "butter masala", "kadai"],
    url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600",
  },
  {
    words: ["parotta", "paratha", "naan", "chapati", "roti"],
    url: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600",
  },
  {
    words: ["samosa", "pakora", "bajji"],
    url: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=600",
  },
];

async function main() {
  let total = 0;

  for (const rule of imageRules) {
    const result = await prisma.dish.updateMany({
      where: {
        OR: rule.words.map((word) => ({
          name: { contains: word },
        })),
      },
      data: { imageUrl: rule.url },
    });

    total += result.count;
    console.log(`Updated ${result.count} dishes.`);
  }

  console.log(`Finished updating ${total} dishes.`);
}

async function checkImages() {
  const dishes = await prisma.dish.findMany({
    take: 15,
    select: {
      name: true,
      imageUrl: true,
    },
  });

  console.log(dishes);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });