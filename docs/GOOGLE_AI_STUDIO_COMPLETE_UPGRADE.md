# Camellia Shop — Google AI Studio Complete Upgrade Instructions

**Project:** `mrmahbubur/Camellia-Shop`  
**Live hosting (keep unchanged):** GitHub Pages  
**Current public URL:** https://mrmahbubur.github.io/Camellia-Shop/  
**Working branch for proposed changes:** `growth/ga4-affiliate-events`  
**Primary market:** Bangladesh  
**Languages:** English and Bangla  
**Budget:** Free services only; do not add paid dependencies or hosting.

## Non-negotiable safety and deployment rules

1. This is an upgrade of the EXISTING Camellia Shop codebase. Do not create a replacement app, a new repository, or a second storefront.
2. Preserve the current GitHub repository, commit history, product catalogue, image assets, affiliate partner configuration, routing, design system, working features, verification tags, and GitHub Pages deployment workflow.
3. Work only on the dedicated branch `growth/ga4-affiliate-events` (or another explicitly approved feature branch). Never push to `main`.
4. Do not merge a pull request, publish a GitHub Pages deployment, deploy to Cloud Run, Vercel, Render, Firebase Hosting, or any paid service. Do not change DNS, domains, repository settings, secrets, or hosting configuration.
5. Do not enable automatic deployment from the feature branch. The live site must remain unchanged until the owner explicitly approves a later merge/deployment.
6. Before editing, inspect the complete project and summarize its architecture, current features, data sources, deployment path, and any risks. Make a backup/export of the imported project before substantial changes.
7. Do not delete or rewrite large files, catalog data, images, or existing features merely to simplify the project. Make small, reversible, tested changes.
8. Never invent product names, product URLs, affiliate IDs, current prices, stock, ratings, reviews, discounts, delivery promises, merchant policies, or performance statistics. Mark missing information as unavailable.
9. Never expose secrets, API keys, private tokens, or environment values in browser code, Git commits, public logs, or `VITE_*` variables.
10. If a requirement cannot be completed safely with the existing free/static architecture, explain the limitation and provide a working free-compatible fallback instead of silently introducing a paid service.

## Existing architecture and important compatibility facts

- React 19 + TypeScript + Vite frontend.
- Node/Express server code exists in the repository, but GitHub Pages serves a static site and does not run Express.
- Existing GitHub Pages workflow builds the Vite app and publishes the generated `dist/` directory from pushes to `main`.
- Preserve the repository's GitHub Pages base path: `/Camellia-Shop/`.
- The project already contains product catalogues, partner-specific data, product images, search, filters, saved products, compare features, buying guides, SEO/routing utilities, regional logic, and existing UI components. Reuse and improve them rather than replacing them.
- Review `src/data/`, `src/components/`, `src/context/`, `src/utils/`, `public/`, `docs/`, `tests/`, `vite.config.ts`, `index.html`, and `.github/workflows/` before making changes.
- The current `package.json` scripts include `npm test`, `npm run lint`, and `npm run build`. Run all three after changes.
- Do not assume a backend API is available on GitHub Pages. The storefront must continue to work when no API is configured.

## Affiliate and catalogue requirements

### Partner links

- Preserve all existing legitimate partner IDs and product-specific affiliate destinations already in the repository.
- ShopZ affiliate handle: `mahbubur-rahman-shahin`.
- ShopZ referral base: `https://www.shopz.com.bd/?ref=mahbubur-rahman-shahin`.
- ShopZ does not provide an API for this project. Do not invent one, scrape it continuously, or claim live price/stock synchronisation.
- Preserve existing Amazon, AliExpress, Star Tech, Releva BD, Illin BD, TechDeal BD, Fabrilife, Clothxtra, Shop in Shop, ExonHost, and other valid partner integrations as found in the source.
- Prefer a verified product-specific affiliate URL. Do not replace product links with a generic category/store URL if a valid product URL already exists.
- If only a partner search/store URL is available, label the action honestly (for example, “Search at ShopZ”), not “Buy this exact product”.
- All outbound affiliate links must use safe attributes: `target="_blank"` and `rel="sponsored nofollow noopener noreferrer"`.
- Clearly disclose affiliate relationships near product listings and in the footer. Explain that Camellia Shop may earn a commission without additional cost to the customer and that checkout, delivery, returns, and current pricing are controlled by the partner store.
- Checkout always takes place on the partner website. Do not create a fake cart checkout or collect payment details.

