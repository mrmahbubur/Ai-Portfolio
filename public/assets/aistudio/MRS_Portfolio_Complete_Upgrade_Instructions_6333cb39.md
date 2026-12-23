# M R S Portfolio --- Complete Website Audit, Upgrade & Completion Specification

**Project:** M R S Portfolio\
**Live website:** https://mrxshahin.ai.studio/\
**Project owner / brand:** M R S\
**Document purpose:** Complete implementation brief for Google AI Studio
or the existing development environment\
**Hosting preference:** Keep the current hosting and deployment workflow
unless the owner explicitly approves a change\
**Cost requirement:** Prefer free tools, free tiers and built-in
capabilities. Do not introduce paid services without prior approval\
**Approval requirement:** Do not publish, deploy, overwrite, migrate,
delete, or make production changes without explicit owner approval

------------------------------------------------------------------------

## 1. Project objective

Complete and professionally upgrade the existing **M R S Portfolio** at:

https://mrxshahin.ai.studio/

This is the only website covered by this specification. Do not apply
these instructions to M R S Services, Camellia Shop, WordPress, Blogger,
IPTV, or any other project.

The objective is to turn the existing site into a polished, trustworthy,
useful personal and professional portfolio. Improve the current project
rather than automatically replacing it with a new template or unrelated
design.

The website should clearly communicate:

-   Who M R S is professionally.
-   What expertise and services are offered.
-   Which websites, applications and digital projects have been created
    or managed.
-   What practical work visitors can explore.
-   How a potential client or collaborator can make contact.
-   Which technical guides and useful resources are available.

The final site must feel complete, consistent, credible, fast,
accessible and easy to use on mobile, tablet and desktop.

## 2. Non-negotiable operating rules

1.  **Work only on `https://mrxshahin.ai.studio/`.**
2.  First inspect the existing source code, project structure, routes,
    content, assets, dependencies and current deployment configuration.
3.  Preserve the existing project and its useful work. Do not start a
    replacement project unless the owner approves that approach.
4.  Do not assume that a page, feature, form, integration or link works
    just because it appears in the interface. Test it.
5.  Do not invent clients, employment history, qualifications,
    certificates, awards, testimonials, statistics, project results or
    business partnerships.
6.  Do not publish or deploy changes without explicit approval.
7.  Do not delete existing content or assets unless they are confirmed
    to be obsolete and the owner approves removal.
8.  Do not purchase domains, subscriptions, themes, APIs, plugins,
    hosting or other paid services.
9.  Do not expose passwords, API keys, private tokens, personal account
    identifiers or other secrets in frontend code, source control, logs
    or public pages.
10. Do not add fake forms, fake success messages, decorative buttons
    that do nothing, fabricated analytics or non-functional navigation.
11. Keep a backup or recoverable copy of the original source before
    significant changes.
12. If a requirement cannot be implemented with the available free
    tools, explain the limitation and propose a free alternative. Do not
    silently substitute a paid service.
13. Ask the owner only when a decision genuinely requires information
    that cannot be safely inferred. Use clearly marked placeholders
    rather than inventing facts.
14. Make changes in a reviewable development branch or local copy first,
    where supported. Keep production unchanged until approval.

## 3. Required first phase: inspect and document the existing website

Before changing code, perform a complete audit.

### 3.1 Source and architecture audit

Inspect and report:

-   Framework and language.
-   Entry points and build commands.
-   Routing and navigation structure.
-   Components and reusable layouts.
-   CSS approach, design tokens and responsive breakpoints.
-   Image, icon, font and other asset sources.
-   Package dependencies and their versions.
-   Forms and their current submission behavior.
-   Analytics and tracking code, if present.
-   SEO metadata and social preview configuration.
-   Hosting and deployment configuration.
-   Environment variables and secret handling.
-   Build warnings, runtime errors and broken imports.
-   Existing accessibility and performance issues.

Do not change the framework or hosting provider simply because another
option is available.

### 3.2 Live website audit

Open the production site and inspect every visible route and important
interaction. Record:

-   Page title and purpose.
-   Missing or duplicated content.
-   Broken links and images.
-   Layout problems on different screen sizes.
-   Navigation behavior.
-   Buttons and calls to action.
-   Contact details and social destinations.
-   Browser console errors, where available.
-   Slow or oversized assets.
-   Incorrect, missing or duplicated metadata.
-   Any content that appears unfinished, misleading or inconsistent.

