# Camellia Shop — Phase 1 & Phase 2 Preparation
## ShopZ-first affiliate measurement and catalogue integrity

**Repository:** `mrmahbubur/Camellia-Shop`  
**Working branch:** `aistudio/camellia-complete-upgrade`  
**Production branch:** `main` — do not modify  
**Hosting:** Free GitHub Pages — preserve  
**Primary confirmed-conversion partner:** ShopZ  
**Other partners in audit scope:** Star Tech, TechDeal BD, Fabrilife, Shop in Shop, Illin BD, Releva BD, Clothxtra

## Release and safety rules

- Work only on `aistudio/camellia-complete-upgrade`.
- Do not merge, publish, deploy, trigger a Pages workflow, or change production settings.
- Do not write to `main`.
- Keep the existing React/Vite storefront, catalogue sources, product IDs, affiliate identifiers, referral parameters, analytics IDs, SEO output and working UX.
- No paid services, paid APIs, paid hosting, or backend dependency. GitHub Pages remains static.
- ShopZ has no API in this project. Do not invent one, scrape continuously, or describe catalogue snapshots as live.
- Do not invent product prices, availability, discounts, ratings, reviews, popularity, delivery coverage, or commissions.
- Never place credentials or partner dashboard secrets in browser code, repository files, or public logs.
- Any code change must be tested on the feature branch. Stop before merge or deployment and wait for explicit release approval.

## Current branch safety note

The branch comparison at preparation time reports `aistudio/camellia-complete-upgrade` as diverged from `main`: one unique commit ahead and two commits behind. The unique commit adds `docs/GOOGLE_AI_STUDIO_DETAILED_UPGRADE.md`. Preserve that document. Before changing application source, safely bring the feature branch up to the latest `main` while retaining its unique documentation commit. Do not force-reset or discard the branch's unique work. If a safe rebase/update cannot be completed, stop source edits and report the blocker. No production branch changes are permitted.

---

# Phase 1 — Analytics and conversion measurement

## 1.1 Objective

Make every genuine product-to-partner click measurable exactly once, with enough non-identifying context to identify which product, partner and placement earns attention. Keep navigation functional if GA4, GTM, consent state, or the network is unavailable.

ShopZ receives first priority in validation and reporting because it is the only partner the owner has confirmed generated commissions. This is a prioritisation decision, not permission to claim ShopZ is the highest-converting partner by rate or revenue; commission totals and click counts have not yet been supplied.

## 1.2 Existing implementation to preserve and inspect

Inspect the latest source versions of:

- `index.html` — existing GTM container `GTM-5PCPW73S` and GA4 ID `G-WLB318J8WC`.
- `src/context/ProductsContext.tsx` — `recordAffiliateClick`, `trackInteraction`, and `sendCamelliaAnalyticsEvent`.
- `src/utils/analytics.ts` — event schema and GA4/GTM dispatch.
- Product-card, quick-view, product-detail, search-suggestion, sponsor and partner-link click handlers.
- Existing analytics tests and test scripts.

Do not add a second GA4 tag, a second GTM container, or a duplicate global click listener. Do not rename the already-used `affiliate_click` event without checking the existing GA4 configuration and reports.

The earlier inspection found that `recordAffiliateClick(productId, store, category)` dispatches an outbound interaction with only those three values, while the analytics utility can carry richer product context. It also returns before attempting the server API when running on static hosting. Preserve that static-host behavior.

## 1.3 Required event payload

For a verified product outbound click, include only fields that are available and safe:

- `event_name`: retain the project's established affiliate event name.
- `product_id`: stable catalogue ID.
- `item_name`: product title, if already available to the click handler.
- `item_category`: actual catalogue category.
- `merchant`: canonical partner key/name (ShopZ normalised consistently).
- `link_type`: `product`, `category`, `search`, `portal`, or other existing supported destination classification.
- `placement`: card, quick view, detail page, search suggestion, or other actual UI placement.
- `currency` and `price`: only when present in the product record and valid; never infer or convert silently.
- `destination_host`: optional hostname only, if useful and privacy-reviewed. Never send the full affiliate URL or referral query string.

Do not send raw search terms, full affiliate URLs, referral tokens, email addresses, phone numbers, names, IP addresses, credentials, or other identifying data to GA4.

