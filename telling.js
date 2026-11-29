// Teller sidevisninger og hendelser (klikk, mobil/pc, hvor langt man leser, hvor lenge man blir), bare som antall per dag.
// Ingen informasjonskapsler, ingen lagring i nettleseren, ingen IP og ingen id. Se personvern.html.
(function () {
  if (!/^(www\.)?lettmateriell\.no$/.test(location.hostname)) return;
  var ref = null;
  try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (e) {}
  // Lenkene i e-postene har ?fra=epost: tell dem som eget «domene», så vi ser klikk fra e-post uten ny tabell.
  if (/[?&]fra=epost/.test(location.search)) ref = "epost.lettmateriell.no";
  var key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFmaGlxY2NhbGRkbGZ2bXhqaXZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3NjQ5MTcsImV4cCI6MjEwODM0MDkxN30.yoEjcHJkRbF5asmTSjtvmkcM8sG5DjyXKw3zx15zQRg";
  var base = "https://afhiqccalddlfvmxjivs.supabase.co/rest/v1/rpc/";
  function post(fn, body) {
    try {
      fetch(base + fn, {
        method: "POST",
        keepalive: true,
        credentials: "omit",
        headers: { "Content-Type": "application/json", apikey: key, Authorization: "Bearer " + key },
        body: JSON.stringify(body),
      }).catch(function () {});
    } catch (e) {}
  }
  post("count_page_view", { p_path: location.pathname, p_ref: ref });

  var device = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobil" : "pc";
  function clean(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, " ").replace(/[^a-z0-9æøå .:\/#_-]/g, "").trim().slice(0, 60);
  }
  function spor(event, label) {
    post("count_event", { p_path: location.pathname, p_event: event, p_label: clean(label), p_device: device, p_ref: ref });
  }
  window.lmSpor = spor; // kontoskjemaet i appen teller feil og vellykkede kontoer med denne

  spor("visning", "");
  var fra = /[?&]fra=([^&#]+)/.exec(location.search);
  if (fra) spor("kampanje", decodeURIComponent(fra[1]));

  // Klikk: knapper og lenker. Merk et element med data-spor="navn" for å gi det et fast navn.
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-spor], a, button");
    if (!el) return;
    // I appen (forsiden etter innlogging) teller vi ikke: bare det besøkende ser.
    if (document.getElementById("root") && !el.closest(".landing") && !el.hasAttribute("data-spor")) return;
    var label = el.getAttribute("data-spor");
    if (!label && el.tagName === "A") {
      var href = el.getAttribute("href") || "";
      if (/^mailto:/i.test(href)) label = "mailto";
      else {
        try {
          var u = new URL(href, location.href);
          label = u.hostname.replace(/^www\./, "") === "lettmateriell.no" ? u.pathname + u.hash : u.hostname;
        } catch (err) { label = href; }
      }
    }
    if (!label) label = el.textContent;
    spor("klikk", label);
  }, true);

  // Hvor langt ned de leser: 25, 50, 75 og 100 %, én gang hver.
  var marks = [25, 50, 75, 100];
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var pct = h <= 0 ? 100 : (scrollY / h) * 100;
    while (marks.length && pct >= marks[0] - 1) spor("scroll", String(marks.shift()));
    if (!marks.length) removeEventListener("scroll", onScroll);
  }
  addEventListener("scroll", onScroll, { passive: true });

  // Hvor lenge de blir: bare mens siden er synlig når tiden er ute.
  [10, 30, 60, 180].forEach(function (s) {
    setTimeout(function () { if (!document.hidden) spor("tid", s + "s"); }, s * 1000);
  });
})();