Test the site at representative widths, including approximately 360px
mobile, 390px mobile, 768px tablet, 1024px laptop and 1440px desktop.

### 3.3 Audit report

Create a clear report with these columns:

  ---------------------------------------------------------------------------
  Area        Current     Problem     Proposed     Priority    Verification
              state                   correction               
  ----------- ----------- ----------- ------------ ----------- --------------

  ---------------------------------------------------------------------------

Use these priority levels:

-   **P0 --- Critical:** Site does not load, security issue, broken
    primary navigation or serious data exposure.
-   **P1 --- High:** Core portfolio content, project links, contact path
    or mobile usability is broken.
-   **P2 --- Medium:** SEO, accessibility, content quality, visual
    consistency or performance improvement.
-   **P3 --- Optional:** Decorative enhancements that do not materially
    improve usability.

Do not claim a problem is confirmed until it has actually been
inspected.

## 4. Brand identity and visual direction

### 4.1 Brand

Use the public-facing identity:

**M R S**

Suggested professional positioning:

**IT Support Professional & Web Manager**

Use this title only if it accurately represents the owner's approved
positioning. Do not add unsupported seniority, job titles or
certifications.

The website should look like a professional technology and digital-work
portfolio, not an online shop, generic agency template or unrelated SaaS
dashboard.

### 4.2 Design direction

Use a polished, modern, technology-focused visual system.

Suggested palette:

-   Deep navy or charcoal for the primary background.
-   Slightly lighter navy or neutral surfaces for cards.
-   Cyan or electric blue as a restrained accent.
-   White or near-white for primary text.
-   Muted grey for secondary text.
-   Clear green, amber or red only for meaningful status indicators.

Maintain strong contrast and avoid excessive neon effects, glowing
borders, gradients, animations or decorative elements.

### 4.3 Typography

-   Use a readable modern sans-serif typeface.
-   Use a consistent scale for page titles, section titles, body text,
    labels and captions.
-   Keep paragraphs readable and avoid excessively wide text columns.
-   Use a sensible line height and consistent spacing.
-   Load fonts efficiently. Prefer system fonts or a free font source
    only when necessary.

### 4.4 Components

Create or refine reusable components for:

-   Header and navigation.
-   Mobile navigation.
-   Hero section.
-   Section headings.
-   Buttons and links.
-   Service cards.
-   Project cards.
-   Skill or competency groups.
-   Article and guide cards.
-   Contact information.
-   Footer.
-   Cookie or privacy notice only if genuinely required.

Use consistent spacing, border radii, focus states, hover states and
responsive behavior.

## 5. Information architecture and page requirements

Keep the existing routes where practical. Do not break existing public
URLs. If a route must change, implement a suitable redirect and verify
it.

### 5.1 Homepage

The homepage should answer three questions immediately:

1.  Who is M R S?
2.  What professional work is offered?
3.  Where can a visitor explore projects or make contact?

Recommended structure:

1.  Header with M R S identity and clear navigation.
2.  Hero section with professional title, concise introduction and two
    clear actions:
    -   Explore Projects
    -   Contact M R S
3.  Short professional overview.
4.  Core expertise or competency groups.
5.  Featured services.
6.  Selected projects.
7.  Latest guides or technical resources.
8.  A clear contact invitation.
9.  Footer with relevant links and disclosures.

Hero copy should be factual and concise. Avoid inflated phrases such as
"world-leading expert" or "number one" unless independently
substantiated.

### 5.2 About page

Create a useful professional biography that explains:

-   Professional focus.
-   Practical experience and areas of work.
-   Technical and digital interests.
-   Types of problems the owner helps solve.
-   Approach to learning, troubleshooting and delivering work.

Use only approved, supportable facts. The owner has previously described
experience with remote IT platforms, a 360-hour computer systems course,
and writing technical guides and solutions since 2018. Confirm the exact
wording and whether these details should appear publicly before
publishing them.

Privacy rules:

-   Use **M R S** as the public identity.
-   Do not publish a home address or precise location.
-   Do not expose a full legal name unless explicitly approved.
-   Do not display private account details.
-   Do not imply a formal degree or professional certification from a
    course unless the credential supports that claim.

### 5.3 Services page

Present services in a clear, useful and honest format. The portfolio may
describe these service areas:

