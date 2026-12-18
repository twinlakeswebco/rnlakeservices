# Content needed from Dylan

Every placeholder in the rebuild, grouped by page, as a checklist Dylan can
fill in. Check items off as answers, photos, and approvals come in. The
coordinator will reconcile this list against the final pages before launch, so
treat it as the working list, not the final word. Nothing here should be
invented to fill a gap: if Dylan has not confirmed it, the placeholder stays.

Placeholder key: `[PHOTO: ...]` needs a real photo. `[CONFIRM WITH DYLAN: ...]`
needs a yes, no, or correction. `[DETAILS FROM DYLAN]` needs the story or facts
in Dylan's words. `[TESTIMONIAL FROM OUT-OF-TOWN OWNER]` needs a verbatim quote
with permission, credited via Facebook.

## Global: needed for every page

- [ ] Dylan headshot: clear, recent, on site or at the lake. Used on About and
      possibly Home and the consultation page. `[PHOTO: Dylan headshot]`
- [ ] Team details: names, roles, and photos for anyone besides Dylan who
      should appear on the site. Who answers the phone, who does checks, who
      does cleaning, who leads construction. `[DETAILS FROM DYLAN]`
- [ ] Local connection confirm: how Dylan describes his roots in the Rough
      River and Nolin River Lake area, in his words. Years, hometown, and any
      family or community ties he wants stated. Do not publish a years in
      business claim without his exact wording.
      `[CONFIRM WITH DYLAN: local connection wording]`
- [ ] Property access confirm: how the team gets in (keys, codes, lockboxes),
      who holds them, and what owners are told about security.
      `[CONFIRM WITH DYLAN: property access process]`
- [ ] Owner updates confirm: how owners hear back after a check or job (photo
      texts, email report, call), and how fast Dylan wants to promise it. No
      response time goes on the site without his number.
      `[CONFIRM WITH DYLAN: update format and timing]`
- [ ] Approval confirm: what the team fixes on the spot, what waits for owner
      approval, and any spending limit Dylan wants stated.
      `[CONFIRM WITH DYLAN: repair approval process]`
- [ ] Contact confirm: phone 270.200.0551, email, and Facebook page are the
      public contact points. Confirm texting that number is welcome.
      `[CONFIRM WITH DYLAN: call and text number]`
- [ ] Service area confirm: full community list for Rough River Lake and for
      Nolin River Lake, plus any areas Dylan does not serve.
      `[CONFIRM WITH DYLAN: community lists]`
- [ ] Lake map marker positions confirm: the site uses lake outline images
      (no SVG outlines existed in the old repo), with community markers placed
      by percentage over the outline. Dylan checks each marker sits on the
      right part of the lake for both Rough River Lake and Nolin River Lake.
      `[CONFIRM WITH DYLAN: marker positions on both lake outlines]`
- [ ] Testimonials: verbatim quotes with permission, credited via Facebook and
      linked to the Facebook page. Priority is one from an out-of-town owner
      who relies on the team between visits.
      `[TESTIMONIAL FROM OUT-OF-TOWN OWNER]`
- [ ] Hero and real photos per page: see each page below. Real properties and
      real work only, no stock. Landscape for heroes, portrait works for story
      cards.

## Launch and setup (Casey and Dylan)

- [ ] Form endpoint and Drive setup: build the endpoint that receives the
      consultation form, creates a Google Drive folder per submission with the
      details and uploaded photos, and notifies Dylan. Then set `formEndpoint`
      in `src/config.ts` and turn `formPreviewMode` off. Until then the form
      sends nothing and the page must say so.
- [ ] GA4 measurement ID for `ga4Id` in `src/config.ts`, or a decision to
      launch without analytics.
- [ ] Google Search Console verification token for
      `searchConsoleVerification`, and who owns the property.
- [ ] Production domain and indexing decision: confirm roughnolinlakeservices.com
      is ready before `allowProductionIndexing` flips to true and `basePath`
      clears for Cloudflare Pages.
- [ ] Google Business Profile: confirm the listing name, category, phone, and
      service area match the site, and that Dylan controls it.

## Home (`/`)

- [ ] `[PHOTO: hero, real lake home or shoreline at golden hour, landscape]`
- [ ] `[PHOTO: Dylan or team at work on a property check or arrival prep]`
- [ ] `[CONFIRM WITH DYLAN: the three or four services featured on the home page and their order]`
- [ ] `[CONFIRM WITH DYLAN: communities named on the home page for each lake]`
- [ ] `[TESTIMONIAL FROM OUT-OF-TOWN OWNER]` for the home testimonial slider,
      plus which existing Facebook testimonials run there.
- [ ] `[DETAILS FROM DYLAN]` short owner story or featured project for the home
      page, if one is featured.
- [ ] `[CONFIRM WITH DYLAN: how it works steps in his words, from first call to ongoing care]`

## Lake house management and concierge (`/lake-house-management-concierge/`)

- [ ] `[PHOTO: hero, arrival prep or property check in progress]`
- [ ] `[PHOTO: cleaning or turnover between guests]`
- [ ] `[PHOTO: boat launching or dock prep, if featured]`
- [ ] `[CONFIRM WITH DYLAN: property check frequency options and exactly what a check covers]`
- [ ] `[CONFIRM WITH DYLAN: arrival prep list, including groceries, thermostat, dock, and boat]`
- [ ] `[CONFIRM WITH DYLAN: concierge examples he wants named, such as boat launching, cleaning, stocking, or meeting deliveries and trades]`
- [ ] `[CONFIRM WITH DYLAN: how pricing or plans are described, or a decision to quote every property individually]`
- [ ] `[CONFIRM WITH DYLAN: guest and family turnover process, including linens and restocking]`
- [ ] `[TESTIMONIAL FROM OUT-OF-TOWN OWNER]` who uses management between visits.
- [ ] FAQ answers in Dylan's words: checks, updates, approvals, access, and
      what happens when something breaks. `[DETAILS FROM DYLAN]`

