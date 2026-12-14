# m5-programmieren

Lernmaterial zum Modul M5 Programmieren (BD1), THWS, Fakultät Architektur und Bauingenieurwesen.

## Seiten

- [VL02 / VL02.1 Lernzielkontrolle](https://profhofmann.github.io/m5-programmieren/vl02_quiz.html) · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/vl02_quiz.pdf)
- [VL08 Vom Konzept zum Repository](https://profhofmann.github.io/m5-programmieren/vl08_repository.html): Git und GitHub, venv, requirements.txt, .gitignore, README · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/vl08_repository.pdf)
- [VL09 Oberflächen entwerfen](https://profhofmann.github.io/m5-programmieren/vl09_oberflaechen.html): Frontend und Backend, UI-Begriffe, Interaktionsprinzipien, Wireframe, Mockup und Prototyp, Bewertungsmatrix · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/vl09_oberflaechen.pdf)
- [Übung Vom Wireframe zum Projektbriefing](https://profhofmann.github.io/m5-programmieren/ue_projektbriefing.html): Wireframe für eine KI in Worte fassen, Projektbriefing als AGENTS.md, Fähigkeiten des eigenen KI-Werkzeugs prüfen · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/ue_projektbriefing.pdf)
- [VL10 KI-Grundlagen](https://profhofmann.github.io/m5-programmieren/vl10_ki_grundlagen.html): Begriffe, Geschichte und Funktionsweise von KI · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/vl10_ki_grundlagen.pdf)
- [KI-Labor](https://profhofmann.github.io/m5-programmieren/ki_labor.html): interaktive Boards zu Neuron, Gewichten, Training, Netz und Token · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/ki_labor.pdf)
- [Anleitung KI-Werkzeuge in der Projektarbeit](https://profhofmann.github.io/m5-programmieren/anleitung_ki_werkzeuge.html): Planung vor dem ersten Prompt, Chat oder Agent, ChatGPT, Claude, Codex und Claude Code, Zugang und Datenschutz · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/anleitung_ki_werkzeuge.pdf)
- [KI 2 Sprachmodelle und Werkzeuge](https://profhofmann.github.io/m5-programmieren/ki2_sprachmodelle.html): Token, Kontextfenster, Anbieter, Prompts, Prüfung von Ergebnissen · [PDF](https://profhofmann.github.io/m5-programmieren/pdf/ki2_sprachmodelle.pdf)

## PDF-Fassungen

Jede Seite hat in der Kopfleiste einen Button „PDF“. Er lädt die Druckfassung aus dem Ordner `pdf/` herunter; bei den Übungen sind dort die Lösungen eingetragen. Nach einer inhaltlichen Änderung werden die PDFs neu erzeugt:

```
pip install playwright
python werkzeuge/pdf_erzeugen.py
```

## Menü „Vorlesungen“

Jede Seite bindet `vl-menu.js` ein. Die Seiten ab VL10 nutzen zusätzlich `vl-kern.css` und `vl-kern.js` für Gestaltung, Vortragsmodus und Selbstkontrolle. Die Datei enthält die Liste aller Seiten und erzeugt daraus das Menü in der Kopfleiste. Für eine neue Seite wird dort ein Eintrag ergänzt und die Seite bindet im `<head>` die Zeile `<script src="vl-menu.js" defer></script>` ein.
