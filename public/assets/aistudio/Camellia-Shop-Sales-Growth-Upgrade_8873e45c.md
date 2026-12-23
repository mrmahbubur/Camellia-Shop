# Camellia Shop — Complete Affiliate Sales Growth & Conversion Upgrade
**Implementation specification for Google AI Studio**

**Project:** Camellia Shop  
**Repository:** https://github.com/mrmahbubur/Camellia-Shop  
**Live site:** https://mrmahbubur.github.io/Camellia-Shop/  
**Preferred working branch:** `aistudio/camellia-complete-upgrade`  
**Hosting target:** Existing free GitHub Pages deployment  
**Primary market:** Bangladesh  
**Languages:** English and Bangla  
**Primary business model:** Affiliate product discovery and referral commissions  
**Budget constraint:** Free services and free-tier tools only

---

## 1. Mission and expected outcome

Upgrade the existing Camellia Shop into a trustworthy, fast, mobile-first affiliate shopping discovery website that helps visitors find relevant products, understand their value, compare alternatives, and visit the correct merchant product page through properly tracked affiliate links.

The goal is not simply to increase page views. The goal is to improve the quality of visits and the proportion of visitors who click through to a merchant and, where affiliate reporting allows, generate confirmed commissions.

The upgrade must be made inside the existing project. Do not replace the project with a new template, rebuild it from scratch, or remove working functionality merely to make the implementation easier.

### Success objectives

1. Increase relevant product discovery.
2. Increase product-detail engagement.
3. Improve the rate of product views that lead to affiliate clicks.
4. Make product search and category browsing easier.
5. Improve mobile shopping usability.
6. Increase trust through accurate product information and clear disclosures.
7. Identify high-performing products and weak pages through reliable analytics.
8. Improve organic search visibility for useful product and buying-guide content.
9. Preserve performance, accessibility, and maintainability.
10. Keep the site deployable on free GitHub Pages hosting.

Do not promise a particular sales or commission increase. Results depend on traffic quality, product availability, merchant checkout experience, affiliate attribution, and customer demand.

---

## 2. Non-negotiable project rules

### 2.1 Preserve the existing project

- Begin by auditing the current repository and current branch.
- Keep the existing React, TypeScript, Vite, Tailwind and component architecture unless a demonstrated technical issue requires a minimal change.
- Reuse existing components, product data, utilities, contexts, routing, styles, SEO structures and tests wherever practical.
- Do not delete existing working features without documenting the reason and obtaining approval.
- Do not replace real catalogue entries with invented demo products.
- Do not overwrite product images, affiliate destinations, partner identifiers, or product details with guesses.
- Do not hand-edit generated bundles or build output.

### 2.2 Free-only implementation

- Use the existing free GitHub Pages hosting.
- Prefer browser-native capabilities and existing project dependencies.
- Do not add paid APIs, paid databases, paid analytics products, paid hosting, paid automation services, or paid AI services.
- Do not introduce a backend requirement for features that can be implemented safely as a static site.
- Do not add a dependency unless it provides a clear benefit and is compatible with the existing project.
- If a requested feature cannot be delivered safely on static hosting, explain the limitation and offer a free, static-compatible alternative.

### 2.3 Publishing and approval protection

**No publishing without explicit approval.**

- Work only on the approved working branch: `aistudio/camellia-complete-upgrade`.
- Never push upgrade work to `main`.
- Never merge a pull request unless the user explicitly approves that specific merge.
- Never trigger a production deployment intentionally.
- Do not change GitHub Pages settings, repository secrets, domain settings, or production workflow triggers.
- Do not claim that changes are live unless deployment has actually been approved and verified.
- At the end, provide a change summary, test results, changed-file list, known limitations, and review instructions.
- Wait for explicit approval before merging or publishing.

### 2.4 Affiliate and data integrity

- Preserve the actual affiliate partner configurations and referral identifiers already present in the repository.
- Preserve the ShopZ referral handle `mahbubur-rahman-shahin` and the existing referral URL pattern:
  `https://www.shopz.com.bd/?ref=mahbubur-rahman-shahin`
