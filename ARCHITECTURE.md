# Twiggy Genie – System Architecture

## 1. System Overview

Twiggy Genie is an AI-powered food ordering application that allows users to discover restaurants, explore menus, manage carts and interact with food-ordering services through natural language.

The system consists of three main parts:

1. **Commerce Backend** – Handles users, restaurants, dishes, carts, orders and business rules.
2. **Remote MCP Server** – Exposes authenticated commerce operations through the Streamable HTTP protocol.
3. **Genie Web App** – Provides a conversational interface powered by Google Gemini and connected to the same MCP tools.

## 2. Architecture Diagram

```text
                  USER
                    |
                    v
             NEXT.JS WEB APP
                    |
                    v
              GEMINI AGENT
                    |
                    v
               MCP CLIENT
                    |
           Streamable HTTP
                    |
                    v
             REMOTE MCP SERVER
             (Bearer Authentication)
                    |
                    v
             COMMERCE OPERATIONS
                    |
                    v
              PRISMA ORM
                    |
                    v
              MYSQL / TiDB
```

External AI clients can also connect to the remote MCP server using its authenticated MCP endpoint.

## 3. System Components

### Frontend
- Next.js and React
- TypeScript
- Tailwind CSS
- Conversational chat interface
- Cart and order information display

### AI Agent
- Google Gemini API
- Natural-language understanding
- Tool selection and execution
- Conversation history handling
- Dietary, allergen and budget instructions

### Remote MCP Server
- Model Context Protocol (MCP)
- Streamable HTTP transport
- Bearer-token authentication
- Exposes commerce operations to AI clients

### Commerce Backend
- Next.js API routes
- Authentication and user management
- Restaurant and menu operations
- Cart management
- Order preview and order management
- Server-side validation

### Database
- MySQL / TiDB Cloud
- Prisma ORM
- Persistent storage for application data

## 4. Data Model

The main entities are:

| Entity | Purpose |
|---|---|
| User | Stores user and authentication information |
| Restaurant | Stores restaurant details |
| Dish | Stores menu items, prices and restaurant relationships |
| Cart | Represents a user's shopping cart |
| CartItem | Stores dishes and quantities in a cart |
| Order | Stores confirmed order information |
| Confirmation | Represents order-confirmation information, where implemented |

### Relationships

- A user can have a cart.
- A cart contains multiple cart items.
- Each cart item references a dish.
- A restaurant can have multiple dishes.
- A user can place multiple orders.
- An order contains the selected items and order details.

## 5. MCP Tools

The MCP server exposes the following commerce operations:

- `search_restaurants`
- `get_menu`
- `add_to_cart`
- `remove_from_cart`
- `view_cart`
- `preview_order`
- `place_order`
- `track_order`
- `cancel_order`

The Genie web agent accesses commerce functionality through MCP rather than independently implementing separate ordering logic.

## 6. Authentication and Safety

- User-specific requests are authenticated using bearer tokens.
- Backend operations validate the authenticated user.
- Dietary preferences and allergen restrictions are considered during food recommendations.
- Budget limits are checked during ordering.
-