1.  AI & Digital Productivity.
2.  Technical Writing & Proofreading.
3.  Website Management --- Blogger and WordPress.
4.  IT Support.
5.  App Store Publishing Assistance.
6.  ATS CV & Resume Preparation.
7.  General digital and administrative support, where relevant and
    confirmed.

For every service, explain:

-   What the service includes.
-   Who may benefit.
-   What information or materials the client should provide.
-   What the client receives.
-   What is outside the service scope.
-   How to request the service.

Previously discussed indicative rates are:

  Service                              Previously discussed rate
  ---------------------------------- ---------------------------
  AI & Digital Productivity                     USD 50--100/hour
  Technical Writing & Proofreading               USD 40--80/hour
  Website Management                             USD 30--60/hour
  IT Support                                     USD 25--50/hour
  App Store Publishing Assistance                         USD 25
  ATS CV & Resume Preparation                 USD 15 / BDT 1,500

These are historical reference rates, not automatically approved current
prices. Confirm rates, currency, scope, taxes and payment terms with the
owner before displaying them publicly. Do not promise a fixed outcome or
turnaround time unless confirmed.

Use a clear enquiry action for each service. Do not create a checkout or
payment workflow unless specifically requested and securely supported.

### 5.4 Platforms and projects page

Show real projects as a curated portfolio. The owner's previously shared
project list includes:

-   MRS Admin --- https://mrsadmin.blogspot.com/
-   M R S profile/blog --- https://mrxshahin1.blogspot.com/
-   Shahin IPTV --- https://shahin-iptv.ai.studio/
-   MRS Charity Foundation ---
    https://mrscharityfoundation.blogspot.com/
-   MRS App Store --- https://mrsappstore.blogspot.com/
-   Camellia Assistant --- https://camellia-assistant.ai.studio/
-   M R S blog --- https://mrxshahin.blogspot.com/
-   M R S AI Studio --- https://mrxshahin.ai.studio/
-   Camellia Shop --- https://mrmahbubur.github.io/Camellia-Shop/

Treat this list as candidate portfolio material. Check each destination
before publishing. Some projects may have changed, become unavailable or
no longer represent current work.

For each project card, include:

-   Project name.
-   A concise factual description.
-   Project category.
-   Current status: Live, In Development, Archived or Unavailable.
-   A screenshot or suitable thumbnail, if available and approved.
-   A working Visit Project link when the destination is verified.
-   A short explanation of the owner's role, only when confirmed.

Do not claim ownership, authorship, development responsibility or
measurable results without confirmation. If the owner's exact
contribution is unclear, use neutral wording such as "Project showcase"
or request clarification.

Do not use screenshots that expose private dashboards, account
information, customer data or credentials.

### 5.5 Lab Updates / development journal

Make the Lab page useful rather than leaving it as an empty or
placeholder page.

Possible content categories:

-   Project development notes.
-   Website improvements.
-   Technical experiments.
-   AI workflow experiments.
-   Troubleshooting notes.
-   New features and release notes.
-   Lessons learned.

Each update should include:

-   Clear title.
-   Publication or update date.
-   Project or topic.
-   Short summary.
-   What changed.
-   Current status.
-   Relevant links or screenshots, if available.

Never fabricate release notes, dates, tests, user numbers or completed
features. If there are no verified updates yet, show a helpful empty
state inviting visitors to return rather than inventing entries.

### 5.6 Guides / knowledge library

Create a useful, searchable library of technical resources.

Potential categories:

-   Windows and computer basics.
-   Android and mobile troubleshooting.
-   Browser and internet help.
-   Wi-Fi and connectivity.
-   Website management.
-   Blogger and WordPress.
-   AI tools and digital productivity.
-   Documents and office software.
-   Online safety and privacy.

Each guide should include:

-   Accurate title.
-   Short summary.
-   Category.
-   Publication or update date, when known.
-   Step-by-step instructions.
-   Relevant warnings.
-   Helpful links to official documentation.
-   Clear language and mobile-friendly formatting.

Do not create empty articles just to increase the article count. Do not
copy copyrighted articles. Attribute external material and write
original explanations.

### 5.7 Contact page

Make contacting M R S straightforward.

Include only verified and owner-approved contact channels:

-   Email address.
-   Relevant professional social profiles.
-   Project or service enquiry links.
-   A contact form only if it has a real, tested submission destination.

Previously shared public profiles include:

