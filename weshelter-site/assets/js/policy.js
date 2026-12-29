/* WeShelter Relief · policy pages (Privacy, Terms, Refunds, Zakat). */
(function () {
  "use strict";
  var WS = window.WS;
  if (!WS) return;
  WS.onLangChange(function () {
    var key = document.body.getAttribute("data-policy-key");
    if (key) document.title = WS.t(key) + " | " + WS.t("brand.name");
    var lu = document.getElementById("last-updated");
    var d = WS.get("policies.lastUpdated");
    if (lu) {
      lu.hidden = !d;
      if (d) lu.textContent = WS.t("policy.lastUpdated", { date: WS.fmtDate(d) });
    }
    var zakatOn = WS.get("zakat.enabled") === true && (WS.safeUrl(WS.get("zakat.donationFormUrl")) || WS.safeUrl(WS.get("zakat.campaignUrl")));
    document.querySelectorAll("[data-zakat-off]").forEach(function (n) { n.hidden = !!zakatOn || n.closest("[data-lang-block]").hidden; });
  });
})();
