/* WeShelter Relief · /thank-you/ return page (Chuffed's return URL). */
(function () {
  "use strict";
  /* If Chuffed opened inside the on-page window, show this page full size */
  try { if (window.top !== window.self && window.top.location.host === location.host) { window.top.location.href = location.href; return; } } catch (e) {}
  var WS = window.WS;
  if (!WS) return;
  function choice() {
    try {
      var c = JSON.parse(localStorage.getItem("ws_last_choice") || "null");
      if (c && c.t && Date.now() - c.t < 24 * 3600 * 1000 && typeof c.amount === "number") return c;
    } catch (e) {}
    return null;
  }
  WS.onLangChange(function () {
    document.getElementById("check-badge").replaceChildren(WS.icon("check"));
    var c = choice();
    var a = document.getElementById("thanks-amount");
    a.hidden = !c;
    if (c) a.textContent = WS.t("thanks.chose", {
      amount: "\u2066£" + WS.fmtMoney(c.amount) + "\u2069",
      freq: c.freq === "monthly" ? WS.t("thanks.freqMonthly") : WS.t("thanks.freqOneTime")
    });
    document.getElementById("thanks-monthly").hidden = !!(c && c.freq !== "monthly") || WS.get("chuffed.monthlyEnabled") === false;
    document.getElementById("thanks-log").hidden = !WS.has(WS.get("distributionLog"));
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("#thanks-share");
    if (!b) return;
    var url = WS.get("site.url") || location.origin;
    var data = { title: WS.t("brand.name"), text: WS.t("footer.tagline"), url: url };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () {
      b.querySelector("span").textContent = WS.t("thanks.shareCopied");
    });
  });
})();
