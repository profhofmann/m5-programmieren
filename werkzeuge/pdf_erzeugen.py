"""PDF-Fassungen der Vorlesungsseiten erzeugen.

Aufruf im Hauptordner des Repositorys:
    python werkzeuge/pdf_erzeugen.py                 # alle Seiten aus SEITEN
    python werkzeuge/pdf_erzeugen.py vl08_repository.html

Voraussetzung: pip install playwright, dazu Google Chrome oder
"playwright install chromium". Die PDFs werden im Ordner pdf/ gespeichert und
stehen über den Button "PDF" in der Kopfleiste der jeweiligen Seite zum Download bereit.
Nach jeder inhaltlichen Änderung einer Seite das Skript erneut ausführen.
"""
import datetime
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SEITEN = {
    "vl02_quiz.html": "VL02 und VL02.1 · Lernzielkontrolle",
    "vl08_repository.html": "VL08 · Vom Konzept zum Repository",
    "vl09_oberflaechen.html": "VL09 · Oberflächen entwerfen",
    "ue_projektbriefing.html": "Übung · Vom Wireframe zum Projektbriefing",
    "vl10_ki_grundlagen.html": "VL10 · KI-Grundlagen",
    "ki2_sprachmodelle.html": "KI 2 · Sprachmodelle und Werkzeuge",
    "ki_labor.html": "KI-Labor · Neuron, Training und Netz",
    "anleitung_ki_werkzeuge.html": "Anleitung · KI-Werkzeuge in der Projektarbeit",
}

KOPF = """<div style="width:100%;font-family:Inter,'Segoe UI',Arial,sans-serif;font-size:7.5px;color:#64748B;
padding:0 15mm;display:flex;justify-content:space-between;">
<span><b style="color:#002B49">M5 Programmieren</b> · {titel}</span><span>THWS · Fakultät Architektur und Bauingenieurwesen</span></div>"""

FUSS = """<div style="width:100%;font-family:Inter,'Segoe UI',Arial,sans-serif;font-size:7.5px;color:#64748B;
padding:0 15mm;display:flex;justify-content:space-between;">
<span>Prof. Christian Hofmann · Stand {stand}</span>
<span>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></span></div>"""


def browser_starten(p):
    try:
        return p.chromium.launch(channel="chrome")
    except Exception:
        return p.chromium.launch()


def main(namen):
    stand = datetime.date.today().strftime("%d.%m.%Y")
    (ROOT / "pdf").mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = browser_starten(p)
        for name in namen:
            titel = SEITEN.get(name, name)
            seite = browser.new_page(viewport={"width": 1100, "height": 1400})
            fehler = []
            seite.on("pageerror", lambda e: fehler.append(str(e)))
            seite.goto((ROOT / name).as_uri(), wait_until="load")
            seite.emulate_media(media="print")
            seite.evaluate("window.vlDruckvorbereitung && window.vlDruckvorbereitung(true)")
            ziel = ROOT / "pdf" / (pathlib.Path(name).stem + ".pdf")
            seite.pdf(
                path=str(ziel),
                format="A4",
                print_background=True,
                display_header_footer=True,
                header_template=KOPF.format(titel=titel),
                footer_template=FUSS.format(stand=stand),
                margin={"top": "18mm", "bottom": "17mm", "left": "15mm", "right": "15mm"},
            )
            seite.close()
            print(f"{ziel.relative_to(ROOT)}  ({ziel.stat().st_size // 1024} KB)" + (f"  JS-Fehler: {fehler}" if fehler else ""))
        browser.close()


if __name__ == "__main__":
    main(sys.argv[1:] or list(SEITEN))
