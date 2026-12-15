# Narmada Saving and Credit Co-operative Ltd. — Website

Bilingual (English / नेपाली) marketing and information website for **Narmada Saving and Credit Co-operative Ltd.** (नर्मदा बचत तथा ऋण सहकारी संस्था लि.), Bharatpur-15, Mangalpur, Chitwan, Nepal.

Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS 3**, **lucide-react** and **Supabase**. The site is mobile-first, WCAG-AA minded, supports dark mode through `prefers-color-scheme`, and stores the language preference in a cookie (`narmada-lang`).

> Public content uses verified cooperative details and safe empty states for information not yet supplied. No private financial balances or invented rates are published. Use the authenticated admin dashboard to update public details and images.

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and fill in values
cp .env.example .env.local     # PowerShell: Copy-Item .env.example .env.local

# 3. Start the development server
npm run dev
# open http://localhost:3000

# 4. Quality gates
npm run lint
npm run typecheck
npm test                       # vitest unit tests (EMI + BS date logic)

# 5. Production build
npm run build
npm start
```

On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd run dev`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build`.

### Environment variables

See `.env.example`. The important ones:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe publishable key (cannot read private tables) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only.** Required for durable content, contact messages, media and vendor storage |
| `VENDOR_ADMIN_USER` | Username for `/admin` (default `admin`) |
| `VENDOR_ADMIN_PASSWORD` | Password for `/admin` and `/admin/vendors` |
| `VENDOR_ADMIN_SESSION_SECRET` | Optional random secret used to sign the admin cookie |
| `VENDOR_WEBHOOK_URL` | Optional webhook called on each vendor submission |
| `RESEND_API_KEY` / `VENDOR_NOTIFY_EMAIL` / `VENDOR_NOTIFY_FROM` | Optional email notifications; Contact messages are stored in the inbox without Resend |

`NEXT_PUBLIC_*` values are exposed to the browser. **Never** put the service-role key in a `NEXT_PUBLIC_*` variable.

---

## Admin dashboard and content

Visit `/admin` and sign in with `VENDOR_ADMIN_USER` and `VENDOR_ADMIN_PASSWORD`. The dashboard includes the Contact inbox, organization/contact settings, savings and loan details, approved rates, gallery and chairperson photos, notices, events, team profiles, downloads, and other editable website content. Image uploads accept JPEG, PNG and WebP files up to 5 MB.

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor to create the private `contact_messages` and `site_content` tables and the public `site-media` bucket (as well as the vendor resources). Set `SUPABASE_SERVICE_ROLE_KEY` on the server and restart the app. In development, content and contact messages fall back to gitignored `.data/` files and image uploads are written under `public/uploads/site-media/`; production writes require Supabase so submissions are not reported as durable when they are not.

Changes saved in the admin dashboard are applied to the live client state immediately and loaded by server rendering on the next request. No manual browser refresh is required.

## Vendor submissions and `/admin/vendors`

The vendor enlistment form (`/vendor-enlistment`) posts to `POST /api/vendors`, which:

1. Checks a honeypot field and an in-memory rate limit.
2. Validates business name, contact, phone, email, PAN/VAT, address, category and experience.
3. Requires three uploads (PDF or JPG, max 5 MB each), verifies size and type, and renames them server-side.
4. Stores the submission plus file metadata and returns a success **reference**.

Storage is **Supabase-first**:

- Table `vendor_submissions` and private storage bucket `vendor-documents`.
- Uploads are stored in the private bucket; downloads are streamed through the authenticated admin route.
- In local development, if `SUPABASE_SERVICE_ROLE_KEY` is not set or Supabase rejects a write, the submission is written to `.data/vendors.json` and `.data/uploads/` instead. `.data/` is gitignored and never served publicly.

### Apply the Supabase schema

1. Open the project's SQL editor in Supabase.
2. Paste and run [`supabase/schema.sql`](supabase/schema.sql). It creates the tables, indexes, RLS (no public table policies), and required storage buckets.
3. Set `SUPABASE_SERVICE_ROLE_KEY` (and the `NEXT_PUBLIC_*` keys) in `.env.local`.
4. Restart `npm run dev`.
5. Visit `/admin/vendors`, log in with `VENDOR_ADMIN_USER` / `VENDOR_ADMIN_PASSWORD`.

The admin session is a signed `vendor_admin` cookie (HMAC-SHA256, 8-hour expiry). If `VENDOR_ADMIN_SESSION_SECRET` is unset it falls back to the admin password — set a random secret in production.

To confirm Supabase mode is active, submit a test vendor and check that a row appears in `vendor_submissions` (and files in the `vendor-documents` bucket). If they land in `.data/` instead, the service-role key is missing or wrong.

---

## Project structure

```
app/
  layout.tsx                 Root server layout: fonts, metadata, JSON-LD, cookie language
  page.tsx                   Home page
  globals.css                Tailwind layers, design tokens, dark mode, animations
  not-found.tsx              Custom 404
  loading.tsx                Route loading state
  sitemap.ts / robots.ts     Generated sitemap and robots.txt
  about/                     About, chairperson, board, committees, management,
                             center heads, loan sub-committee, head/branch office teams
  rates/                     Interest-rate overview + saving / term / loan pages
  services/                  Services index + dynamic [slug] detail pages
  news/notices/[slug]/       Notice list and detail pages
  downloads/                 Reports, forms, acts/rules tabs
  important-links/           Grouped external links
  annual-calendar/           BS-month calendar with AD dates and PDF
  tools/
    emi-calculator/          EMI calculator, amortization, CSV, print
    forex/                   NRB forex table + converter
    date-converter/          AD ↔ BS converter
  vendor-enlistment/         Validated supplier form
  admin/vendors/             Password-protected submission review
  api/                       vendors, admin auth, forex, calendar PDF

