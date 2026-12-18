# Shared contract — Rough & Nolin rebuild (all builders follow this exactly)

Project root: ~/workspace/roughnolin-rebuild/
Full brief governs; this contract fixes integration points so parallel work fits.

## Layout of source
- Pages: `src/pages/<route>/index.html`, home is `src/pages/index.html`.
  Routes: `/`, `/lake-house-management-concierge/`, `/property-maintenance/`,
  `/property-improvements-construction/`, `/service-areas/`, `/our-work/`,
  `/about-dylan-and-the-team/`, `/request-a-consultation/`
- Partials: `src/partials/header.html`, `footer.html`, `sticky-bar.html`, `closing-cta.html`, `head.html`
- CSS: `src/css/tokens.css`, `base.css`, `layout.css`, `components.css`, `pages.css`
- TS: `src/ts/*.ts`, entry `src/ts/main.ts` imports feature modules.
- Config: `src/config.ts` exporting `siteConfig` (shape below).
- Build: `build/build.ts`, compiled/run via esbuild-register style: package.json scripts use
  `esbuild build/build.ts --bundle --platform=node --format=cjs --outfile=.build/build.cjs && node .build/build.cjs`
  (build-system owner sets exact scripts; others just use npm run build/check).
- Assets: `assets/projects/*.webp` (photos), `assets/fonts/inter-var.woff2`, `urbanist-var.woff2`.
- Templates (drafts, unpublished): `src/templates/lake-landing.html`, `service-landing.html`, `resources-article.html`
- Output: `dist/` mirroring routes, assets under `dist/assets/`.

## Page file skeleton (every page)
```html
<!DOCTYPE html>
<html lang="en">
<head>
<!-- @include head -->
<title>...</title>
<meta name="description" content="...">
<!-- @jsonld -->
</head>
<body>
<!-- @include header -->
<main id="main">
  ... page content ...
  <!-- @include closing-cta -->
</main>
<!-- @include footer -->
<!-- @include sticky-bar -->
</body>
</html>
```
- `<!-- @include head -->` is replaced by build with charset/viewport/font preloads/CSS+JS links/meta robots/canonical/OG basics. Title and description stay in the page, AFTER the include. Build must not duplicate them.
- `<!-- @jsonld -->` is replaced by build with LocalBusiness + BreadcrumbList JSON-LD generated from config and the page route. FAQPage JSON-LD: page authors write it inline themselves as a normal `<script type="application/ld+json">` matching their visible FAQ, OR use `<!-- @faqjsonld -->` only if build owner implements it. Default: write inline.
- Exactly one H1 per page. Title < 60 chars, meta description < 155 chars.

## Config shape (src/config.ts)
```ts
export const siteConfig = {
  businessName: "Rough & Nolin Lake Services LLC",
  ownerName: "Dylan Mahurin",
  phoneDisplay: "270.200.0551",
  phoneHref: "tel:+12702000551",
  smsHref: "sms:+12702000551",
  email: "rnlakeservices@gmail.com",
  facebookUrl: "https://www.facebook.com/Roughnolinlakeservices/",
  productionUrl: "https://rnlakeservices.com",
  basePath: "/rnlakeservices",
  allowProductionIndexing: false,
  formEndpoint: "",
  formPreviewMode: true,
  ga4Id: "",
  searchConsoleVerification: "",
  nav: [ {label, href}, ... ],
  lakes: [ {name, counties, communities[]}, ... ],
}
```
Config placeholders in markup: `{{phoneDisplay}}`, `{{phoneHref}}`, `{{smsHref}}`, `{{email}}`,
`{{facebookUrl}}`, `{{businessName}}`, `{{ownerName}}`, `{{productionUrl}}`.
Build replaces them everywhere. Page authors use placeholders for phone/email/facebook, never hard-code.

## Links and assets in source
- Root-relative only: `/property-maintenance/`, `/assets/projects/roofline.webp`.
- NEVER write `/rnlakeservices` in source. Build prefixes basePath.
- Images: use `<picture>` with `data-responsive` convention:
  ```html
  <picture><img src="/assets/projects/rough-river-sunset.webp" alt="..." width="2048" height="1152" loading="lazy" data-responsive></picture>
  ```
  Build generates resized WebP variants (480/800/1200/1600 as available, never upscale) and rewrites
  the img with srcset/sizes; adds AVIF source if practical. Hero img: `loading="eager" fetchpriority="high" data-hero`.
  Build preloads the data-hero image. Authors always set real width/height (see asset dimensions in brief handoff / check file).
  Asset dimensions: project photos mostly 900x1200 portrait; siding 1200x900; metal-roof 960x720;
  rough-river-sunset 2048x1152; lake-boat 1000x500; rough-river-lake 1000x796; nolin-lake 1000x953;
  logo 900x596; fentress/inspection placeholders 1200x800.
