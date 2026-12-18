// Code by Twin Lakes Web Co.
// Static build for Rough & Nolin Lake Services. No framework: expands
// partial includes, replaces {{config}} placeholders, generates head
// tags and JSON-LD, bundles/minifies/hashes CSS and TS with esbuild,
// generates responsive WebP/AVIF image variants with sharp, prefixes
// the preview base path, and writes sitemap.xml + robots.txt.
//
// Modes:
//   (default)      preview build: base path prefixed, noindex everywhere
//   --production   production build: no base path; indexing still gated
//                  on siteConfig.allowProductionIndexing
//   --serve        build, then serve dist/ under the base path
//   --watch        rebuild on changes under src/, assets/, public/
//   --check        build, then verify every internal link and image in
//                  dist/ resolves to a real file (exit 1 on failure)

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import http from "node:http";
import sharp from "sharp";
import esbuild from "esbuild";
import { siteConfig } from "../src/config";

/* ------------------------------------------------------------------ */
/* Paths, args, mode                                                   */
/* ------------------------------------------------------------------ */

function findRoot(): string {
  const candidates = [path.resolve(__dirname, ".."), process.cwd()];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, "src", "config.ts"))) {
      return candidate;
    }
  }
  return candidates[0];
}

const ROOT = findRoot();
const SRC = path.join(ROOT, "src");
const ASSETS = path.join(ROOT, "assets");
const PUBLIC_DIR = path.join(ROOT, "public");
const DIST = path.join(ROOT, "dist");
const IMAGE_CACHE = path.join(ROOT, ".build", "image-cache");

const args = process.argv.slice(2);
const production =
  args.includes("--production") || process.env.PRODUCTION === "1";
const basePath = production
  ? ""
  : (process.env.BASE_PATH ?? siteConfig.basePath).replace(/\/+$/, "");
const portFlagAt = args.indexOf("--port");
const port = Number(
  (portFlagAt >= 0 ? args[portFlagAt + 1] : undefined) ||
    process.env.PORT ||
    4321,
);

const warnings: string[] = [];
function warn(message: string): void {
  warnings.push(message);
  console.warn(`  warn: ${message}`);
}
function log(message: string): void {
  console.log(message);
}

/* The eight published routes. Templates under src/templates are drafts
   and never built or listed in the sitemap. */
const PUBLISHED_ROUTES: { route: string; label: string; priority: string }[] =
  [
    { route: "/", label: "Home", priority: "1.0" },
    { route: "/privacy-policy/", label: "Privacy Policy", priority: "0.3" },
    {
      route: "/lake-house-management-concierge/",
      label: "Lake House Management & Concierge",
      priority: "0.9",
    },
    {
      route: "/property-maintenance/",
      label: "Property Maintenance",
      priority: "0.8",
    },
    {
      route: "/property-improvements-construction/",
      label: "Property Improvements & Construction",
      priority: "0.8",
    },
    { route: "/service-areas/", label: "Service Areas", priority: "0.8" },
    { route: "/our-work/", label: "Our Work", priority: "0.8" },
    {
      route: "/about-dylan-and-the-team/",
      label: "About Dylan and the Team",
      priority: "0.8",
    },
    {
      route: "/request-a-consultation/",
      label: "Request a Consultation",
      priority: "0.9",
    },
  ];

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}

function writeOut(file: string, content: string): void {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, content);
}

function walk(dir: string, ext?: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, ext));
    else if (!ext || entry.name.endsWith(ext)) out.push(full);
  }
  return out.sort();
}

