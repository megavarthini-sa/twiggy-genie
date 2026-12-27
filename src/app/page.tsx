
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  text: string;
};

type CartItem = {
  id: string;
  quantity: number;
  dish: {
    name: string;
    price: number;
    restaurant?: { name: string };
  };
};
type Dish = {
  id: string;
  name: string;
  imageUrl: string | null;
  price: number;
  vegType: string;
  spiceLevel: number;
  rating: number;
  prepMinutes: number;
  restaurant: {
    name: string;
    cuisine: string;
  };
};

const moods = [
  "🌧️ Rainy evening in Chennai",
  "🥞 Light breakfast under ₹150",
  "🌶️ Spicy Sunday feast",
];

const categories = [
  "All",
  "South Indian",
  "Biryani",
  "North Indian",
  "Chinese",
  "Healthy",
  "Desserts",
];

function makeFoodCardSvg(bg: string, emoji: string, label: string) {
  const svg = `<svg xmlns="http://w3.org" width="600" height="360" viewBox="0 0 600 360">
    <rect width="600" height="360" fill="${bg}"/>
    <circle cx="300" cy="155" r="88" fill="#ffffff" fill-opacity="0.7"/>
    <text x="300" y="175" font-size="84" text-anchor="middle">${emoji}</text>
    <text x="300" y="295" font-family="sans-serif" font-size="24" font-weight="bold" fill="#315B5B" text-anchor="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}


const fallbackDishImages = [
  { words: ["dosa", "dosai", "uttapam"], url: makeFoodCardSvg("#FDE4CF", "🥞", "Crispy South Indian Dosa") },
  { words: ["idli", "idly", "vada", "vadai", "upma", "pongal"], url: makeFoodCardSvg("#FBF8CC", "🍛", "Steamed Tiffin Special") },
  { words: ["biryani", "biriyani", "pulao", "khichdi"], url: makeFoodCardSvg("#FFCFD2", "🍲", "Aromatic Dum Biryani") },
  { words: ["rice", "lemon rice", "jeera rice", "fried rice"], url: makeFoodCardSvg("#F1C0E8", "🍚", "Flavorful Rice Bowl") },
  { words: ["chicken", "chettinad", "kung pao", "rogan josh", "mutton"], url: makeFoodCardSvg("#FDE4CF", "🍗", "Spiced Meat Delicacy") },
  { words: ["fish", "prawn", "crab", "coastal"], url: makeFoodCardSvg("#CFBAF0", "🦐", "Coastal Seafood Special") },
  { words: ["paneer", "manchurian", "chilli"], url: makeFoodCardSvg("#B9FBC0", "🧀", "Rich Paneer & Veg") },
  { words: ["dal", "makhani", "bhaji", "pav bhaji", "curry", "masala"], url: makeFoodCardSvg("#FBF8CC", "🥘", "Signature Curry & Masala") },
  { words: ["noodle", "noodles", "hakka", "chow mein"], url: makeFoodCardSvg("#A3C4F3", "🍜", "Wok-Tossed Noodles") },
  { words: ["vada pav", "dabeli", "burger", "roll", "kathi"], url: makeFoodCardSvg("#FFCFD2", "🌯", "Street Roll & Bite") },
  { words: ["pani puri", "bhel", "chaat", "samosa", "pakora"], url: makeFoodCardSvg("#FDE4CF", "🥟", "Tangy Indian Chaat") },
  { words: ["paratha", "bhature", "chole", "naan", "roti", "parotta"], url: makeFoodCardSvg("#FBF8CC", "🫓", "Fresh Indian Breads") },
  { words: ["salad", "quinoa", "sprouts", "bowl", "thali"], url: makeFoodCardSvg("#B9FBC0", "🥗", "Wholesome Healthy Bowl") },
  { words: ["pizza", "pasta", "macaroni"], url: makeFoodCardSvg("#FFCFD2", "🍕", "Cheesy Italian Treat") },
  { words: ["brownie", "cake", "pastry", "gulab", "jamun", "rasmalai", "chikki", "custard", "sweet", "dessert", "ice cream", "kulfi"], url: makeFoodCardSvg("#F1C0E8", "🍨", "Sweet Dessert Delight") },
];

function getDishImage(dish: Dish) {
  const name = dish.name.toLowerCase();

  const match = fallbackDishImages.find((rule) =>
    rule.words.some((word) => name.includes(word))
  );

  if (match) return match.url;

  return makeFoodCardSvg("#E9E5F2", "🍽️", dish.restaurant?.cuisine || "Chef's Special");
}


export default function Home() {
  const router = useRouter();

  const [chatOpen, setChatOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [craving, setCraving] = useState("");
  const [showAllDishes, setShowAllDishes] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Vanakkam! 🌸 I'm Twiggy Genie. What delicious food are you craving today?",
    },
  ]);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
const [dishesLoading, setDishesLoading] = useState(true);
const [selectedCategory, setSelectedCategory] = useState("All");
const [addingDishId, setAddingDishId] = useState("");
  const [loading, setLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [error, setError] = useState("");

  const total = cartItems.reduce(
    (sum, item) => sum + item.dish.price * item.quantity,
    0
  );

  async function refreshCart() {
    const token = sessionStorage.getItem("twiggyToken");
    if (!token) return;

    setCartLoading(true);

    try {
      const response = await fetch("/api/cart", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      const data = await response.json();
      setCartItems(data.cart?.items ?? []);
    } catch {
      setError("Couldn't refresh your cart.");
    } finally {
      setCartLoading(false);
    }
  }
  async function loadDishes() {
  setDishesLoading(true);

  try {
    let city = "Chennai";

    const savedUser = sessionStorage.getItem("twiggyUser");

    if (savedUser) {
      try {
        city = JSON.parse(savedUser).city || "Chennai";
      } catch {
        city = "Chennai";
      }
    }

    const response = await fetch(
      `/api/restaurants?city=${encodeURIComponent(city)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not load dishes.");
    }

    const allDishes: Dish[] = (data.restaurants ?? []).flatMap(
      (restaurant: any) =>
        restaurant.dishes.map((dish: any) => ({
          ...dish,
          restaurant: {
            name: restaurant.name,
            cuisine: restaurant.cuisine,
          },
        }))
    );

    setDishes(allDishes);
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Could not load dishes."
    );
  } finally {
    setDishesLoading(false);
  }
}
async function addDishToCart(dishId: string) {
  const token = sessionStorage.getItem("twiggyToken");

  if (!token) {
    router.push("/login");
    return;
  }

  setAddingDishId(dishId);
  setError("");

  try {
    const response = await fetch("/api/cart", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ dishId, quantity: 1 }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not add dish.");
    }

    await refreshCart();
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Could not add dish."
    );
  } finally {
    setAddingDishId("");
  }
}

 useEffect(() => {
  if (!sessionStorage.getItem("twiggyToken")) {
    router.push("/login");
    return;
  }

  refreshCart();
  loadDishes();
}, [router]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const token = sessionStorage.getItem("twiggyToken");

    if (!token) {
      router.push("/login");
      return;
    }

    setMessages((previous) => [
      ...previous,
      { role: "user", text: trimmed },
    ]);

    setMessage("");
    setCraving("");
    setChatOpen(true);
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to contact Twiggy.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: data.reply },
      ]);

      await refreshCart();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleChatSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendMessage(message);
  }

  return (
    <main className="min-h-screen bg-[#FDF6F3] text-[#292638]">

      {/* NAVIGATION */}
      <nav className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#EEDAD4] bg-[#FFFDFB]/95 px-5 py-4 backdrop-blur-xl md:px-12">
        <h1 className="text-xl font-bold text-[#315B5B] md:text-2xl">
          🌿 Twiggy Genie ✨
        </h1>

        <div className="hidden items-center gap-7 text-sm md:flex">
          <a href="#" className="text-[#C6532D]">Home</a>
          <a href="#explore" className="hover:text-[#C6532D]">Explore</a>
          <a href="#banana-leaf" className="hover:text-[#C6532D]">Meal Builder</a>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setChatOpen(true)}
            className="rounded-full bg-[#C6532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A94324]"
          >
            Chat with Twiggy ✨
          </button>

          <button
            onClick={() => {
              refreshCart();
              setCartOpen(true);
            }}
            className="rounded-full border border-[#EEDAD4] bg-white px-4 py-2 text-sm font-semibold"
          >
            🛒 {cartItems.length}
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="grid items-center gap-8 px-6 py-12 md:grid-cols-2 md:px-16 md:py-16">
        <div>
          <p className="mb-4 text-sm font-bold tracking-widest text-[#C6532D]">
            A LITTLE MAGIC IN EVERY MEAL ✨
          </p>

          <h2 className="text-4xl font-bold leading-tight text-[#315B5B] md:text-6xl">
            Your cravings,
            <br />
            our little <span className="text-[#C6532D]">magic.</span>
          </h2>

          <p className="mt-5 max-w-lg leading-7 text-[#71636B]">
            Discover delicious food and amazing restaurants around
            Chennai with your own magical food companion.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(`Find food for me: ${craving}`);
            }}
            className="mt-7 flex rounded-full border border-[#EEDAD4] bg-[#FFFDFB] p-2 shadow-sm focus-within:border-[#C6532D]"
          >
            <input
              value={craving}
              onChange={(e) => setCraving(e.target.value)}
              placeholder="Search restaurants, dishes..."
              className="min-w-0 flex-1 bg-transparent px-4 outline-none"
            />
            <button className="rounded-full bg-[#C6532D] px-6 py-3 font-semibold text-white">
              Search →
            </button>
          </form>
        </div>

              <div className="overflow-hidden rounded-[30px] border border-[#EEDAD4] shadow-lg">
          <img
            src={makeFoodCardSvg("#FDE4CF", "🌿✨", "Twiggy Genie · Chennai Food Magic")}
            alt="Twiggy Genie Special"
            className="h-[300px] w-full object-cover md:h-[380px]"
          />
        </div>



      </section>

      {/* GENIE'S CRAVING STRIP */}
      <section className="mx-5 rounded-3xl border border-[#EEDAF0] bg-[#E9E5F2] p-5 shadow-sm md:mx-12 md:p-7">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-[#594B69] md:text-2xl">
            ✨ The Genie's Craving Strip
          </h2>
          <p className="mt-1 text-sm text-[#71647A]">
            Tell Twiggy your mood. Let the food magic begin!
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {moods.map((mood) => (
            <button
              key={mood}
              onClick={() => sendMessage(mood)}
              className="rounded-full border border-[#D8CDE4] bg-[#FFFDFB] px-5 py-3 text-sm shadow-sm transition hover:border-[#C6532D] hover:shadow-md"
            >
              {mood}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(craving);
          }}
          className="mt-4 flex gap-2 rounded-full border border-[#EEDAD4] bg-[#FFFDFB] p-2"
        >
          <input
            value={craving}
            onChange={(e) => setCraving(e.target.value)}
            placeholder="Or tell Twiggy exactly what you're craving..."
            className="min-w-0 flex-1 bg-transparent px-4 outline-none"
          />
          <button className="rounded-full bg-[#C6532D] px-5 py-3 text-white">
            ➤
          </button>
        </form>
      </section>

      {/* MAGIC BANANA LEAF */}
      <section id="banana-leaf" className="px-5 py-10 md:px-12">
        <div className="rounded-3xl border border-[#D7E3D3] bg-[#E7F0E4] p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#315B5B]">
                🍃 Your Magic Banana Leaf
              </h2>
              <p className="mt-2 text-sm text-[#58715D]">
                Your selected meal, all in one place.
              </p>
            </div>

            <button
              onClick={() => setCartOpen(true)}
              className="rounded-full bg-[#C6532D] px-5 py-3 font-semibold text-white"
            >
              View Cart →
            </button>
          </div>

          {cartItems.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-white/80 p-5 text-sm text-[#58715D]">
              Your banana leaf is waiting! Ask Twiggy for a meal
              recommendation or add dishes to your cart.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white bg-white/90 p-4"
                >
                  <p className="font-semibold">{item.dish.name}</p>
                  <p className="mt-1 text-sm text-[#71636B]">
                    Quantity: {item.quantity}
                  </p>
                  <p className="mt-2 font-bold text-[#315B5B]">
                    ₹{item.dish.price * item.quantity}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-5 font-bold text-[#315B5B]">
            Meal total: ₹{total}
          </p>
        </div>
      </section>

      {/* EXPLORE */}
      <section id="explore" className="px-5 py-8 md:px-12">
        <h2 className="mb-5 text-2xl font-bold text-[#315B5B] md:text-3xl">
          Explore by craving 🌸
        </h2>

        <div className="flex flex-wrap gap-3">
  {categories.map((category) => (
    <button
      key={category}
      onClick={() => {
  setSelectedCategory(category);
  setShowAllDishes(false);
}}
      className={`rounded-full border px-5 py-3 text-sm transition hover:border-[#C6532D] ${
        selectedCategory === category
          ? "border-[#315B5B] bg-[#315B5B] text-white"
          : "border-[#EEDAD4] bg-[#FFFDFB]"
      }`}
    >
      {category}
    </button>
  ))}
</div>
<div className="mt-8">
  <div className="mb-5 flex items-center justify-between">
    <div>
      <h3 className="text-2xl font-bold text-[#315B5B]">
        Popular Dishes 🍽️
      </h3>
      <p className="mt-1 text-sm text-[#71636B]">
        Delicious food from restaurants near you.
      </p>
    </div>
    <span className="text-sm text-[#71636B]">
      {dishes.length} dishes
    </span>
  </div>

  
{dishesLoading ? (
  <p>Loading dishes...</p>
) : (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {dishes
      .filter(
        (dish) =>
          selectedCategory === "All" ||
          dish.restaurant.cuisine.toLowerCase().includes(
            selectedCategory.toLowerCase()
          ) ||
          dish.name.toLowerCase().includes(
            selectedCategory.toLowerCase()
          )
      )
      .slice(0, showAllDishes ? 10000 : 8)
      .map((dish) => (
        <article key={dish.id} className="food-card overflow-hidden">
          
<div className="h-36 overflow-hidden bg-[#E9E5F2]">
  <img
    src={getDishImage(dish)}
    alt={dish.name}
    className="h-full w-full object-cover"
  />
</div>


          <div className="p-4">
            <div className="flex justify-between gap-2">
              <h4 className="font-bold text-[#315B5B]">
                {dish.name}
              </h4>
              <span className="font-bold">₹{dish.price}</span>
            </div>

            <p className="mt-1 text-xs text-[#71636B]">
              {dish.restaurant.name}
            </p>

            <p className="mt-2 text-xs text-[#71636B]">
              ⭐ {dish.rating.toFixed(1)} · {dish.prepMinutes} min
            </p>

            <button
              onClick={() => addDishToCart(dish.id)}
              disabled={addingDishId === dish.id}
              className="mt-4 w-full rounded-full bg-[#C6532D] py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {addingDishId === dish.id ? "Adding..." : "Add to Cart +"}
            </button>
          </div>
        </article>
      ))}
  </div>
)}

</div>
<div className="mt-6 text-center">
  <button
    onClick={() => setShowAllDishes(!showAllDishes)}
    className="rounded-full border border-[#C6532D] px-7 py-3 font-semibold text-[#C6532D] hover:bg-[#C6532D] hover:text-white"
  >
    {showAllDishes ? "Show Less ↑" : "View All Dishes →"}
  </button>
</div>
        <div className="mt-7 rounded-3xl border border-[#EEDAD4] bg-[#FFFDFB] p-6">
          <h3 className="font-bold text-[#315B5B]">
            Not sure what to eat?
          </h3>
          <p className="mt-2 text-sm text-[#71636B]">
            Chat with Twiggy to discover restaurants and dishes
            that match your budget and food preferences.
          </p>
          <button
            onClick={() => setChatOpen(true)}
            className="mt-4 rounded-full bg-[#C6532D] px-6 py-3 font-semibold text-white"
          >
            Meet your Genie ✨
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-10 bg-[#315B5B] px-6 py-9 text-center text-white">
        <h2 className="text-2xl font-bold">Twiggy Genie ✨</h2>
        <p className="mt-2 text-sm text-[#E0EFEB]">
          A little South Indian soul, a lot of magic ♡
        </p>
        <p className="mt-5 text-xs text-[#D0DFD8]">
          Dietary friendly · Safe ordering · Order tracking
        </p>
      </footer>

      {/* CHAT PANEL */}
      {chatOpen && (
        <div className="fixed bottom-5 right-4 z-50 flex h-[min(620px,85vh)] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-[#EEDAD4] bg-[#FFFDFB] shadow-2xl md:bottom-7 md:right-7">
          <div className="flex items-center justify-between bg-[#315B5B] p-5 text-white">
            <div>
              <h3 className="font-bold">🌿 Twiggy Genie ✨</h3>
              <p className="text-xs text-[#E0EFEB]">
                Your magical food companion
              </p>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="text-xl"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-[#FDF6F3] p-4">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-2xl p-3 text-sm leading-6 ${
                    item.role === "user"
                      ? "bg-[#F6DCCB] text-[#513A30]"
                      : "bg-[#E9E5F2] text-[#40384B]"
                  }`}
                >
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="rounded-2xl bg-[#E9E5F2] p-3 text-sm">
                Twiggy is finding some magic for you... ✨
              </div>
            )}
          </div>

          {error && (
            <p className="bg-[#FFF1EC] px-4 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <form
            onSubmit={handleChatSubmit}
            className="flex gap-2 border-t border-[#EEDAD4] bg-white p-3"
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask Twiggy anything..."
              className="min-w-0 flex-1 rounded-full border border-[#EEDAD4] px-4 py-3 text-sm outline-none focus:border-[#C6532D]"
            />
            <button
              disabled={loading || !message.trim()}
              className="rounded-full bg-[#C6532D] px-5 text-white disabled:opacity-50"
            >
              ➤
            </button>
          </form>
        </div>
      )}

      {/* SLIDE-OVER CART */}
      {cartOpen && (
        <div className="fixed inset-0 z-[60]">
          <button
            aria-label="Close cart"
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-[#292638]/40"
          />

          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-[#EEDAD4] bg-[#FFFDFB] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EEDAD4] p-6">
              <div>
                <h2 className="text-xl font-bold text-[#315B5B]">
                  Your Shopping Cart 🛒
                </h2>
                <p className="mt-1 text-xs text-[#71636B]">
                  Your delicious selections
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="text-xl"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {cartLoading ? (
                <p className="text-sm text-[#71636B]">Loading cart...</p>
              ) : cartItems.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-4xl">🍃</p>
                  <p className="mt-4 font-semibold">
                    Your cart is waiting!
                  </p>
                  <p className="mt-2 text-sm text-[#71636B]">
                    Ask Twiggy to help you find something delicious.
                  </p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      setChatOpen(true);
                    }}
                    className="mt-5 rounded-full bg-[#C6532D] px-5 py-3 text-white"
                  >
                    Chat with Twiggy
                  </button>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#EEDAD4] bg-white p-4"
                  >
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="font-semibold">{item.dish.name}</p>
                        <p className="mt-1 text-xs text-[#71636B]">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold">
                        ₹{item.dish.price * item.quantity}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-[#EEDAD4] bg-[#FDF6F3] p-6">
              <div className="mb-4 flex justify-between font-bold">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
              <button
                onClick={() => {
                  setCartOpen(false);
                  sendMessage("Please preview my current order.");
                }}
                disabled={cartItems.length === 0}
                className="w-full rounded-full bg-[#C6532D] py-4 font-semibold text-white disabled:opacity-50"
              >
                Preview My Order →
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}