# MobileGear — Full-Stack E-Commerce Platform

A responsive, full-stack online store for smartphones, audio gear, wearables, tablets, and mobile accessories built with **Angular 21**, **Express 5**, and **MongoDB** (with an automatic persistent JSON database fallback).

---

## Features

### Storefront (Frontend)
- **Home & Featured Showcase** — hero section, category cards, and featured product grid.
- **Catalog & Filtering** — browse **116 seeded products** across 5 categories (`mobile`, `audio`, `wearable`, `tablet`, `accessory`) with live search, brand filter, max-price filter, and sorting (featured, price low/high, rating, discount, newest).
- **Product Details** — multi-image gallery, technical specifications, stock indicator, quantity selector, related products, and authenticated customer reviews.
- **Shopping Cart & Wishlist** — dynamic quantity updates, real-time total calculation in `INR (₹)`, `localStorage` persistence, and automatic server sync when signed in.
- **Checkout & Orders** — shipping address validation, payment method selection (`COD`, `Card`, `UPI`), order history, and order cancellation with automatic stock restoration.
- **Accounts & Profile** — registration, login, session persistence, profile & default shipping address editing, and password change.
- **Admin Dashboard** — live revenue/order/stock/user stats, product CRUD (create, edit, delete), order status management, and customer list.
- **UI & UX** — Dark/Light mode toggle, toast notifications, responsive layout with Tailwind CSS v4, and `en-IN` / `INR` localization.

### Backend & Database
- **Modular Express 5 REST API** with authentication middleware, admin role guards, CORS, security headers, request logging, and centralized error handling.
- **Security** — salted `scrypt` password hashing with timing-safe verification and signed HMAC-SHA256 bearer tokens (`7`-day expiry).
- **Dual Database Layer** — connects to **MongoDB** via Mongoose 9 by default, and automatically falls back to a persistent local JSON database (`backend/data/db.json`) if MongoDB is unavailable.
- **Single-Server Production Mode** — Express automatically serves the built Angular SPA from `dist/mobile-shop-app/browser` when present.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Angular 21 (standalone, zoneless-ready), TypeScript 5.9, Tailwind CSS v4, RxJS, Lucide Icons |
| **Backend** | Node.js, Express 5, Mongoose 9, dotenv, cors |
| **Database** | MongoDB (local or Atlas URI) with automatic JSON file fallback (`backend/data/db.json`) |
| **Testing** | Node.js end-to-end API integration suite (`backend/test-api.js`) |

---

## Project Structure

```text
.
├── backend/
│   ├── data/
│   │   └── catalog.js          # 116-product catalog generator
│   ├── db/
│   │   └── store.js            # MongoDB (Mongoose) + JSON fallback store
│   ├── middleware/
│   │   └── auth.js             # Bearer token & admin role guards
│   ├── routes/
│   │   ├── admin.routes.js     # Admin stats/users & newsletter
│   │   ├── auth.routes.js      # Register, login, profile, password
│   │   ├── cart.routes.js      # Server-synced cart
│   │   ├── orders.routes.js    # Order placement, history, status, cancel
│   │   ├── products.routes.js  # Product CRUD, filtering, reviews
│   │   └── wishlist.routes.js  # Server-synced wishlist
│   ├── utils/
│   │   └── security.js         # scrypt hashing & token sign/verify
│   ├── .env.example            # Environment variable template
│   ├── seed.js                 # Database seeding script
│   ├── server.js               # Express entry point + SPA serving
│   └── test-api.js             # Automated API integration tests
└── src/
    ├── app/
    │   ├── components/         # Navbar, footer, product card, toast
    │   ├── config/             # Dynamic API base URL resolver
    │   ├── guards/             # authGuard & adminGuard
    │   ├── interceptors/       # Bearer token HTTP interceptor
    │   ├── models/             # TypeScript interfaces
    │   ├── pages/              # Home, catalog, detail, cart, wishlist, checkout, orders, profile, login, register, admin
    │   └── services/           # Product, cart, wishlist, order, auth, admin, theme, toast
    ├── environments/
    └── styles.css              # Tailwind v4 theme & dark/light variables
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (optional — the backend automatically uses `backend/data/db.json` if MongoDB isn't running)

### 1. Clone & install dependencies

```bash
git clone https://github.com/pavanreddy1205/Project-1.git
cd Project-1

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
```

### 2. Configure environment variables

Copy `backend/.env.example` to `backend/.env` and update values as needed:

```env
PORT=5000
HOST=0.0.0.0
MONGODB_URI=mongodb://localhost:27017/mobileshop
JWT_SECRET=replace-with-a-strong-random-secret
CORS_ORIGIN=*
```

### 3. Seed the database (optional)

On first startup the backend automatically seeds empty databases. To reset/re-seed products manually:

```bash
cd backend
npm run seed
```

---

## Running the App

### Option A: Development Mode (two terminals)

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd backend
npm start
```

**Terminal 2 — Angular Frontend (`http://localhost:4200`):**
```bash
npm start
```
*(On Windows PowerShell, if `npm.ps1` is blocked by execution policy, use `npm.cmd start` or `node .\node_modules\@angular\cli\bin\ng.js serve --port 4200`.)*

### Option B: Unified Production Mode (single server)

```bash
# 1. Build the Angular frontend into dist/mobile-shop-app/browser
npm run build

# 2. Start Express (serves both the frontend and /api on port 5000)
cd backend
npm start
```

Then open **http://localhost:5000/** in your browser.

---

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@mobilegear.com` | `admin123` |
| **Customer** | `demo@mobilegear.com` | `demo123` |

---

## API Overview

| Group | Endpoints |
| --- | --- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password` |
| **Products** | `GET /api/products`, `GET /api/products/categories`, `GET /api/products/:id`, `POST /api/products/:id/reviews`, `POST /api/products` *(Admin)*, `PUT /api/products/:id` *(Admin)*, `DELETE /api/products/:id` *(Admin)* |
| **Cart** | `GET /api/cart`, `PUT /api/cart`, `DELETE /api/cart` |
| **Wishlist** | `GET /api/wishlist`, `POST /api/wishlist/:productId`, `DELETE /api/wishlist/:productId` |
| **Orders** | `POST /api/orders`, `GET /api/orders` *(Admin)*, `GET /api/orders/user/:userId`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status` *(Admin)*, `POST /api/orders/:id/cancel` |
| **Admin** | `GET /api/admin/stats` *(Admin)*, `GET /api/admin/users` *(Admin)* |
| **Newsletter** | `POST /api/newsletter` |

---

## Running API Tests

With the backend server running on port `5000`:

```bash
cd backend
npm test
```

This runs `backend/test-api.js`, verifying health checks, catalog filtering/sorting/pagination, auth & profile updates, cart/wishlist sync, admin CRUD, reviews, order placement with stock decrement/restoration on cancel, newsletter validation, and 404 handling.

---

## Notes
- For production deployments, always set a strong `JWT_SECRET` in `backend/.env` and restrict `CORS_ORIGIN`.
- Payment processing (`Card` / `UPI`) is simulated for demo purposes; `COD` orders are created with `Pending` payment status.
