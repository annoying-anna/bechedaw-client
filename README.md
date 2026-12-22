# Bechedaw.com — Client Application

> **Bechedaw.com — Community Buy & Sell Marketplace for Pre-Owned Goods**  
> Modern Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + ShadCN UI + Framer Motion frontend for buying and selling verified second-hand goods safely.

## Live URLs
- **Live Site URL:** https://bechedaw-client-pi.vercel.app
- **Server API URL:** https://bechedaw-server-8p7d.onrender.com
- **Server Health Check:** https://bechedaw-server-8p7d.onrender.com/api/health

## Purpose
Bechedaw.com replaces fragmented, unverified social-media buy-and-sell groups with a structured, moderated community marketplace offering verified sellers, advanced search/filtering, secure Stripe payments, role-based dashboards, verified buyer reviews, and an AI shopping assistant.

## Key Features
- **Unique Responsive Marketplace UI** — Cohesive neo-brutalist Bazaar visual identity (ink/paper, sunflower, tomato, sky, and leaf palette), consistent `Navbar` (with search, role-aware dropdown, `NotificationBell`, and mobile menu) and `Footer` (with the new X logo, quick links, contact details, and newsletter UI).
- **Dynamic Homepage** — Hero showcase banner, featured approved listings (`GET /api/listings/featured`), popular categories, How It Works, Why Choose Bechedaw.com?, dynamic community testimonials (`GET /api/reviews/testimonials`), and smooth Framer Motion animations.
- **Advanced Search, Filter, Sort & Pagination (Challenge 2 UI)** — `/listings` and `/categories/[slug]` sync search keywords, category, min/max BDT price, condition, location, sort (`newest`, `price_asc`, `price_desc`, `popular`), and pagination directly with URL params and backend MongoDB queries.
- **Authentication & Refresh-Safe RBAC** — BetterAuth client with `jwtClient()` + first-party Next.js `/api/:path*` rewrite proxy. Custom `Login` (with demo quick-fill buttons), `Register` (Buy/Sell role selection & live password checklist), `ProtectedRoute` guard (never flashes premature redirects on refresh; shows Pending/Rejected seller status view), custom `404`, and role-aware `403`.
- **Listing Details, Wishlist & Stripe Checkout** — Interactive image gallery, seller rating card, verified buyer reviews, optimistic wishlist toggle, protected `/checkout/[listingId]`, `/payment/success` server-side verification, and `/payment/cancel` retry/cancel actions.
- **Role-Based Dashboards (Recharts Analytics):**
  - **User (`/dashboard/user`):** Overview, My Orders, Order Details (visual timeline, delivery confirmation, inline review form, printable receipt), Wishlist, My Payments, My Reviews, Become a Seller, Profile Settings.
  - **Seller (`/dashboard/seller`):** Overview (monthly revenue & listing status charts), My Listings (safe delete/archive), Create & Edit Listing (multi-image Cloudinary upload), My Sales (ship/deliver controls), My Purchases, My Payments, Seller Profile.
  - **Admin (`/dashboard/admin`):** Overview (platform KPIs & 3 aggregation charts), Manage Users (search, ban/unban, promote, orders modal), Manage Sellers (application approvals & activity inspector), Manage Listings (approve/reject/feature/remove), Manage Categories (full CRUD with safe delete errors), Manage Orders (filters & Stripe refunds), Transactions ledger, Manage Reviews moderation.
- **Bechedaw AI Shopping Assistant (Challenge 1 UI)** — Global floating chat widget powered by backend Google Gemini API returning clickable grounded listing cards.
- **In-App Notifications** — Authenticated `NotificationBell` dropdown in both `Navbar` and `DashboardShell`.
- **Cloudinary File Uploads** — Reusable `ImageUploadInput` supporting URLs or direct PNG/JPEG/WEBP/PDF uploads.

## Test Credentials (Seeded Accounts)
Seeded on the backend (`npm run seed` in `bechedaw-server`):

| Role | Email | Password | Dashboard Route |
| --- | --- | --- | --- |
| **Admin** | `admin@bechedaw.com` | `AdminPassword123!` | `/dashboard/admin` |
| **Approved Seller** | `seller@bechedaw.com` | `SellerPassword123!` | `/dashboard/seller` |
| **Buyer (`user`)** | `buyer@bechedaw.com` | `BuyerPassword123!` | `/dashboard/user` |

## Deployment (Vercel)
- **Host:** Vercel (`bechedaw-client`, Framework Preset: Next.js, Root Directory: `./`)
- **Env Vars:** `BACKEND_URL=https://bechedaw-server-8p7d.onrender.com`, `NEXT_PUBLIC_API_URL=/api`, and `NEXT_PUBLIC_BETTER_AUTH_URL` intentionally left empty so BetterAuth cookies remain first-party via the Next.js `/api/:path*` rewrite.

## Environment Variables
Copy `.env.example` to `.env.local` and configure:

| Variable | Description |
| --- | --- |
| `BACKEND_URL` | Server-side target used by `next.config.ts` rewrites (`/api/:path*` → `${BACKEND_URL}/api/:path*`, default `http://localhost:5000`) |
| `NEXT_PUBLIC_API_URL` | Client API base path (keep `/api` for first-party proxy rewrites) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Optional override; leave empty to keep BetterAuth cookies first-party through the proxy |

## Local Development
```bash
npm install
cp .env.example .env.local
# Ensure bechedaw-server is running on BACKEND_URL (default http://localhost:5000)
npm run dev
```

## Build & Verify
```bash
npx tsc --noEmit   # TypeScript check
npm run build      # Production build (Next.js 16 Turbopack + Cache Components)
npm start          # Start production server
```

## npm Packages Used
**Dependencies (`package.json`):**
- `@radix-ui/react-slot` (`^1.5.4`)
- `better-auth` (`^1.7.31`)
- `class-variance-authority` (`^0.7.1`)
- `clsx` (`^2.1.1`)
- `framer-motion` (`^15.0.3`)
- `lucide-react` (`^1.94.0`)
- `next` (`16.5.3`)
- `react` (`19.3.1`)
- `react-dom` (`19.3.1`)
- `recharts` (`^3.11.3`)
- `sonner` (`^2.0.8`)
- `tailwind-merge` (`^3.7.3`)
- `zod` (`^4.6.7`)

**Dev Dependencies (`package.json`):**
- `@tailwindcss/turbopack` (`4.3.3`)
- `@types/node` (`^20`)
- `@types/react` (`^19`)
- `@types/react-dom` (`^19`)
- `eslint` (`^10`)
- `eslint-config-next` (`16.5.3`)
- `tailwindcss` (`4.3.3`)
- `typescript` (`^5`)
