# MRS Portfolio: Clean Layout, Placement and Adjustment Prompt

Use this AFTER the first build, in the same Google AI Studio chat. It fixes layout, spacing, alignment and responsiveness without changing content or features.

If AI Studio still gets it wrong, take a screenshot of the broken section on your phone and on a computer, attach it to the chat, and add one line such as: "Fix this section exactly to the layout spec above."

```
TASK
This is a LAYOUT CORRECTION PASS on the existing portfolio site. Do NOT change any text content, features, routes, Firebase logic, colors or fonts. Only fix structure, placement, spacing, alignment and responsiveness so every section looks clean, balanced and professional on every device.

STEP 1: AUDIT FIRST
Before writing code, list every layout problem you find in the current site (overlapping elements, uneven spacing, misaligned text, cards of different heights, images stretched or cropped badly, text too wide or too small, buttons wrapping, horizontal scroll, header covering content). Write the list as a short table: Section | Problem | Fix. Then fix everything in the list.

STEP 2: FOUNDATION RULES (apply to the whole site)
Container
- One shared Container component used by every section.
- Max width 1200px, centered with auto margins.
- Side padding: 16px on mobile, 24px on tablet, 32px on desktop.
- Never let any content touch the screen edge.

Grid
- Desktop (1024px and up): 12 columns, 32px gap.
- Tablet (640px to 1023px): 8 columns, 24px gap.
- Mobile (under 640px): 4 columns, 16px gap.
- Use CSS Grid or Flexbox for all placement. Do NOT use absolute positioning, fixed pixel widths or negative margins to place content. Absolute positioning is allowed only for small decorative elements, never for text or buttons.
- Add min-w-0 to flex and grid children that hold text so long words cannot push the layout wider.

Spacing scale (use only these values, in px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
- Section top and bottom padding: 64 on mobile, 96 on tablet, 128 on desktop.
- Section header block (small label, title, subtitle): 16px between items, 48px below before the content starts.
- Gap between cards: 24px (16px on mobile).
- Inside cards: 24px padding (20px on mobile).
- Space between a heading and its paragraph: 16px. Between paragraph and button: 32px.
- Alternate section backgrounds (page color, then soft tint) so sections are clearly separated without heavy dividers.

Typography
- H1: clamp(2.25rem, 5vw, 4rem), line-height 1.1, weight 700.
- H2: clamp(1.75rem, 3.5vw, 2.75rem), line-height 1.2.
- H3: 1.25rem to 1.5rem, line-height 1.3.
- Body: 1rem (16px minimum anywhere on mobile), line-height 1.65.
- Paragraph max width 65 characters (max-w-prose). Never full-width paragraphs on desktop.
- Small labels: 0.75rem to 0.875rem, uppercase, letter-spacing 0.08em.
- Left-align all body text. Center only short section headers and the final CTA.
- Use text-wrap: balance on headings.

Components
- Every button is 48px tall (44px minimum tap area on mobile), with 24px horizontal padding, text on one line, icon 20px with 8px gap.
- Button groups: row on desktop with 16px gap; stacked full-width on mobile.
- Cards in the same row have EQUAL height (grid with items-stretch; footer links or buttons pinned to the bottom of each card).
- Icons: 24px icon inside a 48px rounded tile, aligned to the top-left of the card.
- Images: always a fixed aspect ratio (16:9 for project cards, 1:1 for avatars, 4:5 for the portrait) with object-fit cover. No stretching, no squashing.
- Radius: 16px for cards, 12px for buttons and inputs, full for avatars and pills.
- Never place text directly over a busy image without a dark gradient overlay.
- Z-index scale: content 0, sticky header 50, drawer 60, modal 70. Nothing else.
- Sticky header height is 72px desktop and 64px mobile. Add scroll-margin-top equal to the header height on every section so anchor links never hide titles behind the header.

STEP 3: EXACT PLACEMENT PER SECTION

HEADER
Desktop:  [Logo/Monogram]        [Home  About  Services  Work  Lab  CV  Contact]        [Theme toggle] [Download CV]
Mobile:   [Logo/Monogram]                                                              [Theme toggle] [Menu]
- Logo left, nav centered, actions right, all vertically centered.
- Under 1024px the nav becomes a full-height drawer from the right with large 48px links and the CV and Book-a-call buttons at the bottom.
- Add a thin bottom border and slight blur background once the page scrolls.

HERO
Desktop (12-col): text in columns 1 to 7, portrait in columns 8 to 12, vertically centered.
  [ small label / availability pill                 ]   +---------------+
  [ H1 name + role                                  ]   |               |
  [ 2-line value statement (max 55ch)               ]   |   portrait    |
  [ (Book a call)  (Download CV)                    ]   |   4:5 ratio   |
  [ stats row: 4 items separated by thin dividers   ]   +---------------+
Mobile: one column in this order: availability pill, H1, statement, buttons (stacked, full width), portrait (max width 320px, centered), stats in a 2x2 grid.
- Hero minimum height: calc(100vh - header height) on desktop; auto on mobile.
- Stats: big number (2rem to 2.5rem) over a small label, equal width, centered inside each stat.

TRUST STRIP
- One horizontal row of logos or badges, equal spacing, grayscale. Wraps to 2 rows of 3 on mobile. Small label above: "Trusted on".

ABOUT
Desktop: image or photo in columns 1 to 5, text in columns 7 to 12. Mobile: text first, then image.
- Below the text: 3 small fact tiles in a row (time zone, languages, availability); stacked 1 column on mobile.

SERVICES
- Section header centered. Cards: 4 columns on desktop (3 columns at 1024px, 2 columns on tablet, 1 on mobile).
- Card order top to bottom: icon tile, title, 2 to 3 line description, a short list of 3 deliverables, "Learn more" link pinned to the bottom.

SKILLS AND TOOLS
- Grouped in 3 columns on desktop (1 on mobile). Each group: title, then pill chips that wrap with 8px gaps. No percentage bars.

EXPERIENCE TIMELINE
- Desktop: a single vertical line on the left side with dots; date in a fixed 160px column, content card to the right. Mobile: line on the left edge, date above the title.

PROJECTS
- Filter tabs and search on one row (stack on mobile; tabs scroll horizontally with no visible scrollbar).
- Cards: 3 columns desktop, 2 tablet, 1 mobile. Order inside card: image (16:9), category pill, title (max 2 lines, then ellipsis), description (max 3 lines), tags row, "View" link at the bottom.

NEW INVENTIONS AND UPDATES (Lab)
- Home strip: 3 update cards in one row (1 column on mobile) with title, date, category pill and status pill.
- Lab page: vertical timeline. Date and status on the left (desktop), content card on the right. Filters sit in a sticky bar under the header.

CV SECTION
Desktop: a single large card, centered, max width 960px, two columns inside.
  Left (5 cols):  PDF preview thumbnail (4:5), "Last updated" label below it.
  Right (7 cols): title, 2-line description, file info chips (PDF, size, updated date), consent line (small text), then the primary button "Verify with Facebook to download".
Mobile: one column, preview thumbnail on top (max width 240px, centered), then the text, then a full-width button.
- After login: the same card swaps the button area to show avatar (48px) + name, the "Download CV (PDF)" button and a "Sign out" text button. The card height must not jump; reserve the space.

TESTIMONIALS
- Carousel showing 3 cards on desktop, 2 on tablet, 1 on mobile. Equal card height. Dots and arrow buttons centered below with 24px gap.

FAQ
- Single column, max width 800px, centered. Each question row 64px minimum height, chevron aligned to the right, smooth open animation.

CONTACT
Desktop: form in columns 1 to 7, contact details and booking card in columns 8 to 12. Mobile: contact details first, then form.
- Form fields full width inside the form, 16px gap, 48px input height, labels above fields, inline error text under each field, submit button full width on mobile.

FOOTER
Desktop: brand block (4 cols) + 3 link columns (2 cols each) + newsletter (in the brand block or 4 cols). Mobile: stacked, link columns in 2 columns.
- Bottom bar: copyright left, privacy / terms / data deletion links right (stacked and centered on mobile).

STEP 4: VERIFY BEFORE FINISHING
Render and check every section at 360px, 390px, 768px, 1024px, 1280px and 1536px wide. Confirm all of these:
- No horizontal scroll at any width. Find and fix the element causing overflow; do NOT hide it with overflow-x: hidden on the body.
- No overlapping text, images or buttons.
- Equal-height cards in each row, consistent spacing between sections.
- Headings never hidden behind the sticky header when using anchor links.
- Tap targets at least 44px, body text at least 16px on mobile.
- Light and dark mode both keep the same layout and readable contrast.
- Long names, long titles and long emails wrap or truncate cleanly.
Then give me a short list of what you changed, per section, and nothing else.
```
