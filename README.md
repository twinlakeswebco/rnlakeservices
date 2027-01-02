# Rough & Nolin Lake Services website

Static site for Rough & Nolin Lake Services LLC (Dylan Mahurin), premium lake
house management and concierge for Rough River and Nolin River Lake, Kentucky.
Hand written HTML, CSS, and TypeScript. No framework. A small Node build script
assembles pages, bundles CSS and JS, generates responsive images, and writes
`dist/`.

## Quick start

Requires Node 20 or newer.

```bash
npm install
npm run dev       # build, then serve dist/ locally with rebuild on change
npm run build     # production build into dist/
npm run preview   # serve the existing dist/ without rebuilding
npm run check     # typecheck plus build validation (links, placeholders, meta)
```

If a script name differs, `package.json` is the source of truth. The build
itself compiles with esbuild and runs as Node:

```bash
esbuild build/build.ts --bundle --platform=node --format=cjs --outfile=.build/build.cjs
node .build/build.cjs
```

Open the local URL the dev or preview command prints. Check the site with
JavaScript off at least once before shipping: content, FAQ, and calls to action
must all work without it.

## Configuration: src/config.ts

Everything site wide lives in `src/config.ts` as `siteConfig`. Edit there, not
in page markup. Markup uses placeholders such as `{{phoneDisplay}}`,
`{{phoneHref}}`, `{{smsHref}}`, `{{email}}`, `{{facebookUrl}}`,
`{{businessName}}`, `{{ownerName}}`, and `{{productionUrl}}`, which the build
replaces everywhere. Never hard code the phone number, email, or Facebook URL
in a page.

| Field | What it controls |
| --- | --- |
| `businessName`, `ownerName` | Business and owner names in copy, schema, and footer |
| `phoneDisplay`, `phoneHref`, `smsHref`, `email`, `facebookUrl` | Contact details and links |
| `productionUrl` | Canonical domain, used for canonicals, Open Graph, schema, sitemap |
| `basePath` | URL prefix the site is served under. See Deploy below |
| `allowProductionIndexing` | `false` ships `noindex` and a blocking robots file. Flip to `true` only at real launch |
| `formEndpoint` | URL the consultation form posts to. Empty means no live endpoint yet |
| `turnstileSiteKey` | Public site key for the consultation form’s Cloudflare Turnstile widget |
| `formPreviewMode` | `true` means the form validates and shows a preview result but sends nothing |
| `ga4Id` | Google Analytics 4 measurement ID. Empty means no analytics script ships |
| `searchConsoleVerification` | Google Search Console verification token for the meta tag |
| `nav` | Header and footer navigation links |
| `lakes` | Lake names, counties, and community lists used by service area content |

Launch checklist for config: set `basePath` for the target host, fill
`formEndpoint` and set `formPreviewMode: false`, add `ga4Id` and
`searchConsoleVerification`, then set `allowProductionIndexing: true` last.

## Deploy

### GitHub Pages (preview, under a base path)

The preview lives under a project path, so `basePath` stays set:

```ts
basePath: "/rnlakeservices",
allowProductionIndexing: false,
```

The GitHub Actions workflow builds and publishes `dist/` to GitHub Pages on every push to `main` (or on manual dispatch). Set Settings → Pages → Build and deployment → Source to GitHub Actions. Source links
are root relative (`/property-maintenance/`) and never contain the base path.
The build prefixes `basePath` onto links, assets, canonicals, and the sitemap.
If you ever see `/rnlakeservices` typed in source, that is a bug.

### Cloudflare Pages (production, at the root)

Production serves from the domain root, so clear the base path:

```ts
basePath: "",
productionUrl: "https://rnlakeservices.com",
allowProductionIndexing: true, // only when the real domain is ready
```

Point Cloudflare Pages at this repo with build command `npm run build` and
output directory `dist`. No other changes are needed: root relative source
links work as written once `basePath` is empty. Confirm the custom domain,
HTTPS, and the form endpoint before flipping indexing on.

## Folder structure

