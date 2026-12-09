# DASHORA

**Freshness meets speed.** DASHORA is a polished, responsive quick-commerce storefront MVP for browsing everyday Indian groceries and completing a simulated 10-minute delivery checkout.

## Application overview

The app demonstrates the customer-facing flow for a neighbourhood grocery service: discover products, filter by aisle or search, build a persistent basket, and place a demo order. It runs entirely in the browser with local product data; there is no backend, payment processing, or actual delivery.

## Technology stack

- React 18 and Vite
- JavaScript, HTML5, and custom CSS
- React Router for page navigation
- Lucide React icons
- Framer Motion animations
- Browser localStorage for cart persistence
- Browser-local demo accounts with Web Crypto PBKDF2 password hashing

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

Install Node.js (18 or newer), then from the project directory run:

```bash
npm install
npm run dev
```

Vite prints the local URL (usually `http://localhost:5173`). To create and preview a production build:

```bash
npm run build
npm run preview
```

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
- Responsive desktop, tablet, and mobile layouts; reduced-motion support

## Current MVP limitations

- Product information is local sample data and is not connected to inventory.
- Product and category photos are loaded from Unsplash and require an internet connection; image fallbacks are included for product cards and cart items.
- Authentication is browser-local demo functionality, not a production identity system. Account records and the current session are stored in this browser’s localStorage; there is no server, email verification, password recovery, or cross-device sign-in. Do not reuse a real password or enter sensitive personal data.
- Checkout is for demonstration only. It does not collect payment or create a real delivery.
- Order tracking, admin, and delivery management are not implemented.

## Future development roadmap

Build later capabilities independently: production backend authentication, a product API, admin and inventory management, order history and live tracking, payments, product recommendations, and delivery-partner management.

## Suggested Git branch strategy

The `userauth` branch adds browser-local demo authentication to the `main` MVP. For production authentication, replace the local provider with a backend or hosted identity provider before accepting real accounts. Continue with focused branches such as `feature/backend-api`, `feature/admin-dashboard`, `feature/order-tracking`, `feature/payment-integration`, `feature/recommendation-system`, and `feature/delivery-management`; merge each through review and tests without mixing unrelated features.