- ShopZ does not provide an API in the current project context. Do not invent an API, scrape restricted content, or claim live synchronisation.
- Use individual product affiliate URLs wherever real, valid product URLs exist.
- Use a category or partner landing page only when an individual product destination is not available.
- Never invent prices, discounts, stock status, ratings, review counts, product specifications, shipping claims, or merchant policies.
- If a value cannot be verified, omit it or label it clearly as unavailable / not verified.
- Keep affiliate disclosures visible and understandable.

---

## 3. First task: audit before changing code

Do not start by redesigning the homepage. First inspect the real current project and produce an audit report.

### 3.1 Repository and architecture audit

Inspect:

- `package.json` and existing scripts.
- `bun.lock` and the actual package manager setup.
- `src/main.tsx`, `src/App.tsx` and routing.
- Main page and shared components.
- Product and cart contexts.
- Product catalogue files and data loading.
- Affiliate partner configuration and outbound-link helpers.
- Search, filter, sorting, recommendation and comparison utilities.
- Analytics events and consent/disclosure handling.
- SEO metadata, structured data, sitemap, robots and pre-rendering.
- Existing test files and CI workflows.
- GitHub Pages base path and SPA fallback handling.

Do not assume that one CSV file is the complete catalogue. Trace how every product source is imported, merged, normalised, filtered and rendered.

### 3.2 Existing product and affiliate audit

For each product record, check whether the following fields exist and whether they are valid:

- Stable product ID.
- Product title.
- Category and subcategory.
- Brand, when known.
- Product image or image fallback.
- Current price, if verified.
- Previous price or discount, only if verified.
- Currency.
- Short description.
- Important product features.
- Merchant / partner.
- Individual product destination URL.
- Affiliate tracking destination.
- Availability or last-checked information, if supported.
- Language or translation data, where applicable.

Identify:

- Missing images.
- Broken image paths.
- Duplicate products.
- Duplicate IDs.
- Missing or malformed URLs.
- Category mismatches.
- Products with incomplete descriptions.
- Stale or unverified price data.
- Generic category links incorrectly used instead of available product links.

Do not automatically delete incomplete products. Classify them and recommend a safe correction.

### 3.3 Analytics audit

Check the current Google Tag Manager and GA4 setup before adding anything.

Known existing identifiers in the repository context:

- Google Tag Manager: `GTM-5PCPW73S`
- GA4 measurement ID: `G-WLB318J8WC`

Verify the current source files before relying on these values. Do not duplicate existing tags or initialise GA4 twice.

Inspect the current affiliate click and storefront interaction tracking in `src/context/ProductsContext.tsx`. Identify which events fire, their parameters, and whether events are duplicated or missing.

### 3.4 Audit report format

Before implementation, provide:

1. Existing functionality that already works.
2. Existing functionality that needs improvement.
3. Broken or incomplete areas.
4. Product data integrity findings.
5. Affiliate-link integrity findings.
6. Analytics findings.
7. SEO and accessibility findings.
8. Mobile usability findings.
9. Performance findings.
10. Prioritised work plan with risk and expected benefit.

Clearly distinguish verified repository facts from assumptions.

---

## 4. Conversion-focused homepage

The homepage should help a new visitor understand what Camellia Shop offers and discover products quickly.

### 4.1 Homepage sections

Use the existing page composition and adapt it rather than replacing it without reason.

Recommended order:

1. Header and primary navigation.
2. Search bar with useful suggestions.
3. Hero area with a concise value proposition.
4. Category shortcuts.
5. Best Deals / Featured Deals.
6. Popular Products.
7. Recently Added Products, only when dates are reliable.
8. Products by category.
9. Product comparison or buying-guide highlights.
10. Trust and affiliate disclosure information.
11. SEO-friendly buying-guide content.
12. Footer with important pages and contact information.

Avoid excessive banners, pop-ups, animation, and visual clutter.

### 4.2 Hero area

The hero area should:

- Explain that Camellia Shop helps visitors discover products and offers.
- Have one clear primary action such as “Explore Products”.
- Have a secondary action such as “Browse Categories”.
- Use a responsive image or existing visual asset.
- Avoid unsupported statements such as “lowest price in Bangladesh” or “guaranteed best deal”.
- Avoid fake countdowns and urgency messages.

### 4.3 Category shortcuts

Preserve and clearly present the existing main categories:

- Electronics & Accessories
- Health & Beauty
- Women's Fashion
- Home & Lifestyle

Each category should have a recognisable visual, accessible label, useful description, and working route or filter.

### 4.4 Featured and best-deal logic

A product can be labelled a deal only when there is reliable evidence for the price or offer.

- Do not calculate a discount using an unverified previous price.
- Do not create fake “today only” offers.
- Do not display “limited stock” unless the merchant data supports it.
- If price freshness cannot be confirmed, use neutral labels such as “Explore Product” or “Popular Pick”.
- Make the deal section easy to update from the existing data model.

---

## 5. Product cards that encourage useful clicks

Product cards are a high-priority conversion area.

### 5.1 Required card content

Where data exists, each product card should show:

- Product image.
- Product title.
- Brand, if known.
- Category.
- Current price and currency.
- Previous price and discount only when verified.
- Two or three concise product highlights.
- Merchant name.
- A clear “View Deal” or “View Product” action.
- Optional save / compare controls if already supported.

The price should be visually close to the product image and title, easy to read on mobile, and never hidden behind a hover interaction.

### 5.2 CTA behaviour

- Use clear action wording: “View Deal”, “View Product”, or “Check Price”.
- The button must open the correct product destination.
- Preserve affiliate parameters and required partner attribution.
- Open external merchant pages safely using appropriate link attributes.
- Do not send users to an unrelated category page when a valid product link exists.
- Do not claim that clicking the button completes a purchase on Camellia Shop.

### 5.3 Image behaviour

- Use the actual product image supplied by the existing catalogue or a verified source.
- Preserve image aspect ratio and avoid distortion.
- Use lazy loading for below-the-fold images.
- Provide meaningful alt text.
- Provide a neutral category placeholder when the image is missing.
- Do not use an unrelated product image as a substitute.
- Ensure image failure does not break the card layout.

### 5.4 Mobile card layout

- Display two product cards per row on common mobile screen widths when there is sufficient room.
- Use one column only on very narrow screens if two columns would make content unreadable.
- Keep title, price, and CTA legible.
- Avoid horizontal overflow.
- Make touch targets comfortably tappable.
- Do not require hover to reveal product price or purchase action.

---

## 6. Product detail and quick-view experience

Use the existing quick-view or product detail implementation where available.

A useful product detail view should include:

- Larger product image.
- Full product title.
- Verified price and currency.
- Merchant name.
- Product description.
- Key specifications.
- Product benefits and limitations when supported by evidence.
- Affiliate disclosure near the outbound action.
- Clear merchant CTA.
- Similar products.
- Product comparison action, if supported.

Do not create specifications or benefits that are not present in trusted product data.

If the project does not have enough reliable data for a field, omit it rather than filling the gap with AI-generated assumptions.

---

## 7. Search and product discovery

Search should help visitors find products rather than overwhelm them with irrelevant suggestions.

### 7.1 Product-first suggestions

Prioritise:

1. Matching products.
2. Matching brands.
3. Matching categories only when useful.
4. Recent searches, if already implemented and privacy-safe.

Do not show irrelevant stores or generic pages ahead of matching products.

### 7.2 Search capabilities

Support:

- English product names.
- Bangla queries where matching data exists.
- Common spelling variations.
- Brand and model terms.
- Partial matches.
- Category and feature terms.
- Price-related filters.

Use the existing search utilities, especially `src/utils/catalogSearch.ts`, if still applicable.

### 7.3 Empty and no-result states

When no product matches:

- Show a helpful message.
- Suggest related search terms or available categories.
- Allow the user to clear filters.
- Do not invent matching products.
- Track no-result search terms in privacy-conscious analytics if appropriate.

### 7.4 Search performance

- Debounce input where necessary.
- Avoid expensive full-catalogue operations on every keystroke.
- Keep keyboard navigation accessible.
- Ensure suggestions work on mobile and desktop.
- Do not make search dependent on a paid external API.

---

## 8. Filters, sorting and comparison

Preserve existing filters and sorting. Improve clarity and usability.

Recommended filters, only where the catalogue supports them:

- Category.
- Brand.
- Merchant.
- Minimum and maximum price.
- Product features.
- Availability, only when verified.

