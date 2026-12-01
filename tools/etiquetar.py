#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Etiquetado asistido por tema siguiendo el temario oficial (tools/taxonomia_oficial.json).

Uso:
    python tools/etiquetar.py export [--lote 400] [--pendientes]   # --pendientes: solo las que aún no tienen tema revisado
    python tools/etiquetar.py apply                 # lee _tmp/etiquetado/out_XX.json y escribe meta en serums_banco_data.js
    python tools/etiquetar.py report                # conteos por tema / área

Cada pregunta recibe en `meta`:
    tema        -> una de las especialidades de la app (lista "temas")
    area        -> ENAM: área oficial ASPEFAM · SERUMS: bloque temático MINSA
    subarea     -> ENAM: subárea oficial (opcional en SERUMS)
    tema_fuente -> "ia_revisada" (la usuaria puede corregir cualquier pregunta con el botón 🏷 Tema ✎ de la app;
                   esa corrección manual siempre manda)
Las preguntas repetidas entre exámenes (meta.repetida_de) heredan el tema de la original.
Después de `apply` hay que correr: python tools/sync_index.py
"""
import glob
import io
import json
import os
import sys
from collections import Counter

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(BASE, "tools"))
from registro import load_data, save_data  # noqa: E402

TAX = os.path.join(BASE, "tools", "taxonomia_oficial.json")
OUT_DIR = os.path.join(BASE, "_tmp", "etiquetado")


def load_tax():
    with io.open(TAX, encoding="utf-8") as f:
        t = json.load(f)
    enam = {a["area"]: [s["subarea"] for s in a["subareas"]] for a in t["enam_areas"]}
    serums = [b["area"] for b in t["serums_bloques"]]
    return t, set(t["temas"]), enam, serums


def is_enam(exam):
    return exam.startswith("ENAM")


def cmd_export(lote, solo_pendientes=False):
    data = load_data()
    os.makedirs(OUT_DIR, exist_ok=True)
    for old in glob.glob(os.path.join(OUT_DIR, "lote_*.jsonl")):
        os.remove(old)
    groups = {"serums": [], "enam": []}
    for exam, qs in data.items():
        for q in qs:
            if (q.get("meta") or {}).get("repetida_de"):
                continue
            if solo_pendientes and (q.get("meta") or {}).get("tema"):
                continue
            groups["enam" if is_enam(exam) else "serums"].append({
                "key": "%s:%s" % (exam, q["n"]),
                "stem": q["stem"],
                "opts": q["opts"],
                "clave": "%s. %s" % (q["ans"]["letra"], q["ans"].get("texto", "")),
            })
    idx = 0
    for kind in ("serums", "enam"):
        items = groups[kind]
        for i in range(0, len(items), lote):
            idx += 1
            path = os.path.join(OUT_DIR, "lote_%02d_%s.jsonl" % (idx, kind))
            with io.open(path, "w", encoding="utf-8", newline="\n") as f:
                for it in items[i:i + lote]:
                    f.write(json.dumps(it, ensure_ascii=False) + "\n")
            print("%s  %d preguntas" % (os.path.relpath(path, BASE), len(items[i:i + lote])))
    print("SERUMS %d · ENAM %d (sin contar repetidas)" % (len(groups["serums"]), len(groups["enam"])))


def cmd_apply():
    _, temas, enam_areas, serums_bloques = load_tax()
    labels = {}
    for path in sorted(glob.glob(os.path.join(OUT_DIR, "out_*.json"))):
        with io.open(path, encoding="utf-8") as f:
            labels.update(json.load(f))
    data = load_data()
    by_key = {}
    for exam, qs in data.items():
        for q in qs:
            by_key["%s:%s" % (exam, q["n"])] = (exam, q)
    ok, bad = 0, []
    for key, lab in labels.items():
        if key not in by_key:
            bad.append((key, "clave inexistente"))
            continue
        exam, q = by_key[key]
        tema, area, sub = lab.get("tema"), lab.get("area"), lab.get("subarea")
        if tema not in temas:
            bad.append((key, "tema inválido: %s" % tema))
            continue
        if is_enam(exam):
            if area not in enam_areas:
                bad.append((key, "área ENAM inválida: %s" % area))
                continue
            if sub and sub not in enam_areas[area]:
                sub = None  # subárea no reconocida: se omite, el tema y el área bastan
        elif area not in serums_bloques:
            bad.append((key, "bloque SERUMS inválido: %s" % area))
            continue
        m = q.setdefault("meta", {})
        m["tema"] = tema
        m["area"] = area
        if sub:
            m["subarea"] = sub
        else:
            m.pop("subarea", None)
        m["tema_fuente"] = "ia_revisada"
        ok += 1
    inherited = 0
    for exam, qs in data.items():
        for q in qs:
            m = q.get("meta") or {}
            src = m.get("repetida_de")
            if src and src in by_key:
                sm = by_key[src][1].get("meta") or {}
                if sm.get("tema"):
                    for k in ("tema", "area", "subarea", "tema_fuente"):
                        if k in sm:
                            m[k] = sm[k]
                    inherited += 1
    save_data(data)
    print("Aplicadas %d etiquetas · %d heredadas por repetidas · %d inválidas" % (ok, inherited, len(bad)))
    for k, why in bad[:40]:
        print("  ! %s  %s" % (k, why))


def cmd_report():
    data = load_data()
    for kind in ("SERUMS", "ENAM"):
        tc, ac, missing = Counter(), Counter(), 0
        for exam, qs in data.items():
            if is_enam(exam) != (kind == "ENAM"):
                continue
            for q in qs:
                m = q.get("meta") or {}
                if not m.get("tema"):
                    missing += 1
                    continue
                tc[m["tema"]] += 1
                ac[m.get("area", "?")] += 1
        print("== %s · sin tema: %d" % (kind, missing))
        print("  Áreas: " + ", ".join("%s %d" % kv for kv in ac.most_common()))
        print("  Temas: " + ", ".join("%s %d" % kv for kv in tc.most_common()))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "report"
    if cmd == "export":
        lote = int(sys.argv[sys.argv.index("--lote") + 1]) if "--lote" in sys.argv else 400
        cmd_export(lote, "--pendientes" in sys.argv)
    elif cmd == "apply":
        cmd_apply()
    else:
        cmd_report()