### Product cards and catalogue quality

- Keep individual products, not just category links.
- Product cards should show a useful image, accurate product name, category, merchant, price when known, and concise factual details.
- Display price immediately below the product image/title area and clearly show currency (BDT for Bangladesh-focused listings).
- Use the source catalogue's real product data. If price is absent or stale, show “Check current price at store” rather than making up a number.
- Treat imported CSV/scraped prices as snapshots, not live prices. Show a “Price may change; confirm on partner site” notice.
- Do not create fake ratings, review counts, sale badges, stock warnings, countdowns, “bestseller” labels, or social proof.
- Use product images already licensed/available in the repository. If an image is missing, use a neutral placeholder and do not misrepresent a generic image as the exact product.
- Ensure category thumbnails and product images have descriptive alt text. Lazy-load below-the-fold images and reserve dimensions to reduce layout shift.
- Search suggestions must return products, not only category links. Search should work with product title, brand, category, merchant, and relevant aliases.
- Make the mobile product grid two columns at normal phone widths, with readable cards and no horizontal overflow. On very narrow screens, reduce spacing while preserving usability.
- Include useful categories, including electronics/accessories, health & beauty, women's fashion, and home/lifestyle, while retaining other existing categories where catalogue data supports them.

## Complete shopping experience

Audit and improve these areas without removing working functionality:

1. Homepage: clear Camellia Shop identity, useful value proposition, visible search, featured products, popular categories, Bangladesh-focused picks, partner/store trust information, and affiliate disclosure.
2. Navigation: responsive mobile menu, clear category and partner links, accessible focus states, and functional controls.
3. Product discovery: fast search, product-only suggestions, category filters, partner filters, sorting, pagination or progressive loading, and helpful empty states.
4. Product detail: image, name, factual details, current-price caveat, merchant, product-specific affiliate destination, related items, and disclosure.
5. Saved items: retain existing save functionality; provide clear empty state and remove/clear controls.
6. Compare: make existing comparison functionality usable on mobile and desktop; never compare invented specifications.
7. Buying guides: provide useful, truthful advice based on actual catalogue records and explain why products are included.
8. Trust pages: About, Contact, Privacy, Terms (if present), and Affiliate Disclosure. Do not expose the owner's private address, phone number, or personal details.
9. Footer: useful navigation, contact route, policy links, partner disclosure, language switch, and social sharing where valid links exist.
10. Sharing: working WhatsApp, Facebook, and Telegram share links using the current page/product URL and safe URL encoding. Do not claim that a share was sent automatically.
11. Accessibility: semantic HTML, labels, keyboard navigation, visible focus, adequate contrast, descriptive link names, and touch targets around 44px or larger.
12. Performance: avoid loading the entire catalogue into the DOM at once; optimize images, defer noncritical work, and prevent layout shifts.

## Bangladesh-first localization

- Make Bangladesh the default market where appropriate, but let visitors change region manually.
- Support English and Bangla UI. Translate navigation, labels, buttons, empty states, disclosures, common notices, and key shopping guidance—not just the language toggle.
- Use BDT for Bangladesh product prices when the source provides BDT. Do not convert currencies using hard-coded or invented exchange rates.
- Make the language and region controls real and persistent using privacy-conscious browser storage.
- Do not imply that a partner ships to Bangladesh unless verified. Show “Check delivery availability with the seller”.
- Respect Bangladesh date/number conventions where suitable. Do not infer a visitor's precise location or expose location details.

## Analytics and affiliate click tracking

- Existing `index.html` already has Google Tag Manager `GTM-5PCPW73S` and GA4 Measurement ID `G-WLB318J8WC`. Inspect before changing tags.
- Do not add duplicate GTM/GA4 scripts or duplicate page_view events.
- Keep analytics optional and respect applicable consent/opt-out settings. Do not send names, email addresses, phone numbers, raw IP addresses, or raw search text to analytics.
- Track useful anonymous events where the existing event system supports them: `view_item`, `select_item`, `view_category`, `affiliate_click`, `search` (without raw query text), `add_to_wishlist`, `compare_products`, and `buying_guide_interaction`.
- For affiliate clicks, send only non-identifying context such as product ID, category, merchant/partner, and link type. Do not send the full affiliate URL or personal data as event parameters.
- Ensure affiliate click tracking does not block navigation if analytics is unavailable.
- Validate events using GA4 DebugView/Realtime and browser network inspection. Never claim that affiliate sales/commissions are tracked unless the affiliate network actually provides that conversion data.