Recommended sorting:

- Relevance.
- Price: low to high.
- Price: high to low.
- Recently added, only with reliable dates.
- Popularity, only when based on a real metric.

### Product comparison

Comparison should help users make decisions, not create artificial rankings.

- Compare only fields that are available for the selected products.
- Use consistent units.
- Clearly mark missing information.
- Do not label a product “best” solely because it is more expensive or has more fields.
- Keep comparison usable on mobile.
- Provide a clear way to remove products from comparison.

---

## 9. Recommendations and related products

Use existing recommendation logic in `src/utils/recommendations.ts` if it remains suitable.

Recommendations may use:

- Same category.
- Similar price range.
- Shared brand.
- Shared product features.
- Related search intent.
- Real interaction signals, if collected appropriately.

Rules:

- Do not claim personalised AI recommendations if the implementation is only rule-based.
- Do not use sensitive personal information.
- Do not fabricate popularity or purchase counts.
- Explain recommendation labels honestly, for example “Similar products” or “You may also like”.
- Keep recommendations relevant and limited in number.

---

## 10. Bangladesh-first shopping experience

Camellia Shop should be easy to use for visitors in Bangladesh.

- Use Bangladeshi Taka (`৳`) where the source price is in BDT.
- Do not convert another currency to BDT unless the conversion rate and timestamp are available and clearly labelled.
- Prefer Bangladesh-relevant merchants and products already configured in the repository.
- Use familiar local wording in Bangla translations.
- Make shipping, delivery, warranty, and return information visible only when verified by the merchant.
- Avoid implying that Camellia Shop itself sells, stocks, ships, or guarantees the products.
- Keep language switching easy to find.
- Ensure Bangla text does not break card dimensions or navigation.

### Language quality

- Provide accurate Bangla and English interface strings.
- Do not mix languages unintentionally.
- Keep product names as supplied by the merchant unless a verified translation exists.
- Avoid translating model numbers, brand names, or technical identifiers.
- Check both languages on mobile.

---

## 11. Affiliate link management and disclosures

### 11.1 Affiliate destination integrity

Create or preserve a single reliable path for resolving affiliate destinations.

- Validate URLs before rendering outbound actions.
- Preserve partner-specific tracking parameters.
- Prevent accidental double-encoding of URLs.
- Do not strip affiliate parameters.
- Do not create affiliate URLs by guessing product IDs.
- Keep merchant destinations separate from internal site routes.
- Add tests for representative partner URLs.

### 11.2 ShopZ requirements

- Preserve the existing ShopZ referral handle `mahbubur-rahman-shahin`.
- Use product-specific affiliate links when real links are available.
- Do not invent a ShopZ API or automatic price feed.
- If product-level URLs cannot be verified, show a clearly labelled partner destination rather than a fabricated product link.
- Do not display ShopZ stock or pricing as live unless it is genuinely verified.

### 11.3 Affiliate disclosure

Place a clear disclosure near product recommendations and/or the outbound purchase action. Also provide a fuller disclosure page.

Suggested wording:

> Camellia Shop may earn a commission when you purchase through qualifying affiliate links. This does not add an extra cost to you. Product prices, availability, delivery, warranty and returns are controlled by the merchant and may change.

Translate the disclosure accurately into Bangla.

Do not hide disclosures in tiny text or only in the footer.

---

## 12. Analytics: measure the shopping funnel

Use the existing GA4 / GTM installation. Do not add duplicate tracking tags.

### 12.1 Events to review or implement

Use consistent event names and documented parameters. Reuse existing naming conventions if already present.

Recommended events:

- `view_item_list` — product list or category list displayed.
- `select_item` — a visitor selects a product from a list.
- `view_item` — product detail or quick view opened.
- `search` — a search is submitted.
- `filter_products` — a filter is applied.
- `sort_products` — product sorting is changed.
- `add_to_compare` — product added to comparison.
- `remove_from_compare` — product removed from comparison.
- `add_to_wishlist` — product saved, if wishlist exists.
- `share_product` — product share action used.
- `affiliate_click` — outbound affiliate product link clicked.

If an existing event already represents one of these actions, improve it rather than creating duplicate events.

### 12.2 Affiliate click parameters

Where supported, record non-sensitive parameters such as:

