# 🌿 Twiggy Genie

**Your Magical AI Food Ordering Companion**

Twiggy Genie is an AI-powered food ordering platform that helps users discover restaurants, explore menus, manage carts and place orders through a conversational AI assistant.

## ✨ Features

- **AI Food Assistant:** Chat with Twiggy Genie to discover food and restaurants.
- **Restaurant Discovery:** Search restaurants by city, cuisine and rating.
- **Menu Exploration:** Browse available dishes and prices.
- **Smart Cart:** Add dishes, update quantities and view totals.
- **Order Preview:** Review cart contents before placing an order.
- **Secure Ordering:** Confirmation IDs prevent unauthorised order placement.
- **Order Tracking:** Track and cancel orders.
- **Personalised Food Safety:** Dietary preferences and allergen restrictions.
- **Budget Protection:** Additional approval required when an order exceeds ₹2,000 or the user's budget.
- **MCP Integration:** Access food ordering functionality through eight MCP tools.

## 🛠️ Technology Stack

- Next.js
- TypeScript
- React
- Tailwind CSS
- MySQL
- Prisma ORM
- Google Gemini API
- Model Context Protocol (MCP)
- Node.js

## 🧩 MCP Tools

Twiggy Genie provides these eight tools:

1. `search_restaurants`
2. `get_menu`
3. `add_to_cart`
4. `view_cart`
5. `preview_order`
6. `place_order`
7. `track_order`
8. `cancel_order`

## 🚀 Getting Started

### Prerequisites

- Node.js
- MySQL
- npm
- Google Gemini API key

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd twiggy-genie
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/twiggy_genie"
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
JWT_SECRET="YOUR_SECRET_KEY"
```

Use your own credentials. Never commit `.env` to GitHub.

### Database Setup

```bash
npx prisma migrate dev
npx prisma db seed
```

### Run the Application

```bash
npm run dev
```

Open:

http://localhost:3000

## 🧪 Evaluation

Twiggy Genie includes an evaluation script containing 25 test scenarios.

Run it using:

```bash
npx tsx eval.ts
```

**Latest local evaluation results:**

- Test scenarios: 25
- Passed: 25
- Failed: 0
- Reported task success rate: 100%
- Average tool calls: 1.00
- Average latency: 41.68 ms

These results represent the current scripted checks, not a guarantee of complete safety coverage. API cost is not yet measured.

## 🔐 Safety

- User-specific authentication.
- Dietary and allergen validation.
- Restaurant availability checks.
- Order preview before placement.
- Expiring confirmation IDs.
- Protection against fake confirmation IDs.
- Additional approval for high-value orders.

## 📌 Project Status

The application has completed its initial implementation and local evaluation. Further testing and deployment preparation are ongoing.

## 👩‍💻 Contributors

Add your project team members here.

## 📄 License

Add your chosen project license here.