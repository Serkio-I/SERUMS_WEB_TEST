#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Sincroniza la app con serums_banco_data.js (fuente única de datos).
Desde T-45 los datos viven en datos/banco.js (EXAMES, EXAM_LABELS, BANK_VERSION), que se
regenera COMPLETO en cada corrida; los textos siguen en index.html. js/app.js (lógica) no se toca.

Hace, de forma idempotente:
  1. Escribe EXAMES (todos los exámenes del data.js) en datos/banco.js, con BANK_VERSION (huella SHA-1).
  2. Regenera EXAM_LABELS (etiqueta + subtítulo por examen).
  3. Regenera los botones .chip del filtro de exámenes.
  4. Actualiza los textos de cabecera/pie con el conteo total.

Uso:
    python tools/sync_index.py

Después de cualquier `registro.py import`, correr esto y la app queda al día.
"""
import hashlib
import io
import json
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_JS = os.path.join(BASE, "serums_banco_data.js")
INDEX = os.path.join(BASE, "index.html")
BANCO_JS = os.path.join(BASE, "datos", "banco.js")
BANCO_HEAD = ("// Pacha Med · banco de preguntas. ARCHIVO GENERADO por tools/sync_index.py desde serums_banco_data.js: NO EDITAR A MANO.\n"
              "// Se carga antes de js/app.js. Huella del banco: ver BANK_VERSION.\n")

# Etiquetas de presentación (label, subtítulo). El orden manda en las pestañas.
LABELS = {
    "2024-II-I": ("SERUMS 2024-II (Med. I)", "Medicina Humana · Examen 2024-II · Medicina I"),
    "2025-I":    ("SERUMS 2025-I", "Medicina Humana · Evaluación 06/04/2025"),
    "2025-II":   ("SERUMS 2025-II", "Medicina Humana · Evaluación 24/08/2025"),
    "2026-I":    ("SERUMS 2026-I", "Medicina Humana · Evaluación 19/04/2026"),
    "2026-II":   ("SERUMS 2026-II", "Medicina Humana · Evaluación 09/08/2026"),
    "ENAM-2026-E2": ("ENAM 2026 Extraordinario II", "ENAM · 05/07/2026 · ASPEFAM"),
    "ENAM-2026-E1": ("ENAM 2026 Extraordinario I", "ENAM · 26/04/2026 · ASPEFAM"),
    "ENAM-2025-E2": ("ENAM 2025 Extraordinario II", "ENAM · 07/12/2025 · ASPEFAM"),
    "ENAM-2025-O": ("ENAM 2025 Ordinario", "ENAM · 12/10/2025 · ASPEFAM"),
    "ENAM-2025-PRE": ("ENAM 2025 Preinternos", "ENAM · 12/10/2025 · versión preinternos"),
    "ENAM-2025-E1": ("ENAM 2025 Extraordinario I", "ENAM · 30/03/2025 · ASPEFAM"),
    "ENAM-2024-O": ("ENAM 2024 Ordinario", "ENAM · 17/11/2024 · ASPEFAM"),
    "ENAM-2024-E2": ("ENAM 2024 Extraordinario II", "ENAM · 14/07/2024 · ASPEFAM"),
    "ENAM-2024-E1": ("ENAM 2024 Extraordinario I", "ENAM · 17/03/2024 · ASPEFAM"),
    "ENAM-2023-O": ("ENAM 2023 Ordinario", "ENAM · 03/12/2023 · ASPEFAM"),
    "ENAM-2021-E2": ("ENAM 2021 Extraordinario II", "ENAM · 29/08/2021 · ASPEFAM"),
    "ENAM-2021-E1": ("ENAM 2021 Extraordinario I", "ENAM · 05/06/2021 · ASPEFAM"),
    "ENAM-2020-O": ("ENAM 2020 Ordinario", "ENAM · 25/04/2021 · ASPEFAM"),
    "ENAM-2020-E": ("ENAM 2020 Extraordinario I", "ENAM · 08/03/2020 · ASPEFAM"),
    "GEN-ANEMIA": ("Práctica · Anemia NTS 213", "Generadas y cotejadas con la NTS 213-MINSA-2024 · no oficiales"),
    "ENAM-BANCO-SELECTO": ("Banco Selecto", "Banco por especialidad · clave de la academia, no oficial"),
}
ORDER = ["2024-II-I", "2025-I", "2025-II", "2026-I", "2026-II", "GEN-ANEMIA",
         "ENAM-2026-E2", "ENAM-2026-E1", "ENAM-2025-E2", "ENAM-2025-O", "ENAM-2025-PRE",
         "ENAM-2025-E1", "ENAM-2024-O", "ENAM-2024-E2", "ENAM-2024-E1", "ENAM-2023-O",
         "ENAM-2021-E2", "ENAM-2021-E1", "ENAM-2020-O", "ENAM-2020-E", "ENAM-BANCO-SELECTO"]



def load_data():
    with io.open(DATA_JS, encoding="utf-8") as f:
        t = f.read()
    b, e = t.find("{"), t.rfind("}")
    return json.loads(t[b:e + 1])


def main():
    data = load_data()
    total = sum(len(v) for v in data.values())
    exams = [k for k in ORDER if k in data]
    exams += [k for k in data if k not in exams]
    # reordenar cronológicamente para que "Todas" respete el orden de las pestañas
    data = {k: data[k] for k in exams}

    # 1) y 2) datos/banco.js completo: EXAMES + EXAM_LABELS + BANK_VERSION
    compact = json.dumps(data, ensure_ascii=False)
    lines = ["const EXAM_LABELS = {"]
    for idx, k in enumerate(exams):
        lab, sub = LABELS.get(k, (k, "Medicina Humana"))
        lines.append('  "%s": {' % k)
        lines.append('    "label": "%s",' % lab)
        lines.append('    "sub": "%s"' % sub)
        lines.append("  }" + ("," if idx < len(exams) - 1 else ""))
    lines.append("};")
    body = "const EXAMES = " + compact + ";\n\n" + "\n".join(lines) + "\n"
    bank_version = hashlib.sha1(body.encode("utf-8")).hexdigest()[:10]
    os.makedirs(os.path.dirname(BANCO_JS), exist_ok=True)
    with io.open(BANCO_JS, "w", encoding="utf-8", newline="\n") as f:
        f.write(BANCO_HEAD + body + 'const BANK_VERSION = "%s";\n' % bank_version)

    # 3) y 4) trabajan sobre el HTML
    with io.open(INDEX, encoding="utf-8") as f:
        t = f.read()

    # 3) chips del filtro — ahora se generan en tiempo de ejecución (por área),
    # así que solo se limpian si quedaron botones estáticos de versiones previas.
    marker = 'data-exam="todas">Todas</button>'
    if marker in t and '<button class="chip reset-btn"' in t:
        c0 = t.index(marker) + len(marker)
        c1 = t.index('<button class="chip reset-btn"')
        chips = [""]
        for k in exams:
            lab = LABELS.get(k, (k, ""))[0]
            chips.append('      <button class="chip" data-exam="%s">%s</button>' % (k, lab))
        chips.append("      ")
        t = t[:c0] + "\n".join(chips) + t[c1:]

    # 4) textos con el conteo
    t = re.sub(r"Evaluaciones 20\d\d[^\s·]*?20\d\d", "Evaluaciones 2024–2026", t)
    t = re.sub(r"Banco SERUMS Medicina Humana 20\d\d[–-]20\d\d",
               "Banco SERUMS Medicina Humana 2024–2026", t)
    t = re.sub(r"Banco completo · \d+ preguntas · Verificación [\d-]+",
               "Banco completo · %d preguntas · Verificación 2026-11-24" % total, t)
    t = re.sub(r">\d+ preguntas del banco · Fuente: MINSA",
               ">%d preguntas del banco · Fuente: MINSA" % total, t)

    with io.open(INDEX, "w", encoding="utf-8", newline="\n") as f:
        f.write(t)

    print("datos/banco.js (BANK_VERSION %s) e index.html sincronizados:" % bank_version)
    for k in exams:
        print("  %-12s %3d" % (k, len(data[k])))
    print("  TOTAL        %3d" % total)


if __name__ == "__main__":
    main()
