# SEO Performance Audit — gearboxspecialist.com.my

**Auditor**: Performance SEO Specialist  
**Date**: 20 April 2026  
**Goal**: 50,000 organic daily visits  
**Current state**: 78 pages, SSG (Astro 4.16), Tailwind CSS, zero JS runtime  

---

## EXECUTIVE SUMMARY

The site has excellent technical foundations (SSG, compressed HTML, fast build) but critical SEO gaps that will severely limit traffic potential. The two biggest blockers to 50K/day are:

1. **Thin content** — Service pages average 265 words, location pages 337 words. Google needs 800+ words minimum to rank competitive commercial queries.
2. **Missing FAQ schema on every inner page** — Competitors occupying SERP real estate with rich snippets; we have zero FAQ schema.
3. **No internal blog/content hub** — No informational content to capture top-of-funnel queries ("apa itu CVT", "berapa kos overhaul gearbox", etc). These queries drive 70%+ of organic traffic in automotive niches.

---

## AUDIT CHECKLIST

### A. TECHNICAL SEO

| # | Item | Status | Impact | Notes |
|---|------|--------|--------|-------|
| A1 | Sitemap in robots.txt | PASS | — | sitemap-index.xml correctly referenced |
| A2 | Trailing slash consistency | PASS | — | `trailingSlash: 'always'` enforced |
| A3 | Canonical URLs | PASS | — | Every page has `<link rel="canonical">` |
| A4 | HTML compression | PASS | — | `compressHTML: true` |
| A5 | Mobile responsive | PASS | — | Tailwind responsive classes throughout |
| A6 | HTTPS configured | PASS | — | `site: 'https://gearboxspecialist.com.my'` |
| A7 | 404 page | PASS | — | Custom 404 with navigation |
| A8 | CSS payload | PASS | — | Single 15.6 KB CSS file |
| A9 | JS payload | PASS | — | 2.3 KB total JS (nav toggle + symptom checker) |
| A10 | Page speed | PASS | — | SSG with zero runtime framework JS |
| A11 | `lang` attribute | PASS | — | `<html lang="ms">` correct for Malay |
| A12 | Hreflang tags | FAIL | MEDIUM | Missing. Not critical for single-language site but should declare `ms-MY` |
| A13 | Image optimization | FAIL | HIGH | Only 1 image (og-default.png). No `<img>` tags anywhere — entire site is text-only. Google Images = 0 traffic. No WebP/AVIF pipeline. |
| A14 | Font loading strategy | FAIL | MEDIUM | 3 Google Fonts loaded render-blocking. Should use `font-display: swap` + preload critical font |
| A15 | Sitemap `<lastmod>` | FAIL | LOW | No `<lastmod>` dates in sitemap entries — Google uses this for crawl priority |

### B. ON-PAGE SEO

| # | Item | Status | Impact | Notes |
|---|------|--------|--------|-------|
| B1 | Homepage H1 | PASS | — | Single H1, keyword-rich |
| B2 | Homepage title tag | PASS | — | 72 chars, includes primary keyword + location |
| B3 | Homepage meta description | PASS | — | 162 chars, good brand + keyword coverage |
| B4 | Inner page unique titles | PASS | — | Every page has a unique, descriptive title |
| B5 | Inner page meta descriptions | PASS | — | All pages have unique descriptions |
| B6 | Breadcrumb navigation | PASS | — | All inner pages have breadcrumbs with schema |
| B7 | Internal linking | PASS | — | SeoFooter on every page links to all sections |
| B8 | Service page content depth | FAIL | CRITICAL | Service pages have 1 paragraph of content (~50 words of body copy). "Overhaul Gearbox" = 265 total words including nav/footer. Google needs 800-1500+ words for transactional queries. |
| B9 | Location page content depth | FAIL | CRITICAL | Location pages ~337 words. Identical service list, identical brand list. Only unique content is 1-2 sentences of directions. Thin content penalty risk. |
| B10 | Missing H2/H3 structure on service pages | FAIL | HIGH | Service pages have only 1 `<p>` of content. No subheadings, no structured content sections. |
| B11 | No FAQ sections | FAIL | HIGH | Zero FAQ content on any page. FAQ schema drives significant SERP clicks in service industries. |
| B12 | Service page title pattern | FAIL | MEDIUM | "Overhaul Gearbox — Harga & Servis" missing location. Should be "Overhaul Gearbox Shah Alam — Harga & Kos 2026" |
| B13 | Keyword in URL | PASS | — | All slugs use target keywords |
| B14 | Content in Malay + English mix | NOTE | — | Current mix is appropriate for Malaysian search behavior |

### C. STRUCTURED DATA / SCHEMA

| # | Item | Status | Impact | Notes |
|---|------|--------|--------|-------|
| C1 | LocalBusiness schema on homepage | PASS | — | AutoRepair type with full NAP |
| C2 | BreadcrumbList schema | PASS | — | On all inner pages |
| C3 | FAQPage schema | FAIL | HIGH | Missing on all pages. Every service, symptom, and vehicle page should have FAQ schema. |
| C4 | Service schema on service pages | FAIL | HIGH | Service pages should have `Service` schema with price, provider, areaServed |
| C5 | Product schema on service pages | FAIL | MEDIUM | Could use `Product` with `AggregateOffer` for price range visibility in SERPs |
| C6 | Article/HowTo schema on symptom pages | FAIL | MEDIUM | Symptom pages are informational — should have `HowTo` or `Article` schema |
| C7 | Review/AggregateRating schema | FAIL | HIGH | "4.9 Google Rating" is claimed in Trust section but no `AggregateRating` schema. Missing star ratings in SERPs. |