## Property maintenance (`/property-maintenance/`)

- [ ] `[PHOTO: hero, real maintenance work at a lake property]`
- [ ] `[PHOTO: dock, shoreline, or seasonal upkeep example]`
- [ ] `[CONFIRM WITH DYLAN: maintenance services list, including seasonal opening and closing]`
- [ ] `[CONFIRM WITH DYLAN: work he refers out or does not do, so the page does not overpromise]`
- [ ] `[CONFIRM WITH DYLAN: how small repair requests are quoted and approved]`
- [ ] `[DETAILS FROM DYLAN]` one or two maintenance examples with lake,
      community, and what was done.
- [ ] FAQ answers: quoting, scheduling, access, and small jobs.
      `[DETAILS FROM DYLAN]`

## Property improvements and construction (`/property-improvements-construction/`)

- [ ] `[PHOTO: hero, finished deck, porch, or exterior improvement]`
- [ ] Metal roof before photo: the after photo exists, the before shot is
      missing. `[PHOTO: metal roof before]`
- [ ] `[PHOTO: roofing, siding, and deck examples, before and after where possible]`
- [ ] `[CONFIRM WITH DYLAN: improvement services list, such as roofing, decks, siding, porches, and interior work]`
- [ ] `[CONFIRM WITH DYLAN: project size range he takes on, and anything he does not build]`
- [ ] `[CONFIRM WITH DYLAN: quote, contract, and payment process wording]`
- [ ] `[CONFIRM WITH DYLAN: licensing and insurance wording, exact text only. Nothing publishes without it]`
- [ ] `[DETAILS FROM DYLAN]` improvement project examples with scope and outcome.
- [ ] FAQ answers: estimates, timelines, permits, and working while owners are
      away. `[DETAILS FROM DYLAN]`

## Service areas (`/service-areas/`)

- [ ] `[CONFIRM WITH DYLAN: full Rough River Lake community list]`
- [ ] `[CONFIRM WITH DYLAN: full Nolin River Lake community list]`
- [ ] `[CONFIRM WITH DYLAN: marker position for every community on both lake outline images]`
- [ ] `[DETAILS FROM DYLAN]` one or two lines per community, or a decision to
      list names only.
- [ ] `[PHOTO: Rough River Lake shoreline or community photo]`
- [ ] `[PHOTO: Nolin River Lake shoreline or community photo]`
- [ ] `[CONFIRM WITH DYLAN: what to say to owners just outside the listed communities]`

## Our work (`/our-work/`)

Project stories need details from Dylan: property type, lake and community,
the problem, what the team did, and the outcome. Verify the stories that
already have copy, and fill the ones that do not.

- [ ] Story 4: `[DETAILS FROM DYLAN]` full story details and photo captions.
- [ ] Story 6: `[DETAILS FROM DYLAN]` full story details and photo captions.
- [ ] Story 7: `[DETAILS FROM DYLAN]` full story details and photo captions.
- [ ] All other stories: verify lake, community, service category, and outcome
      wording with Dylan before launch. `[CONFIRM WITH DYLAN: story facts]`
- [ ] Metal roof story: `[PHOTO: metal roof before]` to pair with the after.
- [ ] Fentress Hideout and inspection repairs placeholder images: replace with
      real project photos or cut those cards.
      `[PHOTO: real project photos to replace placeholders]`
- [ ] `[CONFIRM WITH DYLAN: filter categories for the story grid, such as management, maintenance, and improvements]`
- [ ] `[CONFIRM WITH DYLAN: permission to show each property and community name]`

## About Dylan and the team (`/about-dylan-and-the-team/`)

- [ ] `[PHOTO: Dylan headshot]` (same shoot as the global item).
- [ ] `[PHOTO: team photo or individual team photos]`
- [ ] `[DETAILS FROM DYLAN]` Dylan bio: background, local connection, why lake
      house management, and what owners can expect from him.
- [ ] Team details: names, roles, and one line each. `[DETAILS FROM DYLAN]`
- [ ] `[CONFIRM WITH DYLAN: family details he is comfortable publishing, if any]`
- [ ] `[CONFIRM WITH DYLAN: credentials, licensing, or insurance wording, exact text only]`
- [ ] `[TESTIMONIAL FROM OUT-OF-TOWN OWNER]` or a personal quote from Dylan for
      the page close.

## Request a consultation (`/request-a-consultation/`)

- [ ] `[CONFIRM WITH DYLAN: form fields, including lake, community, property type, services needed, and photo upload]`
- [ ] `[CONFIRM WITH DYLAN: what happens after a request is sent, in his words, with no invented response time]`
- [ ] `[CONFIRM WITH DYLAN: preferred contact method options, call, text, or email]`
- [ ] `[PHOTO: Dylan or team photo for the consultation page, optional]`
- [ ] Form endpoint and Drive folder setup (see Launch and setup). Preview
      mode stays on and the page says requests are not being sent until the
      endpoint is live.

## Templates (drafts, not published)

The lake, service, and resources templates in `src/templates/` carry their own
bracket placeholders for future pages. They are not part of launch content and
do not need Dylan input until a template becomes a real page. When one does,
its placeholders join this checklist under the new route.
