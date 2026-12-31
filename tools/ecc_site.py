"""Extraction robuste de la configuration SITE embarquée dans un script publié.

Le texte peut être indenté ou compact : on scanne les accolades en tenant compte
des chaînes et des échappements, au lieu de s'appuyer sur un motif multiligne
qui échoue dès que le JSON tient sur une ligne.
"""
from __future__ import annotations

MARKER = "const SITE = "


def extract_site_json(text: str) -> str | None:
    start = text.find(MARKER)
    if start < 0:
        return None
    i = start + len(MARKER)
    while i < len(text) and text[i] not in "{[":
        i += 1
    if i >= len(text):
        return None
    opener = text[i]
    closer = "}" if opener == "{" else "]"
    depth = 0
    in_string = False
    escaped = False
    for j in range(i, len(text)):
        ch = text[j]
        if in_string:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
        elif ch == opener:
            depth += 1
        elif ch == closer:
            depth -= 1
            if depth == 0:
                return text[i : j + 1]
    return None