### D. CONTENT GAPS (Traffic Killers)

| # | Item | Status | Impact | Notes |
|---|------|--------|--------|-------|
| D1 | No blog/article section | FAIL | CRITICAL | Zero informational content. "Apa itu gearbox CVT" = 1000s of monthly searches in MY. Need /blog/ with 20+ articles. |
| D2 | No long-form guides | FAIL | CRITICAL | No "Panduan Lengkap" type content. These rank for hundreds of long-tail queries each. |
| D3 | Service pages are stubs | FAIL | CRITICAL | Each service page has 1 paragraph. Need 800+ words with process steps, FAQ, before/after context, price breakdowns. |
| D4 | Location pages are thin | FAIL | HIGH | Need unique testimonials, local landmarks, area-specific car demographics per location. |
| D5 | No comparison content | FAIL | HIGH | "CVT vs AT — mana lebih baik?" type content captures high-intent informational queries. |
| D6 | Missing "harga" landing page | FAIL | HIGH | "harga overhaul gearbox" is a top search query. No dedicated pricing page with structured price tables. |
| D7 | No year/current dating in content | FAIL | MEDIUM | No "2026" in any content. Google favors fresh-dated content for commercial queries. |

### E. LINK & NAVIGATION

| # | Item | Status | Impact | Notes |
|---|------|--------|--------|-------|
| E1 | Nav links | PARTIAL | MEDIUM | Only 4 nav links. Should include Jenis Gearbox and direct link to pricing. |
| E2 | Breadcrumb "Gejala" links to /#gejala | FAIL | LOW | Should link to a proper /gejala/ hub page, not an anchor on homepage. |
| E3 | Breadcrumb "Jenis Gearbox" links to / | FAIL | LOW | Should link to /jenis-gearbox/ hub page. |
| E4 | Breadcrumb "Servis" links to / | FAIL | LOW | Should link to /servis/ hub page. |
| E5 | Breadcrumb "Kawasan" links to / | FAIL | LOW | Should link to /kawasan/ hub page. No hub page exists. |
| E6 | No /gejala/ index page | FAIL | MEDIUM | 10 symptom pages but no hub. Orphaned from a proper parent URL. |
| E7 | No /servis/ index page | FAIL | MEDIUM | 6 service pages but no hub listing all services. |
| E8 | No /jenis-gearbox/ index page | FAIL | MEDIUM | 4 type pages but no hub. |
| E9 | No /kawasan/ index page | FAIL | MEDIUM | 7 location pages but no hub. |

### F. CONVERSION & ENGAGEMENT

| # | Item | Status | Impact | Notes |
|---|------|--------|--------|-------|
| F1 | WhatsApp CTA on every page | PASS | — | Every page has contextual WhatsApp link |
| F2 | Google Maps embed | PASS | — | Real map on homepage |
| F3 | No sticky CTA on mobile | FAIL | MEDIUM | Mobile users need persistent floating WhatsApp button |
| F4 | No Google Business Profile link | FAIL | LOW | Should link to GBP for reviews |

---

## PRIORITY FIX LIST (Ordered by traffic impact)

### CRITICAL — Must fix for any significant organic traffic

1. **Expand service page content** — Each service page needs 800+ words with: process steps, what's included, FAQ (5+ questions), price breakdown table, who needs this service, time estimates, warranty info
2. **Add FAQ schema to all inner pages** — Inject `FAQPage` JSON-LD on service, symptom, vehicle, and type pages
3. **Add hub/index pages** — Create /gejala/, /servis/, /jenis-gearbox/, /kawasan/ index pages. These capture category-level queries and strengthen internal link structure.
4. **Fix breadcrumb parent links** — Point to actual hub pages instead of / or /#anchors

### HIGH — Significant traffic multipliers

5. **Add AggregateRating schema** — Put review schema on homepage using the claimed 4.9 rating
6. **Add Service schema to service pages** — Structured data for each service with priceRange
7. **Expand location page content** — Unique 500+ word content per location with local context
8. **Add year "2026" to title tags** — Commercial queries favor dated results
9. **Service title tags need location** — "Overhaul Gearbox Shah Alam" not just "Overhaul Gearbox"

### MEDIUM — Good incremental gains

10. **Add sticky mobile WhatsApp button** — Floating CTA for conversion
11. **Font loading optimization** — Preload Inter, add `font-display: swap`
12. **Add hreflang x-default** — Declare language for international crawlers

---

## FILES THAT NEED CHANGES

| File | Changes Needed |
|------|---------------|
| `src/layouts/Base.astro` | Add hreflang, preload fonts |
| `src/data/index.ts` | Expand servicePages content, add FAQ data per page type, add year to titles |
| `src/pages/servis/[service].astro` | Expand template with FAQ section, process steps, Service schema |
| `src/pages/kawasan/[location].astro` | Expand template with more unique content sections |
| `src/pages/gejala/[symptom].astro` | Add FAQ section, HowTo schema |
| `src/pages/kereta/[brand]/[model].astro` | Add FAQ section |
| `src/pages/jenis-gearbox/[type].astro` | Add FAQ section, fix breadcrumb |
| `src/pages/index.astro` | Add AggregateRating to schema |
| NEW: `src/pages/gejala/index.astro` | Hub page for all symptoms |
| NEW: `src/pages/servis/index.astro` | Hub page for all services |
| NEW: `src/pages/jenis-gearbox/index.astro` | Hub page for all gearbox types |
| NEW: `src/pages/kawasan/index.astro` | Hub page for all locations |
| `src/components/Nav.astro` | Add more nav links |
| `src/components/Breadcrumb.astro` | No change needed, data fixes in page files |
