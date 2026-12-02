#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Lee los solucionarios "Banco Selecto" (academia, PDF con la respuesta correcta en VERDE)
y arma un JSON de importación para tools/registro.py.

Uso:
    python tools/parse_banco_selecto.py <carpeta_pdfs> <salida.json>

Cómo funciona:
- Cada pregunta del solucionario termina con una marca amarilla "La opción no fue marcada".
- Las opciones A–D están en la misma columna, encima de esa marca; la correcta está en verde (0x17c653).
- Se agrupan las opciones por columna y página hasta cada marca amarilla (con arrastre entre páginas).
- El enunciado se toma del bloque de texto de la pregunta ("N. ...").
Valida: 4 opciones por pregunta y exactamente 1 verde. Lo que no valide se reporta y NO se exporta.
"""
import glob
import io
import json
import os
import re
import sys
import unicodedata

import pymupdf

GREEN, YELLOW = 0x17C653, 0xF6C000
LETTER = re.compile(r"^([A-D])\.$")


def norm(s):
    s = unicodedata.normalize("NFC", s or "")
    return re.sub(r"\s+", " ", s).strip()


def especialidad(path):
    base = os.path.basename(path)
    m = re.search(r"BANCO_SELECTO_-_(.+?)( \(1\))+\.pdf$", base)
    return (m.group(1) if m else base).replace("_", " ").strip()


def parse_pdf(path):
    doc = pymupdf.open(path)
    preguntas, problemas = [], []
    carry = {0: None, 1: None}  # pregunta abierta por columna que sigue en la página siguiente
    for pg in doc:
        mid = pg.rect.width / 2
        lines = []
        for b in pg.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                spans = [s for s in l["spans"] if s["text"].strip()]
                if not spans:
                    continue
                x0, y0 = spans[0]["bbox"][0], spans[0]["bbox"][1]
                lines.append({"x": x0, "y": y0, "col": 0 if x0 < mid else 1, "spans": spans,
                              "text": norm(" ".join(s["text"] for s in spans))})
        for col in (0, 1):
            cl = sorted([l for l in lines if l["col"] == col], key=lambda l: l["y"])
            cur = carry[col]
            for l in cl:
                t = l["text"]
                first = l["spans"][0]
                if first["color"] == YELLOW and "no fue marcada" in t:
                    if cur:
                        preguntas.append(cur)
                    cur = None
                    continue
                m = re.match(r"^(\d{1,3})\.(?:\s*(\D.*))?$", t)  # "11.75 Promedio" de la cabecera NO es una pregunta (tras el punto no va dígito)
                if m and first["color"] == 0 and not LETTER.match(first["text"].strip()) and (cur is None or cur["opts"]):
                    cur = {"n": int(m.group(1)), "stem": m.group(2) or "", "opts": {}, "green": [], "last": None}
                    continue
                lm = LETTER.match(first["text"].strip())
                if lm and cur is not None:
                    letra = lm.group(1)
                    cur["opts"][letra] = norm(" ".join(s["text"] for s in l["spans"][1:]))
                    cur["last"] = letra
                    if first["color"] == GREEN:
                        cur["green"].append(letra)
                    continue
                if cur is not None and first["color"] == 0:
                    if cur["opts"] and cur["last"]:
                        cur["opts"][cur["last"]] = norm(cur["opts"][cur["last"]] + " " + t)  # opción en 2 líneas
                    elif not cur["opts"]:
                        cur["stem"] = norm(cur["stem"] + " " + t)  # enunciado en varias líneas
            carry[col] = cur
    out = []
    for q in preguntas:
        ok = sorted(q["opts"]) == ["A", "B", "C", "D"] and len(set(q["green"])) == 1 and q["stem"]
        if not ok:
            problemas.append((q["n"], sorted(q["opts"]), q["green"], q["stem"][:60]))
            continue
        letra = q["green"][0]
        out.append({
            "n": q["n"],
            "stem": q["stem"],
            "opts": ["%s. %s" % (k, q["opts"][k]) for k in "ABCD"],
            "ans": {"letra": letra, "texto": q["opts"][letra]},
        })
    return out, problemas


def main():
    carpeta, salida = sys.argv[1], sys.argv[2]
    pdfs = sorted(glob.glob(os.path.join(carpeta, "*(1).pdf")))
    vistos, todas, n = set(), [], 0
    for path in pdfs:
        esp = especialidad(path)
        if esp in vistos:  # copias duplicadas del mismo solucionario
            print("  (duplicado, se omite) %s" % os.path.basename(path))
            continue
        vistos.add(esp)
        qs, prob = parse_pdf(path)
        print("%-32s %3d preguntas con clave · %d con problema" % (esp, len(qs), len(prob)))
        for p in prob:
            print("    ! n=%s opciones=%s verdes=%s  %s" % p)
        for q in sorted(qs, key=lambda x: x["n"]):
            n += 1
            todas.append({
                "n": n, "stem": q["stem"], "opts": q["opts"], "ans": q["ans"],
                "meta": {"especialidad_fuente": esp.title(), "n_fuente": q["n"]},
            })
    payload = {
        "exam": "ENAM-BANCO-SELECTO",
        "meta": {"origen": "banco_selecto", "status": "clave_academia",
                 "fuente": "Banco Selecto (solucionario PDF) · clave de la academia, no oficial",
                 "anio": 2026, "verificado": "2026-12-01"},
        "preguntas": todas,
    }
    with io.open(salida, "w", encoding="utf-8", newline="\n") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print("TOTAL %d -> %s" % (n, salida))


if __name__ == "__main__":
    main()
