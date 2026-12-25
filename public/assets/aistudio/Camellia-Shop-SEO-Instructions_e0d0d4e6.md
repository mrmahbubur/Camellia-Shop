# Camellia Shop: SEO Instructions (paste into Google AI Studio)

Site: https://mrmahbubur.github.io/Camellia-Shop/ (hosted on GitHub Pages, base path `/Camellia-Shop/`)

---

## PROMPT TO PASTE

Upgrade the whole Camellia Shop site for search engine optimization (SEO) without changing the design, colors, layout, dark/light mode, currency switcher or any existing feature. The site is an affiliate catalog hosted on GitHub Pages at `https://mrmahbubur.github.io/Camellia-Shop/`, so every URL must work under the `/Camellia-Shop/` base path. Do all of the following.

### 1. Core meta tags (index.html `<head>`)
- `<html lang="en">`, charset UTF-8, viewport, `theme-color` for light and dark.
- `<title>`: `Camellia Shop | Curated Deals from Top Partner Stores` (max 60 characters).
- Meta description (max 155 characters): `Browse {PRODUCT_COUNT}+ tech, watch, skincare, jewelry & fashion products from Shopz BD, Star Tech, TechDeal BD, Fabrilife and more. Compare and shop smarter.`
- `<link rel="canonical" href="https://mrmahbubur.github.io/Camellia-Shop/">`
- `<meta name="robots" content="index, follow, max-image-preview:large">`
- Favicon set (32x32, 192x192, apple-touch-icon 180x180) using the Camellia Shop logo, plus `site.webmanifest`.
- Add `<link rel="alternate" hreflang="en" href="...">` and `hreflang="x-default"`. Add `bn` only if a real Bangla version of the page exists.

### 2. Social sharing tags
- Open Graph: `og:type=website`, `og:site_name=Camellia Shop`, `og:title`, `og:description`, `og:url`, `og:image` (1200x630 branded image with the logo), `og:image:alt`, `og:locale=en_US`.
- Twitter: `twitter:card=summary_large_image`, title, description, image, image alt.
- Create `/og-image.jpg` (1200x630, under 300 KB) from the logo and a store preview.

### 3. Structured data (JSON-LD)
Add in `<head>` as `application/ld+json`:
- `WebSite` with `name`, `url`, and a `SearchAction` pointing to the site's search (only if search uses a real URL parameter such as `?q={search_term_string}`).
- `Organization` with name, url, logo, and `sameAs` (the Facebook page URL and any other official profiles).
- `BreadcrumbList` on category, brand and store pages.
- `ItemList` for category/store listings.
- `Product` markup on product detail views: name, image, description, brand, `offers` (price, priceCurrency, availability, url). Use only real data from the catalog. **Never add fake ratings, reviews or `aggregateRating`.** Skip any field that is not available.
- Validate everything with Google's Rich Results Test and fix all errors.

### 4. Crawlable URLs and routing
- Every category, brand, partner-store, guide, collection and product page needs its own real, clean URL (for example `/Camellia-Shop/category/smartwatches/`), not just in-page state or only `#` hash links.
- Because GitHub Pages is static, either pre-render each route to static HTML at build time (preferred) or generate a `404.html` that redirects to `index.html` while preserving the path, with the router set to the correct `basename`.
- Each route gets its own unique `<title>`, meta description and canonical URL, updated dynamically if pre-rendering is not possible.
- Pre-render (or server-render) at least the homepage, all categories, brands, partner stores, guides and collections so crawlers see real content and links without running JavaScript.
- All navigation uses real `<a href>` links, not click handlers on `div`/`button`.

### 5. Page-level title and description templates
- Homepage: as in section 1.
- Category: `{Category} Deals | Camellia Shop` and `Compare {n}+ {category} products from top partner stores. Prices in USD, EUR, GBP, BDT & INR.`
- Brand: `{Brand} Products & Deals | Camellia Shop`
- Partner store: `{Store} Picks | Camellia Shop`
- Product: `{Product name} | Camellia Shop` with a one-sentence unique description (no copy-pasted manufacturer text).
- Guides/collections: keyword-focused title under 60 characters.
- Every page: exactly one `<h1>`, then logical `<h2>`/`<h3>`.

