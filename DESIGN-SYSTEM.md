# Design system

Clean, professional lake house management, per the Rough & Nolin brand
guide. Big plain headlines, generous whitespace, real photography, and a
restrained blue, black and off-white palette. Management and concierge first
in every layout: the site sells peace of mind for owners who are not there,
not a list of trades.

## Tokens

Defined in `src/css/tokens.css`. Token names predate the brand guide and were
kept so existing components keep working; the values follow the guide.
Surface-specific overrides (buttons, dark-section text) live in
`src/css/pages-zz-brand.css`, which loads last.

| Token | Value | Use |
| --- | --- | --- |
| `--navy` | `#123B60` | Lake blue (guide primary): headings, dark sections, primary buttons |
| `--lake-blue` | `#123B60` | Links, eyebrows, interactive accents |
| `--navy-deep` | `#0B2640` | Deeper lake blue: photo overlays, footer (not in the guide) |
| `--ridge-blue` | `#637E92` | Slate blue (guide): secondary accents, meta labels |
| `--sunrise` | `#637E92` | Accent token name kept; slate blue for borders, rules, markers on light surfaces |
| `--mist` | `#F3F2EE` | Off-white (guide): alternate section background, light-on-dark accents |
| `--slate` | `#141414` | Black (guide): body text on white and off-white |
| `--white` | `#FFFFFF` | Page background, cards, text on blue |

Gold is retired. Slate blue fails contrast on dark blue, so on dark surfaces
(hero photos, navy sections, CTA banner, footer) eyebrows, stars, focus rings
and inline links use off-white. Primary buttons are lake blue with white text
on light surfaces and off-white with lake-blue text on dark surfaces.

## Type

Manrope Bold for headlines and navigation, Inter for body, Inter Bold for
buttons. Both are self-hosted variable fonts (`assets/fonts/manrope-var.woff2`,
`inter-var.woff2`, OFL licensed) with `font-display: swap`.

| Role | Size | Weight | Notes |
| --- | --- | --- | --- |
| H1 | clamp 2.1rem to 3.6rem | 700 | Manrope, -0.02em tracking, one per page |
| H2 | clamp 1.6rem to 2.3rem | 700 | Section headlines |
| H3 | clamp 1.15rem to 1.4rem | 700 | Card and sub section titles |
| Lead | 1.1875rem | 400 | Intro paragraph |
| Body | 1rem to 1.0625rem | 400 | Inter, 1.65 to 1.75 leading |
| Eyebrow | 0.73rem | 600 | Inter, uppercase, 0.14em tracking |
| Buttons | 0.92rem | 700 | Inter Bold |
| Navigation | 1rem | 700 | Manrope Bold |

Headlines stay short and plain. No em dashes in copy.

## Spacing and layout

Mobile first. Breakpoints at 640px, 900px, and 1200px. Content sits in a
`.wrap` container with wide side padding on desktop. Sections alternate white,
mist, and navy, with vertical padding around clamp 4rem to 7rem. Component
gaps run 1.25rem to 2rem in grids and clamp 2rem to 4.5rem in splits. Text-only groups use aligned content and fine dividers rather than bordered cards. Photo-led project and service cards retain simple containers without shadows. Nothing is cramped: if a section feels dense, cut copy before shrinking space.

## Components

All in `src/css/components.css`. Page specific styles go in
`src/css/pages-<name>.css`, never in components.

- Buttons: `.btn` with `.btn--primary` (lake blue with white text; off-white with lake-blue text on dark surfaces),
  `.btn--navy`, `.btn--ghost` (lightens automatically on navy), `.btn--small`,
  `.btn--large`, `.btn-row`. Modest corner radius, 52px tall by default; no drop shadows or decorative lift. Use a text link for the secondary call or text action.
- Start with a descriptive heading and concise lead. Do not use redundant section eyebrows. Preserve dates and categories as understated story metadata.
- `.card` and `.card-grid` for general content. `.service-card` is the
  editorial service group. Avoid badge-heavy grids: services read as plain entries with clear links and real copy, not icon tiles.
- `.split` pairs image and text, `.split--reverse` alternates sides,
  `--wide-media` and `--wide-text` adjust the ratio. `.photo-frame` handles
  image plus caption with aspect ratio helpers.
- `.checklist` with circled check marks, two column variant for long lists.
- `.faq` styles native `details` and `summary` with a plus that becomes a
  minus. Works with JavaScript off.
- `.testimonial` cards and the `[data-testimonial-slider]` slider: track,
  slides, dot buttons, and prev and next buttons. No autoplay. Without
  JavaScript, slides stack and stay readable.
- `.closing-cta` flat lake-blue panel with one primary consultation button and working secondary call and text links. `.inline-cta` is a quiet in-page prompt where another full banner is unnecessary.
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

- One H1 per page. Headline, lead, then content. Every section earns its place or gets cut.
- Primary button appears once per view where possible. Secondary call or text actions use visible text links, with a ghost button reserved for appropriate alternative actions.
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
  off-white on dark surfaces. Form fields add a soft ring on focus and never rely on
  outline removal alone.
- Contrast: black on white and off-white, white or off-white on lake blue.
  Slate blue is never text on dark blue.
- Errors are never color alone: each error has an icon, bold text, and
  `aria-invalid` on the field, with a summary and live region for the form.
- `prefers-reduced-motion` removes transitions, hover lifts, and slider
  animation. The slider never autoplays.
- Progressive enhancement: FAQ, content, filters' underlying cards, map
  community lists, and calls to action all work with JavaScript off. JS adds
  slider movement, filtering, map sync, and form handling on top.
- Inputs use 16px text so iOS does not zoom on focus. Labels are always
  visible, never placeholder only.


## Distill pass (December 19, 2026)

The existing routes, original logo and photo assets, signed project scope, review quotes, FAQs, form fields, preview-only submission safeguards, and mobile contact bar remain intact. Redundant section kickers and CTA decoration were removed; repeated in-page banners were made quieter, and the consultation page no longer ends with a link to itself. No dock page or product listings were added. Privacy policy wording remains unchanged.