## 1.4 Implementation requirements

1. Extend the existing click-tracking path rather than adding a competing tracker.
2. Pass the product's existing context from the real click handler into the existing tracking function.
3. Ensure one physical click creates one affiliate event. Check nested card/button handlers and any delegated/global listeners for duplicate dispatch.
4. Fire analytics without delaying or cancelling the outbound navigation.
5. A blocked analytics request, missing `dataLayer`, unavailable `gtag`, or offline browser must not break the affiliate link.
6. Keep static GitHub Pages free of mandatory API calls. Preserve the current early return that skips server-side click logging on static hosting unless the API architecture has actually changed and been verified.
7. Distinguish product-specific destinations from store portal/category/search destinations. Never label a portal URL as a product page.
8. Keep consent/opt-out behavior consistent with the existing implementation and applicable requirements. Do not silently bypass consent.
9. Do not treat GA4 outbound clicks as completed purchases or commissions. Sales remain verified in the partner's own reporting dashboard unless a real approved conversion integration exists.
10. Add unit tests for the event payload, ShopZ canonical partner attribution, missing optional metadata, exactly-once dispatch, and non-blocking behavior.

## 1.5 Phase 1 acceptance criteria

- One test click on a ShopZ product creates exactly one existing affiliate event.
- The event identifies the correct product ID, ShopZ partner, category and UI placement.
- Optional price/currency fields are omitted when unavailable or invalid.
- The complete referral URL and referral token never enter analytics payloads.
- A blocked analytics environment does not stop the destination link from opening.
- No duplicate GA4/GTM tags or duplicate page-view events are introduced.
- Static hosting does not acquire a backend requirement.
- Tests, lint and production build pass on the feature branch.

---

# Phase 2 — Partner and product integrity audit

## 2.1 Audit priority

**Priority 1: ShopZ.** Audit all active ShopZ product records and outbound destinations first. Identify the best verified product-specific records for the owner to promote, but do not automatically reorder or delete catalogue items based only on the commission confirmation.

**Priority 2: Star Tech and TechDeal BD.** Review electronics/computing products and destination quality.

**Priority 3: Fabrilife, Shop in Shop, Illin BD, Releva BD and Clothxtra.** Review their active records using the same validation standard. No partner should be described as commission-producing unless the owner confirms it or supplies reporting evidence.

## 2.2 Source inventory

Inspect all actual sources and trace which ones feed the active product catalogue. Do not assume a single file is authoritative:

- `src/data/unifiedProductsData.ts`
- `src/data/catalogRecords.ts`
- `src/data/seoCatalogData.ts`
- Partner-specific catalogue JSON files under `src/data/`
- `src/data/productImageManifest.json`
- CSV snapshots under `public/assets/aistudio/`
- `src/utils/affiliateConfig.ts`
- `src/utils/affiliateCsv.ts`
- `src/utils/regionProfile.ts`
- `src/data/sponsorsData.ts`
- Product selectors and catalogue composition in `src/context/ProductsContext.tsx`

Document the active data flow and precedence rules before changing records. Avoid double-counting duplicate records that exist in snapshots and generated catalogues.

## 2.3 Per-product validation

For every active product record, check:

1. Stable product ID exists and is unique.
2. Partner key maps to one known canonical partner.
3. Affiliate URL exists and parses successfully.
4. URL protocol is HTTPS (unless a documented, verified exception exists).
5. Destination hostname is consistent with the claimed merchant.
6. Referral parameter is preserved exactly; never replace or strip a valid referral identifier.
7. URL destination is actually product-specific, category, search, or portal; set/retain the correct `urlKind`.
8. Product title, brand and category are non-empty and plausible.
9. Price is positive and has a supported currency; missing price remains missing.
10. Price status and collection/source date are represented honestly.
11. Image is present, mapped to the correct product, and not misleading. Fallback/illustrative images must not be presented as real product photography.
12. Product details/specifications are supported by the record/source.
13. Duplicate IDs and likely duplicate product records are flagged for review.
14. Category and partner attribution agree with the actual product and destination.

Do not click-test affiliate destinations in a way that generates false conversions or pollutes partner reporting. Use safe URL parsing and source review first. Any live destination checks must be deliberate and clearly separated from analytics tests.

