# First Found Agency — Website

The flagship website for **First Found Agency** (thefirstfoundagency), a local SEO agency
helping local businesses rank on Google Maps, earn real reviews, and turn searches into calls.

Multi-page static site — no build step, no framework. Plain HTML, one shared stylesheet,
one shared script (GSAP + ScrollTrigger via CDN for the animations). Fonts: Fraunces + Manrope.

## Structure & permalinks

| Permalink | File |
|---|---|
| `/` | `index.html` |
| `/services/` | `services/index.html` |
| `/services/local-seo/` | `services/local-seo/index.html` |
| `/services/google-maps-ranking/` | `services/google-maps-ranking/index.html` |
| `/services/review-generation/` | `services/review-generation/index.html` |
| `/services/web-design/` | `services/web-design/index.html` |
| `/portfolio/` | `portfolio/index.html` |
| `/about/` | `about/index.html` |
| `/faq/` | `faq/index.html` |
| `/contact/` | `contact/index.html` |

Shared assets: `assets/css/style.css`, `assets/js/main.js`.
SEO files: `sitemap.xml` (all 10 URLs), `robots.txt`.
All internal links and asset paths are root-relative, so the clean permalinks work as-is on Vercel.

## SEO notes

- Every page has a unique title, meta description, meta keywords, canonical URL,
  Open Graph + Twitter tags, one H1, and a logical H2–H6 hierarchy.
- JSON-LD: WebSite + ProfessionalService on Home, Service schema on each service page,
  FAQPage on `/faq/`, BreadcrumbList on inner pages.
- Canonical/OG/sitemap URLs currently use `https://thefirstfoundagency.vercel.app`.
  **When a custom domain is connected, swap that base URL** in every page's canonical/OG tags,
  the JSON-LD blocks, `sitemap.xml`, and `robots.txt`.

## Deploy (GitHub → Vercel)

1. Push this folder's contents to the GitHub repository root
   (the repo root should contain `index.html`, `services/`, `assets/`, etc.).
2. In Vercel: **Add New → Project → Import** the GitHub repository.
3. Framework preset: **Other**. Build command: **none**. Output directory: **root** (default).
4. Deploy. Every future push to the main branch redeploys automatically.

## Preview locally

Serve the folder over HTTP (root-relative paths need a server, not `file://`):

```bash
cd first-found-agency-website
python3 -m http.server 8000
# open http://localhost:8000/
```