```text
assets/
  fonts/            Inter and Manrope variable fonts (woff2)
  projects/         Photos (webp). Drop new photos here
build/
  build.ts          The build script
src/
  config.ts         siteConfig: contact, basePath, form, analytics, nav, lakes
  pages/            One folder per route, index.html inside. Home is pages/index.html
  partials/         header, footer, sticky-bar, closing-cta, head
  css/              tokens, base, layout, components, then pages-*.css per page
  ts/               main.ts plus feature modules (nav, faq, testimonials,
                    filters, lake-maps, form, sticky-bar)
  templates/        Draft page templates. Never published (see below)
dist/               Build output. Do not edit by hand
CONTRACT.md         Shared build contract every contributor follows
CONTENT-NEEDED.md   Placeholder checklist for Dylan
DESIGN-SYSTEM.md    Tokens, type, spacing, components, accessibility
```

Routes: `/`, `/lake-house-management-concierge/`, `/property-maintenance/`,
`/property-improvements-construction/`, `/service-areas/`, `/our-work/`,
`/about-dylan-and-the-team/`, `/request-a-consultation/`.

## How to add a page

1. Copy the closest template from `src/templates/` (`lake-landing.html`,
   `service-landing.html`, or `resources-article.html`) to
   `src/pages/<route>/index.html`. Templates are drafts: they carry a visible
   draft banner and bracket placeholders. Delete the banner and replace every
   bracket before building. Templates are excluded from the sitemap and nav
   because the build only publishes `src/pages`.
2. Keep the page skeleton exactly:

   ```html
   <!DOCTYPE html>
   <html lang="en">
   <head>
   <!-- @include head -->
   <title>Under 60 characters</title>
   <meta name="description" content="Under 155 characters">
   <!-- @jsonld -->
   </head>
   <body>
   <!-- @include header -->
   <main id="main">
     ... page content, exactly one H1 ...
     <!-- @include closing-cta -->
   </main>
   <!-- @include footer -->
   <!-- @include sticky-bar -->
   </body>
   </html>
   ```

   The head include expands to charset, viewport, font preloads, CSS and JS
   links, robots, canonical, and Open Graph basics. Title and description stay
   in the page, after the include. The jsonld include expands to LocalBusiness
   and BreadcrumbList schema from config and the route. FAQPage schema is
   written inline by the page author and must match the visible FAQ.
3. Use root relative links (`/property-maintenance/`) and config placeholders
   for contact details. Never type the base path or the phone number.
4. Page specific styles go in `src/css/pages-<name>.css`. Shared components
   belong in `src/css/components.css` (see DESIGN-SYSTEM.md). The build bundles
   tokens, base, layout, components, then every `pages-*.css` file.
5. Add the route to `nav` in `src/config.ts` only if it belongs in the nav.
   The sitemap picks up published pages automatically.
6. Run `npm run check`, then `npm run build`, and click through the new page
   on a phone width and with JavaScript off.

Copy rules for every page: management and concierge first, never contractor
first. Every service page carries the examples, not limits line. Small
requests welcome. No hedging, no em dashes, no invented facts, prices,
response times, certifications, or years in business.

## LLM files

`public/llms.txt` (overview and key links) and `public/llms-full.txt` (full
business and website content) are copied to the site root as written. They do
not use config placeholders. When contact details, services, communities,
project stories, or FAQs change on a page, update these files too.

## Consultation form

The form on `/request-a-consultation/` validates in the browser and sends the
request and optional photos to a Cloudflare Worker. The Worker verifies the
submission and forwards it to a Google Apps Script that runs under the Twin Lakes Web Co.
Google account. It saves the details and photos in one Drive folder and emails
Dylan the folder link. Retries of the same submission reuse its folder.

### Connect Google Drive

