# 🌿 Twiggy Genie
### Order Food from Any AI Assistant, Over MCP

Twiggy Genie is an AI-powered food ordering application that makes discovering and ordering food as easy as having a conversation.

Users can interact with Twiggy Genie to discover restaurants, explore menus, receive food recommendations, manage their shopping cart and preview orders before confirmation.

The application uses Google Gemini AI and the Model Context Protocol (MCP) to connect conversational AI with food commerce operations. It also considers dietary preferences, food allergies and budget limits to support safer and more personalized food ordering.

## 🚀 Live Demo

**Live Application:** https://twiggy-genie-ig3r.vercel.app

**GitHub Repository:** https://github.com/megavarthini-sa/twiggy-genie

## ✨ Features

- **AI Food Assistant:** Interact naturally with Twiggy Genie through conversation.
- **Restaurant Discovery:** Search restaurants based on city, cuisine and rating.
- **Menu Exploration:** Retrieve restaurant menus and dish prices.
- **Food Recommendations:** Get personalized food suggestions.
- **Cart Management:** Add dishes, view cart contents and remove selected dishes.
- **Order Preview:** Review cart items and calculate the total before ordering.
- **Order Confirmation:** Require a valid confirmation before placing an order.
- **Budget Protection:** Require additional approval when an order exceeds the configured budget or ₹2,000.
- **Dietary Preferences:** Support vegetarian, Jain, eggetarian and non-vegetarian preferences.
- **Allergen Protection:** Check food allergens during menu retrieval and ordering.
- **Order Management:** Place, track and cancel eligible orders.
- **Remote MCP Integration:** Expose authenticated food commerce tools to MCP-compatible AI clients.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | MySQL / TiDB Cloud |
| ORM | Prisma |
| AI Model | Google Gemini |
| AI SDK | Google GenAI SDK |
| AI Tool Integration | Model Context Protocol (MCP) |
| Authentication | JWT |
| Deployment | Vercel |

## 🏗️ System Architecture

Twiggy Genie consists of three main components:

### 1. Twiggy Commerce Backend
Handles user authentication, restaurant information, menus, shopping carts and order operations.

### 2. Twiggy MCP Server
Provides remote authenticated access to food commerce operations using Streamable HTTP transport.

### 3. Genie Web Agent
A conversational web assistant powered by Google Gemini that uses the same MCP tools to understand requests and perform food-ordering operations.

### Architecture Diagram

```text
             USER
               |
               v
      GENIE WEB APPLICATION
          (Next.js)
               |
               v
          GEMINI AI
       (Google GenAI SDK)
               |
               v
           MCP CLIENT
               |
               v
        REMOTE MCP SERVER
       (Streamable HTTP)
       (Authentication)
               |
               v
       COMMERCE OPERATIONS
               |
               v
          PRISMA ORM
               |
               v
        MYSQL / TIDB CLOUD
```

For additional architecture information, refer to [ARCHITECTURE.md](./ARCHITECTURE.md).

## 🔌 MCP Server and Available Tools

Twiggy Genie exposes nine tools through its MCP server.

| MCP Tool | Description |
|---|---|
| `search_restaurants` | Find restaurants by city, cuisine and rating. |
| `get_menu` | Retrieve a restaurant's menu. |
| `add_to_cart` | Add dishes to the authenticated user's cart. |
| `remove_from_cart` | Remove a selected dish from the cart. |
| `view_cart` | View cart contents and quantities. |
| `preview_order` | Preview cart items and calculate the order total. |
| `place_order` | Place an order using a valid confirmation ID. |
| `track_order` | Retrieve order status and details. |
| `cancel_order` | Cancel an eligible order. |

### Remote MCP Endpoint

```text
https://twiggy-genie-ig3r.vercel.app/api/mcp
```

The MCP server uses Streamable HTTP transport and requires a valid user authentication token.

## 🔐 Security and Order Safety

Twiggy Genie includes backend validation and safety checks for food-ordering operations.

