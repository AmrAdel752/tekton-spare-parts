# TEKTON — Auto Spare Parts Platform

A full-stack B2B catalog and lead-generation platform for a genuine auto spare parts distributor. Built with **Angular 21** (SSR, signals, Tailwind CSS 4) on the frontend and **ASP.NET Core 8 + EF Core + SQL Server** on the backend.

Customers browse a bilingual (English/Arabic, full RTL) catalog, build a **quote request** instead of a checkout cart — fitting a B2B, price-on-request business model — and the sales team manages leads, products, categories and brands from a dedicated admin console.

## Highlights

- **Bilingual storefront** — full English/Arabic UI with right-to-left layout, a runtime language switcher, and bilingual product content (name/description).
- **Quote Cart** — customers collect parts into a cart-like list and submit one quote request instead of checking out; the sales team follows up with pricing.
- **Wishlist & Compare** — save parts for later and compare up to three side by side.
- **Real authentication** — JWT access/refresh tokens with hashed passwords (replacing the project's original hardcoded shared-secret header).
- **Admin console** — dashboard analytics (charts for monthly quote volume, most-requested parts), product/category/brand management, image galleries, quote-request and contact-message inboxes, and settings.
- **Hardened API** — global exception handling, rate limiting on public write endpoints, structured logging (Serilog), seeded demo catalog on first run.
- **SEO & performance** — server-side rendering, per-route titles, lazy-loaded routes, skeleton loading states.

## Tech Stack

| Layer     | Stack |
|-----------|-------|
| Frontend  | Angular 21 (standalone components, signals, SSR), Tailwind CSS 4, RxJS |
| Backend   | ASP.NET Core 8, Entity Framework Core, SQL Server, JWT auth, Serilog |
| Auth      | JWT bearer tokens (access + refresh), BCrypt password hashing |

## Project Structure

```
Tekton/TektonAPI/       ASP.NET Core Web API (controllers, EF Core models, services, migrations)
tekton-frontend/        Angular 21 SPA (SSR-enabled)
```

## Running Locally

### 1. Backend API

Requirements: .NET 8 SDK, SQL Server LocalDB (installed with Visual Studio, or standalone).

```bash
cd Tekton/TektonAPI
dotnet ef database update   # creates the DB and applies migrations
dotnet run                  # serves on http://localhost:5028, seeds demo data in Development
```

On first run in Development, the API seeds:
- 10 categories, 10 brands, and 16 demo products with specs and placeholder imagery
- A default admin user: **username `admin`**, **password `Tekton@2026!`** (change it from Admin → Settings, or override via `AdminSeed:Username`/`AdminSeed:Password` in `appsettings.json` before first run)

Swagger UI is available at `http://localhost:5028/swagger` in Development.

### 2. Frontend

Requirements: Node.js 20+.

```bash
cd tekton-frontend
npm install
npm start        # serves on http://localhost:4200 with SSR
```

The frontend expects the API at `http://localhost:5028/api` (see `src/environments/environment.ts`).

### 3. Try it out

- Visit `http://localhost:4200`, browse products, switch language (EN/AR, top nav) and theme (light/dark).
- Add a few parts to the quote cart and submit a request.
- Log in at `/admin-login` with the seeded admin credentials to see the dashboard, manage the catalog, and review the quote request you just submitted.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for a free, step-by-step guide to putting this online as a
live demo (Vercel for the frontend, MonsterASP.NET for the backend + SQL Server).

## Notes

- Email notifications (quote/contact confirmations) are logged instead of sent unless SMTP is configured under `Smtp` in `appsettings.json` — no external setup is required to run the demo.