## SEO and social sharing

- Preserve the existing SEO system and verification meta tags in `index.html`. Do not remove or replace verification tags.
- Keep canonical URLs correct for `https://mrmahbubur.github.io/Camellia-Shop/` and the `/Camellia-Shop/` base path.
- Review page titles, descriptions, canonical links, Open Graph/Twitter metadata, sitemap, robots, 404 fallback, structured data, internal links, and image alt text.
- Structured data must be grounded in real product records. Never add fake ratings, reviews, prices, or availability.
- Make important category, store, guide, and product pages crawlable using the project's existing route/SEO approach.
- Do not add keyword stuffing or duplicate thin pages. Prioritize useful unique content.
- Keep the existing MITGO and other site-verification tags exactly intact unless the owner explicitly directs otherwise.

## Advertising and monetization

- Do not add intrusive advertising or pop-ups.
- Monetag is optional and must not be added unless the owner supplies/approves the exact placement code and confirms the publisher account is ready.
- Never fabricate ad codes, publisher IDs, CPM, revenue, impressions, or traffic.
- Keep ads clearly distinguishable from organic product recommendations and affiliate links.
- Do not make the site dependent on a paid ad network, paid API, paid database, paid domain, or paid hosting.

## Free GitHub Pages compatibility

- The public site must work as a static Vite build on GitHub Pages under `/Camellia-Shop/`.
- Do not make core browsing, catalogue, search, filters, saved items, compare, language switch, or affiliate navigation depend on Express or a server database.
- If optional API integration exists, keep it disabled by default when `VITE_API_BASE_URL` is absent. Handle API errors gracefully and fall back to static data.
- Never expose `GEMINI_API_KEY`, `SITE_CONTROL_SECRET`, database credentials, or server secrets in frontend code.
- Do not switch hosting to Cloud Run, Vercel, Render, Firebase Hosting, or any paid provider.
- Do not alter the GitHub Pages deployment workflow to deploy feature branches.

## Testing and acceptance criteria

Run and fix failures in:
- `npm ci` (or document clearly if lockfile mismatch makes this impossible; do not silently regenerate lockfiles without review)
- `npm test`
- `npm run lint`
- `npm run build`

Then test the actual preview:
- Desktop and mobile viewport; specifically two product columns on mobile.
- Navigation, search suggestions, category/partner filters, sorting, pagination, saved items, compare, product detail, language switch, region selector, share links, affiliate links, and disclosures.
- Confirm every affiliate button opens its intended destination and no product is linked to the wrong merchant.
- Confirm no console errors, broken assets, horizontal overflow, or broken `/Camellia-Shop/` routes.
- Confirm the static build works without a backend or secret keys.
- Confirm no duplicate GA4/GTM tags and that affiliate click events are emitted only once.
- Confirm no feature branch action deploys the site.

## Required working method

Use this order and do not skip ahead:

**Phase 1 — Audit only:** Inspect the project and produce a short feature/file map, known defects, risks, and a proposed change list. Do not modify files in this phase.

**Phase 2 — Plan:** Group changes into small, reversible batches. Identify files to edit and tests for each batch. Ask before any change that requires a paid service, new secret, external account, or deployment.

**Phase 3 — Implement:** Work in the existing app and existing branch. Preserve all existing data and working functionality. Implement the highest-impact improvements first: broken links/data integrity, mobile UX, product cards/search, affiliate disclosures, click tracking, SEO, and performance.

**Phase 4 — Verify:** Run tests, type-check, build, and interactive preview checks. Fix actual errors. Distinguish passed checks from checks that could not be run.

**Phase 5 — Report, do not publish:** Summarize files changed, user-visible improvements, tests and results, known limitations, and anything requiring owner input. Stop before merge or deployment. Wait for the owner's explicit approval before any live release.

## Final instruction

Do not respond with a generic plan only. Inspect the imported repository and perform the work in the phases above. Never claim a change is complete unless the code was actually changed and verified. Never claim the live website is updated: the owner must separately approve and perform the eventual merge/deployment.