## 2.4 ShopZ-specific validation

- Confirm the canonical ShopZ partner key and all aliases map to one store identity.
- Confirm the existing ShopZ referral handle and URL builder are preserved exactly.
- Confirm each ShopZ listing points to the intended product page, not a generic ShopZ homepage or category unless explicitly classified as such.
- Check whether any product has an expired, redirected, malformed or unrelated destination; mark it for owner review rather than silently deleting it.
- Check duplicate ShopZ products across source files and ensure one active record per genuine product where possible.
- Verify prices, currency, image mapping and source dates. Do not call a cached price live.
- Prepare a ShopZ review table with product ID, title, category, destination type, hostname, price/currency status, image status, duplicate warning and recommended action. Mask referral query values in any report.
- Do not claim commission rates, best-selling status, inventory, shipping terms or delivery times without current evidence.

## 2.5 Other-partner validation

Run the same validation for Star Tech, TechDeal BD, Fabrilife, Shop in Shop, Illin BD, Releva BD and Clothxtra. Use a canonical partner mapping table, but do not merge or rewrite partner identifiers until references across the catalogue, URL builders, filters, analytics and tests have been traced.

## 2.6 Safe corrections after audit

Only apply deterministic, evidence-backed fixes:

- Fix malformed URL encoding or invalid URL construction only when the correct intended destination is unambiguous.
- Correct a partner attribution only when the actual destination proves the correct partner.
- Mark portal/category/search destinations accurately.
- Preserve missing prices as missing and show the existing honest price-check state.
- Mark fallback images and avoid presenting them as real product images.
- Add validation helpers/tests for URL protocol, host mapping, referral parameter preservation, duplicate IDs and destination classification.
- For ambiguous or broken product records, create a review report and leave the record unchanged pending owner approval.
- Do not delete, fabricate, bulk-rewrite, or automatically replace products.

## 2.7 Phase 2 deliverables

Produce a report generated from the active catalogue data, with counts calculated at runtime or during the audit:

- Active product count by canonical partner and category.
- ShopZ active product count and detailed ShopZ review table.
- Valid, missing, malformed and suspicious affiliate URL counts.
- Product-specific vs category/search/portal destination counts.
- Partner-host mismatch count.
- Missing/fallback/illustrative image counts.
- Missing/invalid price and currency counts.
- Duplicate product ID and likely duplicate record counts.
- Stale/undated snapshot warnings.
- Records requiring owner decisions, with reasons.

Do not hard-code expected product counts into the report. Do not publish full referral URLs or referral tokens.

## 2.8 Phase 2 acceptance criteria

- Every active product is assigned to a known canonical partner or explicitly flagged as unresolved.
- Every outbound destination is classified correctly.
- ShopZ referral attribution is preserved for all verified ShopZ affiliate links.
- Invalid or ambiguous records are reported, not silently removed.
- No unsupported prices, images, specifications or trust signals are introduced.
- The report can be regenerated from current source data.
- Tests, lint and production build pass on the feature branch.

---

# Execution order

1. Safely update the existing upgrade branch from current `main`, preserving its unique playbook commit. If this cannot be done safely, stop and report.
2. Re-read current source and identify the active catalogue composition and all affiliate click entry points.
3. Complete the ShopZ-first product and destination audit.
4. Implement Phase 1 analytics enrichment and tests.
5. Implement Phase 2 deterministic validation/reporting and tests.
6. Run the repository's existing test, lint, type-check and build commands using the committed lockfile/package manager.
7. Review the feature-branch diff for accidental catalogue churn, secret leakage, duplicate analytics, generated-file changes and production workflow changes.
8. Report commit(s), files changed, test results, remaining owner decisions and limitations.
9. Stop. Do not merge, publish, deploy, or trigger the Pages workflow. Wait for explicit approval.

## Required final report

- Branch name and base commit used.
- Whether the branch was safely synchronized.
- ShopZ catalogue audit findings and counts.
- Other partner audit summary.
- Analytics changes and exact event contract.
- Files changed.
- Tests/lint/type-check/build results.
- Any records requiring owner decisions.
- Explicit confirmation that `main` was not modified and no deployment was started.