- Authenticated access to user-specific information.
- Dietary preference validation.
- Allergen validation.
- Restaurant availability checks.
- Cart quantity restrictions.
- Order preview before placement.
- Confirmation ID validation and expiry.
- Cart integrity verification before order placement.
- Additional approval for orders exceeding the configured budget or ₹2,000.
- Restaurant and dish information is treated as untrusted data by the AI assistant.

## 💻 Running the Project Locally

### Prerequisites

- Node.js
- npm
- MySQL-compatible database
- Google Gemini API key

### Step 1: Clone the repository

```bash
git clone https://github.com/megavarthini-sa/twiggy-genie.git
cd twiggy-genie
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Configure environment variables

Create a `.env` file in the project root directory using `.env.example` as a reference.

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/twiggy_genie"
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
JWT_SECRET="YOUR_LONG_RANDOM_SECRET"
```

Replace the sample values with your actual credentials.

**Important:** Never upload your actual `.env` file, API keys, database passwords or authentication secrets to GitHub.

### Step 4: Set up the database

```bash
npx prisma migrate dev
npx prisma db seed
```

### Step 5: Start the application

```bash
npm run dev
```

Open the following address in your browser:

```text
http://localhost:3000
```

## 🧪 Evaluation and Testing

The project includes an evaluation script for checking API operations and invalid-input scenarios.

Run the evaluation using:

```bash
npx tsx eval.ts
```

The previously recorded local evaluation run reported:

| Metric | Result |
|---|---:|
| Total checks | 25 |
| Passed | 25 |
| Failed | 0 |
| Script-reported success rate | 100% |
| Average tool calls | 1.00 |
| Average response time | 38.36 ms |
| API cost | Not measured |

These results represent the recorded scripted API evaluation. They do not represent 25 complete natural-language ordering conversations or guarantee that every possible scenario has been tested.

To run the evaluation, configure `TWIGGY_EMAIL` and `TWIGGY_PASSWORD` with credentials belonging to a registered account.

## 🧾 Evaluation Token

The application provides an evaluation-token endpoint.

**Endpoint:**

```text
POST /api/eval/token
```

Example request:

```json
{
  "diet": "veg",
  "allergens": ["peanuts"],
  "city": "Chennai",
  "budget": 500
}
```

Supported dietary preferences:

- `veg`
- `jain`
- `eggetarian`
- `nonveg`

The endpoint returns an authentication token that can be used as a Bearer token when connecting to the MCP server.

Never publish an actual generated token.

## ✅ Feature Testing Status

| Feature | Status |
|---|---|
| Live website deployment | Tested |
| User signup and login | Tested |
| Gemini AI chatbot | Tested |
| Conversation history | Tested |
| Restaurant discovery | Tested |
| Menu discovery | Tested |
| Food recommendations | Tested |
| Add to cart | Tested |
| View cart | Tested |
| Order preview | Tested |
| Budget safety check | Tested |
| Remove from cart | Implemented; live verification pending |
| Actual order placement | Not manually verified |
| Order tracking | Not manually verified |
| Order cancellation | Not manually verified |

## 🤖 AI Usage Disclosure

Google Gemini is used as the conversational AI model for Twiggy Genie.

The Google GenAI SDK connects the web agent to Gemini, while MCP tools provide structured access to food commerce operations.

AI assistance was used during development for code guidance, debugging and documentation. The application uses backend validation for important dietary, allergen and order-confirmation checks.

## 📁 Project Structure

```text
twiggy-genie/
│
├── data/
├── prisma/
├── public/
├── src/
│   ├── app/
│   │   └── api/
│   └── lib/
│
├── .env.example
├── ARCHITECTURE.md
├── README.md
├── eval.ts
├── package.json
└── tsconfig.json
```

## 👩‍💻 Creator

**Created independently by:** Megavarthini

## 🌱 Future Improvements

- Enhanced real-time order-status simulation.
- Improved live MCP tool-call visibility.
- More extensive end-to-end testing.
- Additional cart quantity management.
- Integration with more MCP-compatible AI assistants.
- Improved delivery-time and availability filtering.

## 📄 License

No license has been specified yet.

---

**Twiggy Genie – Making food ordering conversational, intelligent and safer.** 🌿