function hashOf(content: string): string {
  return crypto
    .createHash("sha256")
    .update(content)
    .digest("hex")
    .slice(0, 10);
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

interface Page {
  route: string;
  sourceFile: string;
  outFile: string;
}

function collectPages(): Page[] {
  const pagesDir = path.join(SRC, "pages");
  const pages: Page[] = [];
  for (const file of walk(pagesDir, ".html")) {
    const rel = path.relative(pagesDir, file).split(path.sep).join("/");
    let route: string;
    if (rel === "index.html") route = "/";
    else if (rel.endsWith("/index.html"))
      route = `/${rel.slice(0, -"index.html".length)}`;
    else route = `/${rel}`;
    pages.push({
      route,
      sourceFile: file,
      outFile: path.join(DIST, route.replace(/^\//, ""), route.endsWith("/") || route === "/" ? "index.html" : ""),
    });
  }
  for (const published of PUBLISHED_ROUTES) {
    if (!pages.some((page) => page.route === published.route)) {
      warn(`published page missing (not built yet): ${published.route}`);
    }
  }
  return pages;
}

/* ------------------------------------------------------------------ */
/* Partials and placeholders                                           */
/* ------------------------------------------------------------------ */

const partialCache = new Map<string, string | null>();

function readPartial(name: string): string | null {
  if (!partialCache.has(name)) {
    const file = path.join(SRC, "partials", `${name}.html`);
    partialCache.set(name, fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);
  }
  return partialCache.get(name) ?? null;
}

function expandIncludes(html: string, depth = 0): string {
  if (depth > 5) return html;
  return html.replace(
    /<!--\s*@include\s+([\w-]+)\s*-->/g,
    (match: string, name: string) => {
      if (name === "head") return match; // generated later, needs hero image
      const partial = readPartial(name);
      if (partial === null) {
        warn(`missing partial: src/partials/${name}.html`);
        return "";
      }
      return expandIncludes(partial, depth + 1);
    },
  );
}

const PLACEHOLDERS: Record<string, string> = {
  phoneDisplay: siteConfig.phoneDisplay,
  phoneHref: siteConfig.phoneHref,
  smsHref: siteConfig.smsHref,
  email: siteConfig.email,
  facebookUrl: siteConfig.facebookUrl,
  businessName: siteConfig.businessName,
  ownerName: siteConfig.ownerName,
  productionUrl: siteConfig.productionUrl,
};

const warnedPlaceholders = new Set<string>();

function replacePlaceholders(html: string): string {
  return html.replace(/\{\{(\w+)\}\}/g, (match: string, key: string) => {
    const value = PLACEHOLDERS[key];
    if (value === undefined) {
      if (!warnedPlaceholders.has(key)) {
        warnedPlaceholders.add(key);
        warn(`unknown placeholder {{${key}}} left as-is`);
      }
      return match;
    }
    return value.replace(/&/g, "&amp;");
  });
}

/* ------------------------------------------------------------------ */
/* CSS and JS bundles                                                  */
/* ------------------------------------------------------------------ */

function bundleCss(): string {
  const cssDir = path.join(SRC, "css");
  const ordered = ["tokens.css", "base.css", "layout.css", "components.css"];
  const files: string[] = [];
  for (const name of ordered) {
    const file = path.join(cssDir, name);
    if (fs.existsSync(file)) files.push(file);
    else warn(`css not present yet, skipping: src/css/${name}`);
  }
  const pagesCss = path.join(cssDir, "pages.css");
  if (fs.existsSync(pagesCss)) files.push(pagesCss);
  const pageFiles = walk(cssDir, ".css").filter((file) =>
    /^pages-.+\.css$/.test(path.basename(file)),
  );
  files.push(...pageFiles);
  if (pageFiles.length === 0) {
    warn("no src/css/pages-*.css files present yet");
  }

  let css = files
    .map(
      (file) =>
        `/* ${path.relative(ROOT, file)} */\n${fs.readFileSync(file, "utf8")}`,
    )
    .join("\n");

  // Root-relative url() references (fonts) need the preview base path.
  if (basePath) {
    css = css.replace(
      /url\((['"]?)(\/(?!\/)[^'")]+)\1\)/g,
      (match: string, quote: string, url: string) =>
        url === basePath || url.startsWith(`${basePath}/`)
          ? match
          : `url(${quote}${basePath}${url}${quote})`,
    );
  }

  const result = esbuild.transformSync(css, {
    loader: "css",
    minify: true,
  });
  const href = `/assets/main.${hashOf(result.code)}.css`;
  writeOut(path.join(DIST, href), result.code);
  log(`  css  ${href} (${files.length} files)`);
  return href;
}

function bundleJs(): string | null {
  const entry = path.join(SRC, "ts", "main.ts");
  if (!fs.existsSync(entry)) {
    warn("src/ts/main.ts missing, no JS bundle emitted");
    return null;
  }
  const result = esbuild.buildSync({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    target: "es2020",
    format: "iife",
    write: false,
    logLevel: "warning",
  });
  const code = result.outputFiles[0].text as string;
  const href = `/assets/main.${hashOf(code)}.js`;
  writeOut(path.join(DIST, href), code);
  log(`  js   ${href}`);
  return href;
}

/* ------------------------------------------------------------------ */
/* Responsive images                                                   */
/* ------------------------------------------------------------------ */

const VARIANT_WIDTHS = [480, 800, 1200, 1600];

interface ImageVariants {
  webpSrcset: string;
  avifSrcset: string;
  fallbackSrc: string;
  width: number;
}

const variantCache = new Map<string, Promise<ImageVariants | null>>();

function variantsFor(src: string): Promise<ImageVariants | null> {
  if (!variantCache.has(src)) {
    variantCache.set(src, buildVariants(src));
  }
  return variantCache.get(src) as Promise<ImageVariants | null>;
}

async function buildVariants(src: string): Promise<ImageVariants | null> {
  // src is root-relative, e.g. /assets/projects/roofline.webp
  const rel = src.replace(/^\//, "");
  const sourceFile = path.join(ROOT, rel);
  if (!fs.existsSync(sourceFile)) {
    warn(`responsive image source missing: ${src}`);
    return null;
  }
  const metadata = await sharp(sourceFile).metadata();
  const originalWidth: number = metadata.width ?? 0;
  if (!originalWidth) {
    warn(`could not read image dimensions: ${src}`);
    return null;
  }

  const dir = path.posix.dirname(rel);
  const ext = path.posix.extname(rel);
  const stem = path.posix.basename(rel, ext);
  const widths = VARIANT_WIDTHS.filter((w) => w < originalWidth);

  const jobs: Promise<void>[] = [];
  const webpCandidates: { url: string; width: number }[] = [];
  const avifCandidates: { url: string; width: number }[] = [];

  for (const width of widths) {
    for (const format of ["webp", "avif"] as const) {
      const name = `${stem}-${width}w.${format}`;
      const url = `/${dir}/${name}`;
      const cacheFile = path.join(IMAGE_CACHE, dir, name);
      const outFile = path.join(DIST, dir, name);
      (format === "webp" ? webpCandidates : avifCandidates).push({
        url,
        width,
      });
      jobs.push(
        (async () => {
          const fresh =
            fs.existsSync(cacheFile) &&
            fs.statSync(cacheFile).mtimeMs >=
              fs.statSync(sourceFile).mtimeMs;
          if (!fresh) {
            ensureDir(path.dirname(cacheFile));
            const pipeline = sharp(sourceFile).resize({
              width,
              withoutEnlargement: true,
            });
            if (format === "webp") pipeline.webp({ quality: 78 });
            else pipeline.avif({ quality: 50, effort: 3 });
            await pipeline.toFile(cacheFile);
          }
          ensureDir(path.dirname(outFile));
          fs.copyFileSync(cacheFile, outFile);
        })(),
      );
    }
  }
  await Promise.all(jobs);

  // The original file (copied with the rest of assets/) is the largest
  // candidate when it is not wider than the biggest generated variant.
  if (originalWidth <= 1600) {
    webpCandidates.push({ url: src, width: originalWidth });
  }
  webpCandidates.sort((a, b) => a.width - b.width);
  avifCandidates.sort((a, b) => a.width - b.width);

  const fallback =
    [...webpCandidates].reverse().find((c) => c.width <= 800) ??
    webpCandidates[0] ??
    { url: src, width: originalWidth };

  return {
    webpSrcset: webpCandidates.map((c) => `${c.url} ${c.width}w`).join(", "),
    avifSrcset: avifCandidates.map((c) => `${c.url} ${c.width}w`).join(", "),
    fallbackSrc: fallback.url,
    width: originalWidth,
  };
}

function parseAttrs(tag: string): Map<string, string> {
  const attrs = new Map<string, string>();
  const inner = tag.replace(/^<\w+/, "").replace(/\/?>$/, "");
  const re = /([\w-]+)(?:\s*=\s*"([^"]*)")?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(inner)) !== null) {
    attrs.set(match[1], match[2] ?? "");
  }
  return attrs;
}

function renderAttrs(attrs: Map<string, string>): string {
  return Array.from(attrs.entries())
    .map(([key, value]) => (value === "" ? key : `${key}="${escapeAttr(decodeEntities(value))}"`))
    .join(" ");
}

interface HeroImage {
  srcset: string;
  sizes: string;
}

async function rewriteResponsiveImages(
  html: string,
): Promise<{ html: string; hero: HeroImage | null }> {
  let hero: HeroImage | null = null;

  const rewriteImg = async (
    imgTag: string,
    pictureClass: string | null,
  ): Promise<string> => {
    const attrs = parseAttrs(imgTag);
    const src = attrs.get("src") ?? "";
    const isHero = attrs.has("data-hero");
    const sizes =
      attrs.get("sizes") ||
      attrs.get("data-sizes") ||
      (isHero
        ? "100vw"
        : "(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 800px");

    const variants = src.startsWith("/assets/")
      ? await variantsFor(src)
      : null;
    if (!variants) {
      if (src && !src.startsWith("/assets/")) {
        warn(`data-responsive on non-asset image, left as-is: ${src}`);
      }
      attrs.delete("data-responsive");
      attrs.delete("data-hero");
      attrs.delete("data-sizes");
      return `<img ${renderAttrs(attrs)}>`;
    }

    if (isHero && !hero) {
      hero = { srcset: variants.webpSrcset, sizes };
      if (!attrs.has("loading")) attrs.set("loading", "eager");
      if (!attrs.has("fetchpriority")) attrs.set("fetchpriority", "high");
    }

    const imgAttrs = new Map<string, string>();
    imgAttrs.set("src", variants.fallbackSrc);
    imgAttrs.set("srcset", variants.webpSrcset);
    imgAttrs.set("sizes", sizes);
    for (const [key, value] of attrs) {
      if (
        ["src", "srcset", "sizes", "data-responsive", "data-hero", "data-sizes"].includes(key)
      ) {
        continue;
      }
      imgAttrs.set(key, value);
    }

    const sources: string[] = [];
    if (variants.avifSrcset) {
      sources.push(
        `<source type="image/avif" srcset="${variants.avifSrcset}" sizes="${escapeAttr(sizes)}">`,
      );
    }
    sources.push(
      `<source type="image/webp" srcset="${variants.webpSrcset}" sizes="${escapeAttr(sizes)}">`,
    );
    const pictureAttr = pictureClass ? ` class="${escapeAttr(pictureClass)}"` : "";
    return `<picture${pictureAttr}>${sources.join("")}<img ${renderAttrs(imgAttrs)}></picture>`;
  };

  // <picture> wrappers first, then bare <img data-responsive> tags.
  // Replacements are async, so collect matches and rebuild in order.
  const pictureRe = /<picture\b([^>]*)>[\s\S]*?<\/picture>/gi;
  let result = "";
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const pictureMatches: { index: number; text: string; attrs: string }[] = [];
  while ((match = pictureRe.exec(html)) !== null) {
    pictureMatches.push({ index: match.index, text: match[0], attrs: match[1] });
  }
  for (const picture of pictureMatches) {
    result += html.slice(lastIndex, picture.index);
    const imgMatch = picture.text.match(/<img\b[^>]*>/i);
    if (imgMatch && /\bdata-(?:responsive|hero)\b/.test(imgMatch[0])) {
      const classMatch = picture.attrs.match(/class="([^"]*)"/);
      result += await rewriteImg(imgMatch[0], classMatch ? classMatch[1] : null);
    } else {
      result += picture.text;
    }
    lastIndex = picture.index + picture.text.length;
  }
  result += html.slice(lastIndex);
  html = result;

  const imgRe = /<img\b[^>]*>/gi;
  result = "";
  lastIndex = 0;
  const imgMatches: { index: number; text: string }[] = [];
  while ((match = imgRe.exec(html)) !== null) {
    imgMatches.push({ index: match.index, text: match[0] });
  }
  for (const img of imgMatches) {
    result += html.slice(lastIndex, img.index);
    result += /\bdata-(?:responsive|hero)\b/.test(img.text)
      ? await rewriteImg(img.text, null)
      : img.text;
    lastIndex = img.index + img.text.length;
  }
  result += html.slice(lastIndex);

  return { html: result, hero };
}

/* ------------------------------------------------------------------ */
/* Head generation and JSON-LD                                         */
/* ------------------------------------------------------------------ */

function extractTitle(html: string): string {
  const match = html.match(/<title>([\s\S]*?)<\/title>/i);
  return match ? decodeEntities(match[1].trim()) : siteConfig.businessName;
}

function extractDescription(html: string): string {
  const match = html.match(
    /<meta\s+name="description"\s+content="([^"]*)"/i,
  );
  return match ? decodeEntities(match[1]) : "";
}

function buildHead(
  route: string,
  html: string,
  hero: HeroImage | null,
  cssHref: string,
  jsHref: string | null,
): string {
  const title = extractTitle(html);
  const description = extractDescription(html);
  const canonicalUrl = `${siteConfig.productionUrl}${route}`;
  const indexable = production && siteConfig.allowProductionIndexing;

  const lines: string[] = [
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<meta name="robots" content="${indexable ? "index, follow" : "noindex, nofollow"}">`,
  ];
  if (siteConfig.allowProductionIndexing) {
    lines.push(`<link rel="canonical" href="${canonicalUrl}">`);
  }
  if (siteConfig.searchConsoleVerification) {
    lines.push(
      `<meta name="google-site-verification" content="${escapeAttr(siteConfig.searchConsoleVerification)}">`,
    );
  }
  lines.push(
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${escapeAttr(siteConfig.businessName)}">`,
    `<meta property="og:title" content="${escapeAttr(title)}">`,
  );
  if (description) {
    lines.push(
      `<meta property="og:description" content="${escapeAttr(description)}">`,
    );
  }
  lines.push(
    `<meta property="og:url" content="${canonicalUrl}">`,
    `<meta property="og:image" content="${siteConfig.productionUrl}/assets/projects/rough-river-sunset.webp">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="theme-color" content="#082744">`,
    `<link rel="icon" type="image/webp" href="/assets/projects/logo.webp">`,
    `<link rel="preload" href="/assets/fonts/cormorant-garamond-var.woff2" as="font" type="font/woff2" crossorigin>`,
    `<link rel="preload" href="/assets/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>`,
  );
  if (hero) {
    lines.push(
      `<link rel="preload" as="image" type="image/webp" imagesrcset="${hero.srcset}" imagesizes="${escapeAttr(hero.sizes)}" fetchpriority="high">`,
    );
  }
  lines.push(`<link rel="stylesheet" href="${cssHref}">`);
  if (jsHref) lines.push(`<script src="${jsHref}" defer></script>`);
  if (siteConfig.ga4Id) {
    lines.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${escapeAttr(siteConfig.ga4Id)}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${escapeAttr(siteConfig.ga4Id)}');</script>`,
    );
  }
  return lines.join("\n");
}

function buildJsonLd(route: string): string {
  const areaServed: Record<string, unknown>[] = [];
  for (const lake of siteConfig.lakes) {
    areaServed.push({
      "@type": "Place",
      name: `${lake.name}, Kentucky`,
      containedInPlace: lake.counties.map((county) => ({
        "@type": "AdministrativeArea",
        name: `${county} County, Kentucky`,
      })),
    });
    for (const community of lake.communities) {
      areaServed.push({
        "@type": "Place",
        name: `${community}, Kentucky`,
      });
    }
  }

  const business = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
    name: siteConfig.businessName,
    url: siteConfig.productionUrl,
    telephone: siteConfig.phoneHref.replace(/^tel:/, ""),
    email: siteConfig.email,
    logo: `${siteConfig.productionUrl}/assets/projects/logo.webp`,
    image: `${siteConfig.productionUrl}/assets/projects/rough-river-sunset.webp`,
    founder: { "@type": "Person", name: siteConfig.ownerName },
    areaServed,
    sameAs: [siteConfig.facebookUrl],
  };

  const items: Record<string, unknown>[] = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${siteConfig.productionUrl}/`,
    },
  ];
  if (route !== "/") {
    const known = PUBLISHED_ROUTES.find((entry) => entry.route === route);
    items.push({
      "@type": "ListItem",
      position: 2,
      name: known ? known.label : route.replace(/\//g, " ").trim(),
      item: `${siteConfig.productionUrl}${route}`,
    });
  }
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };

  const script = (data: unknown): string =>
    `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  return `${script(business)}\n${script(breadcrumb)}`;
}