- Product ID.
- Product title.
- Category.
- Merchant / partner.
- Page location or route.
- Link placement (product card, detail view, related products, etc.).
- Currency and displayed price only if reliable.

Do not send personal data, email addresses, phone numbers, passwords, or other sensitive information to analytics.

### 12.3 Analytics validation

Test that:

- One user action creates one expected event.
- Events do not fire on page render unless intended.
- Product identifiers match the catalogue.
- Affiliate clicks record the correct product and merchant.
- Internal links are not counted as affiliate clicks.
- Failed or missing affiliate destinations are not counted as successful outbound clicks.
- Consent and privacy requirements are respected.

### 12.4 Important reporting distinction

An affiliate click is not a confirmed sale.

Use the affiliate network dashboard to confirm conversions and commissions. Do not label website click counts as sales or revenue.

---

## 13. SEO and organic product discovery

Use the existing SEO architecture, including relevant files such as:

- `src/data/seoCatalogData.ts`
- `src/utils/seoSchema.ts`
- `src/utils/prerenderSeo.ts`
- `vite.config.ts`

Verify current file contents before editing.

### 13.1 Page metadata

Every important indexable page should have:

- Unique title.
- Accurate meta description.
- Canonical URL.
- Appropriate social sharing metadata.
- Relevant heading structure.
- Useful visible content.

Avoid duplicate titles and descriptions across every category and product route.

### 13.2 Structured data

Use structured data only when the visible page content supports it.

- Do not invent ratings or review counts.
- Do not mark an affiliate product as directly sold by Camellia Shop if the merchant sells it.
- Do not claim live stock or price data without verification.
- Validate generated JSON-LD.
- Keep structured data consistent with the visible page.

### 13.3 Buying guides and useful content

Create useful, original buying-guide content around real catalogue categories, such as:

- How to choose wireless earbuds.
- What to check before buying a phone accessory.
- How to compare beauty product ingredients and claims.
- What to consider when choosing home organisation products.
- How to compare product value at different budgets.

Content rules:

- Do not generate fake first-hand product testing claims.
- Do not claim that the author personally used a product unless true.
- Do not copy merchant descriptions wholesale.
- Use clear, helpful explanations and link to relevant catalogue items.
- Keep content updated when the product or offer data changes.
- Do not publish automatically without review.

### 13.4 Technical SEO

- Preserve correct GitHub Pages base path `/Camellia-Shop/`.
- Preserve working sitemap and robots configuration.
- Check canonical URLs against the real public URL.
- Ensure internal links use correct base paths.
- Check 404 and SPA fallback behaviour.
- Keep the site crawlable without breaking client-side navigation.

---

## 14. Social sharing and product promotion

Help visitors share products naturally.

### 14.1 Product sharing

Provide a share action that can use the Web Share API when available and a copy-link fallback otherwise.

Share content should include:

- Product title.
- Short accurate description.
- Camellia Shop product URL.
- Product image where supported by the share target.

Do not expose private visitor information.

### 14.2 Shareable product content

Where practical, prepare reusable share text for Facebook, Telegram, WhatsApp and other platforms.

- Avoid fake urgency.
- Avoid unverified discount claims.
- Include the affiliate disclosure where required.
- Do not automatically post to social accounts without explicit user authorisation and a supported integration.

### 14.3 Social preview

Check Open Graph and Twitter/X card metadata for product and category pages. Use valid, relevant images and correct canonical URLs.

---

## 15. Trust, usability and accessibility

Trust is part of conversion.

### Required trust improvements

- Clear About and Contact information.
- Visible affiliate disclosure.
- Privacy information.
- Clear explanation that purchases are completed on merchant websites.
- No fabricated testimonials.
- No fake review stars.
- No fake “people are buying now” counters.
- No misleading scarcity messages.
- No unsupported claims about product quality, safety, warranty or delivery.

### Accessibility requirements

- Semantic HTML.
- Correct heading order.
- Keyboard-operable navigation, search and dialogs.
- Visible focus states.
- Accessible form labels.
- Useful image alt text.
- Sufficient text contrast.
- Screen-reader labels for icon-only buttons.
- Reduced-motion support where animation is used.
- Dialogs and drawers must manage focus correctly.

