# MRS Portfolio: Complete Redesign and Upgrade Instructions

Site: https://mrxshahin.ai.studio/
Owner: Mahbubur Rahman Shahin

How to use this file:
1. Do PART 1 (setup) first. It takes about 20 minutes.
2. Copy PART 2 (the master prompt) into Google AI Studio and run it.
3. Paste PART 3 (security rules) into Firebase.
4. Go through PART 4 (testing checklist) before you publish.
5. If something is wrong, use PART 5 (fix-up prompts).

---

# PART 1: SETUP BEFORE YOU BUILD

## 1.1 Firebase project
1. Go to console.firebase.google.com and create a project (for example "mrs-portfolio").
2. Add a Web app and copy the config values (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
3. Enable Authentication, then Sign-in method, and turn on:
   - Facebook (needs the Meta keys from step 1.2)
   - Google (this is for your admin login only)
4. Enable Firestore Database (production mode).
5. Enable Storage.
6. In Authentication, Settings, Authorized domains, add `mrxshahin.ai.studio` and any custom domain.

## 1.2 Meta (Facebook) app
1. Go to developers.facebook.com, My Apps, Create App. Choose the "Authenticate and request data from users with Facebook Login" use case.
2. Add the Facebook Login product.
3. In App Settings, Basic: copy the App ID and App Secret. Add your Privacy Policy URL and User Data Deletion URL (the site builds these pages: /privacy and /data-deletion). Add the app domain `mrxshahin.ai.studio`.
4. Back in Firebase, Authentication, Facebook: paste the App ID and App Secret. Firebase shows an OAuth redirect URI. Copy it.
5. In Meta, Facebook Login, Settings: paste that URI into "Valid OAuth Redirect URIs".
6. Permissions: only `public_profile` and `email`. These work without app review.
7. Switch the app from Development to Live mode when ready. In Development mode only you and added testers can log in.

## 1.3 Files to prepare
- Your CV as a PDF (name it `Mahbubur-Rahman-Shahin-CV.pdf`).
- A professional photo (square, at least 800x800), or a monogram fallback.
- Your real stats: years of experience, tasks completed, client satisfaction, response time.
- Your real testimonials and service descriptions.

## 1.4 Secrets
Put all keys in environment variables (Secrets panel in AI Studio). Never paste the Meta App Secret into front-end code. It belongs only in the Firebase console.

---

# PART 2: MASTER PROMPT (paste this into Google AI Studio)

```
ROLE
You are a senior product designer and full-stack engineer. You are upgrading an EXISTING portfolio site (the MRS executive profile hub at mrxshahin.ai.studio). Do not start from scratch and do not delete working features. First read the current app: its pages, routes, data, content and components. Keep all existing content, links and logic. Then redesign the interface into a premium, real, professional design and add the new systems below. Deliver the complete updated app with every changed file.

OWNER
- Name: Mahbubur Rahman Shahin (goes by Shahin)
- Role: IT Support and Remote Administrative Professional, Sylhet, Bangladesh
- Focus: IT troubleshooting, document management, email correspondence, web management
- Audience: international clients on Upwork, Fiverr and LinkedIn, and direct employers
- Goal: build instant trust, then convert visitors into contacts, bookings and CV downloads
- Links: LinkedIn linkedin.com/in/mrmahbubur, GitHub github.com/mrmahbubur, Calendly calendly.com/mrxshahin, email mr216873@gmail.com
- Put every link, text and number in one editable data/config file.

TECH
- Keep the existing stack. If none is clear, use React + Vite + TypeScript, Tailwind CSS, Framer Motion, Lucide icons.
- Firebase (Auth, Firestore, Storage) for login, data and the CV file. Read config from environment variables.
- Fully responsive, mobile first, no horizontal scroll at any width.
- Light and dark mode with a toggle saved in localStorage.
- Accessible: semantic HTML, visible focus, AA contrast, keyboard navigation, prefers-reduced-motion respected.
- Fast: lazy-loaded images, no layout shift.

DESIGN SYSTEM (real, premium, executive)
- Feel: calm, confident, editorial. Generous whitespace, strong hierarchy, subtle depth. No generic template look, no neon, no clutter.
- Colors: one deep primary, one refined accent, a full neutral scale, all as CSS variables.
- Typography: a distinctive display font plus a clean sans body font. One consistent type scale.
- Cards: 14px to 20px radius, thin borders, soft layered shadows. Glass effect only on the header and floating elements.
- Buttons: primary, secondary, ghost, each with hover, active, focus, disabled and loading states.
- Motion: gentle scroll reveals, smooth hover lifts, animated counters. Nothing flashy.

PAGE STRUCTURE
1. Sticky header: logo or monogram, navigation, dark-mode toggle, "Download CV" button, animated mobile drawer.
2. Hero: name, role headline, one-line value statement, two CTAs (Book a call, Download CV), a professional portrait or monogram, and key stats (years of experience, tasks completed, client satisfaction, response time). Use only numbers I can edit in the data file.
3. Trust strip: platforms (Upwork, Fiverr, LinkedIn), ratings, tools I work with.
4. About: short personal story, working style, availability, time zone, languages.
5. Services: cards for IT troubleshooting, document management, email correspondence, web management, each with icon, short description, and what the client receives.
6. Skills and tools: grouped, with clear levels and real tool names. No fake percentage bars.
7. Experience timeline: roles and achievements with dates.
8. Projects and work samples: filterable cards (category tabs, search), each opening a detail view. Include my live projects: the IPTV project, the affiliate store, the services site and the app store.
9. New Inventions and Updates (see section below).
10. Testimonials and client results: carousel, editable.
11. CV section (see section below).
12. FAQ accordion: how I work, hours, tools, pricing approach, how to hire.
13. Contact: validated form with success and error states, Calendly booking button or embed, email and LinkedIn links.
14. Footer: short bio, link columns, social icons, privacy and terms, copyright.
Also add: a project detail page, a Privacy page (/privacy), a Terms page (/terms), a Data Deletion page (/data-deletion), and a friendly 404 page, all with client-side routing.

CV DOWNLOAD SYSTEM WITH FACEBOOK VERIFICATION
- The CV section shows a CV preview card (name, role, last updated date, file size, PDF badge) and a "Verify with Facebook to download" button.
- Flow: visitor clicks the button, signs in with Facebook (Firebase Auth Facebook provider, requesting only public_profile and email), the app confirms the login, and the download unlocks.
- Show a clear consent line before login: what is collected (name, email, profile photo URL, time of download) and why.
- After login, show the visitor's name and photo, a "Download CV (PDF)" button and a "Sign out" button.
- The CV PDF is stored in Firebase Storage and is NOT publicly linked. Only a signed-in user can get a download URL. Never put app secrets in front-end code.
- Rate limit: one download per verified account per 10 minutes, with a friendly message. Enforce it by checking the visitor's last download record in Firestore.
- Log each download in Firestore: uid, name, email, Facebook user ID, timestamp, referrer if available.
- Handle every state with clear human messages: not logged in, logging in, login cancelled, popup blocked, account without an email, network error, download ready, rate limited.
- Add a Data Deletion page and a "Delete my data" button for visitors that removes their download records and signs them out.
- Optional fallback: allow email-link sign-in if the visitor has no Facebook account, controlled by one setting in the config file (default off).

NEW INVENTIONS AND UPDATES
- A section and a full page called "Lab: New Inventions and Updates".
- A timeline feed of my newest tools, experiments, system upgrades and project releases. Each entry has: title, date, category tag (Invention, Update, Release, Experiment), status (Live, In progress, Coming soon), short description, optional image, optional link.
- Filter by category and status, with a "Latest" badge on entries from the last 30 days.
- A "What's new" strip on the home page showing the 3 newest entries.
- Subscribe box: visitors enter an email to get notified of new updates (store in Firestore, validate, prevent duplicates).
- Data comes from the Firestore "updates" collection so I can add updates without redeploying. Seed it with real example entries based on my current projects.

ADMIN PANEL (only for me)
- A hidden /admin route. Login uses Google sign-in, and access is allowed only for the verified email mr216873@gmail.com. Everyone else sees a 404.
- Features: add, edit and delete updates; upload or replace the CV PDF and set its "last updated" date; view the download log with search and CSV export; view subscribers; edit key stats.
- Clean, simple, mobile friendly.

CONTENT
- Write real, persuasive, professional copy for every section. No lorem ipsum.
- Placeholder images only where needed, easy to swap. Prefer inline SVG illustrations and monograms.

SEO AND QUALITY
- Title, meta description, Open Graph and Twitter tags, favicon, JSON-LD Person schema, clean semantic structure.
- Reusable components, no duplicated code, clear folder structure (/components, /sections, /pages, /data, /hooks, /lib, /admin).
- Keep existing URLs working. If a route changes, add a redirect.

OUTPUT
- Provide the full updated app, every file, ready to run and publish.
- After building, self-check: no console errors, all links work, mobile menu and dark mode work, forms validate, the Facebook login flow handles every state, admin access is blocked for everyone except me.
- End with a short checklist of what I must configure myself (Firebase keys, Facebook app, CV file upload, domain).
```

---

# PART 3: FIREBASE SECURITY RULES

Paste these in Firebase Console. These are a solid starting point; review them before you go live.

## Firestore rules (Firestore Database, Rules)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAdmin() {
      return request.auth != null
        && request.auth.token.email == "mr216873@gmail.com"
        && request.auth.token.email_verified == true;
    }

    // Public updates feed: anyone reads, only admin writes
    match /updates/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }

    // Site settings and stats: anyone reads, only admin writes
    match /settings/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }

    // Download log: a signed-in visitor can add and delete their own records; admin reads all
    match /downloads/{id} {
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid;
      allow read, delete: if isAdmin()
        || (request.auth != null && resource.data.uid == request.auth.uid);
      allow update: if false;
    }

    // Subscribers: anyone can subscribe, only admin reads or manages
    match /subscribers/{id} {
      allow create: if request.resource.data.keys().hasOnly(['email', 'createdAt'])
        && request.resource.data.email is string
        && request.resource.data.email.size() < 255;
      allow read, update, delete: if isAdmin();
    }
  }
}
```

## Storage rules (Storage, Rules)

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {

    function isAdmin() {
      return request.auth != null
        && request.auth.token.email == "mr216873@gmail.com"
        && request.auth.token.email_verified == true;
    }

    // CV: only signed-in visitors can read, only admin can upload
    match /cv/{file} {
      allow read: if request.auth != null;
      allow write: if isAdmin();
    }

    // Images for updates and projects: public read, admin write
    match /public/{allPaths=**} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

Notes:
- The admin login uses Google sign-in because Facebook tokens do not mark emails as verified. The admin check depends on a verified email.
- The 10-minute rate limit in the prompt is a soft limit checked by the app. For a hard limit, add a Cloud Function that issues the download URL (needs the Firebase Blaze plan).

---

# PART 4: TESTING CHECKLIST (before you publish)

Design and layout
- [ ] Looks right on phone, tablet, laptop and wide desktop; no sideways scrolling
- [ ] Light and dark mode both look clean; the choice is remembered
- [ ] Mobile menu opens, closes and links work
- [ ] All existing pages, links and content from the old site are still there

Facebook CV system
- [ ] Logged out: the CV cannot be downloaded and the direct file URL does not work
- [ ] Login popup opens, works, and a cancelled login shows a friendly message
- [ ] After login the name and photo show, and the PDF downloads and opens correctly
- [ ] Second download within 10 minutes shows the rate-limit message
- [ ] The download appears in the admin log
- [ ] "Delete my data" removes the visitor's records
- [ ] A test account in Development mode works; then switch Meta to Live and test with a different, non-admin Facebook account

Updates section
- [ ] Add an update from /admin and see it appear on the site without redeploying
- [ ] Filters work; the "Latest" badge shows on new entries
- [ ] Subscribing works and duplicate emails are blocked

Admin
- [ ] /admin shows 404 or a block screen when logged out or logged in as anyone else
- [ ] CV replacement works and the "last updated" date changes
- [ ] CSV export of the download log opens in Excel or Sheets

Quality
- [ ] No errors in the browser console
- [ ] Contact form validates and shows success and error states
- [ ] Privacy, Terms and Data Deletion pages are live (Meta needs these URLs)

---

# PART 5: FIX-UP PROMPTS (use only if needed)

Facebook login not working:
```
The Facebook login on the CV section fails. Review the Firebase Auth Facebook provider code. Handle these cases with clear messages: popup closed, popup blocked, account-exists-with-different-credential, missing email, network error. Show me the exact error code being returned in the console (development only) and fix the cause. Do not change the design.
```

Design too generic:
```
The design still looks like a template. Redesign the hero, services and projects sections with a more distinctive editorial look: stronger typography contrast, a refined two-color palette, more whitespace, and one memorable visual idea per section. Keep all content and functionality unchanged.
```

Something old broke:
```
After the redesign, [describe what broke] no longer works. Compare against the previous version, restore the original behavior, and keep the new design. List the files you changed.
```

Mobile problems:
```
Audit every section at 360px, 390px, 768px and 1024px widths. Fix overflow, overlapping text, tiny tap targets (minimum 44px), and any layout that breaks. Report what you fixed.
```

Admin panel issues:
```
Harden the /admin route: only the verified Google account mr216873@gmail.com can enter. Anyone else sees the 404 page. Confirm that Firestore and Storage writes are rejected for non-admin users.
```