- Logo: `/assets/projects/logo.webp`.

## CSS conventions
- Tokens in tokens.css: --navy #082744; --navy-deep #061B33; --lake-blue #0A538D; --ridge-blue #3A689B;
  --mist #EFF5F6; --white #FFFFFF; --sunrise #FFA839; --slate #40586B. Plus spacing/type/radius/shadow scale.
- Fonts: @font-face Urbanist (headings) + Inter (body) from /assets/fonts/*-var.woff2, font-display swap,
  metric-matched fallbacks via size-adjust/ascent-override on fallback faces.
- Sunrise on white fails 4.5:1 for text: sunrise is for large accents, button backgrounds with navy-deep text,
  borders, icons. Body text slate on white/mist; white text on navy/lake-blue.
- Class naming: BEM-lite, e.g. `.hero`, `.hero__title`, `.btn`, `.btn--primary`, `.btn--ghost`, `.section`,
  `.section--mist`, `.section--navy`, `.wrap`, `.eyebrow`, `.lead`, `.card`, `.split`, `.faq`, `.testimonial`,
  `.cta-banner`, `.sticky-bar`, `.site-header`, `.site-footer`, `.lake-map`, `.story-card`, `.checklist`.
- Page-specific styles go in pages.css under a page comment banner. Shared components in components.css.
- Mobile-first. Breakpoints approx 640/900/1200. Touch targets >=44px. Visible focus. prefers-reduced-motion.
- No emoji icons. Inline SVG icons only (stroke currentColor), aria-hidden.

## JS conventions
- Modules: nav.ts, faq.ts (enhance details), testimonials.ts (slider, no autoplay), filters.ts (Our Work),
  lake-maps.ts, form.ts, sticky-bar.ts, main.ts (init all, guard by element presence).
- Progressive enhancement: content/FAQ/CTAs work with JS off. FAQ uses details/summary.
- data attributes: [data-nav-toggle], [data-testimonial-slider], [data-filter], [data-lake-map],
  [data-consultation-form], [data-sticky-bar].

## Copy rules (every page)
- Management/concierge first, never contractor-first. "Examples, not limits" line on every service page.
- Small requests welcome. No hedging ("Ask Dylan about", "Availability depends", "Many jobs can").
- No em dashes. No invented facts/prices/response times/certifications/years.
- Placeholders exactly: [PHOTO: ...], [CONFIRM WITH DYLAN: ...], [DETAILS FROM DYLAN],
  [TESTIMONIAL FROM OUT-OF-TOWN OWNER]. Render placeholders visibly styled (.placeholder-note) so Casey sees them.
- Testimonials verbatim from brief, credited "via Facebook", linked to {{facebookUrl}}.
- Word counts: home 1000+, flagship + service pages 900-1500.
- `<!-- Code by Twin Lakes Web Co. -->` in at least three places (header partial, footer partial, build.ts or main.ts counts; page authors may add).
- Footer credit "Built by Twin Lakes Web Co" -> https://twinlakesweb.com (footer partial owner).

## Ownership (do not edit others' files)
- A build-system: package.json, tsconfig.json, src/config.ts, build/build.ts, src/partials/*, src/css/tokens.css, src/css/base.css, src/css/layout.css, src/ts/main.ts, src/ts/nav.ts, src/ts/sticky-bar.ts, src/ts/faq.ts
- B homepage: src/pages/index.html, appends to src/css/pages.css under /* HOME */ banner, src/ts/testimonials.ts, src/ts/lake-maps.ts
- C flagship: src/pages/lake-house-management-concierge/index.html, pages.css /* FLAGSHIP */ banner
- D maintenance+improvements: those two pages, pages.css /* MAINTENANCE */ /* IMPROVEMENTS */ banners
- E service-areas+our-work: those two pages, pages.css /* SERVICE AREAS */ /* OUR WORK */ banners, src/ts/filters.ts
- F about+consultation: those two pages, pages.css /* ABOUT */ /* CONSULTATION */ banners, src/ts/form.ts
- G components-css+templates+docs: src/css/components.css, src/templates/*, README.md, CONTENT-NEEDED.md (initial, from brief placeholders), DESIGN-SYSTEM.md
- pages.css append conflicts: each owner writes ONLY their banner section to a separate file
  src/css/pages-<name>.css instead (pages-home.css, pages-flagship.css, pages-maintenance.css,
  pages-improvements.css, pages-areas.css, pages-work.css, pages-about.css, pages-consultation.css).
  Build bundles tokens, base, layout, components, then all pages-*.css. This supersedes pages.css above.
