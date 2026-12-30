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
| `chuffed.campaignUrl` | Set to the live campaign. If both Chuffed links were ever emptied, Donate buttons would show the email instead. |
| `contact.whatsapp`, `contact.whatsappMessage` | The one official field-team number and the pre-filled message. The number is never shown on the page; every WhatsApp button opens the chat. They feed the verification card, the partnership card, the contact bar, the footer, the FAQ and the floating WhatsApp button. |
| `social` | Instagram, TikTok, X, Threads and YouTube links with their handles. Empty ones are hidden. |
| `projects.<name>.raised` and `target` | Keep these current. The progress bar and percentage on each project card show only when both are filled. |
| `distributionLog[].videoUrl` | Each field verification row shows "Watch video" only when it has a link. |
| `images/shelter-project.jpg`, `water-project.jpg`, `food-project.jpg` | The project card photos. Replace a file with the same name to change a photo. The shelter photo is cropped so its title banner does not show. |
| `team.coordinator.legalName` | Optional. When filled, it is named in the footer disclaimer and on the Privacy page. |
| `policies.refundWindowDays` | Shown on the Refunds page. Agree the window with Chuffed support first. |
| `impact`, `projects`, `distributionLog` | Only figures you can show proof for. Update the date in `impact.updatedAsOf` each time. |

### The Chuffed checkout

- `chuffed.campaignUrl` is `https://chuffed.org/project/weshelter-relief`. Every Donate button leads to it.
- "Continue to secure checkout" opens `chuffed.paymentUrl` (Chuffed's payment page for the campaign)
  in one click, in a new tab, with `?amount=` and `&recurring=once|monthly` added, and copies the amount.
  There is no window in between. Chuffed refuses to load its pages inside other sites (tested Dec 30).
  Every other Donate button scrolls to the amount selector.
- Chuffed has no documented way to pass the amount in the link, so it may ignore the two additions and
  donors may need to type (or paste) the amount again. A Website Donation Form link, if you turn one on in Chuffed, can go in
  `chuffed.donationFormUrl` and is used instead of the campaign page.
- The amount buttons (£20, £50, £75, £150, £300, with £300 selected) and their impact lines are in
  `amounts.tiers`. PayPal is off.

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
8. **Footer:** contact bar (location, email, field verification, WhatsApp), quick links, "Follow and
   Verify Our Field Work" (the five social links), and the Field updates box with the WhatsApp numbers and
   social icons. The long legal disclaimer was removed on Dec 30; the short
   "Independent initiative, not a registered charity" line stays, and the FAQ still explains the status. The Zakat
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
