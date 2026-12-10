# DASHORA

**Freshness meets speed.** DASHORA is a polished, responsive quick-commerce storefront MVP for browsing everyday Indian groceries and completing a simulated 10-minute delivery checkout.

## Application overview

The app demonstrates the customer-facing flow for a neighbourhood grocery service: discover products, filter by aisle or search, build a persistent basket, and place a demo order. A local Node REST API now persists catalogue, inventory, and demo orders for the admin dashboard. There is no payment processing or actual delivery.

## Technology stack

- React 18 and Vite
- JavaScript, HTML5, and custom CSS
- React Router for page navigation
- Lucide React icons
- Framer Motion animations
- Browser localStorage for cart persistence
- Browser-local demo accounts with Web Crypto PBKDF2 password hashing
- Node.js built-in HTTP server with JSON-file persistence for products, stock, and orders

## Folder structure

```text
src/
  components/   Reusable header, hero, category, product, cart, and footer UI
  context/      Cart and browser-local account state
  data/         Local category and product catalogue
  hooks/        Cart and account access hooks
  pages/        Home, authentication, customer profile, checkout, and confirmation
  styles/       Responsive application styling
  utils/        Currency formatting and browser-local password hashing
  App.jsx
  main.jsx
```

## Installation and running locally

Install Node.js (18 or newer), then from the project directory open two terminals.

```bash
npm install
npm run dev
```

Start the REST API in the second terminal. Set an admin token of at least 16 characters before starting it:

```powershell
$env:DASHORA_ADMIN_TOKEN = "local-development-token-change-me"
npm run api
```

The storefront runs at `http://localhost:5173`; the admin dashboard is at `http://localhost:5173/admin.html`. Enter the same token on the dashboard login screen. On macOS/Linux, set the variable with `export DASHORA_ADMIN_TOKEN="local-development-token-change-me"`.

The API listens on port 3001 by default. Set `PORT` to change it, `DASHORA_DATA_FILE` to select the JSON store location, or `VITE_API_BASE_URL` when the frontend needs to use a different API origin. The local development API accepts browser requests from localhost ports 5173 and 5174.

To run the focused API tests and create a production build:

```bash
npm run test:api
npm run build
```

To preview the production build:

```bash
npm run preview
```

### REST API

The API base URL defaults to `http://localhost:3001`. Product reads and demo order creation are available to the storefront; catalogue mutations, inventory access, order management, and admin summaries require the `X-Admin-Token` header.

| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/health` | Public |
| `GET` | `/api/products?search=&category=` | Public |
| `GET` | `/api/products/:id` | Public |
| `POST` | `/api/products` | Admin |
| `PUT`, `DELETE` | `/api/products/:id` | Admin |
| `GET` | `/api/inventory` | Admin |
| `PATCH` | `/api/inventory/:id` | Admin |
| `POST` | `/api/orders` | Public demo checkout |
| `GET` | `/api/admin/orders?status=` | Admin |
| `PATCH` | `/api/admin/orders/:id` | Admin |
| `GET` | `/api/admin/summary` | Admin |

Product creation accepts `id`, `name`, `detail`, `category`, `price`, optional `originalPrice`, `image`, `badge`, and initial `stock`. Inventory updates accept non-negative integer `stock` and optional `lowStockThreshold`. Order creation accepts `customer` (`name`, Indian `phone`, and `address`) and `items` containing product `id` and `quantity`; the API calculates prices and delivery fees from its catalogue and rejects orders that exceed available stock.

## Main features

- Original DASHORA lightning mark, lime-and-indigo brand palette, and animated produce-led hero
- Eight interactive product categories and 24 local grocery products
- Live search by product name, product detail, and category; empty state and price sorting
- Add, increment, decrement, and remove cart items with item count, delivery fee, and totals
- Cart saved in localStorage between page refreshes
- Responsive slide-out cart drawer and accessible keyboard close
- Account registration, sign-in, sign-out, and editable customer delivery profile
- Passwords are salted and hashed with Web Crypto PBKDF2; the demo stores no plaintext password
- Validated demo checkout, generated order ID, and order confirmation page
- REST endpoints for catalogue search/read/create/update/delete, inventory read/update, order creation, order status updates, health, and admin summary
- Server-priced orders with stock checks, automatic stock deduction, and stock restoration on cancellation
- Responsive admin workspace for catalogue, inventory, order status, low-stock, and order-value management
- Admin-only API operations protected by a token supplied through `DASHORA_ADMIN_TOKEN`
- Responsive desktop, tablet, and mobile layouts; reduced-motion support

## Current MVP limitations

- The REST service and its JSON file store are for local development and demos, not production deployment. The JSON file is ignored by Git and initialized from the sample catalogue.
- Product and category photos are loaded from Unsplash and require an internet connection; image fallbacks are included for product cards and cart items.
- Authentication is browser-local demo functionality, not a production identity system. Account records and the current session are stored in this browser’s localStorage; there is no server, email verification, password recovery, or cross-device sign-in. Do not reuse a real password or enter sensitive personal data.
- Checkout is for demonstration only. It does not collect payment or create a real delivery. Orders are stored locally and their product stock is reserved in the demo API.
- The admin token is a simple local development gate, not a production identity or role-management system. Use a proper authenticated backend and database before deployment.
- Order tracking and delivery management are not implemented.

## Future development roadmap

Build later capabilities independently: production backend authentication and database storage, customer order history and live tracking, payments, product recommendations, and delivery-partner management.

## Suggested Git branch strategy

The `userauth` branch adds browser-local demo authentication to the `main` MVP. The `backend` feature branch keeps the API and dashboard in dedicated backend/admin files and uses small integration points for build, checkout, and documentation. For production authentication, replace the local provider and demo API gate with backend or hosted identity providers before accepting real accounts. Continue with focused branches such as `feature/order-tracking`, `feature/payment-integration`, `feature/recommendation-system`, and `feature/delivery-management`; merge each through review and tests without mixing unrelated features.
