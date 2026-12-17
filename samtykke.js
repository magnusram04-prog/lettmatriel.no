// Meta-pikselen lastes bare etter at den besøkende har trykket «Godta» (ekomloven § 2-7b).
// Valget lagres i nettleseren (localStorage, nøkkel lm-samtykke) så banneret ikke kommer hver gang.
(function () {
  var PIXEL = "2139347600088895";
  var KEY = "lm-samtykke";
  var live = /^(www\.)?lettmateriell\.no$/.test(location.hostname);
  var queue = [];

  // Appen kaller lmMeta("CompleteRegistration") når en konto er laget. Uten samtykke skjer ingenting.
  window.lmMeta = function (event) {
    if (window.fbq) window.fbq("track", event);
    else queue.push(event);
  };
  // personvern.html har en knapp som kaller denne for å vise valget på nytt.
  window.lmEndreSamtykke = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  };
  // Knapp med data-endre-samtykke (ingen onclick i HTML-en, Modern Web Guidance R44).
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-endre-samtykke]")) window.lmEndreSamtykke();
  });

  // Pikselen sender adressen til Meta, og lenkene i e-postene våre har innloggingsnøkkelen i adressen.
  // Den lastes derfor aldri fra en slik lenke, og aldri når noen er logget inn.
  function privat() {
    if (/access_token|refresh_token|token_hash|[?&]code=/.test(location.href)) return true;
    try {
      return Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token/.test(k); });
    } catch (e) { return false; }
  }

  function loadPixel() {
    if (!live || window.fbq || privat()) return;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq.disablePushState = true; // ingen sending ved sidebytte i appen
    window.fbq("set", "autoConfig", false, PIXEL); // ingen automatisk lesing av knapper og skjemaer
    window.fbq("init", PIXEL);
    window.fbq("track", "PageView");
    while (queue.length) window.fbq("track", queue.shift());
  }

  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}
  if (choice === "ja") return loadPixel();
  if (choice === "nei") return;

  function show() {
    var box = document.createElement("div");
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Informasjonskapsler");
    box.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;max-width:560px;margin:0 auto;z-index:2147483000;background:#1f252b;color:#f2f4f3;border:1px solid #3a444c;border-radius:8px;padding:16px;font:15px/1.45 system-ui,Segoe UI,Arial,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)";
    box.innerHTML =
      '<p style="margin:0 0 12px">Kan vi måle om annonsene våre på Facebook og Instagram virker? Da får Meta vite at du var her, og lagrer informasjonskapsler i nettleseren din. <a href="/personvern.html#meta" style="color:#8fd3ae">Les mer</a></p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" data-valg="ja" style="font:inherit;padding:8px 16px;border-radius:6px;border:1px solid #2f8a5b;background:#2f8a5b;color:#fff;cursor:pointer">Godta</button>' +
      '<button type="button" data-valg="nei" style="font:inherit;padding:8px 16px;border-radius:6px;border:1px solid #8a959c;background:transparent;color:#f2f4f3;cursor:pointer">Avslå</button>' +
      "</div>";
    box.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-valg");
      if (!v) return;
      try { localStorage.setItem(KEY, v); } catch (err) {}
      box.remove();
      if (v === "ja") loadPixel();
    });
    document.body.prepend(box); // først i siden, så Tab når knappene med en gang
  }
  if (document.body) show();
  else document.addEventListener("DOMContentLoaded", show);
})();
