# Camellia Shop — Detailed Google AI Studio Upgrade Playbook

**Purpose:** Upgrade the existing Camellia Shop storefront in place. This is not a rebuild.  
**Repository:** `https://github.com/mrmahbubur/Camellia-Shop`  
**Default branch:** `main` (protected by the owner's no-publish instruction)  
**Safe working branch:** `aistudio/camellia-complete-upgrade`  
**Public site:** `https://mrmahbubur.github.io/Camellia-Shop/`  
**Hosting:** GitHub Pages — keep it free and keep it.  
**Main audience:** Bangladesh first, with international catalogue visitors supported.  
**Languages:** English and Bangla.  
**Owner's release rule:** No merge, push to `main`, or live deployment without a separate, explicit approval.

---

# PART A — READ THIS BEFORE EDITING ANYTHING

## A1. Strict rules

1. Import and edit the EXISTING repository. Do not create a replacement website, replacement repository, new storefront, or duplicate product catalogue.
2. Start from the latest `main` snapshot in the safe branch `aistudio/camellia-complete-upgrade`. Do not use the older `growth/ga4-affiliate-events` branch as the starting point: it has diverged from current `main`.
3. Never commit directly to `main`. Never merge a pull request. Never run a Pages deployment, Cloud Run deployment, Vercel deployment, Render deployment, Firebase deployment, or any other production deployment.
4. Do not modify repository Pages settings, custom domains, DNS, branch protection, repository secrets, GitHub environments, or billing settings.
5. Do not add paid services, paid APIs, paid hosting, paid databases, paid themes, or a paid domain. Do not make the app depend on a paid Gemini API key.
6. Before editing, complete the audit in Part B and show the owner the findings and implementation plan. Do not skip the audit and immediately rewrite the UI.
7. Preserve all existing working features and data. Do not mass-delete, replace, regenerate, reformat, or truncate large catalogue files, CSV files, image files, SEO route files, or generated assets.
8. Do not change affiliate partner identifiers, referral parameters, product IDs, ASINs, existing verified destinations, or tracking IDs.
9. Never invent product data, current prices, original prices, discounts, stock, delivery coverage, ratings, reviews, product specifications, sales numbers, merchant names, or social proof.
10. Do not scrape partner websites continuously or bypass partner restrictions. ShopZ has no API available for this project; do not invent an API or describe imported snapshots as live.
11. Keep private keys and credentials server-side. Never put secrets in React code, HTML, Git commits, public logs, screenshots, or `VITE_*` variables.
12. If a requested improvement cannot be implemented safely on static GitHub Pages, explain the limitation and deliver the best functional static fallback.
13. Do not change the production site merely because the AI Studio preview looks good. A preview is not a deployment.
14. At the end, stop and wait for the owner's explicit release approval.

## A2. Repository state and verified architecture

The repository audit found these current characteristics. Re-check them in the imported project because the branch may move forward:

- Frontend: React 19, TypeScript, Vite 8, Tailwind CSS 4 and Lucide icons.
- Backend code: Node/Express exists in `server.ts` and `server/`, but GitHub Pages is static hosting and does not run this server.
- App entry and composition: `src/main.tsx`, `src/App.tsx`.
- Main storefront components include `TopBar`, `Hero`, `CustomerThemesSection`, `StoreSection`, `StoreFilterBar`, `SponsorsSection`, `SeoContentSections`, `Footer`, `CartDrawer`, and a lazy-loaded `DedicatedRouteView`.
- Product discovery already includes a search suggestion dropdown, recent searches, category/brand/store suggestions, price filters, sorting, grid/list mode, pagination/page size, quick view and product comparison.
- State and commerce logic are in `src/context/ProductsContext.tsx` and `src/context/CartContext.tsx`.
- Product, category, merchant, partner, and image data are spread across `src/data/`, `public/assets/aistudio/`, CSV snapshots, and catalog JSON files. Do not assume one CSV is the entire catalogue.
- Search and recommendation logic already exists in `src/utils/catalogSearch.ts` and `src/utils/recommendations.ts`.
- Region and partner ranking logic exists in `src/utils/regionProfile.ts`.
- SEO route definitions and metadata exist in `src/data/seoCatalogData.ts` and `src/utils/seoSchema.ts`; pre-rendering exists in `src/utils/prerenderSeo.ts` and `vite.config.ts`.
- Tests currently include `tests/recommendations.test.ts`; `package.json` defines `test`, `lint`, and `build` scripts.
- The repository contains `bun.lock`. It does not contain a `package-lock.json` in the audited root tree. Do not use `npm ci` unless a package-lock is intentionally and correctly added after approval. Use Bun with the existing lockfile for isolated CI checks.
- Existing production workflow: `.github/workflows/deploy.yml`. It watches pushes to `main`, installs dependencies with `npm install --no-fund`, runs tests and TypeScript checks, builds Vite, uploads the Pages artifact and deploys it. Do not change its deployment behavior.
- Vite base path is configured in `vite.config.ts`; the production base path is `/Camellia-Shop/`. Do not hardcode root-relative asset paths that break GitHub Pages.
- `index.html` contains the existing GTM container `GTM-5PCPW73S` and GA4 measurement ID `G-WLB318J8WC`. Do not add duplicate tags or duplicate page-view events.
- The root HTML contains an Impact.com verification meta tag. A MITGO verification tag was requested previously, but was not found in the latest audited `main` `index.html` or the repository code search. If still required, restore the owner's supplied tag exactly: `<meta name="mitgo-verification" content="892bc51b-d387-45a2-baab-fa37e8d8e069" />`. Do not invent a different verification value. Keep the existing Impact tag intact.
- `public/` already contains favicon assets, app icons, `site.webmanifest`, `og-image.jpg`, `robots.txt`, and a large `sitemap.xml`. Do not recreate these blindly.
- A `docs/` generated/static site directory exists in the repository. Treat it as generated output/legacy build material unless the current deployment configuration proves otherwise. Do not hand-edit generated bundles or overwrite them as a substitute for source changes.

## A3. Important current-state warning

The previous pull request #1 for GA4 affiliate interaction tracking has been merged into `main`. The main-branch Pages workflow was observed running after that merge. Confirm the latest workflow result and live site status in GitHub before assuming the production site is unchanged. This playbook itself must stay on the safe feature branch and must not start another deployment.

The older branch `growth/ga4-affiliate-events` is not a clean base: it is behind and ahead of current `main`. Do not force-push, rebase destructively, or use it as the main AI Studio working copy. Use the newly created `aistudio/camellia-complete-upgrade` branch.

---

# PART B — PHASE 1: FULL AUDIT (NO FILE CHANGES)

Before editing, inspect and report all of the following.

## B1. Build and deployment map

Inspect:
- `package.json`, `bun.lock`, `vite.config.ts`, `tsconfig.json`
- `index.html`
- `.github/workflows/deploy.yml`
- `.gitignore`
- `src/main.tsx`, `src/App.tsx`
- Any build scripts that create the `docs/` output or pre-render SEO pages.

Report:
- Which command starts the local/AI Studio preview.
- Which command builds the static site.
- Which directory is actually published by GitHub Pages.
- Which base path the production build uses.
- Whether any current scripts write generated output into tracked directories.
- Whether there are multiple app builds (for example, a `docs` build and a `dist` build) and which one is authoritative.
- Whether a GitHub Pages build or deployment is currently running.

Do not change the production workflow as part of the audit.

## B2. Feature map

Inspect the source components and test actual interactions. Report whether each works:
- Desktop and mobile header/navigation.
- Homepage hero and category/collection entry points.
- Product catalogue and product cards.
- Search field, product suggestions, recent searches and keyboard behavior.
- Category, brand and partner-store filters.
- Price range and price-status filters.
- Sorting, pagination and grid/list modes.
- Product quick view/detail route.
- Save/favorite functionality.
- Compare functionality.
- Cart/shortlist behavior and the external merchant checkout explanation.
- Buying guide and recommendations.
- Region selector and currency display.
- Light/dark theme.
- Footer, privacy, terms, contact and affiliate disclosure.
- WhatsApp/Facebook/Telegram share actions.
- Sponsored placements and their labeling.
- Not-found/404 route and direct deep-link refresh.

Do not mark a feature as broken merely because it is not obvious in source; verify it in the running preview.

## B3. Catalogue and affiliate integrity

Inspect the real data models and every data source, including:
- `src/data/unifiedProductsData.ts`
- `src/data/catalogRecords.ts`
- `src/data/seoCatalogData.ts`
- Partner catalog JSON files under `src/data/`
- `src/data/productImageManifest.json`
- CSV files under `public/assets/aistudio/`
- Affiliate URL builders in `src/utils/affiliateConfig.ts`
- CSV import/parser logic in `src/utils/affiliateCsv.ts`
- Sponsor data in `src/data/sponsorsData.ts`

Create a catalogue integrity report with:
- Product count calculated from the active source, not a hard-coded number.
- Count by partner and category.
- Products with missing/invalid URLs.
- Products whose merchant does not match the destination domain.
- Product records with no image or only a fallback image.
- Product images flagged as illustrative.
- Missing/zero/negative prices.
- Currency and price-status inconsistencies.
- Duplicate product IDs and likely duplicate records.
- Products with portal/category/search destinations rather than product-specific links.
- CSV snapshots whose collection dates may be old.

Never publish the complete affiliate URL list in the report if it contains sensitive tokens. Do not silently delete questionable records: create a review list and ask for owner decisions.

## B4. Existing analytics audit

Inspect all tracking calls, especially:
- GTM and GA4 tags in `index.html`.
- `sendCamelliaAnalyticsEvent` in `src/context/ProductsContext.tsx`.
- `trackInteraction` and `recordAffiliateClick`.
- Click handlers in product cards, quick view, search suggestions, sponsor placements and partner-store links.

Verify:
- One affiliate click produces one `affiliate_click` event.
- Navigation still works when analytics is blocked or unavailable.
- No raw search query, full affiliate URL, email, phone, name, or IP address is sent to GA4.
- No duplicate GA4 configuration or duplicate `page_view` events exist.
- Analytics opt-out/consent behavior is clearly described and implemented where required.
- The affiliate network itself is not falsely described as sending sales/conversion data to GA4.

## B5. SEO and accessibility audit

Inspect:
- Root metadata and per-route dynamic metadata.
- Canonical URLs and `/Camellia-Shop/` base path.
- Static pre-render output for category/store/brand/guide/product routes.
- Sitemap entries, robots directives, 404 fallback, Open Graph image, icons and manifest.
- Structured data generated from actual records.
- Headings, labels, alt text, keyboard operation, focus styles, color contrast and mobile tap sizes.

Report real defects only. A dynamic React route is not automatically SEO-complete just because it updates the title at runtime; verify what the pre-rendered HTML contains.

## B6. Audit report format

Return:
1. Architecture and deployment summary.
2. Feature checklist with Passed / Failed / Not verified.
3. Catalogue and affiliate integrity findings.
4. Analytics and privacy findings.
5. SEO, performance, accessibility and responsive findings.
6. Risk ranking: Critical, High, Medium, Low.
7. Proposed implementation batches, files to edit and tests for each.
8. Any questions requiring owner approval.

**Stop after the audit. Do not modify source files until the owner approves the proposed implementation plan.**

---

# PART C — PHASE 2: IMPLEMENTATION PLAN

Once the owner approves the audit plan, implement small batches in this order.

## Batch 1 — Prevent data and affiliate mistakes

- Preserve product IDs and existing valid partner URLs.
- Validate URL protocols and merchant destinations.
- Use a single well-tested helper for outbound affiliate attributes.
- Use `rel="sponsored nofollow noopener noreferrer"` and `target="_blank"` for affiliate links.
- Identify the destination type: product, category, search, portal, or sponsored placement.
- Make button labels match the actual destination.
- Do not use generic store links as if they were product-specific.
- Keep historical prices marked as reference prices.
- If a price is missing, display “Check current price at partner store”.
- If a source price is stale, show a neutral price-check notice.
- Preserve the source/collection date when available.
- Never invent sale percentages, crossed-out original prices, stock, ratings or reviews.
- Keep affiliate disclosure visible close to product discovery and in the footer.

## Batch 2 — Product card and mobile shopping UX

- Keep the Camellia Shop brand identity and current design direction; do not replace it with a generic template.
- Keep mobile product cards in a two-column grid at normal phone widths.
- On very narrow devices, preserve readable text and controls; avoid forcing a single column unless two columns would be genuinely unusable.
- Make image dimensions stable to prevent layout shifts.
- Use `object-fit` intentionally; do not stretch product images.
- Keep the product name readable, price visible directly beneath the image/title region, merchant identified, and action obvious.
- Show BDT for Bangladesh-native prices. Never label a USD conversion as the seller's BDT price.
- Make the main action clear: “View at ShopZ”, “View at Star Tech”, or “View product” according to the actual URL.
- Add a concise factual detail line only when present in product data.
- Do not crowd cards with too many badges.
- Ensure quick view and compare controls are reachable and usable on touch screens.

## Batch 3 — Search and catalogue navigation

- Search must return product suggestions as the primary results. Categories, stores and brands may remain additional navigation suggestions.
- Match product title, brand, category, merchant and curated search aliases.
- Support Bangla and English input where the catalogue has corresponding terms; do not claim semantic AI search unless actually implemented.
- Add clear loading, no-results and error states.
- Keep keyboard navigation (up/down, Enter, Escape), focus management and screen-reader labels correct.
- Debounce only where it improves performance; do not delay local in-memory search unnecessarily.
- Preserve recent-search privacy controls and provide a clear-history action.
- Ensure filters and search can be combined and cleared independently.
- Make pagination/page size predictable and preserve query/category/store state in URLs where the current router supports it.

## Batch 4 — Bangladesh-first language and region experience

- Default to Bangladesh/BDT only where the app's current region model and source prices support it.
- Build a complete English/Bangla dictionary for all visible interface text: navigation, search, product actions, filters, empty states, notices, disclosures, legal pages and key buying-guide text.
- Do not implement a fake language switch that changes only a few headings.
- Ensure the selected language persists and can be changed at any time.
- Ensure the selected region persists and can be changed manually.
- Keep Bangladeshi partner stores visible and relevant without claiming delivery coverage that is not verified.
- Do not geolocate using a hard-coded country. For GitHub Pages, use browser language/time-zone only as a weak initial hint and always allow manual selection.
- Keep partner-specific currency. Use exchange-rate data only if a legitimate free source is configured and attribution/limits are clear; otherwise do not invent conversion rates.
- Format BDT and other supported currencies with `Intl.NumberFormat` and explicit currency codes.

## Batch 5 — Saved products, compare and buying guide

- Preserve existing saved products/cart/compare behavior.
- Distinguish “save for later” from a real cart or checkout. All purchases remain on the partner's site.
- Provide separate clear controls for saved items and personalization data if both exist.
- Make comparison use only actual available specifications. Render “Not provided” for missing fields.
- Buying-guide inputs should change ranking in a deterministic, testable way.
- Explain recommendations using true catalogue attributes, selected budget, selected category/need, and available partner/region information.
- Do not invent purchase popularity, urgency or user ratings.
- If a product has no price, do not rank it as the cheapest or as being within budget.

## Batch 6 — Trust, disclosures and sharing

- Keep an honest About page explaining that Camellia Shop is a product-discovery/affiliate catalogue, not the seller.
- Keep Contact, Privacy, Terms (if present), and Affiliate Disclosure reachable from the footer.
- Do not publish the owner's street address, precise location, personal phone number or full legal name.
- The preferred public display identity is “M R S” unless the owner changes it.
- Review any email/contact details already visible in the existing footer. Do not add new personal contact details without explicit approval.
- Add a short affiliate disclosure near product listings and a complete disclosure page.
- Include the Amazon Associates statement only if the current Amazon affiliate programme/account is active and the statement is accurate.
- Sponsored placements must be clearly labeled “Sponsored”; never blend paid placements into organic recommendations.
- Use official share URLs and encode the current page/product URL. Sharing must require a user action and must not claim success before the platform opens.

## Batch 7 — Analytics and conversion measurement

- Keep existing GTM `GTM-5PCPW73S` and GA4 `G-WLB318J8WC`. Do not duplicate either tag.
- Keep the already merged affiliate click tracking; inspect and correct it rather than adding a second event layer.
- Use one consistent event name for outbound affiliate clicks: `affiliate_click`.
- Recommended non-identifying parameters: product_id, item_category, merchant, link_type, interaction_type.
- Do not send full affiliate URLs, raw search terms, user identity, email, phone, raw IP, or any secret.
- Track only meaningful interactions: product view, category/store view, saved item, compare, buying-guide interaction and affiliate click.
- Ensure each click event is emitted once, even if both a card handler and a global click handler exist.
- If analytics is blocked, the link must still open normally.
- Do not claim affiliate revenue/sale tracking unless the affiliate partner has a real conversion reporting integration.

## Batch 8 — SEO and discoverability

- Keep the existing route model and pre-render pipeline.
- Confirm the canonical URL for the home page is `https://mrmahbubur.github.io/Camellia-Shop/`.
- All internal asset links and route links must work under `/Camellia-Shop/`.
- Do not use absolute `/assets/...` URLs that escape the repository base path.
- Keep existing favicon, app icons, web manifest, OG image, robots.txt and sitemap; update only if validation finds a real issue.
- Use unique page titles/descriptions for meaningful product/category/store/brand/guide pages.
- Keep one clear H1 per page and logical H2/H3 hierarchy.
- Product JSON-LD must use real name, image, brand, description, price, currency and availability only where verified.
- Do not add aggregate ratings or reviews unless verified, authentic review data is available and permitted.
- Ensure sitemap URLs are canonical, absolute, and not query-filter duplicates.
- Do not create hundreds of thin SEO pages with copied text.
- Keep existing Impact verification meta tag. Restore the exact MITGO tag from Part A2 if it remains required by the owner's MITGO account; do not alter other verification tags.

## Batch 9 — Performance and accessibility

- Inspect the real production bundle and largest chunks. Do not assume a file size alone proves poor performance; measure.
- Keep existing manual chunking and lazy-loaded route components unless testing shows a problem.
- Avoid rendering the full 3,000+ item catalogue at once.
- Use pagination or progressive rendering with crawlable route behavior.
- Optimize large images only with source originals preserved and no visual distortion.
- Keep alt text meaningful; decorative images should have empty alt.
- Ensure every interactive control has an accessible name, keyboard behavior and visible focus.
- Test light and dark themes for contrast.
- Test at 320px, 360px, 390px, 768px and desktop widths.
- Check reduced-motion preferences and avoid intrusive animations.

---

# PART D — STATIC HOSTING AND BACKEND BOUNDARIES

## D1. What GitHub Pages can do

The public site is a static frontend. It can support:
- Catalogue browsing from bundled files.
- Product search and filters.
- Product pages and pre-rendered SEO pages.
- Saved items and compare in browser storage.
- Region/language preferences in browser storage.
- Local deterministic recommendations.
- Affiliate link navigation.
- GA4/GTM client-side events, subject to consent and browser blocking.

## D2. What GitHub Pages cannot do by itself

GitHub Pages cannot run the Express server. It cannot safely hold secret keys, write durable shared customer profiles, proxy private partner APIs, or maintain server-side databases.

- Keep Express server code separate from the static website.
- Do not make the storefront unusable when the API is missing.
- If an API is optional, use the existing `VITE_API_BASE_URL` pattern and a static fallback.
- Never put `GEMINI_API_KEY`, `SITE_CONTROL_SECRET`, database credentials or private API keys in `VITE_*` variables.
- Do not introduce Firebase/Firestore, Cloud Run, Cloudflare Workers, or another service without explaining free-tier limits, privacy implications and asking for approval first.
- Do not claim a local JSON file is durable cloud storage.

---

# PART E — TESTING AND QUALITY GATES

## E1. Use the existing lockfile correctly

The audited root contains `bun.lock`, not `package-lock.json`.

For isolated feature-branch CI, use:
- `oven-sh/setup-bun@v2`
- `bun install --frozen-lockfile`
- `bun run test`
- `bun run lint`
- `bun run build`

Do not use `npm ci` without a committed npm lockfile.

The existing production deploy workflow currently uses `npm install --no-fund`. Do not change that production workflow as part of this upgrade. Do not add a deploy job to the new CI workflow.

## E2. Create a safe CI workflow only on the feature branch

If the owner approves adding CI, create `.github/workflows/ci.yml` on `aistudio/camellia-complete-upgrade` with:
- Trigger on push to `aistudio/**` and pull requests targeting `main`.
- Read-only repository permissions.
- Bun setup and frozen-lockfile install.
- Test, TypeScript check and production build.
- No Pages action, no artifact deployment, no cloud credentials, no write permissions, no production environment.
- No deployment trigger.

Note: GitHub does not load a pull-request workflow that exists only on the PR branch until it is present on the base branch. The branch push trigger is therefore useful for testing before merge.

## E3. Automated checks

Run:
1. `bun install --frozen-lockfile`
2. `bun run test`
3. `bun run lint`
4. `bun run build`

If Bun is unavailable in the Google AI Studio runtime, use its supported package manager but do not modify or regenerate the lockfile without explaining the impact. Do not report tests as passed if they were not executed.

## E4. Manual browser checks

Test all of these in the AI Studio preview:
- Homepage loads without console errors.
- Direct open and refresh of home, category, store, brand, guide, product and trust routes.
- Correct `/Camellia-Shop/` base path.
- Mobile menu opens/closes and does not trap the screen.
- Product grid is two columns on mobile.
- Search suggestions show real product results.
- Search, category, store, brand and price filters combine correctly.
- Sorting and pagination work.
- Save/remove/clear works.
- Compare add/remove/clear works.
- Buying guide changes recommendations.
- Language switch translates all core UI.
- Region switch changes partner priority and currency presentation correctly.
- Product image fallback works.
- Every outbound affiliate destination matches the correct product/partner.
- All external affiliate links have safe rel attributes.
- Affiliate disclosure is visible.
- Sponsored placements are labeled.
- Share actions use the current page URL.
- Theme switch works.
- Keyboard navigation and focus states work.
- No horizontal overflow at 320px, 360px, 390px, 768px and desktop.
- Site remains usable with API unavailable and analytics blocked.

## E5. Analytics checks

Use GA4 DebugView or Realtime and browser developer tools:
- Verify exactly one `affiliate_click` event per intentional click.
- Verify product ID/category/merchant/link type are correct.
- Verify no full affiliate URL or personal information is sent.
- Verify click-through still works when the analytics script is blocked.
- Do not mistake your own test visits for real customer traffic or sales.

## E6. Release gate

Before any release, provide:
- Commit SHA and branch name.
- Changed file list.
- Test results with actual logs or workflow links.
- Screenshots or descriptions of desktop and mobile preview checks.
- Affiliate destination validation summary.
- Analytics event validation summary.
- SEO and accessibility validation summary.
- Remaining defects and risks.
- Exact statement that no production deployment has been made by this task.

Stop and wait. The owner must explicitly approve merging/deployment in a separate message.

---

# PART F — GOOGLE AI STUDIO WORKFLOW

1. Open Google AI Studio Build mode.
2. Import the existing GitHub repository `mrmahbubur/Camellia-Shop`.
3. Select branch `aistudio/camellia-complete-upgrade` if the import UI allows branch selection.
4. Confirm the project files include `src/App.tsx`, `src/components/`, `src/context/`, `src/data/`, `src/utils/`, `public/`, `server.ts`, `tests/`, `package.json`, and `bun.lock`.
5. If Google AI Studio only imports the default branch and does not let you select the feature branch, do not enable GitHub sync to `main`. Use an isolated project copy or ask for a safe branch workflow first.
6. Add this Markdown file to the AI Studio project as the authoritative project brief.
7. Paste the Phase 1 prompt below. Wait for the audit before requesting implementation.
8. After the owner approves the audit plan, implement one batch at a time and run checks after each batch.
9. Before using GitHub Sync/Push, inspect the destination branch and complete diff. Never select `main`.
10. Do not click Merge, Publish, Deploy, or any production release action.

## First prompt to paste into AI Studio

```text
You are upgrading my EXISTING Camellia Shop repository. Read the complete file
docs/GOOGLE_AI_STUDIO_DETAILED_UPGRADE.md first.

Use the latest code from branch:
aistudio/camellia-complete-upgrade

Do not rebuild the website from scratch. Do not replace the project, product
catalogue, design system, affiliate links, or working features.

Start with PART B — PHASE 1: FULL AUDIT ONLY.
Inspect the actual source and run the preview if available. Return the audit
report in the exact format in Part B6. Clearly distinguish verified facts from
assumptions and unverified items.

Do not edit files, commit, sync, merge, publish, or deploy during the audit.
Wait for my explicit approval of the audit and implementation plan.
```

## Implementation prompt after audit approval

```text
I approve the audit plan, subject to the no-publish rules in the project brief.

Implement only the first approved batch on branch
aistudio/camellia-complete-upgrade. Preserve all current data and working
features. Make the smallest safe changes, add or update focused tests, and
run the relevant checks.

Do not move to the next batch until you report:
- files changed,
- exact behavior changed,
- tests run and results,
- preview checks completed,
- remaining issues.

Never merge or deploy. Wait for my approval before the next batch.
```

## Final review prompt

```text
Perform the complete acceptance checklist in Part E against the final feature
branch. Do not edit or deploy during this review. Verify the real code and
preview, not just the written plan. Return passed, failed, and not-verified
items separately. Include the exact commit SHA and confirm whether any
production deployment was triggered. Stop before merge or deployment.
```

---

# PART G — EXPECTED END RESULT

The goal is a trustworthy, polished, Bangladesh-friendly multi-partner product discovery storefront with:
- Existing Camellia Shop branding and source project preserved.
- Individual products and correct affiliate destinations.
- Clear, honest reference pricing and seller-controlled checkout.
- Useful product search and category/store navigation.
- A two-column mobile product grid.
- Functional English and Bangla interface.
- Working save, compare and buying-guide tools.
- Clear affiliate and sponsored disclosures.
- Reliable GA4 affiliate-click measurement without duplicate events.
- Correct crawlable SEO routes and metadata.
- Fast, accessible, responsive pages.
- Static GitHub Pages hosting with no paid backend requirement.
- A tested feature branch ready for the owner's review.

**The final goal is not to publish automatically. The final goal is to deliver a verified, reviewable upgrade and let the owner decide when to release it.**