/* ------------------------------------------------------------------ */
/* Base-path prefixing                                                 */
/* ------------------------------------------------------------------ */

function prefixUrl(url: string): string {
  if (!basePath) return url;
  if (!url.startsWith("/") || url.startsWith("//")) return url;
  if (url === basePath || url.startsWith(`${basePath}/`)) return url;
  return `${basePath}${url}`;
}

function prefixBasePath(html: string): string {
  if (!basePath) return html;
  html = html.replace(
    /\b(href|src|action|poster)="(\/[^"]*)"/g,
    (_match: string, attr: string, url: string) =>
      `${attr}="${prefixUrl(url)}"`,
  );
  html = html.replace(
    /\b(srcset|imagesrcset)="([^"]*)"/g,
    (_match: string, attr: string, value: string) => {
      const rewritten = value
        .split(",")
        .map((candidate) => {
          const trimmed = candidate.trim();
          const spaceAt = trimmed.search(/\s/);
          if (spaceAt === -1) return prefixUrl(trimmed);
          return `${prefixUrl(trimmed.slice(0, spaceAt))}${trimmed.slice(spaceAt)}`;
        })
        .join(", ");
      return `${attr}="${rewritten}"`;
    },
  );
  // Inline style url(/...) references.
  html = html.replace(
    /url\((['"]?)(\/(?!\/)[^'")]+)\1\)/g,
    (match: string, quote: string, url: string) =>
      url === basePath || url.startsWith(`${basePath}/`)
        ? match
        : `url(${quote}${basePath}${url}${quote})`,
  );
  return html;
}

/* ------------------------------------------------------------------ */
/* Sitemap and robots                                                  */
/* ------------------------------------------------------------------ */

function writeSitemap(pages: Page[]): void {
  const entries: string[] = [];
  for (const published of PUBLISHED_ROUTES) {
    const page = pages.find((entry) => entry.route === published.route);
    if (!page) continue; // warned already in collectPages
    const lastmod = fs
      .statSync(page.sourceFile)
      .mtime.toISOString()
      .slice(0, 10);
    entries.push(
      [
        "  <url>",
        `    <loc>${siteConfig.productionUrl}${published.route}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <priority>${published.priority}</priority>`,
        "  </url>",
      ].join("\n"),
    );
  }
  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...entries,
    `</urlset>`,
    ``,
  ].join("\n");
  writeOut(path.join(DIST, "sitemap.xml"), xml);
  log(`  sitemap.xml (${entries.length} urls)`);
}

function writeRobots(): void {
  const indexable = production && siteConfig.allowProductionIndexing;
  const content = indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${siteConfig.productionUrl}/sitemap.xml\n`
    : `User-agent: *\nDisallow: /\n`;
  writeOut(path.join(DIST, "robots.txt"), content);
  log(`  robots.txt (${indexable ? "allow all" : "disallow all"})`);
}

/* ------------------------------------------------------------------ */
/* Asset copying                                                       */
/* ------------------------------------------------------------------ */

function copyTree(from: string, to: string): number {
  let count = 0;
  for (const file of walk(from)) {
    const dest = path.join(to, path.relative(from, file));
    ensureDir(path.dirname(dest));
    fs.copyFileSync(file, dest);
    count += 1;
  }
  return count;
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

async function build(): Promise<void> {
  const started = Date.now();
  warnings.length = 0;
  partialCache.clear();
  variantCache.clear();
  warnedPlaceholders.clear();

  if (path.basename(DIST) !== "dist") {
    throw new Error(`refusing to clean unexpected dist path: ${DIST}`);
  }
  fs.rmSync(DIST, { recursive: true, force: true });
  ensureDir(DIST);

  log(
    `Building ${production ? "production" : "preview"} site` +
      (basePath ? ` (base path ${basePath})` : "") +
      ` -> dist/`,
  );

  const assetCount = copyTree(ASSETS, path.join(DIST, "assets"));
  const publicCount = copyTree(PUBLIC_DIR, DIST);
  log(`  copied ${assetCount} asset files, ${publicCount} public files`);

  const cssHref = bundleCss();
  const jsHref = bundleJs();

  const pages = collectPages();
  for (const page of pages) {
    let html = fs.readFileSync(page.sourceFile, "utf8");
    html = expandIncludes(html);
    html = replacePlaceholders(html);

    const rewritten = await rewriteResponsiveImages(html);
    html = rewritten.html;

    if (html.includes("<!-- @jsonld -->")) {
      html = html.replace("<!-- @jsonld -->", buildJsonLd(page.route));
    } else {
      warn(`${page.route}: no <!-- @jsonld --> marker`);
    }
    if (html.includes("<!-- @faqjsonld -->")) {
      warn(
        `${page.route}: <!-- @faqjsonld --> is not implemented; write FAQPage JSON-LD inline`,
      );
      html = html.replace("<!-- @faqjsonld -->", "");
    }

    const head = buildHead(page.route, html, rewritten.hero, cssHref, jsHref);
    if (html.includes("<!-- @include head -->")) {
      html = html.replace("<!-- @include head -->", head);
    } else {
      warn(`${page.route}: no <!-- @include head --> marker, injecting`);
      html = html.replace(/<head>/i, `<head>\n${head}`);
    }

    html = prefixBasePath(html);
    writeOut(page.outFile, html);
    log(`  page ${page.route}`);
  }

  writeSitemap(pages);
  writeRobots();

  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  log(
    `Build complete: ${pages.length} pages in ${seconds}s` +
      (warnings.length ? ` (${warnings.length} warnings)` : ""),
  );
}

/* ------------------------------------------------------------------ */
/* Check                                                               */
/* ------------------------------------------------------------------ */

function resolveDistFile(urlPath: string): string | null {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const candidates = clean.endsWith("/")
    ? [path.join(DIST, clean, "index.html")]
    : [
        path.join(DIST, clean),
        path.join(DIST, clean, "index.html"),
        path.join(DIST, `${clean}.html`),
      ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function checkDist(): boolean {
  const errors: string[] = [];
  const fragmentWarnings: string[] = [];
  const htmlFiles = walk(DIST, ".html");
  const idCache = new Map<string, Set<string>>();

  const idsIn = (file: string): Set<string> => {
    if (!idCache.has(file)) {
      const content = fs.readFileSync(file, "utf8");
      const ids = new Set<string>();
      for (const match of content.matchAll(/\bid="([^"]+)"/g)) {
        ids.add(match[1]);
      }
      idCache.set(file, ids);
    }
    return idCache.get(file) as Set<string>;
  };

  for (const file of htmlFiles) {
    const rel = path.relative(DIST, file);
    const html = fs.readFileSync(file, "utf8");
    const urls: string[] = [];
    for (const match of html.matchAll(
      /\b(?:href|src|action|poster)="([^"]*)"/g,
    )) {
      urls.push(match[1]);
    }
    for (const match of html.matchAll(/\b(?:srcset|imagesrcset)="([^"]*)"/g)) {
      for (const candidate of match[1].split(",")) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url) urls.push(url);
      }
    }

    for (const rawUrl of urls) {
      if (
        !rawUrl ||
        rawUrl.startsWith("#") ||
        /^(?:https?:)?\/\//i.test(rawUrl) ||
        /^(?:tel|sms|mailto|data|javascript):/i.test(rawUrl)
      ) {
        continue;
      }
      let urlPath = rawUrl;
      if (basePath && (urlPath === basePath || urlPath.startsWith(`${basePath}/`))) {
        urlPath = urlPath.slice(basePath.length) || "/";
      } else if (!urlPath.startsWith("/")) {
        // Relative link: resolve against the page's directory.
        const pageDir = `/${path.dirname(rel).split(path.sep).join("/")}/`;
        urlPath = path.posix.normalize(path.posix.join(pageDir, urlPath));
      }
      const target = resolveDistFile(urlPath);
      if (!target) {
        errors.push(`${rel}: unresolved internal reference "${rawUrl}"`);
        continue;
      }
      const fragment = rawUrl.split("#")[1];
      if (fragment && target.endsWith(".html") && !idsIn(target).has(fragment)) {
        fragmentWarnings.push(
          `${rel}: fragment #${fragment} not found in ${path.relative(DIST, target)}`,
        );
      }
    }
  }

  for (const warning of fragmentWarnings) {
    console.warn(`  warn: ${warning}`);
  }
  if (errors.length > 0) {
    console.error(`Check failed: ${errors.length} unresolved reference(s)`);
    for (const error of errors) console.error(`  error: ${error}`);
    return false;
  }
  log(
    `Check passed: all internal links and images in ${htmlFiles.length} pages resolve.`,
  );
  return true;
}