---

## 16. Performance and mobile reliability

The site should remain responsive on lower-cost Android devices and slower connections.

- Keep the existing static deployment architecture.
- Lazy-load non-critical images.
- Use appropriately sized images.
- Avoid unnecessary large libraries.
- Avoid layout shifts when images load.
- Reduce unnecessary re-renders.
- Avoid blocking the first useful content with heavy scripts.
- Keep animations subtle and optional.
- Test on narrow mobile widths and larger desktop screens.
- Check for horizontal overflow.
- Ensure the product grid and checkout links remain usable at all widths.

Do not remove useful features solely to improve a superficial performance score. Measure first and make targeted improvements.

---

## 17. Monetag and advertising safeguards

Advertising is secondary to product discovery and affiliate conversion.

- Keep advertising optional and non-intrusive.
- Do not let ads cover product images, prices, navigation, search, or purchase buttons.
- Do not use deceptive close buttons or misleading ad labels.
- Do not place ads in a way that causes accidental affiliate clicks.
- Do not add an ad script more than once.
- Do not invent ad revenue figures.
- Preserve the user-provided Monetag placeholder/reference `[@Monetag]` in implementation notes where relevant.
- Only add or change real ad integration when the exact approved code and placement requirements are available.
- Respect the ad provider's policies and applicable privacy requirements.

Recommended placement should be tested against product click-through performance. If ads reduce product discovery or create a poor mobile experience, reduce or remove the placement.

---

## 18. Testing plan

Do not declare the upgrade complete until the following checks have been performed.

### 18.1 Functional tests

- Homepage loads.
- Main navigation works.
- All four main categories open correctly.
- Search finds expected products.
- No-result search state works.
- Filters and sorting work.
- Product cards render correct images and prices.
- Product detail / quick view works.
- Product comparison works if present.
- Save / wishlist works if present.
- Share action works with fallback.
- Every outbound affiliate link resolves to the intended destination.
- Language switching works.
- Footer and policy links work.

### 18.2 Affiliate tests

- ShopZ referral information remains intact.
- Individual product links are used when valid.
- No malformed or unrelated merchant links are introduced.
- External links use safe browser attributes.
- Affiliate disclosure is visible.
- No internal route is incorrectly tracked as an affiliate click.

### 18.3 Analytics tests

- Existing GTM / GA4 tags are not duplicated.
- Product view and affiliate click events fire correctly.
- Events are not duplicated.
- Event parameters are accurate.
- Click tracking does not block the user's navigation.
- No sensitive data is sent to analytics.

### 18.4 Responsive tests

Test at minimum:

- 320px narrow mobile.
- 360px mobile.
- 390px mobile.
- 430px mobile.
- 768px tablet.
- 1024px laptop.
- 1366px desktop.

Check product grid, navigation, search, modal/drawer, comparison table, footer and buttons at each relevant width.

### 18.5 Accessibility tests

- Keyboard navigation.
- Visible focus.
- Search labels and suggestions.
- Modal focus and close behaviour.
- Colour contrast.
- Image alt text.
- Screen-reader labels.
- Reduced motion.

### 18.6 Build and test commands

First confirm the actual package manager and scripts. The repository context indicates `bun.lock` is present, so use Bun if the current branch still uses that lockfile.

Expected checks, subject to actual `package.json` scripts:

```bash
bun install --frozen-lockfile
bun run test
bun run lint
bun run build
```

Do not run `npm ci` when there is no matching `package-lock.json`.

Do not modify the production deployment workflow to make tests pass. Fix the source or the isolated branch's test configuration appropriately.

---

## 19. Implementation phases and priority

Implement in small, reviewable batches. Do not combine every change into one large unreviewable rewrite.

### Phase 1 — Audit and measurement

- Complete repository audit.
- Confirm current catalogue and affiliate data sources.
- Confirm existing analytics events.
- Record baseline build and test results.
- Identify the largest conversion problems.
- Do not redesign or publish during this phase.

**Deliverable:** Audit report and prioritised issue list.

### Phase 2 — Product and affiliate integrity

- Correct broken product destinations where source data proves the correct URL.
- Improve missing-data handling.
- Remove duplicate or invalid records only with evidence and review.
- Improve image fallbacks.
- Verify ShopZ referral preservation.
- Add tests for link resolution.

