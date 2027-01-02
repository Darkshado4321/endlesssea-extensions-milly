#!/usr/bin/env python3
"""render-service.py — le service de rendu que le harnais attendait sans l'avoir.

`sandbox.js` appelle `http.getRendered(url, headers, waitMs)`, qui interroge
`ES_RENDER_URL` (par défaut `http://127.0.0.1:8791/render?url=…`). Ce service
n'existait pas dans l'atelier : toutes les sources dont le catalogue ou le
lecteur est monté en JavaScript étaient donc mesurées « sans carte » ou
« sans lien » — exactement ce que l'application, elle, sait faire (elle rend la
page dans une WebView).

Ce n'est pas un contournement du site : on rend la page comme l'application,
avec le même agent utilisateur.

    python3 tools/render-service.py --port 8791

Puis, pour mesurer avec rendu :

    node tools/verifie_promotion.js --slugs … --par 2

Architecture : Playwright **sync** est lié au fil qui l'a créé, et le serveur
HTTP est multi-fils (« cannot switch to a different thread »). Un seul fil
possède donc le navigateur ; les requêtes passent par une file. Les rendus sont
sérialisés — c'est le chemin lent, utilisé en repli seulement.

Les images, polices et médias ne sont pas téléchargés : seul le DOM compte et
cela divise le temps de rendu par trois.
"""
from __future__ import annotations

import argparse
import json
import queue
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import sync_playwright

UA = (
    "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 EndlessSea/0.33"
)

FIL = queue.Queue()


class Tache:
    __slots__ = ("url", "attendre", "referer", "html", "erreur", "fin")

    def __init__(self, url: str, attendre: int, referer: str):
        self.url = url
        self.attendre = attendre
        self.referer = referer
        self.html = ""
        self.erreur = ""
        self.fin = threading.Event()


def fil_de_rendu():
    """Unique propriétaire de Playwright : boucle sur la file."""
    with sync_playwright() as p:
        navigateur = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
        while True:
            tache = FIL.get()
            if tache is None:
                break
            page = None
            try:
                page = navigateur.new_page(user_agent=UA, viewport={"width": 412, "height": 915})
                page.route(
                    "**/*",
                    lambda route: route.abort()
                    if route.request.resource_type in ("image", "font", "media")
                    else route.continue_(),
                )
                entetes = {"Accept-Language": "en-US,en;q=0.9,fr;q=0.8"}
                if tache.referer:
                    entetes["Referer"] = tache.referer
                page.set_extra_http_headers(entetes)
                try:
                    page.goto(tache.url, wait_until="domcontentloaded", timeout=25000)
                except Exception:
                    pass  # page lente : on rend ce qui est déjà là
                try:
                    page.wait_for_load_state("networkidle", timeout=tache.attendre or 3500)
                except Exception:
                    page.wait_for_timeout(min(tache.attendre or 3500, 6000))
                tache.html = page.content()
            except Exception as exc:  # noqa: BLE001 — on rend l'erreur au harnais
                tache.erreur = str(exc)
                # un onglet planté ne doit pas emporter le navigateur
                try:
                    if page is not None:
                        page.close()
                    page = None
                    if "crash" in tache.erreur.lower() or "closed" in tache.erreur.lower():
                        navigateur = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
                except Exception:
                    pass
            finally:
                if page is not None:
                    try:
                        page.close()
                    except Exception:
                        pass
                tache.fin.set()
        navigateur.close()


class Gestion(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        print(f"[rendu] {fmt % args}", flush=True)

    def _repondre(self, code: int, corps: str):
        donnees = corps.encode("utf-8", "replace")
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(donnees)))
        self.end_headers()
        self.wfile.write(donnees)

    def do_GET(self):  # noqa: N802
        u = urlparse(self.path)
        chemin = u.path.rstrip("/") or "/"
        if chemin == "/sante":
            self._repondre(200, json.dumps({"etat": "ok", "file": FIL.qsize()}))
            return
        if chemin != "/render":
            self._repondre(404, "usage : /render?url=…&wait=…&referer=…")
            return
        q = parse_qs(u.query)
        cible = (q.get("url") or [""])[0]
        if not cible.startswith(("http://", "https://")):
            self._repondre(400, "url manquante ou invalide")
            return
        attendre = int((q.get("wait") or ["3500"])[0] or 3500)
        tache = Tache(cible, attendre, (q.get("referer") or [""])[0])
        FIL.put(tache)
        if not tache.fin.wait(timeout=60):
            self._repondre(504, "rendu trop long")
            return
        if tache.erreur and not tache.html:
            self._repondre(500, f"rendu impossible : {tache.erreur}")
            return
        self._repondre(200, tache.html)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8791)
    ap.add_argument("--hote", default="0.0.0.0")
    args = ap.parse_args()
    threading.Thread(target=fil_de_rendu, daemon=True).start()
    serveur = ThreadingHTTPServer((args.hote, args.port), Gestion)
    serveur.daemon_threads = True
    print(f"service de rendu : http://{args.hote}:{args.port}/render?url=…", flush=True)
    serveur.serve_forever()


if __name__ == "__main__":
    main()