/* ------------------------------------------------------------------ */
/* Serve and watch                                                     */
/* ------------------------------------------------------------------ */

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function serve(): void {
  const server = http.createServer((req: any, res: any) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (basePath) {
      if (pathname === "/" || pathname === basePath) {
        res.writeHead(302, { Location: `${basePath}/` });
        res.end();
        return;
      }
      if (!pathname.startsWith(`${basePath}/`)) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found (outside base path)");
        return;
      }
      pathname = pathname.slice(basePath.length);
    }
    const file = resolveDistFile(pathname);
    if (!file) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file)] ?? "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    fs.createReadStream(file).pipe(res);
  });
  server.listen(port, () => {
    log(`Serving dist/ at http://localhost:${port}${basePath}/`);
  });
}

function watch(): void {
  let building = false;
  let queued = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const rebuild = async (): Promise<void> => {
    if (building) {
      queued = true;
      return;
    }
    building = true;
    try {
      await build();
    } catch (error) {
      console.error("Rebuild failed:", error);
    }
    building = false;
    if (queued) {
      queued = false;
      void rebuild();
    }
  };

  const schedule = (filename: string): void => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      log(`Change detected (${filename}), rebuilding...`);
      void rebuild();
    }, 150);
  };

  for (const dir of [SRC, ASSETS, PUBLIC_DIR]) {
    if (!fs.existsSync(dir)) continue;
    fs.watch(dir, { recursive: true }, (_event: string, filename: string) => {
      if (filename) schedule(filename);
    });
  }
  log("Watching src/, assets/, public/ for changes (Ctrl+C to stop).");
  log("Note: changes to build/build.ts require restarting the dev server.");
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main(): Promise<void> {
  await build();

  if (args.includes("--check")) {
    if (!checkDist()) process.exit(1);
    return;
  }
  if (args.includes("--watch")) watch();
  if (args.includes("--serve")) serve();
}

main().catch((error: unknown) => {
  console.error("Build failed:", error);
  process.exit(1);
});