components/
  layout/                    Header, Footer, FloatingActions, ScrollReveal
  home/                      HeroCarousel, HomePage, NoticePopup
  pages/                     One component per inner page
  admin/                     AdminLogin, AdminSubmissions
  providers/                 LanguageProvider (EN/NE + cookie)
  ui/                        Logo, PageHero, SectionHeading, EmptyState, TeamGrid,
                             ContactTeamCards, DigitalServiceButtons, NewsletterForm

lib/
  translations.ts            All English and Nepali UI copy (incl. `extras`)
  data.ts                    Static content arrays and navigation data
  content.ts                 Typed access to data/*.json + helpers
  emi.ts                     EMI math, validation, CSV, schedule summary
  bs.ts                      BS ↔ AD conversion, BS range, weekday helpers
  forex.ts                   NRB fetch with fallback, currency names
  vendor-store.ts            Supabase-first vendor storage + local fallback
  vendor-notify.ts           Optional webhook / email notification
  admin-auth.ts              Signed admin session cookie
  supabase-server.ts         Server-only Supabase client
  calendar-pdf.ts            Dependency-free calendar PDF builder
  utils.ts                   Date/number/currency formatting, cn()

data/                        Editable content (see below)
public/
  images/narmada-logo.png    Official logo
  team/chair.jpeg            Chairperson photo
  files/                     Downloadable PDFs referenced by data/downloads.json

scripts/
  check-links.mjs            Crawl the running site and fail on broken links
  generate-icons.ps1         Regenerate logo/favicons from one PNG

supabase/schema.sql          Tables, RLS and storage buckets for admin, contact and vendors
site.config.ts               Organization details, digital service URLs, feature flags
```

---

## Where to update content

Sitewide content is editable from `/admin`; the files in `data/` and `site.config.ts` provide the initial defaults.

### 1. Organization details and feature flags — `site.config.ts`

Initial defaults for the organization name, address, contact details, hotline, chairperson, digital service URLs, social links, map, and feature switches. Blank optional links are not rendered.

### 2. Data files — `data/*.json`

| File | Used by |
| --- | --- |
| `data/rates.json` | `/rates` pages and EMI loan-type chips (rate as of effective date) |
| `data/forex.json` | `/tools/forex` saved fallback snapshot (labelled as fallen-back, not live) |
| `data/links.json` | `/important-links` grouped cards |
| `data/downloads.json` | `/downloads` tabs, year filter, files |
| `data/notices.json` | Notice list, detail pages, home strip and popup |
| `data/calendar.json` | `/annual-calendar` events |
| `data/chairman.json` | Chairperson message, quote and name |

Lists without verified cooperative information start empty and show an appropriate empty state. Download entries must point at real files in `public/files/`.

### 3. Bilingual copy — `lib/translations.ts`

`en` and `ne` must stay in sync. Page copy added during the upgrade lives in the `extras` object (`extras.en` / `extras.ne`); access it with `extras[lang]`. Each component reads copy through `useLanguage()`:

```ts
const { t, lang, setLang } = useLanguage();
```

### 4. Images and files

| Asset | Replace with |
| --- | --- |
| `public/images/narmada-logo.png` | Official logo (already configured) |
| `public/team/chair.jpeg` | Official chairperson photograph |
| `public/files/*` | Official reports, forms, acts and policies |
| `siteConfig.map.embed` | Verified Google Maps embed for the office |

The admin dashboard accepts JPEG, PNG and WebP image uploads. `next.config.mjs` allows local images, Unsplash, and Supabase Storage images.

To regenerate the logo and favicons from the source seal:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\generate-icons.ps1
```

---

## Tools and features

- **Quick Tools (home):** eight whole-card links (EMI, Forex, Date converter, Important links, Downloads, Notices, Vendor enlistment, Annual calendar) with icon, title, one-line description, hover lift, focus ring and arrow. 4/2/1 responsive grid.
- **EMI calculator:** amount/rate/term sliders and number inputs, months/years toggle, optional start date, reducing/flat toggle, EMI/interest/total and donut chart, monthly amortization plus yearly summary, Nepali digit formatting, reset, CSV export and print. Loan-type chips come from the editable rate content. Disclaimer: *Indicative calculation only. Final terms are decided by the cooperative.*
- **Forex:** server-side Nepal Rastra Bank fetch with 1-hour revalidate; falls back to `data/forex.json` and visibly labels the saved snapshot with “Last updated”, never faking live numbers. Table search, date picker, NPR ↔ foreign converter, loading/empty/error states, “Source: Nepal Rastra Bank”.
- **Date converter:** AD ↔ BS dropdowns (year/month/day), Today, Nepali month names, weekday, optional Nepali digits, verified BS range 2000/01/01–2090/12/30 with a clear out-of-range message, and ≥5 test pairs.
- **Important links:** grouped Regulators / Federations / Government / Partners, search, cards with name, description and “Open” links (`target="_blank" rel="noopener noreferrer"`).
- **Downloads:** three tabs (Annual Reports, Forms, Act/Rules/Policies), search, year filter, title/date/type/size, Download and Preview PDF, empty state with “Contact the office”.
- **Notices:** search, year filter, pagination; detail pages with attachments, share, Previous/Next; dedicated `interestRate` category; latest interest-rate notice at the top of the home strip; dismissible home popup (session flag); image notices.
- **Annual calendar:** BS month grid with the AD date beside each BS day, editable cooperative events, downloadable PDF and print view.
- **Rates pages:** overview plus Saving Deposit, Term Deposit and Loan pages, editable from the admin dashboard. An effective date is shown only when entered.
- **Services:** Saving, Term Deposit, Loan, Mobile Banking, Online Service and AML. Mobile/e-banking/webmail buttons render only when the URLs are configured in `site.config.ts`.

---

## Forms

- **Vendor enlistment** (`/vendor-enlistment` → `/api/vendors`): fully functional, validated, rate-limited and stored in Supabase (or `.data/` fallback). See the vendor section above.
- **Contact** (`/contact` → `/api/contact`) validates, rate-limits and saves messages to the private admin inbox. Resend notification is optional; set `RESEND_API_KEY` and `VENDOR_NOTIFY_FROM` to enable it.
- **Career** form opens a prefilled email draft; the visitor must send it there. CV files are not uploaded or attached automatically.
- **Newsletter and survey/grievance** forms still need their own backend integration before they can accept submissions.

---

## Accessibility and UX notes

- Skip-to-content link in the header
- Keyboard-accessible dropdown navigation and mobile drawer
- Whole-card links in Quick Tools, visible focus rings, semantic landmarks and table captions
- Correct heading order on every page and meaningful `alt` text
- Gallery lightbox supports keyboard navigation and Escape
- FAQ uses accessible disclosure buttons
- Form fields have associated labels, inline validation and error states
- Colour palette checked for readable contrast; dark mode follows the OS preference
- All animations respect `prefers-reduced-motion`

---

## Quality checks

```bash
npm run lint        # ESLint (no warnings/errors)
npm run typecheck   # tsc --noEmit
npm test            # vitest: EMI math + BS date conversion
```

### Link checker

`scripts/check-links.mjs` crawls same-origin links from a running site and exits non-zero if any page returns an error.

```bash
# terminal 1
npm run dev

# terminal 2
npm run check-links
# or against another base URL
CHECK_LINKS_BASE=http://localhost:3000 npm run check-links
```

Re-run it after adding pages or changing navigation, and as part of deployment.

---

## SEO

- Per-route `metadata` with title, description and canonical URL
- Open Graph and Twitter metadata in `app/layout.tsx`
- `schema.org` `FinancialService` JSON-LD with the cooperative's name, address and contact details
- `app/sitemap.ts` includes static routes, service pages, rates pages, team pages and notice detail pages
- `app/robots.ts` generates `robots.txt` and disallows `/admin` and `/api`

Set `NEXT_PUBLIC_SITE_URL` in production so canonical URLs and the sitemap use the live domain.

### Add the site to Google Search

1. Deploy the website to its final public domain.
2. Set `NEXT_PUBLIC_SITE_URL` to that exact domain, including `https://`.
3. Open [Google Search Console](https://search.google.com/search-console), add a **Domain** or **URL-prefix** property, and choose the HTML-tag verification method.
4. Copy only the `content="..."` verification code and set `GOOGLE_SITE_VERIFICATION` in the deployment environment.
5. Redeploy, then verify ownership in Search Console.
6. Submit `https://your-domain.example/sitemap.xml` under **Sitemaps**.
7. Use **URL Inspection** for the homepage and key public pages, then click **Request indexing**.

Google indexing is not immediate and usually takes several days or more.

---

## Final checklist — 8 tools

Run `npm run dev`, open http://localhost:3000 and verify each item. All eight are reachable from the **Quick Tools** section on the home page.

1. **EMI calculator** — `/tools/emi-calculator`
   - [ ] Move the amount, rate and term sliders; number inputs update too.
   - [ ] Toggle months ↔ years; the term label and value change correctly.
   - [ ] Add a start date; amortization dates shift.
   - [ ] Toggle reducing ↔ flat; EMI/interest/total and donut update.
   - [ ] Click a loan-type chip; the rate field fills and “Rate as of …” shows (or “Rate not published”).
   - [ ] Check monthly amortization and the yearly summary.
   - [ ] Switch language to Nepali and confirm Nepali digits/formatting.
   - [ ] Click Reset (fields restore), Export CSV (file downloads), Print (print dialog opens).
   - [ ] Confirm the exact disclaimer: “Indicative calculation only. Final terms are decided by the cooperative.”

2. **Forex** — `/tools/forex`
   - [ ] Page loads with the table (live NRB or clearly labelled saved snapshot with “Last updated”).
   - [ ] Search filters by currency name/code; empty search shows an empty state.
   - [ ] Pick a rate date; table/converter respond or show an error state.
   - [ ] Convert NPR → foreign and foreign → NPR; results are consistent.
   - [ ] Confirm “Source: Nepal Rastra Bank” is visible.
   - [ ] Stop the network (or block NRB) and reload: the saved snapshot appears, labelled as not live.

3. **Date converter** — `/tools/date-converter`
   - [ ] BS → AD: choose 2083 / 08 / 18 → 2026-12-04, weekday shown.
   - [ ] AD → BS: reverse the same date.
   - [ ] Today button fills today in both directions.
   - [ ] Toggle Nepali digits; month names and weekday render in Nepali.
   - [ ] Enter an out-of-range date (e.g. BS 2091) and confirm the clear out-of-range message.

4. **Important links** — `/important-links`
   - [ ] Four groups (Regulators, Federations, Government, Partners) render from `data/links.json`.
   - [ ] Search filters cards.
   - [ ] Each “Open” link opens in a new tab with `rel="noopener noreferrer"`.

5. **Downloads** — `/downloads`
   - [ ] Three tabs (Annual Reports, Forms, Act/Rules/Policies) switch correctly.
   - [ ] Search and year filter narrow the list.
   - [ ] Rows show title, date, type and size; Download and Preview work for real files.
   - [ ] An empty category shows “Contact the office”.

6. **Notices** — `/news/notices` and a detail page
   - [ ] Search, year filter and pagination work.
   - [ ] Open a notice detail: attachments, share (copy link) and Previous/Next work.
   - [ ] The `interestRate` category filter works; the latest interest-rate notice appears at the top of the home strip.
   - [ ] The home popup appears once and stays dismissed for the session.
   - [ ] Image notices display with alt text.

7. **Vendor enlistment** — `/vendor-enlistment` and `/admin/vendors`
   - [ ] Submitting an empty form shows required-field errors (incl. PAN/VAT, address, category, experience, 3 uploads).
   - [ ] Wrong file type or >5 MB is rejected with a clear message.
   - [ ] A valid submission with 3 PDF/JPG files returns a success reference.
   - [ ] Visit `/admin/vendors`, log in, and confirm the submission (and file downloads) appear.
   - [ ] If `SUPABASE_SERVICE_ROLE_KEY` is unset, confirm the record lands in `.data/vendors.json` and the form still succeeds.

8. **Annual calendar** — `/annual-calendar`
   - [ ] Switch BS months; each BS day shows its AD date beside it.
   - [ ] Events from `data/calendar.json` appear on the correct days.
   - [ ] Download PDF produces a file; Print opens a print view.
   - [ ] Nepali month names and weekday header render correctly.

Also spot-check `/rates`, `/rates/saving-deposit`, `/rates/term-deposit`, `/rates/loan`, `/about/loan-sub-committee`, `/about/head-office-team`, `/about/branch-office-team`, `/contact` and a bad URL (custom 404), then run `npm run check-links`.

---

## Pre-launch checklist

- [ ] Confirm office hours, hotline and map pin
- [ ] Verify the chairperson name, title, photo (`public/team/chair.jpeg`) and message in `data/chairman.json`
- [ ] Enter the official rate sheet in `data/rates.json` (with the BS effective date)
- [ ] Add verified notices, downloads (and files in `public/files/`), calendar events and links
- [ ] Refresh the `data/forex.json` snapshot, or confirm the live NRB feed is reachable in production
- [ ] Configure digital service URLs in `site.config.ts` (mobile banking, e-banking, webmail)
- [ ] Apply `supabase/schema.sql`, set `SUPABASE_SERVICE_ROLE_KEY`, set a strong `VENDOR_ADMIN_PASSWORD` and `VENDOR_ADMIN_SESSION_SECRET`
- [ ] Review uploaded cooperative photos and the official logo/favicons
- [ ] Connect newsletter and survey/grievance forms to a backend and add a privacy policy
- [ ] Review English and Nepali copy for accuracy and tone
- [ ] Set `NEXT_PUBLIC_SITE_URL`
- [ ] Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run check-links`
- [ ] Deploy

---

## Brand palette

| Token | Value |
| --- | --- |
| Primary teal-blue | `#0E5A7A` |
| Primary hover | `#0A4660` |
| Primary tint | `#E6F2F7` |
| Secondary green | `#2E9E6B` |
| Green tint | `#E8F6EF` |
| Gold accent | `#F2B01E` |
| Gold hover | `#D99A0B` |
| Page background | `#FFFFFF` / `#F5F9FB` |
| Headings | `#0F2433` |
| Body text | `#475A68` |
| Footer | `#0A2230` |

Hero overlay: `linear-gradient(135deg, rgba(14,90,122,.92), rgba(46,158,107,.75))`.

Fonts: **Poppins** for Latin text and **Noto Sans Devanagari** for Nepali, loaded with `next/font/google` and exposed through CSS variables.

---

## Registration and affiliation

- **Name:** Narmada Saving and Credit Co-operative Ltd.
- **Nepali name:** नर्मदा बचत तथा ऋण सहकारी संस्था लि.
- **Address:** Bharatpur-15, Mangalpur, Chitwan, Nepal
- **Phone:** +977-9747462626
- **Email:** narmadasaving1@gmail.com
- **Established:** 2069 B.S.
- **Registration No.:** 1041/069/070
- **PAN:** 601355888
- **NEFSCUN Member No.:** 2197
- **NEFSCUN S.N.:** 233, 32nd AGM Representative List
- **NEFSCUN website:** https://www.nefscun.org.np

© 2026 Narmada Saving and Credit Co-operative Ltd.
