# First Found Agency — Flagship Website

A single-file animated static website for **First Found Agency** (thefirstfoundagency), a Local SEO agency. Dark navy + emerald brand, GSAP scroll animations, a CSS-built Google Map Pack mockup, niche marquee, services, process, portfolio of real builds, FAQ accordion, and WhatsApp CTAs throughout.

## What's inside

- `index.html` — the entire site: embedded CSS + JS, GSAP + ScrollTrigger via CDN, Google Fonts (Sora + Inter). No build step, no dependencies to install.
- Sections: sticky nav → hero with Map Pack mockup → niche marquee → services → process → portfolio → why us → FAQ → CTA → footer.
- Honest copy throughout: white-hat only, real-customer reviews, no ranking guarantees, no invented results or testimonials.
- SEO basics included: meta title/description, Open Graph tags, ProfessionalService JSON-LD.
- Fully responsive, respects `prefers-reduced-motion`.

## Deploy: GitHub → Vercel

1. Create a new GitHub repository (e.g. `first-found-agency-website`) and push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "First Found Agency flagship website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/first-found-agency-website.git
   git push -u origin main
   ```
2. In Vercel, click **Add New → Project** and import the GitHub repository.
3. Framework preset: **Other**. Build command: **none** (leave empty). Output directory: **`.`** (the repo root, where `index.html` lives).
4. Click **Deploy**. Vercel serves `index.html` as a static site — live in under a minute.
5. Optional: attach a custom domain under **Project → Settings → Domains**, then update the canonical/OG URLs in `index.html` if desired.

Every future `git push` to `main` redeploys automatically.

## Editing

Everything lives in `index.html` — copy, styles (top `<style>` blocks), and animation logic (bottom `<script>`). Portfolio entries, FAQ answers, and service descriptions are plain HTML and safe to edit directly.
