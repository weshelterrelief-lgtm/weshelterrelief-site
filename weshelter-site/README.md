# WeShelter Relief website (weshelterrelief.org)

A static, bilingual (English and Arabic) website. No build step, no server code, no database.
Every real figure, name, photo and link lives in **one file: `site-config.js`**.


```
index.html            Landing page
thank-you/            Return page after a Chuffed donation
privacy/ terms/ refunds/ zakat/   Policy pages (English and Arabic on each page)
404.html              Not-found page
site-config.js        ← the only file you edit for real data
assets/js/i18n.js     All interface wording in English and Arabic
assets/css/site.css   Styles (brand colours at the top)
assets/fonts/         Self-hosted fonts (Plus Jakarta Sans, Inter, Cairo, Readex Pro, SIL OFL)
assets/img/           Logos (header, reversed footer logo), favicon, social preview image
assets/media/         Put real field photos and videos here
_headers              Security headers for Cloudflare Pages
vercel.json           Security headers and redirects for Vercel
```

## 0. Live data

`site-config.js` now holds the team's own field figures (December 2026) and `sampleMode` is `false`.
The earlier sample block has been removed, so no "Sample" banner or tags appear anywhere. Anything you
have not filled stays hidden.

## 1. Editing the config

Open `site-config.js` in any text editor. Each section has notes above it.

- **Leave a value as `null` until you have the real figure.** Empty values are hidden automatically:
  counters, progress bars, log rows, cost items, photos, social links, the distribution log section
  and its menu link, and the "dated video" and "transfers logged" trust items.
- Text shown in both languages is written as `{ en: "...", ar: "..." }`.
- Dates are `"YYYY-MM-DD"` or `"YYYY-MM"`. Amounts are plain numbers in pounds: `1250`.
- After saving, reload the page. If a section goes blank, a comma or quote mark is missing.

### What to fill before launch

| Setting | Why |
|---|---|
| `chuffed.donationFormUrl` (or `campaignUrl`) | Until one is set, Donate buttons say "Online donations open soon" and show the email. |
| `contact.whatsappUrl` | A wa.me link. Until it is set, the WhatsApp button and the WhatsApp line in the FAQ stay hidden. |
| `projects.<name>.raised` and `target` | Keep these current. The progress bar and percentage on each project card show only when both are filled. |
| `distributionLog[].videoUrl` | Each field verification row shows "Watch video" only when it has a link. |
| `assets/img/project-tents.jpg`, `project-water.jpg`, `project-baskets.jpg` | Drop real field photos in with these exact names and they appear on the project cards. Until then each card shows a plain teal frame. |
| `team.coordinator.legalName` | Optional. When filled, it is named in the footer disclaimer and on the Privacy page. |
| `policies.refundWindowDays` | Shown on the Refunds page. Agree the window with Chuffed support first. |
| `impact`, `projects`, `distributionLog` | Only figures you can show proof for. Update the date in `impact.updatedAsOf` each time. |

### The Chuffed checkout

1. In Chuffed's Campaign Editor, make the campaign **ongoing** (Duration section) and switch on the
   **Website Donation Form**. Add the logo and brand colours there.
2. Set the form's **return URL** to `https://weshelterrelief.org/thank-you/`.
3. Paste the form's link into `chuffed.donationFormUrl`.
4. `chuffed.openInModal` is `false`, so Chuffed opens in a new tab after the site shows the chosen
   amount. Chuffed's help pages describe the form as a link and say nothing about loading it inside
   another site, so only switch this to `true` after you have tested that the form loads and a test
   payment completes inside the on-page window. The "Open in a new tab" link always stays as a backup.
5. Chuffed's help pages describe no way to pass an amount in the link, so the site shows the amount
   and frequency clearly and asks donors to enter it on Chuffed. If you find a supported way, it can be added.
6. Only payment marks that are switched on in `chuffed.paymentMarks` are shown. PayPal is off.

### Zakat

`zakat.enabled` is `false`: Zakat is not on the home page or in the menu, and the Zakat policy link is
hidden from the footer. The /zakat/ page still exists for anyone who has the link.
To open Zakat later: create a second Chuffed campaign used only for Zakat, fill `zakat.donationFormUrl`,
`method`, `eligibility`, `assessment`, `noAdminShare` (or `costsCoveredBy`) and `distributeWithinWeeks`,
then set `enabled: true`. The footer link and policy page update by themselves.

### Currency