-   Gravatar: https://gravatar.com/mrxshahin
-   X: https://x.com/Mrshahinx
-   GitHub: https://github.com/mrmahbubur
-   Bluesky: https://bsky.app/profile/mrxshahin.bsky.social
-   LinkedIn: https://www.linkedin.com/in/mrmahbubur

Verify every destination and confirm which profiles should be displayed.

#### Contact form requirements

If a form exists or is added:

-   Name: optional unless genuinely needed.
-   Email: validate format.
-   Subject or service: useful selection.
-   Message: required.
-   Clear privacy explanation.
-   Accessible labels and error messages.
-   Spam protection that does not require a paid service.
-   Real submission handling.
-   Clear success and failure states.

Do not claim that a message was sent unless the backend or form provider
confirms success. Do not expose a secret API key in browser JavaScript.
If there is no secure free submission method, provide a clearly labeled
email link or mailto fallback instead of a fake form.

### 5.8 Footer

Include:

-   M R S brand.
-   Short professional description.
-   Main navigation.
-   Selected project or social links.
-   Copyright year generated dynamically.
-   Privacy Policy.
-   Terms, where appropriate.
-   Affiliate or partner disclosure, if relevant.

Avoid clutter and duplicated navigation.

## 6. Content quality and public trust

All website content must be:

-   Clear, professional and grammatically correct.
-   Consistent in terminology and capitalization.
-   Honest about experience and capabilities.
-   Free from placeholder text and broken links.
-   Written for real visitors rather than search engines alone.
-   Understandable to an international audience.

Use English as the primary language unless the owner requests additional
languages. If multilingual support is added, every translated page must
be complete and reviewed. Do not mix incomplete translations into the
main navigation.

Do not add fabricated:

-   Testimonials.
-   Client logos.
-   Customer counts.
-   Project statistics.
-   Ratings.
-   Certifications.
-   Awards.
-   Revenue or performance claims.

## 7. SEO and social sharing

Implement a consistent SEO foundation.

### 7.1 Page metadata

Every public page should have:

-   Unique page title.
-   Unique meta description.
-   Canonical URL.
-   Correct language declaration.
-   Appropriate robots directives.
-   Relevant Open Graph title, description and image.
-   Social sharing metadata.

Suggested homepage title:

**M R S --- IT Support, Web Management & Digital Projects**

Suggested homepage description:

**Explore M R S professional services, digital projects, website
management, IT support and practical technology resources.**

Adjust wording to accurately reflect the final published content.

### 7.2 Technical SEO

-   Generate or maintain a valid sitemap.
-   Maintain a correct robots.txt.
-   Use descriptive, stable URLs.
-   Use one clear H1 per page.
-   Organize headings logically.
-   Add meaningful image alt text.
-   Avoid keyword stuffing.
-   Use descriptive internal links.
-   Fix broken internal links.
-   Use structured data only when accurate and supported.
-   Do not add fake review, rating, product or organization claims.

### 7.3 Social previews

Create a consistent portfolio sharing image with:

-   M R S branding.
-   Professional title or short description.
-   High contrast.
-   Correct dimensions and safe margins.
-   No private information.

Test how the homepage and important project pages appear when shared.

## 8. Accessibility requirements

Follow practical WCAG-aligned accessibility principles:

-   Semantic HTML landmarks.
-   Keyboard-accessible navigation.
-   Visible keyboard focus.
-   Correct form labels.
-   Sufficient text contrast.
-   Descriptive link text.
-   Useful alt text for meaningful images.
-   Empty alt text for decorative images.
-   Reduced-motion support.
-   Accessible menus and dialogs.
-   No information conveyed only through color.
-   Correct heading hierarchy.
-   Touch targets large enough for mobile use.

Test the website using keyboard navigation and browser accessibility
tools.

## 9. Responsive design requirements

The website must work properly on:

-   Small mobile screens.
-   Standard mobile screens.
-   Tablets.
-   Laptops.
-   Large desktop monitors.

Requirements:

-   No horizontal overflow.
-   Responsive navigation.
-   Flexible content containers.
-   Readable text at every width.
-   Responsive images.
-   Project cards that adapt naturally.
-   Buttons that remain easy to tap.
-   Forms that fit small screens.
-   No overlapping headings, cards or floating elements.
-   No fixed-width layout that breaks on mobile.

Use CSS Grid and Flexbox appropriately. Avoid hard-coded dimensions
where fluid sizing is more suitable.