1. While signed in as `casey@twinlakesweb.com`, create a standalone project at
   [Google Apps Script](https://script.google.com/) and copy in `intake/Code.gs`.
   Under Services, add **Drive API** (v3). The script stores the retry reference
   in Drive folder metadata so the visible name can begin with the date.
2. In Project Settings, add script properties `CONSULTATION_FOLDER_ID` (the ID
   from Dylan's Website Consultations folder link), `CONSULTATION_RECIPIENT`
   (his notifications address), and `CONSULTATION_SECRET` (a unique random
   secret, for example from `openssl rand -hex 32`).
3. Deploy a Web app that executes as the Twin Lakes Web Co. account and is
   accessible to Anyone so the Worker can call it. The deploying account must
   complete Google's authorization for Drive and sending mail. Each request still needs the shared secret. Copy the deployment
   URL ending in `/exec`.
4. Deploy `intake/worker.mjs` as an ES module Worker. Set the
   `CONSULTATION_SCRIPT_URL` and `CONSULTATION_SECRET` Worker secrets using the
   deployment URL and the matching script property. Bind a rate limiter as
   `CONSULTATION_LIMIT`, for example five requests per IP per minute. Keep the
   credential out of the repository and browser bundle. Set the widget's public
   key as `turnstileSiteKey` and bind its secret to the Worker as `TURNSTILE_SECRET`.
   The widget hostnames must cover the site environments using the handler.
5. Route the exact path `roughnolinlakeservices.com/consultations` to the Worker.
   Test this endpoint with a fictional submission and
   sample photo. Check that Dylan receives an email, that Drive contains the
   details and photo, and that resending the same submission ID reuses that
   folder. Then set `formEndpoint` to the Worker URL ending in
   `/consultations`, set `formPreviewMode: false` in the intended deployment,
   and test through the browser.

Test on the GitHub Pages preview before promoting the form to the production
site. To remove ID prefixes from folders created by an earlier deployment, run
`renameLegacyConsultationFolders` from the Apps Script editor. The form shows confirmation only after the endpoint acknowledges delivery.

For handoff, deploy a copy of the Apps Script under Dylan's Google account,
reconfigure the Worker and verify a test request before switching the live
integration. Review ownership of existing request files separately because the
Google account that created them remains their owner.

## Images

1. Drop photos into `assets/projects/` as WebP. Use descriptive lowercase file
   names with hyphens, for example `rough-river-deck-rebuild.webp`.
2. Reference them root relative with real dimensions and the responsive flag:

   ```html
   <picture><img src="/assets/projects/rough-river-sunset.webp" alt="Sunset over Rough River Lake" width="2048" height="1152" loading="lazy" data-responsive></picture>
   ```

3. The build generates resized WebP variants (480, 800, 1200, 1600 where the
   source is big enough, never upscaled), rewrites the image with `srcset` and
   `sizes`, and adds an AVIF source where practical.
4. Hero images use `loading="eager" fetchpriority="high" data-hero`. The build
   preloads the hero image. One hero per page.
5. Always set true `width` and `height` so the page does not shift while
   images load. Write alt text that describes the real photo. Decorative
   images get `alt=""`.
6. Real photos only. No stock lake houses. If a photo does not exist yet, use
   a visible placeholder (below) instead of a substitute image.

## Placeholder conventions

Placeholders are meant to be seen. They render as dashed, labeled boxes via
`.placeholder-note` so nothing fake slips into launch unnoticed. Use these exact
forms:

- `[PHOTO: what photo is needed]`
- `[CONFIRM WITH DYLAN: what needs confirming]`
- `[DETAILS FROM DYLAN]`
- `[TESTIMONIAL FROM OUT-OF-TOWN OWNER]`

Wrap each one in `<p class="placeholder-note">...</p>` (or a span inline).
`CONTENT-NEEDED.md` collects every placeholder as a checklist Dylan can work
through. Before launch, search the built site for `[PHOTO`, `[CONFIRM`,
`[DETAILS`, and `[TESTIMONIAL`. All four must return nothing on a production
build.

## Accessibility baseline

Touch targets are at least 44px. Focus is always visible. Slate blue is never text
on dark blue; dark surfaces use off-white for accents and links. Motion respects `prefers-reduced-motion`. The testimonial slider
has no autoplay. FAQ uses native `details` and `summary`, so it works with
JavaScript off. See DESIGN-SYSTEM.md for the full rules.