### 6. Content for search
- Add a short, unique intro paragraph (60-120 words) on the homepage and each category page, written for people first, mentioning natural keywords such as "online shopping deals", "tech gadgets", "smartwatches", "skincare", "jewelry", "fashion" and "Bangladesh shopping (BDT prices)".
- Add an FAQ section on the homepage (5-6 questions: What is Camellia Shop? Are prices accurate? Do you earn commission? Which stores do you list? Which currencies are supported? How do I buy?) with matching `FAQPage` JSON-LD.
- Buying guides: each guide needs a unique title, intro, headings, internal links to relevant products/categories, and a last-updated date.
- Add a visible "Bangladesh / BDT" section linking to Shopz BD, Releva BD and Star Tech products, with a short Bangla sentence under the English text.
- Add an About page, a Contact page and a Privacy Policy page, linked in the footer.

### 7. Images
- Every product image has a descriptive `alt` (`{Brand} {Product} {key feature}`), real `width` and `height` attributes, and `loading="lazy"` (except the first visible/LCP image, which uses `fetchpriority="high"`).
- Serve WebP/AVIF where possible, with sensible compressed sizes.
- Use descriptive file names for local images (for example `logitech-mx-master-3s.webp`).

### 8. Affiliate link compliance
- All outbound affiliate links: `rel="sponsored nofollow noopener noreferrer"` and `target="_blank"`.
- Keep the visible disclosure in the footer and add a short one near product listings: "Some links are affiliate links. We may earn a commission at no extra cost to you. Prices and availability are set by partner stores."
- Add a standalone `/affiliate-disclosure/` page and link to it.
- Do not claim live prices or stock unless they are actually live; label prices "as listed by the partner store".

### 9. Technical files
- Create `/robots.txt`:
```
User-agent: *
Allow: /
Sitemap: https://mrmahbubur.github.io/Camellia-Shop/sitemap.xml
```
- Create `/sitemap.xml` listing every indexable URL (home, categories, brands, partner stores, guides, collections, products, about, contact, privacy, disclosure) with `<lastmod>`. Generate it at build time from the product data so it stays in sync.
- Place both files in the `public/` folder so they publish at the site root.
- Add a custom `404.html` page that links back to the homepage and top categories.
- Do not put filtered, sorted or search-result URLs in the sitemap; give them `noindex, follow` or a canonical pointing to the parent category.

### 10. Performance and Core Web Vitals
- Target LCP under 2.5 s, CLS under 0.1, INP under 200 ms on mobile.
- Code-split routes, defer non-critical scripts, remove unused dependencies, preload the main font, use `font-display: swap`.
- Paginate or virtualize the 963+ product grid; do not render every product at once. Pagination links must be real URLs (`?page=2` or `/page/2/`) with `rel` canonical on each page.
- Reserve space for images to prevent layout shift.

### 11. Accessibility and mobile (also ranking signals)
- Semantic landmarks (`header`, `nav`, `main`, `footer`), visible focus states, sufficient color contrast in light and dark mode, labels on search and filter controls, touch targets of at least 44px.

### 12. Keep numbers consistent
- Read the product count and partner-store count from the real catalog data and use the same values in the title, description, hero text, JSON-LD and footer. Do not hard-code them.

### 13. Output
After the changes, list every file you added or edited, then give a checklist showing each item above as done. Do not remove or change any existing functionality.

---

## AFTER THE UPDATE: steps you do yourself

1. **Publish** the updated project to GitHub (the repo that serves `mrmahbubur.github.io/Camellia-Shop`) and wait for GitHub Pages to deploy.
2. **Google Search Console**: add the property `https://mrmahbubur.github.io/Camellia-Shop/` as a URL-prefix property, verify with the HTML tag method (paste the tag into `index.html`), then submit `sitemap.xml`.
3. **Request indexing** for the homepage and 5-10 top category/guide URLs using the URL Inspection tool.
4. **Bing Webmaster Tools**: import the site from Search Console and submit the sitemap.
5. **Test** with: Rich Results Test, PageSpeed Insights (mobile), and Facebook Sharing Debugger (re-scrape the link so the new preview image appears).
6. **Link building (free)**: put the site URL on the Facebook page About section, your LinkedIn and GitHub profiles, and in every post/Reel caption.
7. **Track**: check Search Console "Pages" and "Performance" weekly for the first month; fix any "Crawled - not indexed" or "Duplicate" issues.

## Things to know

- A `github.io` subdomain ranks more slowly than your own domain. If you can, buy a custom domain (for example `camelliashop.com`), connect it in GitHub Pages settings, and update every URL above; it is the biggest long-term SEO gain.
- Your Facebook post says **963+ products / 8 stores**, but the Reel caption says **400+ / 9 stores**, and one alt text says **438 products**. Pick the real numbers from the live site and make all copy match.
- Do not add fake reviews or ratings to structured data; Google can penalize this.