## 10. Performance and reliability

Optimize without sacrificing readability or functionality.

-   Compress and resize images appropriately.
-   Prefer modern image formats when supported.
-   Lazy-load below-the-fold images.
-   Avoid unnecessary JavaScript.
-   Remove unused dependencies only after checking impact.
-   Avoid excessive animation.
-   Minimize layout shifts.
-   Load critical content quickly.
-   Use caching supported by the existing host.
-   Avoid large third-party scripts.
-   Provide meaningful loading, empty and error states.

Check Core Web Vitals where measurement tools are available. Do not
claim a score has improved unless it has been measured.

## 11. Security and privacy

-   Never commit `.env` files or secrets.
-   Keep private API credentials on a secure server-side environment.
-   Sanitize and validate user-submitted data.
-   Avoid collecting unnecessary personal information.
-   Use HTTPS.
-   Do not expose internal error traces to visitors.
-   Do not store contact messages in public repositories.
-   Do not add tracking without understanding what data is collected.
-   Do not use deceptive consent controls.
-   Provide a privacy policy that accurately describes actual data
    collection and third-party services.
-   If no personal data is collected, do not falsely claim that a
    database or secure storage system exists.

## 12. Analytics and measurement

If analytics is already installed, audit it before changing it.

If the owner requests analytics, prefer a genuinely free and
privacy-conscious option compatible with the current host.

Track only useful events, such as:

-   Project link clicks.
-   Service enquiry clicks.
-   Contact email clicks.
-   Guide engagement, if supported.
-   Navigation errors, if supported.

Requirements:

-   Do not fabricate visitor numbers.
-   Do not report test traffic as real visitors.
-   Do not claim an event is working until it has been tested.
-   Avoid duplicate event tracking.
-   Document what is measured and what is not.
-   Respect applicable privacy requirements and user choices.

Analytics is optional. A reliable portfolio is more important than
adding unnecessary tracking.

## 13. Free-first implementation policy

Use the current project's available technology and hosting.

Preferred approach:

-   Existing framework and build process.
-   Existing hosting and deployment configuration.
-   Free, open-source libraries where suitable.
-   Native browser features.
-   Static content when a backend is unnecessary.
-   Free image optimization tools.
-   Free accessibility and performance testing tools.
-   Free analytics only when genuinely needed.

Before adding any external service, document:

1.  What it does.
2.  Why it is needed.
3.  Whether it is optional.
4.  Its free-tier limitations.
5.  Whether it collects user data.
6.  Whether it can be replaced by a native or free alternative.

Never sign up for a paid service or activate a paid plan without
approval.

## 14. Functional testing checklist

Test every important feature.

### Navigation

-   [ ] Logo links to homepage.
-   [ ] Every navigation item opens the correct route.
-   [ ] Mobile menu opens and closes.
-   [ ] Active page state is correct.
-   [ ] Browser back and forward work.
-   [ ] No broken routes.

### Homepage

-   [ ] Hero content is accurate.
-   [ ] Primary actions work.
-   [ ] Featured services open correctly.
-   [ ] Featured projects open correctly.
-   [ ] No placeholder content remains.

### Services

-   [ ] Every service has a clear description.
-   [ ] Rates are shown only if approved.
-   [ ] Enquiry links work.
-   [ ] No misleading guarantees.

### Projects

-   [ ] Each listed project destination is verified.
-   [ ] Screenshots are accurate and approved.
-   [ ] Project status is correct.
-   [ ] No private information is exposed.

### Guides and updates

-   [ ] Articles open correctly.
-   [ ] Categories work.
-   [ ] Search works if provided.
-   [ ] Dates and claims are accurate.
-   [ ] Empty states are helpful.

### Contact

-   [ ] Email link opens the correct destination.
-   [ ] Social links work.
-   [ ] Form validation works, if applicable.
-   [ ] Submission success is confirmed by the actual service.
-   [ ] Failure states are understandable.

### Responsive and accessibility

-   [ ] No horizontal scrolling at mobile widths.
-   [ ] No overlapping elements.
-   [ ] Keyboard navigation works.
-   [ ] Focus indicators are visible.
-   [ ] Text contrast is sufficient.
-   [ ] Images have appropriate alt text.
-   [ ] Reduced-motion preference is respected.

### Technical

