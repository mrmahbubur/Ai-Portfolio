# MRS Portfolio: Complete Redesign Prompt (v2)

For: https://mrxshahin.ai.studio/
Use: paste the prompt in PART 2 into the same Google AI Studio chat where the site was built.

---

# PART 1: WHAT THE SCREENSHOTS SHOW (why a full redesign is needed)

Layout and placement
1. The floating Camellia AI video bubble sits at the bottom-left on every screen and covers content: the Trusted-on tiles, the CV button, the contact email, the footer copyright.
2. Phone layout uses 2 and 3 columns (services, skills, projects, testimonials, What's New, Trusted-on). Text is cramped and truncated ("Gravatar Identit...", "Real Gemini 4 Multimodal Engine & Biometric Face...").
3. Sponsor banners appear between almost every section as large empty grid boxes (about 300px tall, no image). They break the page flow and look unfinished.
4. Desktop version has big blank areas. Content is hidden until scroll animations fire, so whole sections look empty.
5. FAQ rows have extra blank height when collapsed.
6. The page is about 30 phone screens long. Skills, competencies and experience repeat the same ideas in 3 separate sections.
7. Project cards carry View, Narrate, Preview and Open buttons in one row. "View" and "Open" do the same thing.
8. Dates wrap badly ("2026-12-" then "11"). The "Gravatar synchronized" toast floats over content at the top.

Visual design
9. Generic blue and white template look. The brand logo is navy and gold, but the site uses neither.
10. Monospace uppercase micro labels everywhere ("SECTION 01 · OFFICIAL DOSSIER"), tight headings, heavy black dividers in the stats.
11. Hero shows the MRS Cloud logo, while a separate portrait appears much lower in About.

Trust and verification
12. CV download uses camera face verification with claims such as "ICAO Doc 9303 & Gemini Vision" and "Biometric Standards". This collects biometric data, which carries privacy and legal risk, and the claims are hard to stand behind. You originally asked for Facebook verification. The prompt below switches to Facebook Login.

---

# PART 2: MASTER REDESIGN PROMPT (paste into Google AI Studio)

```
TASK
Completely redesign the existing MRS portfolio site (mrxshahin.ai.studio): new visual identity, new page structure, new layout for every section and component. Rebuild the CSS and component layout from scratch using the system below. Do not copy old styling.

KEEP (do not remove or change the meaning of any of these)
- All existing text content, data, links and routes. Do not invent new numbers, ratings or claims.
- All Firebase and Firestore data and collections (updates, subscribers, downloads, sponsors, guides, projects, settings), the admin area, SEO tags and analytics.
- Camellia AI features: voice narration, Live Voice AI, multilingual support, Narrate buttons, audio intro, Gravatar sync.
- Search site, Share portfolio, language switcher, dark mode, Calendly booking, contact form, newsletter subscribe, "Install App", sponsor tracking and the advertising disclosure (rel="sponsored noopener").
- Wallet addresses (BTC, LTC) exactly as they are. Never alter, shorten or reformat the underlying copied value.

STEP 0: BEFORE CODING
Read the current app. Write a short design brief (max 15 lines) listing: the section order you will build, the component list, and any existing feature you could not place. Then build.

1. DESIGN CONCEPT: "NAVY AND GOLD EXECUTIVE"
Derived from the MRS Cloud logo (deep navy with gold). Calm, confident, editorial. Whitespace, strong hierarchy, subtle depth. No neon, no gradients behind text, no clutter.

Color tokens (CSS variables, used everywhere)
Light mode:
  --bg #FAF8F3 (ivory)    --surface #FFFFFF    --surface-2 #F3EFE6
  --ink #0B1530 (navy)    --ink-2 #4A5470      --line #E4DFD2
  --primary #0B1530       --on-primary #FFFFFF
  --gold #B8913A (fills, borders, icons)       --on-gold #0B1530
  --gold-text #8A6A1F (gold used as text, AA contrast on ivory)
  --success #1F7A4D       --danger #B3261E     --focus ring 2px gold
Dark mode:
  --bg #070D1F    --surface #0E1731    --surface-2 #142042
  --ink #F4F1E8   --ink-2 #A9B2CC      --line #25314F
  --primary #F4F1E8 (on navy)   --on-primary #0B1530
  --gold #D4AF5A  --gold-text #D4AF5A  --success #4CC38A  --danger #F2736B
Use gold sparingly: primary CTA fill, small accents, the active nav underline, the progress bar. Never gold text on ivory except --gold-text.

Typography
- Display: "Fraunces" (600) for H1, H2, H3 only.
- Body and UI: "Plus Jakarta Sans" (400, 500, 600).
- Mono: "JetBrains Mono" ONLY for dates, IDs, counters and wallet addresses.
- Remove monospace uppercase eyebrow labels everywhere. Eyebrow = 14px, sentence case, semibold, --gold-text, with a 24px gold line before it. No "SECTION 01" numbering.
- No negative letter-spacing on headings (use normal, or at most -0.01em). Use text-wrap: balance on headings.
- Scale: H1 clamp(2.5rem, 7vw, 4.5rem) / 1.08; H2 clamp(1.875rem, 4vw, 2.75rem) / 1.15; H3 1.25rem to 1.5rem / 1.3; body 1rem / 1.65 (never below 16px on mobile); small 0.875rem. Paragraphs max 65ch.

Shape and depth
- Cards: 16px radius, 1px --line border, soft shadow (0 1px 2px rgba(11,21,48,.06), 0 8px 24px rgba(11,21,48,.06)). Hover lift 2px.
- Buttons and inputs: 12px radius, 48px height (44px minimum tap target).
- Dividers: 1px --line. No black or heavy dividers anywhere.
- Glass blur only on the sticky header.

2. LAYOUT FOUNDATION (mobile first)
- One shared Container: max 1200px, centered, side padding 16px (mobile), 24px (tablet), 32px (desktop).
- Grid: 4 columns mobile (16px gap), 8 columns tablet (24px gap), 12 columns desktop (32px gap).
- Spacing scale in px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Use only these.
- Section padding: 72 mobile, 96 tablet, 128 desktop. Alternate section backgrounds (--bg and --surface-2).
- COLUMN RULE: under 640px every card grid is ONE column. 640 to 1023px is 2 columns. 1024px and up is 3 or 4 columns. Never use 2 or 3 columns on a phone for cards, tiles or testimonials. Chips and small icon links may wrap freely.
- Use Grid or Flexbox for placement. No absolute positioning for text or buttons. Add min-w-0 to text children in flex and grid. No text truncation with ellipsis on titles (allow wrap, max 3 lines only for descriptions with line-clamp).
- Cards in one row have equal height, with the action pinned to the bottom.
- Images: fixed aspect ratio (16:9 cards, 4:5 portrait, 1:1 avatars), object-fit cover, with a skeleton and a fallback if missing.
- Z-index scale: content 0, header 50, drawer 60, assistant widget 55, modal 70.
- scroll-margin-top on every section equals header height.

3. NEW PAGE STRUCTURE (shorter, less repetition)
 1. Announcement bar (sponsor line)
 2. Header
 3. Hero
 4. Proof bar (stats + Trusted on)
 5. Services
 6. Selected Work (projects)
 7. Lab: What's New
 8. About
 9. Capabilities and Experience (ONE tabbed section replacing three)
10. Testimonials
11. CV download
12. FAQ
13. Guides
14. Contact and booking
15. Profiles and Support
16. Partners and Sponsors (single section)
17. Footer
Nav links: Home, About, Services, Work, Lab, CV, Contact.

4. GLOBAL ELEMENTS

Announcement bar (replaces the sponsor ticker)
- 36px tall, one line, rotates one sponsor message at a time with a fade (no scrolling marquee). Text: "Live Sponsors: [name]" + "All 10" link. Dismissible, remembered per session. Visible on all sizes, text truncates cleanly on one line.

Header (72px desktop, 64px mobile, sticky, blur once scrolled, 1px bottom border, 2px gold scroll-progress line)
 Desktop: [Avatar + MRS]   [Home About Services Work Lab CV Contact]   [Search] [Language] [Audio] [Theme] [Download CV (gold)]
 Mobile:  [Avatar + MRS]                                              [Theme] [Menu]
 Mobile drawer: slides from the right, full height, 48px links, Search, Language and Audio rows, then Book a Call and Download CV buttons at the bottom.

Camellia AI assistant widget (redesign so it never covers content)
- Collapsed by default into a 56px round launcher (her avatar, small "AI" badge) at bottom-right, 16px from edges, respecting safe-area insets.
- Tap opens a panel: bottom sheet on mobile (max 70% height), 360px floating card on desktop. Inside: avatar video 16:9, a "Narrating" state line, and a row of 5 controls (mic, speaker, chat, live voice, camera) each 44px.
- Page gets 88px extra bottom padding on mobile so nothing is ever hidden behind the launcher.
- The "Profile synchronized with Gravatar" message becomes a small toast above the launcher, auto-hides after 3 seconds.
- Remove the always-visible bottom-left video bubble.

5. SECTION SPECIFICATIONS

HERO
Desktop (12 col): text columns 1 to 7, visual columns 8 to 12, vertically centered.
  [availability pill: Available · Verified portfolio · Global / Remote]
  [H1: existing heading]
  [role line: IT Support Professional · Remote Admin & Documentation Specialist · Web Manager]
  [value statement, max 55ch]
  [ (Book a Call, gold)  (Download CV, outline) ]
  [ Start a Project | Live Voice AI | Search Site | Share Portfolio ]  as 4 ghost chips with icons
  Right: the MRS Cloud brand card (navy with gold ring, 4:5). Under it, a slim card footer with "Play Executive Audio Intro" and the "Live Gravatar Sync · Verified" pill.
Mobile: pill, H1, role line, statement, buttons stacked full width, chips wrapping, then the brand card (max width 320px, centered).
- Remove the "Verify Visitor Face with Camellia" link.
- Hero min-height: min(100svh minus header, 820px) on desktop only. Auto on mobile. No empty space above the content.

PROOF BAR
- Stats: 2x2 on mobile, 4 in a row on desktop, inside one bordered surface card, separated by 1px --line dividers. Number in Fraunces 2.25rem, label 14px --ink-2 (not mono, not uppercase).
- Trusted on: below the stats, label then chips. Mobile: 1 column list of rows (icon, name, rating or handle on a second line, full text visible). Desktop: 6 in a row. No truncation.
- Status line (Available for remote IT support..., Sylhet · languages) below, stacked on mobile.

SERVICES (4 cards)
- 1 column mobile, 2 columns tablet, 4 columns at 1200px and up (2x2 at 1024).
- Card order: icon tile (48px), response-time chip, title, full description, 3 check items, "Learn more" pinned at the bottom.

SELECTED WORK (9 projects)
- Filter tabs on one horizontally scrollable row (no visible scrollbar), search field below, full width.
- Grid: 1 column mobile, 2 tablet, 3 desktop.
- Card: image 16:9 (screenshot or fallback with brand pattern), domain pill, category pill, title, description (3 lines max), up to 3 tags then "+N", footer: full-width primary "Open" button, plus two 44px icon buttons Preview (eye) and Narrate (speaker) with aria-labels. Remove the duplicate "View" link.

LAB: WHAT'S NEW
- 3 update cards: 1 column mobile, 3 desktop. Card: category pill and "Latest" badge on one row, date (mono, no wrap), title (up to 3 lines), description (3 lines), footer with status pill and "Explore".
- Below: "View all Lab updates" link and an inline subscribe field (email + button, stacked on mobile).

ABOUT
- Desktop: portrait columns 1 to 5 (4:5, 16px radius, gold offset frame 12px behind it), text columns 7 to 12. Mobile: text first, then portrait max 320px centered.
- Text: heading, "Narrate Biography" button, intro paragraphs, "What I can do for you" list, "Read full executive narrative" as an accordion.
- Three fact tiles (Time zone, Languages, Availability): 1 column mobile, 3 columns desktop.
- Below: "Remote Services and Solutions" card with the 5 numbered services and the "Full Executive Resume (PDF) · Open CV" strip at the bottom, button right-aligned on desktop, full width on mobile.

CAPABILITIES AND EXPERIENCE (one section, 3 tabs)
- Tabs: Skills | Experience | Core Competencies. Sticky tab bar on mobile, 48px tall.
- Skills: groups (IT Support and Systems, Microsoft 365 and Workspace, Web and CMS Operations, Documentation and Research). Mobile: accordion, first group open. Desktop: 2 columns. Each skill is a row with name on the left and level as 3 dots (Expert = 3, Proficient = 2, Working knowledge = 1) plus visually hidden text. No mono uppercase tags.
- Experience: vertical timeline. Mobile: 2px line on the left, dot per role, date above the card. Desktop: 160px date column, then the card. Card: title, summary, 2 check items.
- Core Competencies: 4 groups, 1 column mobile, 2 columns desktop. List items with a small gold bullet. Remove the item-count numbers.

TESTIMONIALS
- Carousel with CSS scroll-snap: 1 card mobile (swipe), 2 tablet, 3 desktop. Equal height. Arrows and dots centered below, 24px gap. Card: topic and rating row, quote, 1px divider, name and role.

CV DOWNLOAD (Facebook verification)
Desktop: one card, max width 960px, centered, two columns.
  Left (5 cols): CV preview thumbnail (4:5, PDF badge, 420 KB), "Last updated: December 2026" below.
  Right (7 cols): eyebrow "Executive resume and credentials", file name, one-line role, chips (PDF, size, updated), a short consent line, links to Privacy Policy and Data Deletion, then the primary button "Verify with Facebook to download".
Mobile: preview thumbnail first (max 240px, centered), then text, then a full-width button.
- Replace camera face verification with Facebook Login (Firebase Auth Facebook provider, scopes public_profile and email only). Remove all camera capture, biometric and Gemini Vision verification code and every claim about ICAO or biometric standards from the UI, FAQ and footer.
- Config flag CV_VERIFICATION_MODE: "facebook" (default) or "email".
- After login the same card swaps the button area to avatar + name, "Download CV (PDF)" and a "Sign out" text button. Reserve the space so the card height does not jump.
- Keep: one download per verified account per 10 minutes (friendly message when limited), download logging in Firestore, watermarking if already implemented, and Data Deletion page plus "Delete my data" button.
- Handle every state with clear messages: logged out, logging in, cancelled, popup blocked, no email on account, network error, ready, rate limited.
- FAQ question becomes "Why do I need to verify with Facebook before downloading the CV?" Answer: it confirms a real person is requesting the file and stops automated scraping; only public name, email and profile photo are received, and data is deleted on request.
- Footer link "Biometric Standards" becomes "Verification and Privacy".

FAQ
- Single column, max width 800px, centered. Collapsed row exactly 64px tall (no extra blank space), chevron right, smooth open. Only one open at a time.

GUIDES (3 cards)
- 1 column mobile, 3 desktop. Card: type label and date on one row (date nowrap, mono 13px), title, summary, "Open Guide" pinned bottom. Keep "Explore all 3 guides" link.

CONTACT AND BOOKING
- Desktop: left columns 1 to 5: contact details card (email with Copy button, phone, operating base, Open Gmail Web and Default Mail App buttons) then the Calendly booking card. Right columns 7 to 12: contact form.
- Mobile order: booking card, details card, form.
- Form: labels above fields, 48px inputs, 16px gap, character counter on the message field, inline errors, full-width submit on mobile, success and error states.

PROFILES AND SUPPORT
- Nine profile links (Executive Profile Hub, WordPress, LinkedIn, GitHub, X, Bluesky, Calendly, Cloud Admin Portal, Goodreads): 1 column list of 56px rows on mobile (icon, name, handle, external-link icon), 3 columns on desktop.
- Wallet addresses: inside a collapsed "Support the project" panel. BTC and LTC each in a card with the label, the full address in mono (wrapping with break-all, never ellipsis), and a 44px Copy button. Copy must copy the exact original value.

PARTNERS AND SPONSORS (ONE section only)
- REMOVE every sponsor banner that currently sits between other sections (the large empty grid boxes). Optionally keep at most 2 slim inline sponsor strips on the whole page, each max 96px tall, always labeled "Sponsored".
- Section layout: heading, disclosure line right under it ("Sponsored · Advertising Disclosure"), category filter chips (scrollable row), 2 featured cards (1 column mobile, 2 desktop, rotating), then the remaining 8 as compact list rows (1 column mobile, 2 tablet, 4 desktop).
- Sponsor cards: if no image exists, do NOT render an image area. Use an icon tile instead. If an image exists, 16:9 with skeleton. No card taller than 240px.
- Keep rotation controls, view counters, click tracking and rel="sponsored noopener".

FOOTER
- Desktop: brand block (4 cols, with subscribe and Install App) + 3 link columns (Portfolio, Verified Profiles, Trust and Standards) of 2 cols each. Mobile: brand block, then link columns in 2 columns.
- Bottom bar: copyright left, Privacy, Terms, Data Deletion right (stacked and centered on mobile). Extra bottom padding so the assistant launcher never covers text.

6. MOTION AND VISIBILITY
- Content is VISIBLE BY DEFAULT. Reveal animations are progressive enhancement: add a "js" class to html, then fade-up 16px over 300ms through IntersectionObserver. A 1.2 second fallback timer forces everything visible. Content must also be visible in print, PDF export, screenshots and with JavaScript disabled.
- No section may show large blank areas while loading. No min-height on sections except the hero.
- Respect prefers-reduced-motion. No parallax, no looping decorative animation.

7. QUALITY CHECKS (do these before you finish)
Check every section at 360, 390, 768, 1024, 1280 and 1536px wide, in light and dark mode:
- One column for all card grids under 640px, no horizontal scroll, no overlap, no text clipped.
- The assistant widget never covers any text or button at any scroll position.
- No empty sponsor boxes, no blank gaps, FAQ rows exactly 64px collapsed.
- Dates never wrap. Wallet addresses wrap and copy exactly.
- Contrast AA in both modes, 44px tap targets, visible focus, keyboard navigation.
- All existing features from the KEEP list still work.
- Facebook login handles every state; the CV link is not publicly reachable without login.
Finish with a short list, per section, of what you changed. Provide the full updated app with every changed file.
```

---

# PART 3: SHORT FOLLOW-UP PROMPTS (use only if something is still off)

Widget still covers content:
```
The Camellia AI widget still overlaps content. Make it a 56px launcher at bottom-right that expands into a bottom sheet on mobile and a 360px card on desktop. Add 88px bottom padding to the page on mobile. Test at 360px width on every section.
```

Sponsor boxes still empty:
```
Some sponsor banners still show empty grid areas. If a sponsor has no image, render an icon tile and no image area. Remove all sponsor banners that sit between sections, and keep sponsors only in the Partners and Sponsors section plus the announcement bar.
```

Phone layout still cramped:
```
On widths under 640px every card grid must be exactly one column (services, work, updates, testimonials, guides, profiles, sponsors). Fix every place that still uses 2 or 3 columns. Remove ellipsis from titles.
```

Blank areas on desktop:
```
Large blank areas appear until I scroll. Make all content visible by default. Use IntersectionObserver reveal only as an enhancement with a 1.2 second fallback that forces visibility, and make sure the page looks complete in print and PDF export.
```
