/* WeShelter Relief · landing page.
   Everything on this page is built from site-config.js. Empty values are hidden.
   While sampleMode is on, values that come from the sample block are tagged "Sample". */
(function () {
  "use strict";
  var WS = window.WS;
  if (!WS) return;
  var get = WS.get, has = WS.has, num = WS.num, loc = WS.loc, t = WS.t, el = WS.el, icon = WS.icon;

  var PROJECTS = ["tents", "water", "baskets"];
  var PROJECT_ICON = { tents: "tent", water: "drop", baskets: "basket" };

  /* ---------------- helpers ---------------- */
  /* ---------------- state ---------------- */
  var tiers = (get("amounts.tiers") || []).filter(function (x) { return x && num(x.amount) !== null && num(x.amount) > 0; });
  var defIdx = num(get("amounts.defaultTierIndex"));
  var monthlyOn = get("chuffed.monthlyEnabled") !== false;
  var state = {
    freq: "once",
    tier: tiers.length ? (defIdx !== null && defIdx >= 0 && defIdx < tiers.length ? defIdx : 0) : "custom",
    custom: ""
  };
  var minCustom = num(get("amounts.minCustomAmount")) || 1;

  function currentAmount() {
    if (state.tier === "custom") {
      var v = parseFloat(String(state.custom).replace(",", "."));
      return isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null;
    }
    return num(tiers[state.tier].amount);
  }
  /* ---------------- hero ---------------- */
  function renderHero() {
    var h1 = document.getElementById("hero-title");
    h1.innerHTML = "";
    t("hero.lines").split("|").forEach(function (line, i) {
      if (i) h1.appendChild(document.createTextNode(" "));
      h1.appendChild(el("span", { class: "h-line" }, [line.trim()]));
    });
    var hero = get("media.hero") || {};
    var bg = document.getElementById("hero-bg");
    var src = WS.safeUrl(hero.src);
    bg.innerHTML = "";
    document.getElementById("top").classList.toggle("has-photo", !!src);
    if (src) bg.appendChild(el("img", { src: src, alt: "", fetchpriority: "high", decoding: "async" }));
    var cap = document.getElementById("hero-caption");
    cap.innerHTML = "";
    var parts = [loc(hero.place), hero.date ? WS.fmtDate(hero.date) : ""].filter(Boolean);
    cap.hidden = !src || !parts.length;
    if (src && parts.length) {
      cap.appendChild(icon("pin"));
      cap.appendChild(el("span", null, [parts.join(" · ")]));
      if (has(hero.alt)) cap.appendChild(el("span", { class: "visually-hidden" }, [" · " + loc(hero.alt)]));
    }
  }

  /* ---------------- widget ---------------- */
  function impactText() {
    var amt = currentAmount();
    if (amt === null) return "";
    var line;
    if (state.tier === "custom") line = t("impact.other");
    else {
      var tier = tiers[state.tier];
      line = has(tier.impact) ? loc(tier.impact) : t("impact." + tier.project);
      if (line === "impact." + tier.project) line = t("impact.other");
    }
    if (state.freq === "monthly") line = line.replace(/[.]\s*$/, "") + " " + t("widget.everyMonth") + ".";
    return line;
  }
  function renderAmountBits() {
    var amt = currentAmount();
    document.getElementById("impact-title").textContent = amt !== null ? t(state.freq === "monthly" ? "widget.whatItDoesMonthly" : "widget.whatItDoes", { amount: WS.fmtMoney(amt) }) : "";
    document.getElementById("impact-line").textContent = impactText();
  }
  function renderWidget() {
    var freqSeg = document.getElementById("freq-seg");
    freqSeg.hidden = !monthlyOn;
    if (!monthlyOn) state.freq = "once";
    freqSeg.querySelectorAll("[data-freq]").forEach(function (b) {
      b.setAttribute("aria-checked", b.getAttribute("data-freq") === state.freq ? "true" : "false");
    });

    var wrap = document.getElementById("tiers");
    wrap.innerHTML = "";
    tiers.forEach(function (tier, i) {
      var a = num(tier.amount);
      wrap.appendChild(el("button", { type: "button", role: "radio", class: "tier", "data-tier": String(i), "aria-checked": state.tier === i ? "true" : "false" }, [
        el("span", { class: "tier-amt", dir: "ltr" }, ["£" + WS.fmtMoney(a)])
      ]));
    });
    wrap.appendChild(el("button", { type: "button", role: "radio", class: "tier tier-custom", "data-tier": "custom", "aria-checked": state.tier === "custom" ? "true" : "false" }, [
      el("span", { class: "tier-amt" }, [t("widget.custom").replace(/\s*\(£\)\s*/, "")])
    ]));

    document.getElementById("custom-wrap").hidden = state.tier !== "custom";
    var input = document.getElementById("custom-amount");
    input.min = String(minCustom);
    if (input.value !== state.custom) input.value = state.custom;

    renderAmountBits();
    document.getElementById("secure-icon").replaceChildren(icon("lock"));

    var marks = document.getElementById("pay-marks");
    marks.innerHTML = "";
    var pm = get("chuffed.paymentMarks") || {};
    var pi = get("chuffed.paymentMarkImages") || {};
    var list = [["visa", "Visa"], ["mastercard", "Mastercard"], ["applePay", "Apple Pay"], ["googlePay", "Google Pay"]].filter(function (m) { return pm[m[0]]; });
    list.forEach(function (m) {
      var img = WS.safeUrl(pi[m[0]]);
      marks.appendChild(el("li", { class: "pay-mark pay-" + m[0] }, [img ? el("img", { src: img, alt: m[1], height: "20" }) : m[1]]));
    });
    marks.setAttribute("aria-label", list.map(function (m) { return m[1]; }).join(", "));
    marks.hidden = !list.length;
  }
  function validateCustom(show) {
    var err = document.getElementById("custom-error");
    if (state.tier !== "custom") { err.hidden = true; return true; }
    var a = currentAmount();
    var ok = a !== null && a >= minCustom;
    err.hidden = ok || !show;
    if (!ok) err.textContent = t("widget.customError", { min: WS.fmtMoney(minCustom) });
    document.getElementById("custom-amount").setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }
  function bindWidget() {
    document.getElementById("freq-seg").addEventListener("click", function (e) {
      var b = e.target.closest("[data-freq]"); if (!b) return;
      state.freq = b.getAttribute("data-freq"); renderWidget();
    });
    document.getElementById("tiers").addEventListener("click", function (e) {
      var b = e.target.closest("[data-tier]"); if (!b) return;
      var v = b.getAttribute("data-tier");
      state.tier = v === "custom" ? "custom" : +v;
      renderWidget();
      if (state.tier === "custom") document.getElementById("custom-amount").focus();
    });
    ["freq-seg", "tiers"].forEach(function (id) {
      document.getElementById(id).addEventListener("keydown", function (e) {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(e.key) < 0) return;
        var btns = Array.prototype.filter.call(this.querySelectorAll("[role=radio]"), function (b) { return !b.hidden; });
        var i = btns.indexOf(document.activeElement); if (i < 0) return;
        var rtl = WS.lang() === "ar";
        var fwd = e.key === "ArrowDown" || (e.key === "ArrowRight" && !rtl) || (e.key === "ArrowLeft" && rtl);
        var n = btns[(i + (fwd ? 1 : -1) + btns.length) % btns.length];
        var sel = ["data-tier", "data-freq"].filter(function (a) { return n.hasAttribute(a); })[0];
        var val = n.getAttribute(sel);
        e.preventDefault(); n.click();
        var again = this.querySelector("[" + sel + '="' + val + '"]');
        (again || n).focus();
      });
    });
    var input = document.getElementById("custom-amount");
    input.addEventListener("input", function () {
      state.custom = input.value;
      validateCustom(false);
      renderAmountBits();
    });
    document.getElementById("widget-continue").addEventListener("click", function () {
      if (!validateCustom(true)) { document.getElementById("custom-amount").focus(); return; }
      openDonate({ kind: "sadaqah" });
    });
  }

  /* ---------------- donate dialog ---------------- */
  function donateUrl(kind) {
    if (kind === "zakat") return WS.safeUrl(get("zakat.donationFormUrl")) || WS.safeUrl(get("zakat.campaignUrl"));
    return WS.safeUrl(get("chuffed.donationFormUrl")) || WS.safeUrl(get("chuffed.campaignUrl"));
  }
  function saveChoice(opts, amt) {
    try {
      localStorage.setItem("ws_last_choice", JSON.stringify({ amount: amt, freq: state.freq, kind: opts.kind, project: opts.project || null, t: Date.now() }));
    } catch (e) {}
  }
  var dialog, lastFocus;
  function closeDialog() {
    if (!dialog) return;
    if (dialog.open) { if (dialog.close) dialog.close(); else dialog.removeAttribute("open"); }
    document.body.classList.remove("dialog-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function dialogHead(titleText) {
    var close = el("button", { type: "button", class: "dialog-close", "aria-label": t("a11y.close") }, [icon("close")]);
    close.addEventListener("click", closeDialog);
    return el("div", { class: "dialog-head" }, [el("h2", { id: "dialog-title", class: "dialog-title" }, [titleText]), close]);
  }
  function openDonate(opts) {
    dialog = document.getElementById("donate-dialog");
    var inner = document.getElementById("dialog-inner");
    lastFocus = document.activeElement;
    inner.innerHTML = "";
    dialog.classList.remove("dialog-frame");
    var url = donateUrl(opts.kind);
    var email = get("site.email");
    var amt = currentAmount();
    if (amt === null || amt < minCustom) { state.tier = tiers.length ? 0 : "custom"; amt = currentAmount(); }
    var freqLabel = state.freq === "monthly" ? t("modal.monthly") : t("modal.oneTime");
    inner.appendChild(dialogHead(url ? t("modal.title") : t("modal.notOpenTitle")));
    inner.appendChild(el("dl", { class: "choice" }, [
      el("dt", null, [t("modal.youChose")]),
      el("dd", { class: "choice-amount", dir: "ltr" }, [amt !== null ? "£" + WS.fmtMoney(amt) : ""]),
      el("dd", { class: "choice-freq" }, [freqLabel])
    ]));
    if (opts.project) inner.appendChild(el("p", { class: "dialog-note" }, [t("modal.projectNote", { project: t("proj." + opts.project) })]));
    if (opts.kind === "zakat") inner.appendChild(el("p", { class: "dialog-note" }, [t("modal.zakatNote")]));
    if (!url) {
      inner.appendChild(el("p", null, [t("modal.notOpenBody") + " ", el("a", { href: "mailto:" + email, dir: "ltr" }, [email]), "."]));
    } else {
      inner.appendChild(el("p", { class: "dialog-instruction" }, [t("modal.enterOnChuffed", {
        amount: amt !== null ? WS.fmtMoney(amt) : "",
        freq: state.freq === "monthly" ? t("modal.freqMonthly") : t("modal.freqOneTime")
      })]));
      var copyBtn = el("button", { type: "button", class: "btn btn-ghost" }, [icon("copy"), el("span", null, [t("modal.copy")])]);
      copyBtn.addEventListener("click", function () {
        var txt = amt !== null ? String(amt) : "";
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { copyBtn.querySelector("span").textContent = t("modal.copied"); }, function () {});
      });
      var go = el("a", { class: "btn btn-coral btn-lg", href: url, target: "_blank", rel: "noopener" }, [el("span", null, [t("modal.continue")]), icon("external")]);
      go.addEventListener("click", function (e) {
        saveChoice(opts, amt);
        if (get("chuffed.openInModal") === true) { e.preventDefault(); showFrame(url, amt); }
        else setTimeout(closeDialog, 300);
      });
      inner.appendChild(el("div", { class: "btn-row" }, [go, copyBtn]));
      inner.appendChild(el("p", { class: "dialog-small" }, [t("modal.newTabNote")]));
      inner.appendChild(el("p", { class: "dialog-small" }, [t("modal.tipNote")]));
    }
    if (dialog.showModal) { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute("open", "");
    document.body.classList.add("dialog-open");
    var first = inner.querySelector(".btn-coral") || inner.querySelector(".dialog-close");
    if (first) first.focus();
  }
  function showFrame(url, amt) {
    var inner = document.getElementById("dialog-inner");
    dialog.classList.add("dialog-frame");
    inner.innerHTML = "";
    var freq = state.freq === "monthly" ? t("modal.monthly") : t("modal.oneTime");
    var close = el("button", { type: "button", class: "dialog-close", "aria-label": t("a11y.close") }, [icon("close")]);
    close.addEventListener("click", closeDialog);
    inner.appendChild(el("div", { class: "frame-bar" }, [
      el("p", { class: "frame-reminder", id: "dialog-title" }, [t("modal.reminder", { amount: amt !== null ? WS.fmtMoney(amt) : "", freq: freq })]),
      el("a", { class: "frame-newtab", href: url, target: "_blank", rel: "noopener" }, [t("modal.openNewTab"), icon("external")]),
      close
    ]));
    inner.appendChild(el("iframe", { class: "chuffed-frame", src: url, title: "Chuffed.org", allow: "payment *", referrerpolicy: "strict-origin-when-cross-origin" }));
  }
  function bindDialog() {
    var d = document.getElementById("donate-dialog");
    d.addEventListener("click", function (e) { if (e.target === d) closeDialog(); });
    d.addEventListener("cancel", function (e) { e.preventDefault(); closeDialog(); });
    document.addEventListener("click", function (e) {
      var p = e.target.closest("[data-donate-project]");
      if (p) { e.preventDefault(); openDonate({ kind: "sadaqah", project: p.getAttribute("data-donate-project") }); return; }
      var z = e.target.closest("[data-donate-kind]");
      if (z) { e.preventDefault(); openDonate({ kind: z.getAttribute("data-donate-kind") }); return; }
    });
  }

  /* ---------------- impact strip ---------------- */
  var counted = false;
  function metricText(k, v) {
    var s = WS.fmtNum(v);
    if (k === "families" && get("impact.familiesAtLeast") === true) s = WS.lang() === "ar" ? "+" + s : s + "+";
    return s;
  }
  function renderMetrics() {
    var sec = document.getElementById("impact");
    var grid = document.getElementById("metrics-grid");
    grid.innerHTML = "";
    var shown = 0;
    ["families", "shelters", "litres", "baskets"].forEach(function (k) {
      var v = num(get("impact." + k));
      if (v === null) return;
      shown++;
      grid.appendChild(el("li", { class: "metric" }, [
        el("span", { class: "metric-num", "data-count": String(v), "data-key": k, dir: "ltr" }, [metricText(k, v)]),
        el("span", { class: "metric-label" }, [t("metrics." + k)])
      ]));
    });
    sec.hidden = shown === 0;
    var date = document.getElementById("metrics-date");
    var asOf = get("impact.updatedAsOf");
    date.hidden = !asOf;
    date.textContent = asOf ? t("metrics.updatedLog", { date: WS.fmtDate(asOf) }) : "";
    if (shown) setupCount();
  }
  function setupCount() {
    /* Figures show their real value from the start; a short count-up runs once
       when the strip first scrolls into view (not with reduced motion). */
    var nums = document.querySelectorAll(".metric-num");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (counted || reduce || !("IntersectionObserver" in window)) { counted = true; return; }
    var sec = document.getElementById("impact");
    if (sec.getBoundingClientRect().top < window.innerHeight) { counted = true; return; }
    var io = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      counted = true;
      var start = performance.now(), dur = 900;
      function step(now) {
        var p = Math.min(1, (now - start) / dur), ease = 1 - Math.pow(1 - p, 3);
        nums.forEach(function (n) { n.textContent = metricText(n.getAttribute("data-key"), Math.round(+n.getAttribute("data-count") * ease)); });
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(sec);
  }

  /* ---------------- projects ---------------- */
  function brandFrame(p) {
    /* Shown until a real photo file is in place: matte teal with the logo's tent roof and waves. */
    return el("div", { class: "camp-fallback" }, [
      geo(),
      el("span", { class: "camp-fallback-icon" }, [icon(PROJECT_ICON[p])]),
    ]);
  }
  function geo() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 400 300");
    s.setAttribute("class", "geo geo-card");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("preserveAspectRatio", "xMidYMid slice");
    s.innerHTML = '<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M40 250 L200 50 L360 250" stroke-width="18"/><path d="M200 50 V250" stroke-width="10"/><path d="M-10 232 C 50 206, 100 258, 160 232 S 270 206, 330 232 S 390 258, 420 236" stroke-width="8"/><path d="M-10 266 C 50 240, 100 292, 160 266 S 270 240, 330 266 S 390 292, 420 270" stroke-width="8"/></g>';
    return s;
  }
  function renderProjects() {
    var wrap = document.getElementById("project-cards");
    wrap.innerHTML = "";
    PROJECTS.forEach(function (p) {
      var c = get("projects." + p) || {};
      var raised = num(c.raised), target = num(c.target);
      var hasMoney = raised !== null && target !== null && target > 0;
      var pct = hasMoney ? Math.max(0, Math.min(100, Math.round((raised / target) * 100))) : null;
      var src = c.image && WS.safeUrl(c.image.src);
      var frame = el("div", { class: "camp-photo" });
      var fallback = brandFrame(p);
      if (src) {
        var img = el("img", { src: src, alt: loc(c.image.alt) || "", loading: "lazy", decoding: "async" });
        frame.classList.add("is-loading");
        img.addEventListener("load", function () { frame.classList.remove("is-loading"); if (fallback.parentNode) fallback.remove(); });
        img.addEventListener("error", function () { frame.classList.remove("is-loading"); img.remove(); });
        frame.appendChild(fallback);
        frame.appendChild(img);
      } else frame.appendChild(fallback);
      if (c.status === "urgent" || c.status === "active") frame.appendChild(el("span", { class: "status-badge status-" + c.status }, [t("status." + c.status)]));
      frame.appendChild(el("span", { class: "cat-badge" }, [icon(PROJECT_ICON[p]), t("projects.cat." + p)]));
      var money = null;
      if (hasMoney) {
        var fill = el("div", { class: "bar-fill" });
        fill.style.width = pct + "%";
        money = el("div", { class: "camp-money" }, [
          el("p", { class: "camp-progress" }, [
            el("span", { class: "camp-pct", dir: "ltr" }, [pct + "%"]),
            el("span", { class: "camp-sep", "aria-hidden": "true" }, ["·"]),
            el("span", { class: "camp-sum", dir: "ltr" }, ["£" + WS.fmtMoney(raised) + " / £" + WS.fmtMoney(target)]),
            el("span", { class: "visually-hidden" }, [" " + t("campaigns.raised") + " / " + t("campaigns.target")])
          ]),
          el("div", { class: "bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct), "aria-label": t("projects." + p + ".title") }, [fill])
        ]);
      }
      var ld = c.lastDelivery || {};
      var last = (ld.date && has(ld.area)) ? el("p", { class: "last-delivery" }, [icon("check"), el("span", null, [t("projects.lastDelivery", { date: WS.fmtDate(ld.date), area: loc(ld.area) })])]) : null;
      wrap.appendChild(el("article", { class: "camp-card", id: "project-" + p }, [
        el("figure", { class: "camp-figure" }, [frame]),
        el("div", { class: "camp-body" }, [
          has(c.camp) ? el("p", { class: "camp-meta" }, [el("span", { class: "camp-place" }, [icon("pin"), loc(c.camp)])]) : null,
          el("h3", { class: "camp-title" }, [t("projects." + p + ".title")]),
          el("p", { class: "camp-text" }, [t("projects." + p + ".body")]),
          money, last,
          el("a", { class: "btn btn-coral btn-block btn-pill", href: "#donate", "data-donate-project": p }, [icon("heart"), el("span", null, [t("campaigns.donate")])])
        ])
      ]));
    });
  }

  /* ---------------- support-to-impact hub ---------------- */
  function renderHub() {
    var a = document.getElementById("hub-a");
    a.innerHTML = "";
    a.appendChild(el("p", { class: "hub-badge" }, [icon("heart"), el("span", null, [t("hub.aBadge")])]));
    a.appendChild(el("h3", { class: "hub-title" }, [t("hub.aTitle")]));
    a.appendChild(el("ul", { class: "needs" }, [["tent", "n1"], ["drop", "n2"], ["basket", "n3"]].map(function (x) {
      return el("li", null, [
        el("span", { class: "need-icon" }, [icon(x[0])]),
        el("div", null, [el("h4", { class: "need-title" }, [t("hub." + x[1] + ".title")]), el("p", { class: "need-text" }, [t("hub." + x[1] + ".body")])])
      ]);
    })));

    var b = document.getElementById("hub-b");
    b.innerHTML = "";
    b.appendChild(el("p", { class: "hub-badge" }, [icon("check"), el("span", null, [t("hub.bBadge")])]));
    b.appendChild(el("h3", { class: "hub-title" }, [t("hub.bTitle")]));
    b.appendChild(el("ol", { class: "flow" }, [["lock", "hub.b1"], ["pin", "hub.b2"], ["basket", "hub.b3"], ["video", "hub.b4"]].map(function (x, i) {
      return el("li", null, [el("span", { class: "flow-icon" }, [icon(x[0])]), el("span", { class: "flow-text" }, [el("span", { class: "flow-num", dir: "ltr" }, [String(i + 1)]), t(x[1])])]);
    })));

    var c = document.getElementById("hub-center");
    c.innerHTML = "";
    c.appendChild(el("div", { class: "orbit" }, [
      el("span", { class: "orbit-dot o1" }, [icon("pin"), el("span", null, [t("hub.o1")])]),
      el("span", { class: "orbit-dot o2" }, [icon("basket"), el("span", null, [t("hub.o2")])]),
      el("span", { class: "orbit-dot o3" }, [icon("hand"), el("span", null, [t("hub.o3")])]),
      el("span", { class: "orbit-dot o4" }, [icon("video"), el("span", null, [t("hub.o4")])]),
      el("div", { class: "core" }, [
        el("img", { src: WS.root() + "assets/img/mark.webp", alt: "", width: "120", height: "89" }),
        el("p", { class: "core-title" }, [t("hub.center")]),
        el("p", { class: "core-sub" }, [t("hub.centerSub")])
      ])
    ]));
  }

  /* ---------------- field verification ---------------- */
  var showAllLog = false;
  function videoEmbed(url) {
    var m = url.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,20})/);
    if (m) return { kind: "iframe", src: "https://www.youtube-nocookie.com/embed/" + m[1] + "?rel=0" };
    m = url.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d{5,12})/);
    if (m) return { kind: "iframe", src: "https://player.vimeo.com/video/" + m[1] + "?dnt=1" };
    if (/\.(mp4|webm)(\?.*)?$/i.test(url)) return { kind: "video", src: url };
    return null;
  }
  var vDialog, vLastFocus;
  function closeVideo() {
    if (!vDialog) return;
    var inner = document.getElementById("video-inner");
    inner.innerHTML = "";
    if (vDialog.open) { if (vDialog.close) vDialog.close(); else vDialog.removeAttribute("open"); }
    document.body.classList.remove("dialog-open");
    if (vLastFocus && vLastFocus.focus) vLastFocus.focus();
  }
  function projName(r) { return PROJECTS.indexOf(r.project) >= 0 ? t("proj." + r.project) : loc(r.project); }
  function openVideo(row) {
    var url = WS.safeUrl(row.videoUrl);
    if (!url) return;
    vDialog = document.getElementById("video-dialog");
    vLastFocus = document.activeElement;
    var inner = document.getElementById("video-inner");
    inner.innerHTML = "";
    var close = el("button", { type: "button", class: "dialog-close", "aria-label": t("a11y.close") }, [icon("close")]);
    close.addEventListener("click", closeVideo);
    inner.appendChild(el("div", { class: "dialog-head" }, [
      el("div", null, [
        el("h2", { id: "video-title", class: "dialog-title" }, [t("video.title")]),
        el("p", { class: "dialog-sub" }, [[projName(row), loc(row.area)].filter(Boolean).join(" · ")])
      ]), close]));
    var stage = el("div", { class: "video-stage" });
    var emb = videoEmbed(url);
    if (emb && emb.kind === "iframe") stage.appendChild(el("iframe", { src: emb.src, title: t("video.title"), allow: "autoplay; fullscreen; picture-in-picture", allowfullscreen: "", referrerpolicy: "strict-origin-when-cross-origin" }));
    else if (emb) stage.appendChild(el("video", { src: emb.src, controls: "", playsinline: "", preload: "metadata" }));
    else { stage.classList.add("photo-empty"); stage.appendChild(el("p", { class: "video-sample" }, [t("video.cantEmbed")])); }
    inner.appendChild(stage);
    if (has(row.items)) inner.appendChild(el("p", { class: "dialog-small" }, [loc(row.items)]));
    inner.appendChild(el("p", null, [el("a", { class: "text-link with-icon", href: url, target: "_blank", rel: "noopener noreferrer" }, [el("span", null, [t("video.open")]), icon("external")])]));
    if (vDialog.showModal) { if (!vDialog.open) vDialog.showModal(); } else vDialog.setAttribute("open", "");
    document.body.classList.add("dialog-open");
    close.focus();
  }
  function bindVideo() {
    var d = document.getElementById("video-dialog");
    d.addEventListener("click", function (e) { if (e.target === d) closeVideo(); });
    d.addEventListener("cancel", function (e) { e.preventDefault(); closeVideo(); });
  }
  function renderLog() {
    var rows = (get("distributionLog") || []).filter(function (r) { return r && r.project && (has(r.area) || has(r.items)); });
    var sec = document.getElementById("log");
    sec.hidden = !rows.length;
    var badges = document.getElementById("trust-badges");
    badges.innerHTML = "";
    [["pin", "verify.b1"], ["hand", "verify.b2"], ["video", "verify.b3"]].forEach(function (b) {
      badges.appendChild(el("li", null, [icon(b[0]), el("span", null, [t(b[1])])]));
    });
    var wrap = document.getElementById("log-wrap");
    wrap.innerHTML = "";
    if (!rows.length) return;
    var anyVideo = rows.some(function (r) { return !!WS.safeUrl(r.videoUrl); });
    var famKey = anyVideo ? "verify.col.families" : "verify.col.familiesOnly";
    var head = el("div", { class: "verify-head", "aria-hidden": "true" }, ["project", "area", "relief", "families"].map(function (c) {
      return el("span", null, [t(c === "families" ? famKey : "verify.col." + c)]);
    }));
    var list = el("ul", { class: "verify-list" });
    rows.forEach(function (r, i) {
      var fam = num(r.families);
      var v = WS.safeUrl(r.videoUrl);
      var watch = null;
      if (v) {
        watch = el("button", { type: "button", class: "proof-btn" }, [icon("play"), el("span", null, [t("log.watch")])]);
        watch.addEventListener("click", function () { openVideo(r); });
      }
      var li = el("li", { class: "verify-row" }, [
        el("div", { class: "vr-cell vr-project" }, [el("span", { class: "vr-label" }, [t("verify.col.project")]),
          el("span", { class: "vr-proj" }, [el("span", { class: "vr-icon" }, [icon(PROJECT_ICON[r.project] || "tent")]), el("span", null, [projName(r)])])]),
        el("div", { class: "vr-cell" }, [el("span", { class: "vr-label" }, [t("verify.col.area")]), el("span", { class: "vr-area" }, [icon("pin"), el("span", null, [loc(r.area)])])]),
        el("div", { class: "vr-cell" }, [el("span", { class: "vr-label" }, [t("verify.col.relief")]), el("span", null, [loc(r.items)])]),
        el("div", { class: "vr-cell vr-proof" }, [el("span", { class: "vr-label" }, [t(v ? "verify.col.families" : "verify.col.familiesOnly")]),
          el("span", { class: "vr-actions" }, [fam !== null ? el("span", { class: "fam-pill" }, [t("verify.families", { n: WS.fmtNum(fam) })]) : null, watch])])
      ]);
      if (i >= 5 && !showAllLog) li.hidden = true;
      list.appendChild(li);
    });
    wrap.appendChild(el("div", { class: "panel verify-panel" }, [head, list]));
    if (rows.length > 5) {
      var btn = el("button", { type: "button", class: "btn btn-ghost btn-pill", "aria-expanded": showAllLog ? "true" : "false" }, [showAllLog ? t("log.showLess") : t("log.showAll", { n: rows.length })]);
      btn.addEventListener("click", function () { showAllLog = !showAllLog; renderLog(); });
      wrap.appendChild(el("div", { class: "center" }, [btn]));
    }
  }

  /* ---------------- team ---------------- */
  function renderTeam() {
    var w = document.getElementById("team-cards");
    w.innerHTML = "";
    [["tent", "pin", "t1"], ["video", "video", "t2"], ["globe", "globe", "t3"]].forEach(function (x) {
      w.appendChild(el("article", { class: "team-card" }, [
        el("span", { class: "team-icon" }, [icon(x[0])]),
        el("p", { class: "loc-pill" }, [icon(x[1]), el("span", null, [t("team." + x[2] + ".pill")])]),
        el("h3", { class: "team-title" }, [t("team." + x[2] + ".title")]),
        el("p", { class: "card-text" }, [t("team." + x[2] + ".body")])
      ]));
    });
  }

  /* ---------------- partnership card ---------------- */
  function renderPartners() {
    var amt = num(get("partnerships.majorGiftFrom"));
    var email = get("site.email");
    document.getElementById("partners-body").textContent = amt !== null ? t("partners.bodyAmount", { amount: WS.fmtMoney(amt) }) : t("partners.body");
    var box = document.getElementById("strip-actions");
    box.innerHTML = "";
    var waUrl = WS.safeUrl(get("contact.whatsappUrl"));
    if (waUrl) box.appendChild(el("a", { class: "btn btn-white btn-pill", href: waUrl, target: "_blank", rel: "noopener noreferrer" }, [icon("chat"), el("span", null, [t("strip.whatsapp")])]));
    box.appendChild(el("a", { class: "btn btn-line-white btn-pill", href: "mailto:" + email + "?subject=" + encodeURIComponent("Partnership / major gift") }, [icon("mail"), el("span", { dir: "ltr" }, [email])]));
  }

  /* ---------------- photo banner ---------------- */
  function renderBanner() {
    var b = get("media.banner") || {};
    var src = WS.safeUrl(b.src);
    var m = document.getElementById("banner-media");
    m.innerHTML = "";
    document.getElementById("banner").classList.toggle("has-photo", !!src);
    if (src) m.appendChild(el("img", { src: src, alt: loc(b.alt) || "", decoding: "async" }));
  }

  /* ---------------- FAQ ---------------- */
  function renderFaq() {
    var list = document.getElementById("faq-list");
    var openIdx = -1;
    list.querySelectorAll("details").forEach(function (d, i) { if (d.open) openIdx = i; });
    list.innerHTML = "";
    var email = get("site.email");
    var wa = WS.safeUrl(get("contact.whatsappUrl"));
    function withEmail(key) {
      var parts = t(key, { email: "\u0000" }).split("\u0000");
      return [parts[0], el("a", { href: "mailto:" + email, dir: "ltr" }, [email]), parts[1] || ""];
    }
    [
      ["faq.q1", [t("faq.a1")]],
      ["faq.q2", [t("faq.a2") + " ", el("a", { href: "#log" }, [t("faq.a2link")])]],
      ["faq.q3", [t("faq.a3")]],
      monthlyOn ? ["faq.q4", [t("faq.a4")]] : null,
      ["faq.q5", wa ? withEmail("faq.a5").concat([" ", el("a", { href: wa, target: "_blank", rel: "noopener noreferrer" }, [t("strip.whatsapp")])]) : withEmail("faq.a5")]
    ].filter(Boolean).forEach(function (it, i) {
      var d = el("details", { class: "faq-item" }, [
        el("summary", null, [el("span", null, [t(it[0])]), el("span", { class: "faq-sign", "aria-hidden": "true" })]),
        el("div", { class: "faq-a" }, [el("p", null, it[1])])
      ]);
      if (i === openIdx) d.open = true;
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        list.querySelectorAll("details").forEach(function (o) { if (o !== d) o.open = false; });
      });
      list.appendChild(d);
    });
  }

  /* ---------------- boot ---------------- */
  var bound = false;
  function render() {
    renderHero();
    renderWidget();
    renderHub();
    renderMetrics();
    renderProjects();
    renderLog();
    renderTeam();
    renderFaq();
    renderBanner();
    renderPartners();
    if (!bound) {
      bound = true;
      bindWidget();
      bindDialog();
      bindVideo();
      if (location.hash) {
        var target = document.getElementById(location.hash.slice(1));
        if (target && !target.hidden) setTimeout(function () { target.scrollIntoView(); }, 0);
      }
    }
  }
  WS.onLangChange(render);
})();
