# 🌿 Twiggy Genie
### Your Magical AI Food Ordering Companion

Twiggy Genie is a food ordering application built around a simple idea: ordering food should be as easy as having a conversation.

Instead of going through multiple pages to find something to eat, users can chat with Twiggy Genie, explore restaurants and dishes, manage their cart and place orders. The application also considers dietary preferences, food allergies and budget while helping users choose their meals.

## What can you do with Twiggy Genie?

- **Chat with Twiggy:** Ask for food suggestions and get help finding something to eat.
- **Find restaurants:** Search for restaurants based on city, cuisine and rating.
- **Explore menus:** View available dishes and their prices.
- **Manage your cart:** Add dishes, change quantities and check the total.
- **Preview before ordering:** Review your order before confirming it.
- **Track your orders:** Check order status and cancel orders.
- **Set food preferences:** Add dietary preferences and allergens to your profile.
- **Stay within budget:** Additional approval is required for orders exceeding the configured budget or ₹2,000.
- **Use through MCP:** Connect compatible AI clients to the food ordering tools.

## Built With

Here are the main technologies used in this project:

- Next.js and React
- TypeScript
- Tailwind CSS
- MySQL
- Prisma ORM
- Google Gemini API
- Model Context Protocol (MCP)
- Node.js

## MCP Tools

Twiggy Genie exposes eight tools through its MCP server:

1. `search_restaurants` – Find restaurants.
2. `get_menu` – View a restaurant's menu.
3. `add_to_cart` – Add dishes to the cart.
4. `view_cart` – Check cart contents.
5. `preview_order` – Preview an order and receive a confirmation ID.
6. `place_order` – Place an order using the confirmation ID.
7. `track_order` – Check order status.
8. `cancel_order` – Cancel an order.

The MCP endpoint is:

`/mcp`

Every request requires a valid user authentication token.

## Running the Project Locally

### Requirements

- Node.js and npm
- MySQL
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/megavarthini-sa/twiggy-genie.git
cd twiggy-genie
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/twiggy_genie"
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
JWT_SECRET="YOUR_SECRET_KEY"
```

Replace the sample values with your own credentials. An `.env.example` file is also included in the repository.

Please do not upload your actual `.env` file or API keys to GitHub.

### 4. Set up the database

```bash
npx prisma migrate dev
npx prisma db seed
```

### 5. Start the application

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Getting an Evaluation Token

The project provides an endpoint that creates a fresh user profile and returns an authentication token.

Send a POST request to:

`/api/eval/token`

Example request:

```json
{
  "diet": "veg",
  "allergens": ["peanuts"],
  "city": "Chennai",
  "budget": 500
}
```

Supported diets: `veg`, `jain`, `eggetarian`, `nonveg`.

The response contains:

```json
{
  "token": "YOUR_GENERATED_TOKEN"
}
```

Use this token as a Bearer token when connecting to the MCP endpoint.

## Evaluation Results

I ran the evaluation script locally to check the main API operations and some invalid-input scenarios.

**Latest run:**

| Metric | Result |
|---|---:|
| Total checks | 25 |
| Passed | 25 |
| Failed | 0 |
| Script-reported success rate | 100% |
| Average tool calls | 1.00 |
| Average response time | 38.36 ms |
| API cost | Not measured |

These are results from the current scripted API checks. They do not represent 25 complete natural-language ordering conversations, and they do not guarantee that every possible safety issue has been covered.

Run the evaluation with:

```bash
npx tsx eval.ts
```

Set `TWIGGY_EMAIL` and `TWIGGY_PASSWORD` to the credentials of a registered account before running it.

## Safety and Order Confirmation

A few important checks are built into the application:

- Users are authenticated before accessing their data.
- Dietary preferences and allergens are checked when retrieving menus and adding dishes.
- Restaurant availability is checked before ordering.
- Orders are previewed before placement.
- A confirmation ID is required to place an order.
- Confirmation IDs are checked for validity and expiry.
- Additional approval is required for orders above the configured budget or ₹2,000.
- Restaurant-provided descriptions are treated as untrusted data by the AI assistant.

## Project Status

The main application, database integration, authentication, commerce APIs and MCP tools have been implemented.

The evaluation endpoint and the 25 scripted API checks have also been tested locally.

Deployment and further end-to-end testing remain part of the remaining work.

## Contributors

Add the names of the project team members here.

## License

A project license has not yet been specified.