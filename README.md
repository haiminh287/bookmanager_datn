# Bookstore — React + Express

A bookstore web app project from 2026, with a React storefront and an Express API backed by MongoDB. It includes customer shopping flows and role-protected administration.

## Features

- Browse, search, filter by category, sort, paginate, and view book details.
- Register and sign in with email/password or Google; edit profile details and change password.
- Manage a cart and favorites, apply coupons, and place orders with shipping details.
- Choose cash on delivery or online payment. MoMo and VNPay use a simulated flow by default; VNPay sandbox is available when configured.
- View order history and status, cancel eligible orders, and review books from delivered orders.
- Admin dashboard with sales statistics, plus book, category, order, customer, review, and coupon management.
- JWT authentication with user and admin roles; Socket.IO delivers order updates.

## Tech stack

- Client: React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, Socket.IO Client.
- Server: Node.js, Express, TypeScript, MongoDB with Mongoose, JWT, Socket.IO.
- Authentication: email/password and Google OAuth.

## Project structure

```text
client/                 React application
  src/pages/            Storefront, account, order, and admin pages
  src/components/       Shared UI components
  src/api/              API clients
server/                 Express API
  src/routes/           HTTP route definitions
  src/controllers/      Request handlers
  src/models/           Mongoose models
  src/seed/              Admin, book, and coupon seed scripts
README.vi.md             Vietnamese documentation
```

## Getting started

Requirements: Node.js 18 or later and a reachable MongoDB instance.

Configure the server environment in `server/.env` before starting. Supported variables are `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `SERVER_URL`, `GOOGLE_CLIENT_ID`, `VNP_TMN_CODE`, `VNP_HASH_SECRET`, `VNP_URL`, `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Set a private `JWT_SECRET` and administrator credentials for your environment.

For the client, optionally set `VITE_API_URL` and `VITE_GOOGLE_CLIENT_ID` in `client/.env`. Google sign-in requires a matching OAuth client ID in the server and client configuration.

Start the server in one terminal:

```bash
cd server
npm install
npm run seed
npm run dev
```

Start the client in another terminal:

```bash
cd client
npm install
npm run dev
```

The Vite development server prints the local client URL. The API defaults to port 5000. Optional data scripts can be run from `server/` with `npm run seed:books` and `npm run seed:coupons`.

## API overview

All routes use the `/api` prefix. Protected routes require a bearer token; admin routes additionally require the admin role.

| Area | Routes |
| --- | --- |
| Health | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `POST /auth/google`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/change-password` |
| Books | `GET /books`, `GET /books/featured`, `GET /books/categories`, `GET /books/:id` |
| Cart | `GET /cart`, `POST /cart`, `PUT /cart/:bookId`, `DELETE /cart/:bookId`, `DELETE /cart` |
| Orders | `POST /orders`, `GET /orders`, `GET /orders/:id`, `PUT /orders/:id/cancel` |
| Coupons | `POST /coupons/validate` |
| Reviews | `GET /reviews/book/:bookId`, `GET /reviews/can-review/:bookId`, `POST /reviews` |
| Favorites | `GET /favorites`, `GET /favorites/ids`, `POST /favorites/:bookId` |
| Payments | `POST /payment/create`, `POST /payment/simulate/confirm`, `GET /payment/vnpay/return` |
| Admin | `/admin/stats`, `/admin/books`, `/admin/categories`, `/admin/orders`, `/admin/customers`, `/admin/reviews`, `/admin/coupons` |

Vietnamese version: [README.vi.md](README.vi.md)

More projects: https://nguyenhaiminh.com