Chuffed charges in GBP. The USD/EUR estimate row has been taken out of the donation card, and the site
makes no exchange-rate requests (`connect-src` is `'self'` only). The `amounts.fx` settings are kept in
the config in case it is brought back. Video windows are allowed for
youtube-nocookie.com and player.vimeo.com in `frame-src`; add another host there if you use one.

### Page layout and the settings behind each part

1. **Full-bleed hero with donation card:** `media.hero` (the Al-Shati Camp photo, place and month for the
   caption), `amounts.tiers`, `chuffed.*`. The heading is `hero.lines` in `i18n.js`; the `|` marks
   where each of the three desktop lines breaks.
2. **From your support to direct impact:** three urgent-need cards, the four-step field methodology and
   the logo hub. Wording is in `assets/js/i18n.js` (keys starting `hub.`).
3. **Impact counters:** `impact` (`familiesAtLeast: true` shows "450+"), dated by `impact.updatedAsOf`.
4. **Urgent relief projects:** `projects.<name>.status`, `camp`, `lastDelivery`, `image`, and
   `raised`/`target` for the coral progress bar. The percentage is worked out from those two amounts. Card text is in `i18n.js` (`projects.` keys).
5. **Field verification:** `distributionLog` rows (project, area, items, families, optional `videoUrl`).
   The first 5 show; more adds a "Show all" button. The footer's "Latest field deliveries" uses the first 3.
6. **Team:** three role cards. Wording is in `i18n.js` (`team.t1` to `team.t3`).
7. **Banner, partnerships and FAQ:** `media.banner` (the team's photo of a boy fixing a tent) and the
   banner text in `i18n.js`; `contact.whatsappUrl` and
   `partnerships.majorGiftFrom` for the partnership card; five FAQ answers in `i18n.js` (`faq.` keys).
   Payment details (Stripe, Chuffed, GBP, the optional tip) appear only in the FAQ and the footer disclaimer.
8. **Footer:** contact bar, links, "Our projects and areas of work" (links to the three project cards
   and the partnership card), and the full disclaimer. The Zakat
   policy link shows only when `zakat.enabled` is `true`.

### Payment marks

The donation box shows plain text marks (Visa, Mastercard, Apple Pay, Google Pay). To use the official
acceptance marks, download them from each brand's own brand-resources page, save them in
`assets/img/pay/`, and set their paths in `chuffed.paymentMarkImages`.

### Photos and video

Real field media only. Upload into `assets/media/` and point to it from the config, or use full
`https://` links. Paths that start with `assets/` (like `assets/img/hero-shati.webp`) also work. The hero
photo is 1170 px wide; a wider original (about 2000 px) would look sharper on large screens.

## 2. Previewing on your computer

Any static server works, for example: `npx serve .` inside this folder, then open the address it prints.
Add `?lang=ar` to a page address to open it in Arabic.

## 3. Deploying

### Cloudflare Pages
1. Create a Pages project ("Upload assets" or connect a Git repository containing this folder).
2. Build command: none. Output directory: `/` (this folder).
3. Add the custom domain `weshelterrelief.org`.
4. For `weshelterrelief.com`: add it to Cloudflare and create a Redirect Rule (or Bulk Redirect) to
   `https://weshelterrelief.org` with status **301**, keeping the path.
`_headers` is applied automatically.

### Vercel
1. Import the folder or repository. Framework preset: "Other". No build command. Output directory: `.`
2. Add `weshelterrelief.org`, `www.weshelterrelief.org`, `weshelterrelief.com` and `www.weshelterrelief.com`
   as domains. `vercel.json` sends the `.com` and `www` hosts to `https://weshelterrelief.org` with a 301.

## 4. Before going live, check

- Every sentence on the Privacy, Terms, Refunds and Zakat pages is true for how you actually work
  (for example the two-step sign-in and "only the coordinator sees donor details" lines on the Privacy page).
  A UK adviser should read the Privacy and Terms pages.
- Whether the coordinator needs to pay the ICO data protection fee (add the number in `policies.icoRegistration`).
- Ask support@chuffed.org in writing that the campaign fits Chuffed's Acceptable Use Policy, and how
  campaign-requested refunds work.
- The Chuffed and Stripe privacy links on the Privacy page still open the right pages.
- A real £1 test donation goes through end to end and returns to `/thank-you/`.
- If UK income goes over £5,000 a year, get advice on Charity Commission registration.

## Words the site never uses

registered, charity number, NGO, partner (for Chuffed or the coordinator), Gift Aid (except to say it does
not apply), tax-deductible, official, accredited. The home page makes no fee or percentage claims.