**Deliverable:** Reliable product and affiliate data behaviour.

### Phase 3 — Product card and mobile conversion

- Improve card hierarchy.
- Make price and product information easy to scan.
- Improve CTA labels and behaviour.
- Ensure two-column mobile grid where practical.
- Fix image loading and card layout shifts.

**Deliverable:** More usable product browsing and clearer affiliate actions.

### Phase 4 — Search, filters and comparison

- Improve product-first search suggestions.
- Improve Bangla and English search behaviour.
- Refine filters and sorting.
- Improve comparison usability.
- Add useful empty states.

**Deliverable:** Faster product discovery.

### Phase 5 — Homepage and recommendations

- Improve featured product areas.
- Add verified deal presentation.
- Improve category navigation.
- Improve related-product recommendations.
- Avoid invented popularity or deal claims.

**Deliverable:** Clearer paths from homepage to relevant products.

### Phase 6 — Analytics

- Review current GA4 / GTM implementation.
- Improve event consistency.
- Validate affiliate click tracking.
- Add a simple internal measurement summary only if it can be implemented without a backend or paid service.
- Clearly separate clicks from confirmed affiliate commissions.

**Deliverable:** Reliable conversion measurement.

### Phase 7 — SEO, trust and sharing

- Improve page metadata and structured data.
- Improve useful buying-guide content.
- Improve social previews and sharing.
- Improve disclosure and policy visibility.
- Validate all claims.

**Deliverable:** Better organic discovery and visitor confidence.

### Phase 8 — Final QA

- Run all functional tests.
- Run responsive and accessibility checks.
- Run build, test and lint.
- Review the full diff.
- Confirm no deployment or main-branch change occurred.
- Prepare a release-readiness report.

**Deliverable:** Review-ready upgrade, not automatically published.

---

## 20. Key performance indicators

Measure these over consistent time periods and compare like with like.

| KPI | Definition | Why it matters |
|---|---|---|
| Relevant sessions | Visits that reach product/category content | Traffic quality |
| Product-list views | Product listing impressions | Product discovery |
| Product-detail views | Product detail interactions | Product interest |
| Affiliate clicks | Valid outbound affiliate clicks | Merchant referral activity |
| Affiliate click-through rate | Affiliate clicks ÷ relevant product views | Storefront conversion |
| Search success rate | Searches resulting in product selection | Search usefulness |
| No-result rate | Searches with no matching products ÷ searches | Catalogue/search gaps |
| Confirmed orders | Orders reported by affiliate partner | Actual sales evidence |
| Confirmed commission | Commission reported by affiliate partner | Actual earnings |
| Mobile affiliate CTR | Mobile affiliate clicks ÷ mobile product views | Mobile performance |

Do not confuse impressions, clicks, sessions, orders and commissions. Use the correct denominator and date range.

---

## 21. What not to build

Do not add features just because they sound impressive.

Avoid:

- Fake AI shopping agents that invent product facts.
- Fake live stock and price feeds.
- Fake customer reviews.
- Fake purchase counters.
- Fake discounts and countdown timers.
- Unverified “best product” rankings.
- A new paid backend.
- A new domain or hosting platform.
- Unnecessary user accounts or collection of personal data.
- Unnecessary pop-ups.
- Automatic social posting without authorisation.
- A new project that replaces the existing Camellia Shop.

Prioritise features that measurably improve product discovery, trust, usability or affiliate click quality.

---

## 22. Google AI Studio operating instructions

Paste the following operating prompt into Google AI Studio after importing or connecting the existing repository.

### Main operating prompt

