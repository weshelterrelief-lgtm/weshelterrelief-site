/* =====================================================================
   WeShelter Relief · site-config.js
   ---------------------------------------------------------------------
   This is the ONLY file you need to edit to put real data on the site.

   Rules
   - Leave a value as null (or an empty list []) until you have the real
     figure. Anything null or empty is hidden automatically: a counter, a
     progress bar, a log row, a cost item, a photo, a social link.
   - Never type a made-up number, name or photo here. Every figure on the
     site should be one you can show proof for.
   - Text that appears in both languages is written as { en: "...", ar: "..." }.
   - Dates are written as "YYYY-MM-DD" (a day) or "YYYY-MM" (a month).
   - Amounts are plain numbers in pounds (GBP), with no £ sign: 1250, not "£1,250".
   - Image and video links can be files you upload into /assets/media/
     (for example "/assets/media/hero-dec-2026.jpg") or full https:// links.
   - After you save, reload the page. If the page goes blank, a comma or a
     quote mark is missing: open the browser console to see the line.
   ===================================================================== */

window.SITE_CONFIG = {

  /* ---------------------------------------------------------------
     0. SAMPLE MODE  ← switch this to false before launch
     ---------------------------------------------------------------
     true: every empty value below is filled from window.SITE_SAMPLE
     (at the bottom of this file) so the design can be previewed with
     all sections showing. Every page then shows a "Sample data, not
     real figures" banner, and every sample row, figure and name is
     tagged "Sample".
     false: the sample block is ignored completely. Only the real
     values below are used, and anything still empty is hidden.
     Your own real values always win over sample values.
     The sample block has been removed now that the site uses real data,
     so leave this false.                                              */
  sampleMode: false,

  /* ---------------------------------------------------------------
     1. Site basics
     --------------------------------------------------------------- */
  site: {
    url: "https://weshelterrelief.org",
    email: "info@weshelterrelief.org",
    defaultLanguage: "en"            // "en" or "ar" for first-time visitors
  },

  /* ---------------------------------------------------------------
     1b. Direct contact
     ---------------------------------------------------------------
     Used by the field verification card, the partnership card, the
     footer, the contact bar and the floating WhatsApp button.         */
  contact: {
    /* The field team's official WhatsApp number and its wa.me link
       (digits only). The number itself is never shown on the page; every
       WhatsApp button opens this chat. Empty list = all WhatsApp buttons
       hidden. */
    whatsapp: [
      { url: "https://wa.me/970597286383" }
    ],
    /* Pre-filled message for the WhatsApp link, in the visitor's language. */
    whatsappMessage: {
      en: "Hello WeShelter Relief team, I would like to connect regarding field verification and support.",
      ar: "مرحباً فريق WeShelter Relief، أودّ التواصل بخصوص التحقق الميداني والدعم."
    }
  },


  /* ---------------------------------------------------------------
     2. Chuffed checkout (the only place donations are taken)
     ---------------------------------------------------------------
     donationFormUrl: the link to your campaign's Website Donation Form.
       Turn it on in Chuffed: Campaign Editor → Duration (ongoing
       campaign) → Website Donation Form. Set its return URL to
       https://weshelterrelief.org/thank-you/
     campaignUrl: your public Chuffed campaign page. Used when
       donationFormUrl is empty.
     */
  chuffed: {
    donationFormUrl: null,
    campaignUrl: "https://chuffed.org/project/weshelter-relief",
    /* Chuffed's own payment page for the campaign. "Continue to secure
       checkout" opens it in one click, in a new tab, with ?amount= and
       &recurring=once|monthly added. Chuffed does not document reading
       those, so the amount is also copied for the donor to paste.
       Empty = donationFormUrl, then campaignUrl, is used. */
    paymentUrl: "https://chuffed.org/pay/campaign/019cb7f0-fc34-7b72-86c9-20cf3638e930",
    monthlyEnabled: true,            // One-time | Monthly toggle (decision 5)
    paymentMarks: {                  // show a mark only if that method is on in Chuffed
      visa: true,
      mastercard: true,
      applePay: true,
      googlePay: true
    },
    /* Optional: official acceptance-mark images from each brand's own
       brand-resources page, saved in /assets/img/pay/. Leave null to show
       the plain text marks.  e.g. visa: "/assets/img/pay/visa.svg"      */
    paymentMarkImages: { visa: null, mastercard: null, applePay: null, googlePay: null }
  },

  /* ---------------------------------------------------------------
     3. Zakat (decision 6)
     ---------------------------------------------------------------
     enabled: false → the site says "We are not able to take Zakat yet.
       Sadaqah is welcome." and hides the Give Zakat button.
     enabled: true → needs a SECOND Chuffed campaign used only for Zakat.
       Put its links below. Fill method, eligibility and the other
       fields before switching it on.                                    */
  zakat: {
    enabled: false,
    donationFormUrl: null,
    campaignUrl: null,
    method: null,                    // { en: "Sheikh ... / the ... method", ar: "..." }
    eligibility: null,               // { en: "the eight categories in Surah At-Tawbah 9:60", ar: "..." }
    assessment: null,                // { en: "how the field team checks each family", ar: "..." }
    noAdminShare: null,              // true only if no share of Zakat pays running or transfer costs
    costsCoveredBy: null,            // if noAdminShare is false: { en: "how those costs are covered", ar: "..." }
    distributeWithinWeeks: null      // e.g. 4
  },

  /* ---------------------------------------------------------------
     4. Amounts and currency (decision 3)
     ---------------------------------------------------------------
     The USD/EUR estimate row is no longer shown in the donation card.
     These settings are kept in case it is brought back.
     Chuffed charges in GBP. USD and EUR are shown as "about" amounts
     only. With fx.live true, the site fetches a daily rate from the
     Frankfurter service (European Central Bank rates, no cookies).
     If that fails, it uses usdPerGbp / eurPerGbp below. If both are
     missing, the USD and EUR buttons are hidden.

     tiers: the four preset amounts. "project" picks the impact line.
     impact: leave null to use the general line built into the site
     ("Helps pay for ..."). When you have real field prices, write
     the exact line, for example:
       { en: "Brings 4,000 litres of filtered drinking water to 20 families in Al-Mawasi.",
         ar: "يوصل 4000 لتر من مياه الشرب المفلترة إلى 20 عائلة في المواصي." }       */
  amounts: {
    tiers: [
      { amount: 20,  project: "tentNew",  impact: { en: "Toward a winter tent for a displaced family.", ar: "سهم في خيمة شتوية لعائلة نازحة." } },
      { amount: 50,  project: "tentNew",  impact: { en: "One sixth of a winter tent, or clean water for families.", ar: "سدس خيمة شتوية أو مياه نظيفة للعائلات." } },
      { amount: 75,  project: "baskets",  impact: { en: "A food and warmth basket for one family.", ar: "سلة غذاء ودفء لعائلة واحدة." } },
      { amount: 150, project: "tentNew",  impact: { en: "Half of a winter tent for a displaced family.", ar: "نصف خيمة شتوية لعائلة نازحة." } },
      { amount: 300, project: "tentNew",  impact: { en: "A complete waterproof winter tent for one family.", ar: "خيمة شتوية عازلة كاملة لعائلة واحدة." } }
    ],
    defaultTierIndex: 4,             // which tier is picked when the page opens (0 = first): £300
    minCustomAmount: 1,
    fx: {
      live: true,
      liveUrl: "https://api.frankfurter.app/latest?from=GBP&to=USD,EUR",
      usdPerGbp: null,               // backup rate, e.g. 1.27
      eurPerGbp: null,               // backup rate, e.g. 1.18
      ratesAsOf: null                // "YYYY-MM-DD" for the backup rates
    }
  },

  /* ---------------------------------------------------------------
     5. Impact counters (Forest Teal band)
     ---------------------------------------------------------------
     Each figure must come from the field log. A null counter is hidden;
     if all four are null the whole band is hidden.
     familiesAtLeast: true shows the families figure as "450+".         */
  impact: {
    updatedAsOf: "2026-12",          // "YYYY-MM": shown as "through December 2026"
    families: 450,
    familiesAtLeast: true,
    shelters: 85,                    // tents and shelters weatherproofed or installed
    litres: 180000,
    baskets: 380                     // family food and winter relief baskets
  },

  /* ---------------------------------------------------------------
     6. Project cards
     ---------------------------------------------------------------
     raised / target: the team's own figures for this project, in GBP.
     The progress bar and percentage show when both are filled; the
     percentage is worked out from them (2,220 of 6,000 = 37%).
     lastDelivery shows only when both date and area are filled.
     image: { src: "/assets/media/tents-dec.jpg",
              alt: { en: "...", ar: "..." },
              caption: { en: "Place · Month Year · Photo by our field team", ar: "..." } }  */
  /* status: "urgent", "active" or null (badge on the photo).
     camp: the main camp or area for the project tag, { en, ar }.
     items: exactly what one delivery contains, { en, ar }.
     The percentage badge is worked out from raised and target.
     image.src: the field photo in /images/. If the file is missing, the
     card shows a plain teal frame with the project icon.                           */
  projects: {
    tents: {
      status: "urgent",
      raised: 2220, target: 6000, asOf: "2026-12",
      camp: { en: "Al-Shati and Al-Mawasi", ar: "الشاطئ والمواصي" },
      lastDelivery: { date: "2026-12-27", area: { en: "Al-Mawasi and Al-Shati", ar: "المواصي والشاطئ" } },
      image: { src: "images/shelter-project.jpg", alt: { en: "Winter tents in a displacement camp in Gaza", ar: "خيام شتوية في أحد مخيمات النزوح في غزة" } }
    },
    water: {
      status: "active",
      raised: 1760, target: 4000, asOf: "2026-12",
      camp: { en: "Deir al-Balah", ar: "دير البلح" },
      lastDelivery: { date: "2026-12-25", area: { en: "Deir al-Balah", ar: "دير البلح" } },
      image: { src: "images/water-project.jpg", alt: { en: "A drinking-water delivery in Deir al-Balah", ar: "توزيع مياه شرب في دير البلح" } }
    },
    baskets: {
      status: "active",
      raised: 1550, target: 5000, asOf: "2026-12",
      camp: { en: "Nuseirat", ar: "النصيرات" },
      lastDelivery: { date: "2026-12-23", area: { en: "Nuseirat", ar: "النصيرات" } },
      image: { src: "images/food-project.jpg", alt: { en: "Family relief baskets in Nuseirat", ar: "سلال إغاثة للعائلات في النصيرات" } }
    }
  },

  /* ---------------------------------------------------------------
     7. Hero photo
     ---------------------------------------------------------------
     Real field photo only. Without one, a plain frame reads
     "Field photo to come" with the caption under it.
     hero: { src: "/assets/media/hero.jpg",
             alt: { en: "...", ar: "..." },
             place: { en: "Al-Mawasi camp, Khan Younis", ar: "مخيم المواصي، خان يونس" },
             date: "2026-12" }                                           */
  media: {
    hero: {
      src: "assets/img/hero-shati.webp",
      alt: { en: "Winter tents standing in floodwater in Al-Shati Camp, Gaza City", ar: "خيام شتوية تحاصرها مياه الأمطار في مخيم الشاطئ بمدينة غزة" },
      place: { en: "Al-Shati Camp, Gaza City", ar: "مخيم الشاطئ، مدينة غزة" },
      date: "2026-12"
    },
    banner: {                        // full-width photo behind the "Donate today" banner
      src: "assets/img/banner-boy-tent.webp",
      alt: { en: "A boy secures his family’s tent in a displacement camp in Gaza", ar: "طفل يثبّت خيمة عائلته في أحد مخيمات النزوح في غزة" }
    }
  },

  /* ---------------------------------------------------------------
     8. How your money reaches Gaza
     ---------------------------------------------------------------
     Not shown on the home page at the moment. Kept here for the
     policy pages and for later use.                                   */
  moneyFlow: {
    coordinatorAccount: null,        // { en: "a bank account kept only for WeShelter money", ar: "حساب بنكي مخصّص لأموال المبادرة فقط" }
    transferMethod: null             // { en: "...", ar: "..." }
  },
  costs: {
    cardFee: null,                   // text, e.g. "2–3%" (Chuffed's Shared fee model)
    transferToGaza: null,            // text, e.g. "4%"
    cashWithdrawal: null,            // text, e.g. "8%"
    noSalaries: null,                // true only if nobody on the team is paid from donations
    directSharePct: null             // share of each pound that reaches field supplies, after all fees, e.g. 88
  },

  /* ---------------------------------------------------------------
     9. The people behind WeShelter (decision 8)
     ---------------------------------------------------------------
     The home page shows three team cards whose text is in
     assets/js/i18n.js. coordinator.legalName, when filled, is named in
     the footer disclaimer.
     gender: "m" or "f" (picks the right Arabic wording).
     photo: link to a real portrait (square works best). Empty = initials badge.
     video: link to a short intro video (opens in a new tab).            */
  team: {
    fieldLead: {
      name: null,                    // { en: "Ahmad ...", ar: "أحمد ..." }
      gender: "m",
      area: null,                    // { en: "Khan Younis", ar: "خان يونس" }
      volunteers: null,              // number of volunteers in the team
      quote: null,                   // { en: "...", ar: "..." } in the field lead's own words
      photo: null,
      video: null
    },
    coordinator: {
      legalName: null,               // { en: "Full legal name", ar: "الاسم الكامل" } — the name on the bank account
      gender: "m",
      city: null,                    // { en: "London", ar: "لندن" }
      photo: null,
      video: null
    }
  },

  /* ---------------------------------------------------------------
     10. Institutional partnerships and major grants
     --------------------------------------------------------------- */
  partnerships: {
    majorGiftFrom: null              // GBP amount, e.g. 1000. Empty = "planning a large gift"
  },

  /* ---------------------------------------------------------------
     11. Field verification list
     ---------------------------------------------------------------
     One entry per delivery, newest first, in the order written here.
     The first 5 are shown; more adds a "Show all" button. While the list
     is empty, the section and its menu link are hidden.
     project: "tents", "water" or "baskets".
     videoUrl: a YouTube, Vimeo or .mp4 link. It plays in a window on the
       page. Leave null and the row shows no "Watch video" button.
     photo: optional thumbnail for the footer's "Latest field deliveries".
     Example entry:
     // { area: { en: "Al-Shati Camp", ar: "مخيم الشاطئ" }, project: "tents",
     //   items: { en: "...", ar: "..." }, families: 40,
     //   videoUrl: "https://www.youtube.com/watch?v=...", photo: null },  */
  distributionLog: [
    { area: { en: "Al-Mawasi, Khan Younis", ar: "المواصي، خان يونس" }, project: "tents", items: { en: "24 waterproof tents, 48 heavy tarps and 24 ground mats", ar: "24 خيمة مقاومة للماء و48 شادرًا متينًا و24 عازلًا أرضيًا" }, families: 24, videoUrl: null },
    { area: { en: "Deir al-Balah", ar: "دير البلح" }, project: "water", items: { en: "2 tankers, 20,000 litres of filtered drinking water", ar: "صهريجان، 20000 لتر من مياه الشرب المفلترة" }, families: 96, videoUrl: null },
    { area: { en: "Nuseirat", ar: "النصيرات" }, project: "baskets", items: { en: "60 relief baskets with food, a hygiene kit and a blanket", ar: "60 سلة إغاثية فيها غذاء وحقيبة نظافة وبطانية" }, families: 60, videoUrl: null },
    { area: { en: "Deir al-Balah", ar: "دير البلح" }, project: "water", items: { en: "1 tanker, 10,000 litres of filtered drinking water", ar: "صهريج واحد، 10000 لتر من مياه الشرب المفلترة" }, families: 50, videoUrl: null },
    { area: { en: "Nuseirat", ar: "النصيرات" }, project: "baskets", items: { en: "45 family relief baskets", ar: "45 سلة إغاثية للعائلات" }, families: 45, videoUrl: null }
  ],

  /* ---------------------------------------------------------------
     13. Policy pages
     --------------------------------------------------------------- */
  policies: {
    lastUpdated: "2026-12-28",       // "YYYY-MM-DD"
    refundWindowDays: null,          // e.g. 14 — agree it with Chuffed support first
    icoRegistration: null            // ICO registration number, if the coordinator holds one
  },

  /* ---------------------------------------------------------------
     14. Social links (full https:// links). Empty ones are hidden.
     --------------------------------------------------------------- */
  social: {
    instagram: { url: "https://www.instagram.com/weshelterrelief", handle: "@weshelterrelief" },
    tiktok:    { url: "https://www.tiktok.com/@weshelterrelief", handle: "@weshelterrelief" },
    x:         { url: "https://x.com/weshelterrelief", handle: "@weshelterrelief" },
    threads:   { url: "https://www.threads.net/@weshelterrelief", handle: "@weshelterrelief" },
    youtube:   { url: "https://www.youtube.com/@WeShelterRelief", handle: "@WeShelterRelief" }
  }
};
