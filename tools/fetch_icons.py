#!/usr/bin/env python3
"""Récupère une icône PNG par extension dans `icons/`.

Le bundle Drive pointait vers le service favicon de Google : dépendance
externe, redirection 301, et aucune icône publiée dans le dépôt. Ici on
télécharge une fois le favicon (128×128) et on le publie à côté des scripts,
comme le fait le dépôt officiel.

Usage :
    python3 tools/fetch_icons.py --src . --out icons [--force] [--workers 8]
"""
from __future__ import annotations

import argparse
import json
import re
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

USER_AGENT = "Mozilla/5.0 (Linux; Android 13) EndlessSea/0.33"
PNG_MAGIC = b"\x89PNG\r\n\x1a\n"
JPEG_MAGIC = b"\xff\xd8\xff"


def host_of(url: str) -> str:
    return re.sub(r"^https?://", "", str(url or "")).split("/")[0].lower()


def fetch(url: str, timeout: int = 15) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=".")
    ap.add_argument("--out", default="icons")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--workers", type=int, default=8)
    args = ap.parse_args()

    src = Path(args.src)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    index = json.loads((src / "index.json").read_text(encoding="utf-8"))

    jobs = []
    for entry in index["extensions"]:
        slug = entry["apkUrl"].rsplit("/", 1)[-1].removesuffix(".js")
        target = out / f"{slug}.png"
        if target.is_file() and not args.force and target.stat().st_size > 200:
            continue
        jobs.append((slug, host_of(entry.get("sourceUrl", "")), target))

    def work(job):
        slug, host, target = job
        if not host:
            return slug, "hôte absent"
        for candidate in (
            f"https://www.google.com/s2/favicons?domain={host}&sz=128",
            f"https://icons.duckduckgo.com/ip3/{host}.ico",
            f"https://{host}/favicon.ico",
        ):
            try:
                data = fetch(candidate)
            except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError) as exc:
                last = str(exc)
                continue
            if len(data) < 200:
                last = f"trop petit ({len(data)} o)"
                continue
            if not (data.startswith(PNG_MAGIC) or data.startswith(JPEG_MAGIC) or data[:4] in (b"\x00\x00\x01\x00", b"GIF8")):
                last = "pas une image"
                continue
            target.write_bytes(data)
            return slug, f"ok ({len(data)} o)"
        return slug, last or "échec"

    ok = failed = 0
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        for slug, status in pool.map(work, jobs):
            if status.startswith("ok"):
                ok += 1
            else:
                failed += 1
                print(f"  {slug:<28} {status}")

    print(f"Icônes : {ok} récupérées, {failed} en échec, {len(list(out.glob('*.png')))} au total.")


if __name__ == "__main__":
    main()
