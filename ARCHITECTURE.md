# Twiggy Genie Architecture

## System Architecture
Next.js Web App → Gemini Agent → MCP Server → Commerce API → MySQL Database.

## Components
- Frontend: Next.js and React
- Backend: Next.js API Routes
- Database: MySQL with Prisma
- AI: Google Gemini
- MCP: Streamable HTTP with bearer authentication

## Data Model
User, Restaurant, Dish, Cart, CartItem, Order and Confirmation.

## Safety
Backend validates authentication, dietary restrictions, allergens, budgets and order confirmations. Restaurant descriptions are treated as untrusted data.

## Design Trade-offs
Next.js keeps frontend and backend together. Prisma simplifies database access. MCP allows external AI clients to use the same commerce tools.

## Evaluation
See eval.ts and README.md for the available automated checks and their limitations.
