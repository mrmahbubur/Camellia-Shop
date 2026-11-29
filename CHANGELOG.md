# Changelog

## 2026-11-29 — Security & Structure Hardening
- Centralized all server environment variables into `server/config.ts`.
- Added `server/middleware/security.ts` with Helmet security headers (`nosniff`, `Referrer-Policy`, CSP `frame-ancestors`, production HSTS), HTTPS proxy redirect, tightened CORS origin checks, `express-rate-limit` rate limiting, constant-time Bearer token comparison with brute-force lockout and warning logs, GeoIP outbound SSRF validation, `zod` request validation, and generic error handling.
- Updated `.env.example` to variable names only (`NAME=`) and documented architecture, setup, and deployment checklist in `README.md`.
- Added `public/sitemap.xml`, expanded `public/robots.txt`, and added Privacy Policy, Terms of Service, and Contact dialogs in `src/components/Footer.tsx`.
- Restricted `.github/workflows/deploy.yml` auto-deployment to the `main` branch with pre-build test and typecheck verification.
