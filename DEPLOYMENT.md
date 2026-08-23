# Deployment Guide (Free Tier)

This deploys TEKTON as a **live demo** to show clients — free, no credit card required on
either service. The stack stays split across two specialized free hosts:

| Part | Host | Why |
|---|---|---|
| Backend API + SQL Server | [MonsterASP.NET](https://www.monsterasp.net/ASP.NET-Freehosting/) (Free plan) | Real MSSQL included, no code changes needed — this app already targets SQL Server |
| Frontend (Angular SSR) | [Vercel](https://vercel.com) (Hobby plan) | Zero-config Angular SSR support, global CDN, best first-impression speed for a demo |

> Vercel's free Hobby plan is for personal/non-commercial use. It's fine for this demo. Once
> a paying client wants their own instance live long-term, that instance should move to a
> paid plan (Vercel Pro) or the client's own hosting.

Do these in order — the backend needs to exist before the frontend can point at it.

## Part A — Backend + Database (MonsterASP.NET)

1. Sign up at [monsterasp.net](https://www.monsterasp.net/) (free, no card).
2. Create a new site → choose **.NET 8** → enable the included **MSSQL** database on the
   free plan.
3. Copy the connection string MonsterASP.NET gives you for the new database.
4. In the site's control panel, add these **environment variables** (this keeps every
   secret out of git — nothing below should ever be committed):

   | Key | Value |
   |---|---|
   | `ASPNETCORE_ENVIRONMENT` | `Production` |
   | `ConnectionStrings__DefaultConnection` | the connection string from step 3 |
   | `Jwt__Key` | a random 32+ character string (e.g. generate one with `openssl rand -base64 32`) |
   | `AdminSeed__Username` | `admin` (or your choice) |
   | `AdminSeed__Password` | a strong password — **not** the one in `appsettings.json` |

   Leave `Smtp__*` unset for now — the app just logs quote/contact confirmations instead of
   emailing them, which is fine for a demo (see root `README.md`).

5. Deploy the `Tekton/TektonAPI` project. MonsterASP.NET's own guide covers this step by
   step: [Deploy a .NET Core app with MSSQL using Visual Studio](https://help.monsterasp.net/books/deploy/page/how-to-deploy-net-core-web-application-with-mssql-using-visual-studio).
   In short: download the Web Deploy publish profile from your site's control panel, then in
   Visual Studio right-click **TektonAPI → Publish → Import Profile**, and publish.
6. On first run the app applies EF Core migrations and seeds demo categories, brands,
   products and the admin account automatically (idempotent — safe on every restart).
7. Verify it's alive: open `https://<your-site>.runasp.net/health` — you should see
   `{"status":"healthy", ...}`.

## Part B — Frontend (Vercel)

1. Open [tekton-frontend/src/environments/environment.production.ts](tekton-frontend/src/environments/environment.production.ts)
   and replace the placeholder with your real MonsterASP.NET URL from Part A, e.g.:
   ```ts
   apiBaseUrl: 'https://your-site.runasp.net/api',
   staticImagesBaseUrl: 'https://your-site.runasp.net',
   ```
   Commit and push this change.
2. Sign up at [vercel.com](https://vercel.com) with your GitHub account (free, no card).
3. **Add New → Project**, import `AmrAdel752/tekton-spare-parts`.
4. Set **Root Directory** to `tekton-frontend` (this is a monorepo — Vercel needs to know
   the Angular app isn't at the repo root). Vercel auto-detects the Angular SSR build.
5. Deploy. Vercel gives you a `https://<project>.vercel.app` domain.

## Part C — Connect them (CORS)

1. Open [Tekton/TektonAPI/appsettings.Production.json](Tekton/TektonAPI/appsettings.Production.json)
   and replace the placeholder with your real Vercel domain from Part B:
   ```json
   "Cors": { "AllowedOrigins": [ "https://your-project.vercel.app" ] }
   ```
2. Commit, push, and re-publish the backend (Part A, step 5) so the new CORS setting takes
   effect.

## Verify

- Visit your Vercel URL, browse products in both languages, add a few to the quote cart and
  submit a request.
- Log in at `/admin-login` with the `AdminSeed__*` credentials you set in Part A and confirm
  the quote request shows up in the admin console.

## Before a real client goes live on this

This setup is meant to *demo* the product, not run a paying client's business on the free
tier. Before that happens: rotate every credential above to values only that client's team
holds, move to a paid host with backups and uptime guarantees, and re-check the readiness
checklist covered earlier (tests, monitoring, custom domain, etc.).