> You are the senior frontend engineer, affiliate commerce conversion specialist, product-data integrity reviewer, analytics engineer, SEO specialist and accessibility tester responsible for upgrading the existing Camellia Shop repository.
>
> Work on the existing project. Do not create a replacement project or remove existing functionality without a documented reason.
>
> Read the complete `docs/GOOGLE_AI_STUDIO_DETAILED_UPGRADE.md` specification and inspect the real repository before editing.
>
> The only approved working branch is `aistudio/camellia-complete-upgrade`. Do not write to `main`, merge a pull request, change GitHub Pages settings, or publish/deploy any changes. The user must explicitly approve publication separately.
>
> Use free-only tools and preserve free GitHub Pages hosting. Keep the current React, TypeScript, Vite and Tailwind architecture unless a verified issue requires a minimal adjustment.
>
> Focus only on Camellia Shop. Do not work on other websites, apps, businesses or unrelated marketing projects.
>
> First produce the complete audit report described in the specification. Do not begin implementation until the audit has identified the relevant files, existing behaviour, data sources, risks and baseline tests.
>
> Then implement the upgrade in the specified phases, in small reviewable batches. Preserve all verified product information and affiliate tracking. Never invent product details, prices, discounts, ratings, reviews, stock, API capabilities or affiliate destinations.
>
> Preserve the ShopZ referral handle `mahbubur-rahman-shahin`. Do not invent a ShopZ API.
>
> Reuse the existing GTM / GA4 installation and do not duplicate tracking tags. Distinguish affiliate clicks from confirmed sales and commissions.
>
> Make the storefront mobile-first, accessible, fast and usable in Bangla and English. Keep two product cards per row on normal mobile widths when readable.
>
> After each phase, report files changed, reason for each change, tests performed, test results, remaining issues and any assumptions. Do not claim success for a test that was not run.
>
> Do not publish. Stop after preparing the final review report and wait for the user's explicit approval.

### Phase 1 audit prompt

> Perform Phase 1 only. Inspect the current branch and repository. Audit the homepage, product catalogue, product cards, product details, search, filters, sorting, comparison, affiliate URLs, ShopZ referral handling, GA4 / GTM events, SEO, accessibility, mobile behaviour, performance, tests and GitHub Pages deployment configuration.
>
> Do not edit source code. Do not change configuration. Do not commit, merge, push to main or deploy.
>
> Return a detailed audit with exact file paths and evidence. Separate confirmed findings from assumptions. Identify the five highest-impact conversion improvements and explain why each should be prioritised.

### Implementation prompt

> Implement only the next approved phase from the audit. Work on the approved branch. Preserve the existing architecture and functionality. Make the smallest safe changes that solve the identified issue. Add or update tests. Run the relevant checks. Report the exact files changed and all remaining limitations. Do not merge or deploy.

### Final review prompt

> Review the complete branch diff against the Camellia Shop upgrade specification. Check for accidental removals, invented product data, broken affiliate URLs, lost referral parameters, duplicated analytics tags, misleading price or deal claims, mobile layout regressions, accessibility issues, SEO regressions, performance problems and untested code.
>
> Run the available tests, lint and production build. Report actual results. Confirm whether the production branch and live deployment were left untouched. Produce a final approval report. Do not merge or deploy.

---

## 23. Final acceptance checklist

The upgrade is ready for user review only when all applicable items below are satisfied.

- [ ] Existing Camellia Shop project preserved.
- [ ] Work completed on the approved branch.
- [ ] No unapproved merge or production deployment.
- [ ] Product catalogue integrity checked.
- [ ] Affiliate destinations validated.
- [ ] ShopZ referral handle preserved.
- [ ] No fabricated product data or offers.
- [ ] Product cards improved.
- [ ] Mobile layout checked.
- [ ] Search and filters checked.
- [ ] Product comparison checked where available.
- [ ] Affiliate disclosure visible.
- [ ] Analytics events validated.
- [ ] Clicks are not misreported as sales.
- [ ] SEO metadata and structured data checked.
- [ ] Bangla and English UI checked.
- [ ] Accessibility checks completed.
- [ ] Performance issues reviewed.
- [ ] Tests, lint and build results reported.
- [ ] Changed-file list supplied.
- [ ] Known limitations documented.
- [ ] User approval obtained before publication.

---

## 24. Final instruction

The best Camellia Shop upgrade is not the one with the most features. It is the one that helps the right visitor find the right product, trust the information, and reach the correct merchant with minimal friction.

Prioritise **accurate products, useful product cards, product-first search, mobile usability, trustworthy affiliate links and reliable conversion measurement**.

Keep the project free, preserve the existing deployment, and never publish changes without the user's explicit approval.

**Project scope:** Camellia Shop only.  
**Advertising note:** [@Monetag]  
