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

## Folder structure

```text
src/
  components/   Reusable header, hero, category, product, cart, and footer UI
  context/      Cart state and browser persistence
  data/         Local category and product catalogue
  hooks/        Cart access hook
  pages/        Home, checkout, and order confirmation pages
  styles/       Responsive application styling
  utils/        Currency formatting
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
- Validated demo checkout, generated order ID, and order confirmation page
- Responsive desktop, tablet, and mobile layouts; reduced-motion support

## Current MVP limitations

- Product information is local sample data and is not connected to inventory.
- Product and category photos are loaded from Unsplash and require an internet connection; image fallbacks are included for product cards and cart items.
- Checkout is for demonstration only. It does not collect payment or create a real delivery.
- User profile, authentication, order tracking, admin, and delivery management are not implemented.

## Future development roadmap

Build later capabilities independently: user authentication, a backend and product API, admin and inventory management, order history and live tracking, payments, product recommendations, and delivery-partner management.

## Suggested Git branch strategy

Start from `main` for the MVP. Create focused branches such as `feature/user-authentication`, `feature/backend-api`, `feature/admin-dashboard`, `feature/order-tracking`, `feature/payment-integration`, `feature/recommendation-system`, and `feature/delivery-management`. Merge each through review and tests without mixing unrelated features.
