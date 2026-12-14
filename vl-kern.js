/* Gemeinsame Funktionen der Vorlesungsseiten ab VL10 (Modul M5 Programmieren, THWS).
   Die Seite legt vor dem Laden dieser Datei fest:
     window.VL_KONFIG = { id: "vl10", stufen: [[0, "…"], [25, "…"], …] };
     window.VL_SEITE = function (K) { … eigene Übungen der Seite … };
   Bausteine im HTML: .folie, .qc, .zuordnung/.zo, .flip, .person, .shot, .zeitstrahl, [data-schritt]. */
(function () {
  "use strict";
  var KONF = window.VL_KONFIG || {};
  var ID = KONF.id || "vl";
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function alle(sel, wurzel) { return Array.prototype.slice.call((wurzel || document).querySelectorAll(sel)); }
  var body = document.body, html = document.documentElement;
  var EDIT = /bearbeiten/.test(location.search + location.hash);

  // ---------- Punktestand ----------
  var Score = (function () {
    var pts = 0, max = 0, got = {};
    var box = el("div", "scorebox", '<span class="lvl" id="sb-lvl"></span><b id="sb-pts">0</b> von <span id="sb-max">0</span> Punkten<div class="bar"><div id="sb-bar"></div></div><span class="plus" id="sb-plus"></span>');
    body.appendChild(box);
    var stufen = KONF.stufen || [[0, "Start"], [50, "Halbzeit"], [90, "Ziel"]];
    function upd() {
      var pct = max ? 100 * pts / max : 0, l = stufen[0][1];
      stufen.forEach(function (x) { if (pct >= x[0]) l = x[1]; });
      $("sb-pts").textContent = pts; $("sb-max").textContent = max;
      $("sb-bar").style.width = pct + "%"; $("sb-lvl").textContent = "Stufe: " + l;
      var fin = $("final-score");
      if (fin) fin.textContent = pts + " von " + max + " Punkten, Stufe „" + l + "“.";
    }
    upd();
    return {
      reg: function (n) { max += n; upd(); },
      award: function (id, p) {
        if (got.hasOwnProperty(id)) return;
        got[id] = p; pts += p; upd();
        if (p > 0) { var pl = $("sb-plus"); pl.textContent = "+" + p; pl.classList.remove("go"); void pl.offsetWidth; pl.classList.add("go"); }
      },
      has: function (id) { return got.hasOwnProperty(id); }
    };
  })();

  // ---------- Höhe der Kopfleiste ----------
  var bar = document.querySelector(".topbar");
  function setBar() { html.style.setProperty("--bar-h", bar.offsetHeight + "px"); }
  setBar();
  window.addEventListener("resize", setBar);

  // ---------- Quiz: genau eine Antwort richtig ----------
  alle(".qc").forEach(function (q, i) {
    var id = "qc" + i, ok = q.dataset.correct, fb = q.querySelector(".fb");
    Score.reg(1);
    var richtig = q.querySelector('.opt[data-k="' + ok + '"]');
    if (richtig) {
      richtig.classList.add("ist-richtig-druck");
      var lz = el("div", "loesung");
      lz.innerHTML = "<p><b>Richtig ist " + richtig.querySelector(".pre").textContent + ".</b> " + (q.dataset.fb || "") + "</p>";
      q.appendChild(lz);
    }
    alle(".opt", q).forEach(function (b) {
      b.addEventListener("click", function () {
        if (EDIT) return;
        var gut = b.dataset.k === ok;
        alle(".opt", q).forEach(function (x) { x.disabled = true; });
        b.classList.add(gut ? "correct" : "wrong");
        if (!gut && richtig) richtig.classList.add("correct");
        fb.className = "fb " + (gut ? "ok" : "no");
        fb.textContent = (gut ? "Richtig. " : "Nicht richtig. ") + (q.dataset.fb || "");
        Score.award(id, gut ? 1 : 0);
      });
    });
  });

  // ---------- Zuordnung: je Karte die passende Gruppe wählen ----------
  alle(".zuordnung").forEach(function (z, zi) {
    var gruppen = (z.dataset.gruppen || "").split("|").map(function (g) { var p = g.split(":"); return { k: p[0], name: p[1] }; });
    var namen = {}; gruppen.forEach(function (g) { namen[g.k] = g.name; });
    alle(".zo", z).forEach(function (karte, i) {
      var id = "zo" + zi + "-" + i, erster = true;
      Score.reg(1);
      var wahl = el("div", "wahl");
      gruppen.forEach(function (g) {
        var b = el("button", "", g.name); b.type = "button";
        b.addEventListener("click", function () {
          if (EDIT) return;
          if (g.k === karte.dataset.k) {
            b.classList.add("richtig"); karte.classList.add("ok");
            alle("button", wahl).forEach(function (x) { x.disabled = true; });
            Score.award(id, erster ? 1 : 0);
          } else { b.classList.add("falsch"); b.disabled = true; erster = false; }
        });
        wahl.appendChild(b);
      });
      var warum = karte.querySelector(".warum");
      karte.insertBefore(wahl, warum);
      if (warum) warum.innerHTML = "<b>" + namen[karte.dataset.k] + ".</b> " + warum.innerHTML;
    });
  });

  // ---------- Begriffskarten ----------
  alle(".flip").forEach(function (card) {
    if (!card.querySelector(".hint")) card.querySelector(".flip-front").appendChild(el("span", "hint", "anklicken"));
    card.setAttribute("tabindex", "0"); card.setAttribute("role", "button");
    var toggle = function () { if (!EDIT) card.classList.toggle("flipped"); };
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); toggle(); } });
  });

  // ---------- Personenkarten: Foto aus img/personen/, sonst Initialen ----------
  alle(".person .foto[data-bild]").forEach(function (f) {
    var img = new Image();
    img.alt = "Porträt " + (f.closest(".person").querySelector("h4") || {}).textContent;
    img.onload = function () {
      alle(".ini", f).forEach(function (x) { x.remove(); });
      f.insertBefore(img, f.firstChild);
      var n = f.closest(".person").querySelector(".nachweis");
      if (n && f.dataset.nachweis) n.textContent = "Foto: " + f.dataset.nachweis;
    };
    img.src = f.dataset.bild;
  });

  // ---------- Screenshots mit Bildplatz ----------
  alle(".shot[data-bild]").forEach(function (s) {
    var platz = s.querySelector(".platz"), img = new Image();
    img.alt = s.dataset.alt || "Bildschirmfoto";
    img.onload = function () { if (platz) platz.replaceWith(img); };
    img.src = s.dataset.bild;
  });

  // ---------- Zeitstrahl ----------
  alle(".zeitstrahl").forEach(function (zs) {
    var detail = zs.parentNode.querySelector(".zs-detail");
    var liste = el("table", "zs-liste");
    alle(".zs", zs).forEach(function (b, i) {
      b.type = "button";
      var j = b.querySelector(".j").textContent;
      liste.appendChild(el("tr", "", "<td style='white-space:nowrap'><b>" + j + "</b></td><td><b>" + b.dataset.titel + ".</b> " + b.dataset.text + "</td>"));
      b.addEventListener("click", function () {
        alle(".zs", zs).forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        detail.innerHTML = "<h4>" + j + " · " + b.dataset.titel + "</h4><p>" + b.dataset.text + "</p>";
      });
      if (i === 0) b.click();
    });
    zs.parentNode.appendChild(liste);
  });

  // ---------- Menü: aktuelles Modul hervorheben ----------
  var navLinks = alle(".topbar nav a[href^='#']");
  function spy() {
    if (body.classList.contains("present")) return;
    var y = bar.offsetHeight + 40, akt = null;
    navLinks.forEach(function (a) {
      var z = document.querySelector(a.getAttribute("href"));
      if (z && z.getBoundingClientRect().top <= y) akt = a;
    });
    navLinks.forEach(function (a) { a.classList.toggle("aktiv", a === akt); });
  }
  window.addEventListener("scroll", spy, { passive: true });
  spy();

  // ---------- Vortragsmodus: eine Folie je Bildschirm ----------
  var folien = alle("main > .folie");
  var Vortrag = (function () {
    var i = 0, an = false;
    var vbar = el("div", "vbar no-print",
      '<button type="button" id="v-zur" title="Zurück (Pfeil links)">‹</button>' +
      '<button type="button" id="v-vor" title="Weiter (Pfeil rechts oder Leertaste)">›</button>' +
      '<span id="v-nr"></span><span class="wo" id="v-wo"></span><div class="fort"><div id="v-fort"></div></div>' +
      '<span class="hilfe"><kbd>←</kbd> <kbd>→</kbd> blättern · <kbd>F</kbd> Vollbild · <kbd>Esc</kbd> beenden</span>' +
      '<button type="button" id="v-voll">Vollbild</button><button type="button" id="v-ende">Beenden</button>');
    body.appendChild(vbar);
    function schritte(f) { return alle("[data-schritt]", f); }
    function modulVon(k) {
      for (var j = k; j >= 0; j--) if (folien[j].classList.contains("modul") || folien[j].classList.contains("titel")) {
        var h = folien[j].querySelector("h2, h1"); return h ? h.textContent : "";
      }
      return "";
    }
    function zeigen(k, alleSchritte) {
      i = Math.max(0, Math.min(folien.length - 1, k));
      folien.forEach(function (f, j) { f.classList.toggle("aktiv", j === i); });
      schritte(folien[i]).forEach(function (s) { s.classList.toggle("wartet", !alleSchritte); });
      folien[i].scrollTop = 0;
      $("v-nr").textContent = (i + 1) + " / " + folien.length;
      $("v-wo").textContent = modulVon(i);
      $("v-fort").style.width = (100 * (i + 1) / folien.length) + "%";
      if (folien[i].id && history.replaceState) history.replaceState(null, "", "#" + folien[i].id);
    }
    function vor() {
      var w = schritte(folien[i]).filter(function (s) { return s.classList.contains("wartet"); });
      if (w.length) { w[0].classList.remove("wartet"); return; }
      if (i < folien.length - 1) zeigen(i + 1, false);
    }
    function zurueck() { if (i > 0) zeigen(i - 1, true); }
    function start() {
      var y = bar.offsetHeight + 20, k = 0;
      folien.forEach(function (f, j) { if (f.getBoundingClientRect().top <= y) k = j; });
      an = true; html.classList.add("present"); body.classList.add("present");
      $("present").classList.add("on"); setBar(); zeigen(k, true);
    }
    function ende() {
      an = false; html.classList.remove("present"); body.classList.remove("present");
      $("present").classList.remove("on");
      folien.forEach(function (f) { f.classList.remove("aktiv"); });
      alle("[data-schritt]").forEach(function (s) { s.classList.remove("wartet"); });
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      setBar();
      folien[i].scrollIntoView();
    }
    function vollbild() {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (html.requestFullscreen) html.requestFullscreen().catch(function () {});
    }
    $("present").addEventListener("click", function () { if (an) ende(); else start(); });
    $("v-vor").addEventListener("click", vor); $("v-zur").addEventListener("click", zurueck);
    $("v-ende").addEventListener("click", ende); $("v-voll").addEventListener("click", vollbild);
    window.addEventListener("resize", function () { if (an) setBar(); });
    document.addEventListener("keydown", function (e) {
      if (!an || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tag = t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable) return;
      var k = e.key;
      if (k === " " && (tag === "BUTTON" || tag === "A" || t.getAttribute("role") === "button")) return;
      if (k === "ArrowRight" || k === "PageDown" || k === " ") { e.preventDefault(); vor(); }
      else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); zurueck(); }
      else if (k === "Home") { e.preventDefault(); zeigen(0, true); }
      else if (k === "End") { e.preventDefault(); zeigen(folien.length - 1, true); }
      else if (k === "Escape") { ende(); }
      else if (k === "f" || k === "F") { vollbild(); }
    });
    return { start: start, ende: ende, zeigen: zeigen, an: function () { return an; }, gehe: function (id) {
      folien.forEach(function (f, j) { if (f.id === id || f.querySelector("#" + id)) zeigen(j, true); });
    } };
  })();
  // Sprünge aus Menü und Modulübersicht funktionieren auch im Vortragsmodus
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href^='#']");
    if (!a || !Vortrag.an()) return;
    var id = a.getAttribute("href").slice(1);
    if (id && document.getElementById(id)) { e.preventDefault(); Vortrag.gehe(id); }
  });

  // ---------- Druckfassung und PDF ----------
  (function () {
    function vorbereiten(an) {
      alle(".qc .opt.ist-richtig-druck").forEach(function (o) { o.classList.toggle("ist-richtig", an); });
      if (an && Vortrag.an()) Vortrag.ende();
      document.dispatchEvent(new CustomEvent("vl-druck", { detail: an }));
    }
    window.vlDruckvorbereitung = vorbereiten;
    window.addEventListener("beforeprint", function () { vorbereiten(true); });
    window.addEventListener("afterprint", function () { vorbereiten(false); });
    var pdf = $("pdf");
    if (pdf) pdf.addEventListener("click", function (e) {
      if (location.protocol === "file:") { e.preventDefault(); window.print(); }
    });
  })();

  function copyText(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = "Kopiert"; setTimeout(function () { btn.textContent = o; }, 1200); };
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {} body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  // ---------- Übungen der Seite ----------
  var K = { Score: Score, store: store, $: $, el: el, alle: alle, copyText: copyText, EDIT: EDIT, ID: ID };
  if (typeof window.VL_SEITE === "function") window.VL_SEITE(K);

  // ---------- Bearbeitungsmodus (Aufruf mit ?bearbeiten) ----------
  if (EDIT) (function () {
    body.classList.add("editing");
    var KEY = ID + "-edit-" + location.pathname, saved = {};
    try { saved = JSON.parse(store.get(KEY) || "{}") || {}; } catch (e) { saved = {}; }
    alle(".qc[data-fb]").forEach(function (q) {
      var d = el("div", "edit-attr"); d.dataset.label = "Erklärung nach dem Antworten"; d.textContent = q.dataset.fb; q.appendChild(d);
    });
    alle(".zs").forEach(function (b) {
      var d = el("div", "edit-attr"); d.dataset.label = "Zeitstrahl " + b.querySelector(".j").textContent + ": " + b.dataset.titel; d.textContent = b.dataset.text;
      b.closest(".folie").appendChild(d);
    });
    alle("main .opt").forEach(function (bt) {
      var d = el("div", bt.className), t = el("span", "opt-t");
      Array.prototype.slice.call(bt.childNodes).forEach(function (n) { if (n.nodeType === 1 && n.classList.contains("pre")) d.appendChild(n); else t.appendChild(n); });
      d.appendChild(t); bt.replaceWith(d);
    });
    var skip = ".print-only, .scorebox, .edit-bar, .vbar, .opts .pre, #final-score, .wahl, .zeitstrahl, .zs-detail, .zs-liste, .loesung, svg, .werkzeug, .rahmen, .platz";
    var sel = "h1, h2, h3, h4, p, li, td, th, figcaption, pre, .edit-attr, .opt-t, .mnr";
    var blockKids = "p, ul, ol, table, pre, div, h2, h3, h4, li";
    var els = [];
    alle("main " + sel).forEach(function (x) {
      if (!x.classList.contains("edit-attr") && x.closest(skip)) return;
      if (x.parentElement.closest("[data-ed]")) return;
      if (x.querySelector(blockKids)) return;
      x.dataset.ed = els.length; x.setAttribute("contenteditable", "true");
      x._orig = x.innerText.trim(); els.push(x);
    });
    els.forEach(function (x) { if (saved.hasOwnProperty(x._orig)) x.innerHTML = saved[x._orig]; });
    document.querySelector("main").addEventListener("click", function (e) {
      if (e.target.closest("a, label, button, summary")) e.preventDefault();
      e.stopPropagation();
    }, true);
    function wo(x) {
      var f = x.closest(".folie"), h = f && f.querySelector("h2, h1");
      return h ? h.innerText.trim() : "Kopf der Seite";
    }
    function aenderungen() {
      var list = [];
      els.forEach(function (x) {
        var neu = x.innerText.trim(), ch = neu !== x._orig;
        x.classList.toggle("changed", ch);
        if (ch) list.push({ el: x, alt: x._orig, neu: neu });
      });
      return list;
    }
    var eb = el("div", "edit-bar", '<b>Bearbeitungsmodus</b><span class="msg">Text anklicken und ändern. Gelb markiert = geändert.</span><span id="ed-n" class="msg"></span>' +
      '<button type="button" class="btn primary" id="ed-copy">Änderungen kopieren</button>' +
      '<button type="button" class="btn secondary" id="ed-reset">Alle verwerfen</button>' +
      '<button type="button" class="btn outline" id="ed-exit">Beenden</button>');
    body.appendChild(eb);
    function save() {
      var s = {};
      els.forEach(function (x) { if (x.innerText.trim() !== x._orig) s[x._orig] = x.innerHTML; });
      store.set(KEY, JSON.stringify(s));
      var n = aenderungen().length;
      $("ed-n").textContent = n ? n + " Änderung" + (n > 1 ? "en" : "") : "";
    }
    document.addEventListener("input", function (e) { if (e.target.closest("[data-ed]")) save(); });
    save();
    $("ed-copy").addEventListener("click", function () {
      var list = aenderungen(), b = this;
      if (!list.length) { b.textContent = "Keine Änderungen"; setTimeout(function () { b.textContent = "Änderungen kopieren"; }, 1400); return; }
      var txt = "Änderungen an der Seite " + document.title + " (" + list.length + ")\n";
      list.forEach(function (c, k) {
        txt += "\n--- " + (k + 1) + ". Folie: " + wo(c.el) + (c.el.dataset.label ? " / " + c.el.dataset.label : "") + "\nALT: " + c.alt + "\nNEU: " + c.neu + "\n";
      });
      copyText(txt, b);
    });
    $("ed-reset").addEventListener("click", function () {
      if (!window.confirm("Alle Änderungen in diesem Browser verwerfen?")) return;
      store.set(KEY, "{}"); location.reload();
    });
    $("ed-exit").addEventListener("click", function () { location.href = location.pathname; });
  })();
})();
