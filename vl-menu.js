/* Menü „Vorlesungen“ für alle Seiten im Repository m5-programmieren.
   Für eine neue Seite genügt ein weiterer Eintrag in der Liste VL.
   Jede Seite bindet diese Datei im <head> ein:
   <script src="vl-menu.js" defer></script> */
(function () {
  "use strict";

  // Datei, Kürzel, Titel, Datum der Vorlesung
  var VL = [
    ["vl02_quiz.html", "VL02 / 02.1", "Lernzielkontrolle: Datentypen, Verzweigungen, Schleifen", ""],
    ["vl08_repository.html", "VL08", "Vom Konzept zum Repository", "30.11.2026"],
    ["vl09_oberflaechen.html", "VL09", "Oberflächen entwerfen", "07.12.2026"],
    ["ue_projektbriefing.html", "Übung", "Vom Wireframe zum Projektbriefing", "09.12.2026"],
    ["vl10_ki_grundlagen.html", "VL10 · KI 1", "KI-Grundlagen", "14.12.2026"],
    ["ki_labor.html", "KI-Labor", "Neuron, Training und Netz", ""],
    ["anleitung_ki_werkzeuge.html", "Anleitung", "KI-Werkzeuge in der Projektarbeit", ""],
    ["ki2_sprachmodelle.html", "KI 2", "Sprachmodelle und Werkzeuge", ""]
  ];

  var css = [
    ".vlm { position: relative; }",
    ".topbar .tools .vlm-btn { background: rgba(255,255,255,0.1); color: #fff; border: 1px solid rgba(255,255,255,0.25); border-radius: 6px; padding: 0.25rem 0.6rem; font: inherit; font-size: 0.8rem; font-weight: 600; line-height: 1.5; cursor: pointer; white-space: nowrap; }",
    ".topbar .tools .vlm-btn:hover { background: rgba(255,255,255,0.2); }",
    ".topbar .tools .vlm-btn:focus-visible { outline: 2px solid var(--thws-orange, #FF6A00); outline-offset: 2px; }",
    ".topbar .tools .vlm-btn::after { content: \" ▾\"; font-size: 0.7rem; }",
    ".topbar .tools .vlm-btn[aria-expanded=\"true\"], .topbar .tools .vlm-btn[aria-expanded=\"true\"]:hover { background: #fff; color: var(--thws-navy, #002B49); border-color: #fff; }",
    ".vlm-list { position: absolute; right: 0; top: calc(100% + 6px); z-index: 200; box-sizing: border-box; margin: 0; padding: 0.35rem; width: 340px; max-width: calc(100vw - 24px); background: #fff; border-radius: 10px; box-shadow: 0 12px 32px rgba(0,0,0,0.28); border: 1px solid #E2E8F0; text-align: left; }",
    ".vlm-list[hidden] { display: none; }",
    ".vlm-list a { display: grid; grid-template-columns: 5.6rem 1fr; gap: 0.1rem 0.6rem; align-items: baseline; padding: 0.5rem 0.65rem; border-radius: 7px; color: #0F172A; text-decoration: none; font-size: 0.88rem; font-weight: 400; line-height: 1.35; background: none; }",
    ".vlm-list a:hover, .vlm-list a:focus-visible { background: #FFF4EC; outline: none; }",
    ".vlm-list a b { color: var(--thws-navy, #002B49); font-size: 0.82rem; white-space: nowrap; }",
    ".vlm-list a small { grid-column: 2; color: #64748B; font-size: 0.76rem; }",
    ".vlm-list a[aria-current=\"page\"] { background: #F1F5F9; box-shadow: inset 3px 0 0 var(--thws-orange, #FF6A00); }",
    "@media (max-width: 560px) { .vlm-list { position: fixed; left: 12px; right: 12px; width: auto; max-width: none; } }",
    "@media print { .vlm { display: none !important; } }"
  ].join("\n");

  function aktuelleDatei() {
    return location.pathname.split("/").pop() || "index.html";
  }

  function bauen() {
    var tools = document.querySelector(".topbar .tools");
    if (!tools || document.querySelector(".vlm")) return;

    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    var hier = aktuelleDatei();
    var box = document.createElement("div");
    box.className = "vlm";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vlm-btn";
    btn.textContent = "Vorlesungen";
    btn.title = "Zu einer anderen Vorlesung wechseln";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "vlm-list");
    var list = document.createElement("div");
    list.className = "vlm-list";
    list.id = "vlm-list";
    list.hidden = true;

    VL.forEach(function (v) {
      var a = document.createElement("a");
      a.href = v[0];
      var b = document.createElement("b"); b.textContent = v[1];
      var t = document.createElement("span"); t.textContent = v[2];
      a.appendChild(b); a.appendChild(t);
      var info = v[0] === hier ? (v[3] ? v[3] + " · diese Seite" : "diese Seite") : v[3];
      if (v[0] === hier) a.setAttribute("aria-current", "page");
      if (info) { var sm = document.createElement("small"); sm.textContent = info; a.appendChild(sm); }
      list.appendChild(a);
    });
    box.appendChild(btn);
    box.appendChild(list);
    tools.insertBefore(box, tools.firstChild);

    function setzen(offen) {
      list.hidden = !offen;
      btn.setAttribute("aria-expanded", offen ? "true" : "false");
      if (!offen) return;
      // Auf dem Handy die Liste unterhalb der Kopfleiste ausrichten
      var bar = document.querySelector(".topbar");
      list.style.left = ""; list.style.right = "";
      if (window.matchMedia("(max-width: 560px)").matches && bar) { list.style.top = (bar.getBoundingClientRect().bottom + 6) + "px"; return; }
      list.style.top = "";
      // Reicht der Platz links nicht, an der linken Kante der Schaltfläche ausrichten
      if (list.getBoundingClientRect().left < 8) { list.style.right = "auto"; list.style.left = "0"; }
    }
    btn.addEventListener("click", function (e) { e.stopPropagation(); setzen(list.hidden); });
    document.addEventListener("click", function (e) { if (!list.hidden && !box.contains(e.target)) setzen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !list.hidden) { setzen(false); btn.focus(); }
    });
    window.addEventListener("scroll", function () { if (!list.hidden && list.style.top) setzen(false); }, { passive: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bauen);
  else bauen();
})();