-   [ ] Production build succeeds.
-   [ ] No critical console errors.
-   [ ] No broken imports.
-   [ ] No missing assets.
-   [ ] No exposed secrets.
-   [ ] Metadata is present and correct.
-   [ ] Sitemap and robots rules are valid, if configured.

## 15. Suggested implementation phases

### Phase 1 --- Audit and backup

-   Inspect the source and live site.
-   Record all current routes and features.
-   Identify the actual hosting and deployment workflow.
-   Create a backup or recoverable source snapshot.
-   Produce the audit report.
-   Do not make production changes.

**Deliverable:** Audit report and implementation plan.

### Phase 2 --- Design system and homepage

-   Establish typography, colors, spacing and reusable components.
-   Refine the header and navigation.
-   Complete the homepage hero.
-   Improve service and project previews.
-   Add clear calls to action.

**Deliverable:** Consistent homepage and shared design components.

### Phase 3 --- Content and project pages

-   Complete About.
-   Complete Services.
-   Verify Platforms and project destinations.
-   Improve Lab Updates.
-   Expand Guides.
-   Complete Contact and Footer.

**Deliverable:** Complete, consistent public pages.

### Phase 4 --- Technical quality

-   SEO metadata.
-   Accessibility.
-   Responsive behavior.
-   Image optimization.
-   Performance.
-   Security and privacy review.

**Deliverable:** Production-ready technical improvements.

### Phase 5 --- Testing and review

-   Run the complete functional checklist.
-   Test on mobile, tablet and desktop.
-   Check all internal and external links.
-   Verify forms and tracking, if present.
-   Produce before-and-after notes.
-   List unresolved issues honestly.

**Deliverable:** Test report and review build.

### Phase 6 --- Owner approval and deployment

-   Present the final preview.
-   Summarize all changes.
-   Identify any remaining limitations.
-   Ask the owner for explicit deployment approval.
-   Deploy only after approval.
-   Verify the live site after deployment.
-   Keep rollback instructions available.

**Deliverable:** Approved live portfolio and deployment report.

## 16. Final acceptance criteria

The project is complete only when:

1.  The correct website, `https://mrxshahin.ai.studio/`, has been
    updated.
2.  Existing useful content and project identity are preserved.
3.  All agreed pages are complete.
4.  All public claims are factual and approved.
5.  Project links and contact links have been tested.
6.  The site works on mobile, tablet and desktop.
7.  Navigation and interactive elements work.
8.  SEO metadata and social previews are configured.
9.  Accessibility and privacy basics have been checked.
10. No fake content, fake analytics or non-functional forms remain.
11. The production build passes.
12. The owner has reviewed and approved the final changes.
13. No production deployment occurs before that approval.

## 17. Required final report

After implementation, provide a report containing:

-   Website and project inspected.
-   Existing architecture and hosting identified.
-   Pages completed.
-   Features improved.
-   Links tested.
-   Responsive testing results.
-   SEO and accessibility work completed.
-   Performance observations.
-   Security and privacy observations.
-   Free tools and external services used.
-   Any limitations or unresolved issues.
-   Backup and rollback details.
-   Preview location.
-   Deployment status.

Use these status labels accurately:

-   **Completed:** Implemented and tested.
-   **Implemented, not verified:** Code exists but testing is
    incomplete.
-   **Pending owner input:** Requires a decision or information from the
    owner.
-   **Blocked:** Cannot proceed because of a technical or access
    limitation.
-   **Not started:** No implementation has been made.

------------------------------------------------------------------------

## 18. Instruction to the AI development agent

Act as a senior frontend engineer, UI/UX designer, technical SEO
specialist, accessibility reviewer, content editor and QA engineer.

Your task is to complete the existing M R S Portfolio project at
`https://mrxshahin.ai.studio/`.

Work systematically:

1.  Inspect before editing.
2.  Preserve before replacing.
3.  Verify before claiming.
4.  Use factual content only.
5.  Prefer free solutions.
6.  Test every important interaction.
7.  Document all changes.
8.  Keep production unchanged until explicit owner approval.

Do not respond with only suggestions or a generic redesign concept.
Inspect the actual project, identify incomplete work, and implement the
approved improvements in the existing source.

If access to the source repository or Google AI Studio project is
unavailable, explain exactly what access or source material is needed.
Do not pretend to have edited the live site.

**Final instruction: Complete the M R S Portfolio professionally,
preserve its existing identity and hosting, and never publish changes
without the owner's explicit approval.**
