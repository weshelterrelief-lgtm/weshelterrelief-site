/* WeShelter Relief · shared helpers, language switch, header and footer.
   Loaded on every page after site-config.js and i18n.js. */
(function () {
  "use strict";

  var REAL = window.SITE_CONFIG || {};
  var SAMPLE_ON = REAL.sampleMode === true && !!window.SITE_SAMPLE;
  var samplePaths = [];
  function blank(v) {
    if (v === null || v === undefined) return true;
    if (typeof v === "string") return v.trim() === "";
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === "object" && ("en" in v || "ar" in v) && !("src" in v)) return blank(v.en) && blank(v.ar);
    if (typeof v === "object" && "src" in v) return blank(v.src) && blank(v.caption) && blank(v.place);
    return false;
  }
  function plainObj(v) { return v && typeof v === "object" && !Array.isArray(v) && !("en" in v || "ar" in v) && !("src" in v); }
  function fill(real, sample, path) {
    if (sample === undefined) return real;
    if (blank(real)) { if (!blank(sample)) { samplePaths.push(path); return sample; } return real; }
    if (plainObj(real) && plainObj(sample)) {
      var out = {};
      Object.keys(real).forEach(function (k) { out[k] = real[k]; });
      Object.keys(sample).forEach(function (k) { out[k] = fill(real[k], sample[k], path ? path + "." + k : k); });
      return out;
    }
    return real;
  }
  var CFG = SAMPLE_ON ? fill(REAL, window.SITE_SAMPLE, "") : REAL;
  function isSample(path) {
    if (!SAMPLE_ON) return false;
    for (var i = 0; i < samplePaths.length; i++) {
      var sp = samplePaths[i];
      if (sp === path || path.indexOf(sp + ".") === 0 || sp.indexOf(path + ".") === 0) return true;
    }
    return false;
  }
  if (SAMPLE_ON && window.console) console.warn("WeShelter Relief: sampleMode is ON in site-config.js. The page is showing SAMPLE data, not real figures. Set sampleMode: false before launch.");
  var DICT = window.WS_I18N || { en: {}, ar: {} };
  var LANG_KEY = "ws_lang";

  /* ---------- value helpers ---------- */
  function get(path, obj) {
    var cur = obj || CFG;
    var parts = String(path).split(".");
    for (var i = 0; i < parts.length; i++) {
      if (cur === null || cur === undefined) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }
  function isEmpty(v) {
    if (v === null || v === undefined || v === false) return true;
    if (typeof v === "string") return v.trim() === "";
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === "number") return !isFinite(v);
    if (typeof v === "object") {
      if ("en" in v || "ar" in v) return isEmpty(v.en) && isEmpty(v.ar);
      if ("src" in v) return isEmpty(v.src);
    }
    return false;
  }
  function has(v) { return !isEmpty(v); }
  function num(v) { return typeof v === "number" && isFinite(v) ? v : (typeof v === "string" && v.trim() !== "" && isFinite(+v) ? +v : null); }

  /* ---------- language ---------- */
  function readLang() {
    var q = null;
    try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    if (q === "ar" || q === "en") return q;
    var s = null;
    try { s = localStorage.getItem(LANG_KEY); } catch (e) {}
    if (s === "ar" || s === "en") return s;
    var d = get("site.defaultLanguage");
    return d === "ar" ? "ar" : "en";
  }
  var lang = readLang();

  function loc(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "string" || typeof v === "number") return String(v);
    if (typeof v === "object") return v[lang] || v.en || v.ar || "";
    return "";
  }
  function t(key, vars, gender) {
    var d = DICT[lang] || {};
    var s;
    if (gender && d[key + "." + gender] !== undefined) s = d[key + "." + gender];
    else if (d[key] !== undefined) s = d[key];
    else if (gender && d[key + ".m"] !== undefined) s = d[key + ".m"];
    else s = (DICT.en && DICT.en[key]) !== undefined ? DICT.en[key] : key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined && vars[k] !== null ? vars[k] : m; });
    }
    return s;
  }

  /* ---------- formatting (Western digits in both languages) ---------- */
  var NUM = new Intl.NumberFormat("en-GB");
  function fmtNum(n) { return NUM.format(n); }
  function fmtMoney(n) {
    var opts = { maximumFractionDigits: n % 1 === 0 ? 0 : 2, minimumFractionDigits: n % 1 === 0 ? 0 : 2 };
    return new Intl.NumberFormat("en-GB", opts).format(n);
  }
  function parseDate(s) {
    if (!s || typeof s !== "string") return null;
    var m = s.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (!m) return null;
    return { d: new Date(Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 1)), day: !!m[3] };
  }
  function fmtDate(s) {
    var p = parseDate(s);
    if (!p) return s || "";
    var locale = lang === "ar" ? "ar-u-nu-latn" : "en-GB";
    var opts = p.day ? { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }
                     : { month: "long", year: "numeric", timeZone: "UTC" };
    if (lang === "ar" && p.day) opts.month = "long";
    return new Intl.DateTimeFormat(locale, opts).format(p.d);
  }

  /* ---------- small DOM helpers ---------- */
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") n.className = v;
        else if (k === "text") n.textContent = v;
        else if (k === "html") n.innerHTML = v;
        else n.setAttribute(k, v === true ? "" : v);
      }
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }
  function safeUrl(u) {
    if (!u || typeof u !== "string") return null;
    u = u.trim();
    if (/^https:\/\//i.test(u) || /^\/(?!\/)/.test(u)) return u;
    if (/^(assets|images)\/[A-Za-z0-9._\/-]+$/.test(u) && u.indexOf("..") < 0) return root() + u;
    return null;
  }
  function root() {
    return document.documentElement.getAttribute("data-root") || "/";
  }
  function icon(name) {
    var paths = {
      pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
      video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
      lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
      receipt: '<path d="M6 3h12v18l-2.5-1.5L13 21l-2.5-1.5L8 21l-2-1.5z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
      tent: '<path d="M3 20L12 4l9 16z"/><path d="M12 4v16M9 20l3-6 3 6"/>',
      drop: '<path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z"/>',
      basket: '<path d="M4 10h16l-1.6 9a2 2 0 0 1-2 1.6H7.6a2 2 0 0 1-2-1.6z"/><path d="M8 10l3-6M16 10l-3-6M9.5 14v3M14.5 14v3"/>',
      family: '<circle cx="8" cy="7" r="2.6"/><circle cx="16.5" cy="8.5" r="2"/><path d="M3.5 20v-2.5A4.5 4.5 0 0 1 8 13a4.5 4.5 0 0 1 4.5 4.5V20M13.5 20v-2a3 3 0 0 1 6 0v2"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5L12 13l8.5-6.5"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      close: '<path d="M6 6l12 12M18 6L6 18"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
      check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      shield: '<path d="M12 3l7 3v5c0 5-3.2 8.6-7 10-3.8-1.4-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
      play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
      chevron: '<path d="M6 9l6 6 6-6"/>',
      heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
      chat: '<path d="M4 19.5l1.4-4A7.5 7.5 0 1 1 9 19z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z"/>',
      hand: '<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V10m0-4V4.5a1.5 1.5 0 0 1 3 0V10m0-4.5a1.5 1.5 0 0 1 3 0V11m0-3a1.5 1.5 0 0 1 3 0v5.5A7.5 7.5 0 0 1 11.5 21h-.6a6 6 0 0 1-4.6-2.2L3.5 15.4a1.6 1.6 0 0 1 2.3-2.2L7 14.5"/>',
      up: '<path d="M12 19V5M6 11l6-6 6 6"/>'
    };
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    s.setAttribute("class", "icon icon-" + name);
    s.innerHTML = paths[name] || "";
    return s;
  }

  /* ---------- apply language to static markup ---------- */
  function applyStatic() {
    var html = document.documentElement;
    html.setAttribute("lang", lang);
    html.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.querySelectorAll("[data-i18n]").forEach(function (n) {
      n.textContent = t(n.getAttribute("data-i18n"), { email: get("site.email") });
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (n) {
      n.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        if (p.length === 2) n.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    var tk = document.body.getAttribute("data-title-key");
    if (tk) document.title = t(tk);
    var meta = document.querySelector('meta[name="description"]');
    if (meta && document.body.getAttribute("data-desc-key")) meta.setAttribute("content", t(document.body.getAttribute("data-desc-key")));
    /* Two-language blocks (policy pages): show only the current language */
    document.querySelectorAll("[data-lang-block]").forEach(function (n) {
      n.hidden = n.getAttribute("data-lang-block") !== lang;
    });
    /* Config-driven text and visibility */
    document.querySelectorAll("[data-cfg]").forEach(function (n) {
      var v = get(n.getAttribute("data-cfg"));
      var fmt = n.getAttribute("data-fmt");
      var out = fmt === "date" ? fmtDate(v) : fmt === "money" ? (num(v) !== null ? fmtMoney(num(v)) : "") : loc(v);
      n.textContent = out;
    });
    document.querySelectorAll("[data-show-if]").forEach(function (n) {
      var cond = n.getAttribute("data-show-if").split("&&").every(function (p) {
        p = p.trim();
        var neg = p.charAt(0) === "!";
        var v = has(get(neg ? p.slice(1) : p));
        return neg ? !v : v;
      });
      n.hidden = !cond;
    });
    document.querySelectorAll("[data-email]").forEach(function (n) {
      var e = get("site.email");
      n.setAttribute("href", "mailto:" + e);
      if (!n.hasAttribute("data-keep-text")) n.textContent = e;
    });
  }

  /* ---------- header ---------- */
  function buildHeader() {
    var host = document.getElementById("site-header");
    if (!host) return;
    var r = root();
    var onHome = document.body.getAttribute("data-page") === "home";
    var base = onHome ? "" : r;
    var logLinkShown = has(get("distributionLog"));
    var links = [
      ["#projects", "nav.campaigns"],
      ["#how", "nav.how"],
      logLinkShown ? ["#log", "nav.log"] : null,
      ["#team", "nav.team"],
      ["#faq", "nav.faq"]
    ].filter(Boolean);

    host.innerHTML = "";
    var old = document.getElementById("sample-banner");
    if (old) old.remove();
    if (SAMPLE_ON) {
      host.parentNode.insertBefore(el("div", { id: "sample-banner", class: "sample-banner", role: "note" }, [
        el("div", { class: "container" }, [el("strong", null, [t("sample.tag")]), " ", t("sample.banner")])
      ]), host);
    }
    var bar = el("div", { class: "container header-bar" });
    var logo = el("a", { class: "brand", href: onHome ? "#top" : r, "aria-label": t("brand.name") }, [
      el("img", { src: r + "assets/img/logo-header-clean.webp", width: "358", height: "120", alt: t("brand.name") })
    ]);
    var nav = el("nav", { class: "main-nav", id: "main-nav", "aria-label": t("a11y.menu") });
    var ul = el("ul");
    links.forEach(function (l) {
      ul.appendChild(el("li", null, [el("a", { href: base + l[0], "data-nav": l[0] }, [t(l[1])])]));
    });
         ul.appendChild(el("li", null, [el("a", { href: r + "blog/" }, [lang === "ar" ? "المدونة" : "Blog"])]));
    nav.appendChild(ul);

    var toggle = el("div", { class: "lang-toggle", role: "group", "aria-label": "Language / اللغة" }, [
      el("button", { type: "button", class: "lang-btn", "data-set-lang": "en", lang: "en", "aria-pressed": lang === "en" ? "true" : "false" }, ["EN"]),
      el("span", { class: "lang-sep", "aria-hidden": "true" }, ["|"]),
      el("button", { type: "button", class: "lang-btn", "data-set-lang": "ar", lang: "ar", "aria-pressed": lang === "ar" ? "true" : "false" }, ["عربي"])
    ]);
    /* Header "Donate now" (the same button shows on desktop and on phones):
       opens Chuffed's payment page directly, in one click, in a new tab. */
    var payHref = safeUrl(get("chuffed.paymentUrl")) || safeUrl(get("chuffed.donationFormUrl")) || safeUrl(get("chuffed.campaignUrl"));
    var donate = payHref
      ? el("a", { class: "btn btn-coral btn-sm btn-pill header-donate", href: payHref, target: "_blank", rel: "noopener" }, [t("nav.donate")])
      : el("a", { class: "btn btn-coral btn-sm btn-pill header-donate", href: onHome ? "#donate" : r + "#donate" }, [t("nav.donate")]);
    var menuBtn = el("button", { type: "button", class: "menu-btn", "aria-controls": "main-nav", "aria-expanded": "false", "aria-label": t("a11y.menu") }, [icon("menu")]);
    var actions = el("div", { class: "header-actions" }, [toggle, donate, menuBtn]);
    bar.appendChild(logo); bar.appendChild(nav); bar.appendChild(actions);
    host.appendChild(bar);

    menuBtn.addEventListener("click", function () {
      var open = host.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.replaceChildren(icon(open ? "close" : "menu"));
      menuBtn.setAttribute("aria-label", t(open ? "a11y.close" : "a11y.menu"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        host.classList.remove("nav-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.replaceChildren(icon("menu"));
      }
    });
    toggle.addEventListener("click", function (e) {
      var b = e.target.closest("[data-set-lang]");
      if (b) setLang(b.getAttribute("data-set-lang"));
    });
  }

  /* ---------- footer: floating contact bar + four columns ---------- */
  /* ---------- brand icons (Simple Icons, CC0) ---------- */
  var BRAND = {"instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z", "x": "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z", "threads": "M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z", "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z", "whatsapp": "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"};
  function brandIcon(name) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "bicon bicon-" + name);
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", BRAND[name] || "");
    path.setAttribute("fill", "currentColor");
    s.appendChild(path);
    return s;
  }
  /* WhatsApp numbers from contact.whatsapp, each with the pre-filled message */
  function waList() {
    var list = get("contact.whatsapp") || [];
    var msg = loc(get("contact.whatsappMessage"));
    return list.filter(function (w) { return w && safeUrl(w.url) && /^https:\/\/wa\.me\/\d+$/.test(w.url); }).map(function (w) {
      return { url: w.url + (msg ? "?text=" + encodeURIComponent(msg) : "") };
    });
  }
  var SOCIAL = [["instagram", "Instagram"], ["tiktok", "TikTok"], ["x", "X"], ["threads", "Threads"], ["youtube", "YouTube"]];
  function socialList() {
    var social = get("social") || {};
    return SOCIAL.filter(function (x) { return social[x[0]] && safeUrl(social[x[0]].url || social[x[0]]); }).map(function (x) {
      var v = social[x[0]];
      return { key: x[0], name: x[1], url: safeUrl(v.url || v), handle: v.handle || "" };
    });
  }


  /* ---------- floating WhatsApp button: one tap opens the chat ---------- */
  function buildFloat() {
    var old = document.getElementById("wa-float");
    if (old) old.remove();
    var w = waList()[0];
    if (!w) return;
    document.body.appendChild(el("div", { class: "wa-float", id: "wa-float" }, [
      el("a", { class: "wa-fab", href: w.url, target: "_blank", rel: "noopener noreferrer", "aria-label": t("wa.contact") }, [brandIcon("whatsapp"), el("span", { class: "live-dot", "aria-hidden": "true" })])
    ]));
    /* on phones, step aside while the donation button is on screen so it never covers it */
    var go = document.getElementById("widget-continue");
    if (go && "IntersectionObserver" in window) {
      var box = document.getElementById("wa-float");
      new IntersectionObserver(function (en) { box.classList.toggle("is-tucked", en[0].isIntersecting); }).observe(go);
    }
  }

  function buildFooter() {
    var host = document.getElementById("site-footer");
    if (!host) return;
    var r = root();
    var email = get("site.email");
    var name = loc(get("team.coordinator.legalName"));
    var onHome = document.body.getAttribute("data-page") === "home";
    var base = onHome ? "" : r;
    var socials = socialList();
    var wa1 = waList()[0];
    var li = function (href, text, attrs) { var a = { href: href }; for (var k in attrs || {}) a[k] = attrs[k]; return el("li", null, [el("a", a, [text])]); };
    var hasLog = has(get("distributionLog"));

    host.innerHTML = "";
    /* tier 1: contact bar overlapping the footer */
    var bar = el("div", { class: "container" }, [el("ul", { class: "contact-bar" }, [
      el("li", null, [el("span", { class: "cb-icon" }, [icon("pin")]), el("span", { class: "cb-text" }, [el("span", { class: "cb-label" }, [t("contactbar.location")]), el("span", { class: "cb-value" }, [t("contactbar.locationValue")])])]),
      el("li", null, [el("span", { class: "cb-icon" }, [icon("mail")]), el("span", { class: "cb-text" }, [el("span", { class: "cb-label" }, [t("contactbar.email")]), el("a", { class: "cb-value", href: "mailto:" + email, dir: "ltr" }, [email])])]),
      el("li", null, [el("span", { class: "cb-icon" }, [icon("video")]), el("span", { class: "cb-text" }, [el("span", { class: "cb-label" }, [t("contactbar.verify")]),
        hasLog ? el("a", { class: "cb-value", href: base + "#log" }, [t("contactbar.verifyValue")]) : el("span", { class: "cb-value" }, [t("trust.video")])])]),
      wa1 ? el("li", null, [el("span", { class: "cb-icon" }, [brandIcon("whatsapp")]), el("span", { class: "cb-text" }, [el("span", { class: "cb-label" }, [t("wa.barLabel")]),
        el("a", { class: "cb-value", href: wa1.url, target: "_blank", rel: "noopener noreferrer" }, [t("wa.contact")])])]) : null
    ].filter(Boolean))]);
    host.appendChild(bar);

    var c = el("div", { class: "container" });
    var cols = el("div", { class: "footer-cols" }, [
      el("div", { class: "footer-col footer-brand" }, [
        el("a", { href: r, class: "footer-logo", "aria-label": t("brand.name") }, [
          el("img", { src: r + "assets/img/logo-reversed.webp", width: "358", height: "120", alt: t("brand.name") })
        ]),
        el("p", null, [t("footer.tagline") + " " + t("widget.honestLine")])
      ]),
      el("div", { class: "footer-col" }, [
        el("h2", { class: "footer-h" }, [t("footer.quick")]),
        el("ul", { class: "footer-list" }, [
          li(base + "#projects", t("nav.campaigns")),
          li(base + "#how", t("nav.how")),
          hasLog ? li(base + "#log", t("nav.log")) : null,
          li(base + "#faq", t("nav.faq")),
          li(r + "privacy/", t("footer.privacy")),
          li(r + "terms/", t("footer.terms")),
          li(r + "refunds/", t("footer.refunds")),
          get("zakat.enabled") === true ? li(r + "zakat/", t("footer.zakat")) : null,
           li(r + "blog/", lang === "ar" ? "المدونة" : "Blog")
        ].filter(Boolean))
      ]),
      socials.length ? el("div", { class: "footer-col" }, [
        el("h2", { class: "footer-h" }, [t("footer.follow")]),
        el("ul", { class: "social-pills" }, socials.map(function (x) {
          return el("li", null, [el("a", { class: "social-pill", href: x.url, target: "_blank", rel: "noopener noreferrer", "aria-label": x.name + " " + x.handle }, [brandIcon(x.key), el("span", { dir: "ltr" }, [x.handle || x.name])])]);
        }))
      ]) : null,
      el("div", { class: "footer-col" }, [
        el("h2", { class: "footer-h" }, [t("footer.updates")]),
        el("div", { class: "updates-box" }, [
          el("p", null, [t("footer.updatesBody")]),
          el("a", { class: "btn btn-coral btn-pill btn-sm", href: "mailto:" + email + "?subject=" + encodeURIComponent("Field updates") }, [icon("mail"), el("span", null, [t("footer.updatesBtn")])]),
          el("p", { class: "updates-email", dir: "ltr" }, [email]),
          wa1 ? el("div", { class: "updates-wa" }, [
            el("a", { class: "wa-inline", href: wa1.url, target: "_blank", rel: "noopener noreferrer" }, [brandIcon("whatsapp"), el("span", null, [t("wa.contact")]), el("span", { class: "live-dot", "aria-hidden": "true" })])
          ]) : null,
          socials.length ? el("ul", { class: "social-icons", "aria-label": t("footer.social") }, socials.map(function (x) {
            return el("li", null, [el("a", { href: x.url, target: "_blank", rel: "noopener noreferrer", "aria-label": x.name }, [brandIcon(x.key)])]);
          })) : null
        ])
      ])
    ].filter(Boolean));
    c.appendChild(cols);
    host.appendChild(c);
    var top = el("a", { class: "to-top", href: "#main", "aria-label": t("footer.top") }, [icon("up")]);
    host.appendChild(el("div", { class: "footer-bottom" }, [el("div", { class: "container footer-bottom-inner" }, [
      el("p", { class: "footer-copy" }, [t("footer.copyright", { year: new Date().getFullYear() })]),
      el("p", { class: "footer-copy" }, [el("a", { href: r + "privacy/" }, [t("footer.privacy")]), " · ", el("a", { href: r + "terms/" }, [t("footer.terms")])]),
      top
    ])]));
  }

  /* ---------- language switching ---------- */
  var listeners = [];
  var started = false;
  function onLangChange(fn) { listeners.push(fn); if (started) { try { fn(lang); } catch (e) { if (window.console) console.error(e); } } }
  function setLang(l) {
    if (l !== "en" && l !== "ar") return;
    if (l === lang) return;
    /* keep the reader on the same section */
    var anchor = currentSection();
    lang = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
    try {
      var u = new URL(location.href);
      if (u.searchParams.has("lang")) { u.searchParams.set("lang", l); history.replaceState(null, "", u.toString()); }
    } catch (e) {}
    renderAll();
    if (anchor) {
      var target = document.getElementById(anchor);
      if (target) {
        var keep = function () { target.scrollIntoView({ block: "start", behavior: "instant" }); };
        keep();
        /* the other language's fonts load after the switch and change heights, so hold the spot */
        requestAnimationFrame(function () {
          keep();
          if (document.fonts && document.fonts.ready) document.fonts.ready.then(keep);
        });
      }
    }
  }
  function currentSection() {
    var secs = document.querySelectorAll("main section[id]");
    var best = null;
    var headerH = 72;
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      if (secs[i].hidden || r.height === 0) continue;
      if (r.top <= headerH + 40) best = secs[i].id; else break;
    }
    return best;
  }
  function renderAll() {
    started = true;
    applyStatic();
    buildHeader();
    buildFooter();
    buildFloat();
    listeners.forEach(function (fn) { try { fn(lang); } catch (e) { if (window.console) console.error(e); } });
  }

  window.WS = {
    cfg: CFG, get: get, isSample: isSample, sampleOn: SAMPLE_ON, has: has, isEmpty: isEmpty, num: num, loc: loc, t: t,
    lang: function () { return lang; }, setLang: setLang, onLangChange: onLangChange,
    fmtNum: fmtNum, fmtMoney: fmtMoney, fmtDate: fmtDate, parseDate: parseDate,
    el: el, icon: icon, brandIcon: brandIcon, waList: waList, socialList: socialList, safeUrl: safeUrl, root: root, renderAll: renderAll
  };

  if (document.readyState === "complete") renderAll();
  else document.addEventListener("DOMContentLoaded", renderAll);
})();
