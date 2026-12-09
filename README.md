# NovaMart — Full-Stack Next.js E-Commerce Store

A complete full-stack e-commerce web application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Features

### Storefront (User Side)
- **Public Catalog**: Home page (featured products, categories, new arrivals), ISR product listing with server-side pagination, search, sort, and sidebar filters (category, subcategory, brand, price range).
- **Nested Category Browsing**: `/categories` and `/categories/[...slug]` (e.g., `/categories/Electronics/mobile`).
- **Product Details**: SSG + ISR with variant selector, quantity selector, stock indicator, Suspense boundaries for verified reviews and related products.
- **Cart & Wishlist**: Zustand stores persisted in `localStorage` for guests, with automatic database merge on login and DB persistence while authenticated.
- **Checkout**: Cash on Delivery (COD) checkout protected by authentication, validated with React Hook Form + Zod, with server-side price, stock, and shipping calculation.
- **Order Tracking & Lifecycle**: View order history with status filters, inspect status timeline, cancel `PENDING`/`CONFIRMED` orders, and request returns on `DELIVERED` orders within 7 days.
- **Verified Reviews**: Only customers with a `DELIVERED` order for a product can write, edit, or delete a review. Product average rating and review count recalculate automatically.

### Admin Panel (`/admin`)
- **Role-Protected**: Requires `ADMIN` role at layout, Server Action, and Route Handler levels.
- **Dashboard**: MongoDB-aggregated order statistics, revenue ledger cards (Today, Yesterday, This Week, Last Week, This Month, All-Time Net), 7-day revenue chart, recent orders, and low-stock alerts.
- **Order Management**: Defaults to `PENDING` orders with status tabs, search by order number or customer email, pagination, and controlled status transitions with reason prompts.
- **Product CRUD**: Create, edit, and delete (soft-delete when referenced by orders) products with React Hook Form + Zod and on-demand `revalidatePath()` updates.
- **Users & Reviews**: View registered users with order counts and moderate customer reviews.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js (App Router), TypeScript, Tailwind CSS |
| Database | MongoDB with Mongoose |
| Authentication | Auth.js v5 (Credentials + Google) |
| Client State | Zustand (`persist` middleware) |
| Forms & Validation | React Hook Form, Zod, Server Actions |
| Backend | Server Actions & App Router Route Handlers |

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your values:
   ```env
   NEXT_PUBLIC_STORE_NAME=NovaMart
   MONGODB_URI=mongodb://127.0.0.1:27017/ecom_next
   AUTH_SECRET=your-random-32-char-secret
   AUTH_URL=http://localhost:3000
   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   ```

3. **Seed the database**:
   ```bash
   npm run seed
   ```
   This imports products from `products.json` and creates test accounts.

4. **Run the development server**:
   ```bash
   npm run dev
   ```

---

## Test Credentials

- **Admin**: `admin@novamart.com` / `Admin@123`
- **Customer**: `user@novamart.com` / `User@123`

---

## Order Status Transition Table

All transitions are enforced on the server via a single shared state machine in `src/lib/order-status.ts`:

| From | To | Allowed By | Notes |
| --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | Accepts order |
| `PENDING` | `REJECTED` | Admin | Requires reason; restores stock |
| `PENDING` | `CANCELLED` | User / Admin | Requires reason; restores stock |
| `CONFIRMED` | `SHIPPED` | Admin | Dispatched |
| `CONFIRMED` | `REJECTED` | Admin | Requires reason; restores stock |
| `CONFIRMED` | `CANCELLED` | User / Admin | Requires reason; restores stock |
| `SHIPPED` | `DELIVERED` | Admin | Sets `deliveredAt`; records `SALE` revenue |
| `DELIVERED` | `RETURN_REQUESTED` | User | Within 7 days of `deliveredAt`; requires reason |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Restores stock; records `REFUND` revenue |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Requires reason |

Terminal statuses (no further transitions): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Rules

Revenue is tracked in an append-only `RevenueEntry` ledger:
- **`DELIVERED`** &rarr; creates a `SALE` entry with `+order.total`.
- **`RETURNED`** &rarr; creates a `REFUND` entry with `-order.total`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do **not** affect revenue (Cash on Delivery).
- Dashboard totals aggregate entries across **Today**, **Yesterday**, **This Week** (Monday 00:00), and **Last Week** (previous Monday–Sunday) using `src/lib/date-ranges.ts`.

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist are client-side user interactions that must persist across refreshes for guests (`localStorage` via `persist` middleware) and update immediately across the Navbar badge, Product Cards, and Cart page without prop drilling.
- **Why Local UI State Stays Local**: Ephemeral UI state (dropdown open/closed, selected variant before adding to cart, form inputs, modal confirmations) lives in React `useState` so it doesn't pollute global state.
- **Why No Provider Is Needed for Zustand**: Zustand stores are module-level hooks that subscribe components directly to slices of state without needing a React Context provider around the tree.
- **Why Backend Product Data Is Not Stored as Source of Truth**: The Zustand cart only caches item snapshots for guest browsing. For logged-in users, the MongoDB `Cart` collection is the source of truth: on login, `CartSyncManager` merges `localStorage` items into the database via `PUT /api/cart` (capping quantities at live stock and dropping inactive products), and checkout always reads items, prices, and stock directly from MongoDB on the server.
