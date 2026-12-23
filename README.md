# Camellia Shop

Curated multi-partner storefront and buying guide connecting regional shoppers across AliExpress, Shopz BD, Star Tech, TechDeal BD, Fabrilife, Releva BD, Illin BD, Shop in Shop, and Clothxtra.

## Project Structure

```text
public/              Static assets, product photos, robots.txt, sitemap.xml
src/
  components/        Reusable storefront, search, compare, and modal UI components
  context/           Client state for catalog, saved list, and theme
  data/              Curated product catalog records and image manifest
  utils/             Pure helpers for pricing, recommendations, search, and SEO schema
server/
  config.ts          Centralized server environment variable reader
  middleware/        Security headers (Helmet), HTTPS redirect, CORS, rate limiters, Zod validation
  siteController.ts  Server-side storefront configuration normalizer
  affiliateConfig.ts Partner affiliate link sanitization
server.ts            Express server entry point (API proxy + Vite/static serving)
tests/               Automated unit and structural verification tests
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in values locally (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Run tests, typecheck, and production build:
   ```bash
   npm test
   npm run lint
   npm run build
   npm start
   ```

## Environment Variables (Names Only)

Configure these variables in `.env` locally or in your hosting provider's Environment / Secrets panel:

- `PORT` — HTTP port (`3000` default)
- `NODE_ENV` — Runtime environment (`development` or `production`)
- `APP_URL` — Public canonical `https://` URL of your deployment
- `GEMINI_API_KEY` — Server-only key for optional backend storefront updates
- `SITE_CONTROL_SECRET` — Bearer secret protecting `/api/internal/*` routes
- `ALLOWED_ORIGINS` — Comma-separated allowed browser origins for CORS
- `API_RATE_LIMIT_MAX` — Requests per minute per visitor on `/api/*`
- `INTERNAL_RATE_LIMIT_MAX` — Requests per minute on `/api/internal/*`
- `GEOIP_PROVIDER_URL` — Optional HTTPS GeoIP endpoint template (`{ip}` placeholder)
- `GEOIP_API_KEY` — Optional server-only GeoIP bearer key
- `VITE_API_BASE_URL` — Optional public API base URL for static builds (never put secrets in `VITE_*` variables)

## Security & Deployment Checklist

- **Secrets**: Never store API keys, tokens, or `.env` files in client code, `README.md`, or Git history. Restrict keys by API and domain/IP in your cloud console with usage quotas and budget alerts.
- **GitHub Hygiene**: Keep private repositories for server/admin code, enable 2FA (authenticator app), turn on secret scanning, push protection, and Dependabot alerts, and develop in a `dev` branch before merging to `main`.
- **Hosting (Render / Cloud Run)**: Connect `main` branch, run `npm run build` / `npm start`, set secrets strictly in the host Environment panel, enable HTTPS redirect, and monitor `/api/health` with UptimeRobot.
- **Dependencies**: Run `npm audit` or `bun audit` before deploying.
