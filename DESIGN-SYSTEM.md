# Design system

Premium lake hospitality, editorial rather than corporate. Big headlines,
generous whitespace, real photography, and one warm accent used with restraint.
Management and concierge first in every layout: the site sells peace of mind
for owners who are not there, not a list of trades.

## Tokens

Defined in `src/css/tokens.css`. Components reference tokens with literal
fallbacks, so `components.css` stays correct if a token name shifts.

| Token | Value | Use |
| --- | --- | --- |
| `--navy` | `#082744` | Headings, dark sections, primary dark buttons |
| `--navy-deep` | `#061B33` | Deepest background, text on sunrise buttons |
| `--lake-blue` | `#0A538D` | Links, eyebrows, interactive accents |
| `--ridge-blue` | `#3A689B` | Secondary accents, meta labels, gradients |
| `--mist` | `#EFF5F6` | Alternate section background, quiet cards |
| `--white` | `#FFFFFF` | Page background, cards, text on navy |
| `--sunrise` | `#FFA839` | Accent only: button background, borders, rules, markers |
| `--slate` | `#40586B` | Body text on white and mist |

Sunrise on white fails 4.5:1 for text. Sunrise is never body text, link text,
or small label text on a light background. It works as a button background
with navy-deep text, a top border, an eyebrow rule, a focus ring on navy, and
a map marker. Body text is slate on white or mist. White text sits on navy or
lake blue. Light blue `#CFE3F2` and `#D7E6F0` are the muted text colors on
navy sections.

## Type

Urbanist for headings, Inter for body. Both are self hosted variable fonts
(`assets/fonts/urbanist-var.woff2`, `inter-var.woff2`) with `font-display:
swap` and metric matched fallbacks, so text does not jump when fonts load.

Scale, set in `base.css` with fluid `clamp()` sizing. Indicative sizes:

| Role | Size | Weight | Notes |
| --- | --- | --- | --- |
| H1 | clamp 2.75rem to 4.5rem | 750 | Urbanist, tight leading, one per page |
| H2 | clamp 2rem to 3rem | 700 | Section headlines |
| H3 | 1.375rem to 1.625rem | 700 | Card and sub section titles |
| Lead | 1.1875rem | 400 | Intro paragraph, slate, max 42rem wide |
| Body | 1rem to 1.0625rem | 400 | Inter, 1.65 to 1.75 leading |
| Eyebrow | 0.8125rem | 800 | Urbanist, uppercase, 0.16em tracking, sunrise rule |
| Small | 0.9375rem | 400 to 600 | Captions, hints, meta |

Headlines stay short and plain. No em dashes in copy. Buttons and labels use
Urbanist bold so actions read as part of the brand, not form chrome.

## Spacing and layout

Mobile first. Breakpoints at 640px, 900px, and 1200px. Content sits in a
`.wrap` container with wide side padding on desktop. Sections alternate white,
mist, and navy, with vertical padding around clamp 4rem to 7rem. Component
gaps run 1.25rem to 2rem in grids and clamp 2rem to 4.5rem in splits. Cards
use a 20px to 24px radius and a soft navy shadow. Nothing is cramped: if a
section feels dense, cut copy before shrinking space.

## Components

All in `src/css/components.css`. Page specific styles go in
`src/css/pages-<name>.css`, never in components.

- Buttons: `.btn` with `.btn--primary` (sunrise background, navy-deep text),
  `.btn--navy`, `.btn--ghost` (lightens automatically on navy), `.btn--small`,
  `.btn--large`, `.btn-row`. Pill shape, 52px tall by default.
- `.eyebrow` with sunrise rule, `.lead`, `.section-head` (plus `--center` and
  `--split` variants) open every section.
- `.card` and `.card-grid` for general content. `.service-card` is the
  numbered editorial card with a sunrise top border. Avoid SaaS icon grids:
  services read as numbered entries with real copy, not icon tiles.
- `.split` pairs image and text, `.split--reverse` alternates sides,
  `--wide-media` and `--wide-text` adjust the ratio. `.photo-frame` handles
  image plus caption with aspect ratio helpers.
- `.checklist` with circled check marks, two column variant for long lists.
- `.faq` styles native `details` and `summary` with a plus that becomes a
  minus. Works with JavaScript off.
- `.testimonial` cards and the `[data-testimonial-slider]` slider: track,
  slides, dot buttons, and prev and next buttons. No autoplay. Without
  JavaScript, slides stack and stay readable.
- `.cta-banner` navy gradient panel with sunrise ring detail, used by the
  closing call to action.
- `.placeholder-note` dashed sunrise box that labels itself Placeholder.
  Placeholders stay visible until real content replaces them. The
  `--photo` variant fills an image slot. `.draft-banner` marks templates.
- `.lake-map` figure with outline image and absolute marker buttons
  (`[data-community]`, positioned with `--x` and `--y` percentages), plus the
  `.community-list` pill buttons. Active states use sunrise on the marker and
  navy fill on the pill.
- `.story-card` with media, badge, meta, and expandable details, filtered by
  `[data-filter]` pill buttons with `aria-pressed` states.
- `.steps` numbered how it works list, `.season-grid` and `.season-card` for
  seasonal content.
- Forms: `.form`, `.field`, labels, hints, `.field__error` with icon and text,
  error summary, `fieldset` and `legend` groups, `.choice` radio and checkbox
  cards, dashed file input with navy selector button, honeypot helper, and
  `[data-form-status]` live regions with success, error, and info states.
- `.badge` and `.tag` pills, `.pull-quote` with sunrise left rule, `.prose`
  and `.toc` for resources articles, `.byline`, and `.table` with a scrolling
  `.table-wrap` for small screens.

## Usage rules

- One H1 per page. Eyebrow, headline, lead, then content. Every section earns
  its place or gets cut.
- Primary button appears once per view where possible. Ghost button carries
  the secondary action, usually call or text.
- Real photography only, with true width and height and descriptive alt text.
  Missing photo means a `.placeholder-note`, never stock.
- Testimonials are verbatim, credited via Facebook, and linked to the page.
- Icons are inline SVG, stroke `currentColor`, `aria-hidden`. No emoji icons.
- Contact details come from config placeholders, never typed into markup.
- Copy: management first, examples not limits on service pages, small
  requests welcome, no hedging, no em dashes, no invented facts.

## Accessibility

- Touch targets at least 44px, including slider dots, map markers, filter
  pills, and FAQ summaries. Primary controls run 48px to 58px.
- Visible focus everywhere: 3px lake blue outline on light backgrounds,
  sunrise on navy. Form fields add a soft ring on focus and never rely on
  outline removal alone.
- Contrast: slate on white and mist, white on navy and lake blue, navy-deep
  on sunrise. Sunrise never carries text on white.
- Errors are never color alone: each error has an icon, bold text, and
  `aria-invalid` on the field, with a summary and live region for the form.
- `prefers-reduced-motion` removes transitions, hover lifts, and slider
  animation. The slider never autoplays.
- Progressive enhancement: FAQ, content, filters' underlying cards, map
  community lists, and calls to action all work with JavaScript off. JS adds
  slider movement, filtering, map sync, and form handling on top.
- Inputs use 16px text so iOS does not zoom on focus. Labels are always
  visible, never placeholder only.
