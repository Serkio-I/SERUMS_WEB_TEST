#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Sube la versión de la app en TODOS los lugares a la vez (T-46). Así nunca queda uno desfasado.

  js/config.js  → APP_CONFIG.version.app y .build (fecha de hoy)
  index.html    → ?v= de css/app.css, datos/banco.js, js/config.js y js/app.js
  sw.js         → CACHE ("pacha-med-vX.Y.Z") y los ?v= de ASSETS

Uso:
    python tools/version.py            # muestra la versión actual y si todo coincide
    python tools/version.py 0.16.1     # sube a 0.16.1 (MAYOR.MENOR.PARCHE)

Después: entrada en docs/05_TAREAS_Y_CHANGELOG.md, pruebas, commit, `git tag vX.Y.Z` y push.
"""
import datetime
import io
import os
import re
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F_CONFIG = os.path.join(BASE, "js", "config.js")
F_INDEX = os.path.join(BASE, "index.html")
F_SW = os.path.join(BASE, "sw.js")
SEMVER = re.compile(r"^\d+\.\d+\.\d+$")


def read(p):
    with io.open(p, encoding="utf-8") as f:
        return f.read()


def write(p, t):
    with io.open(p, "w", encoding="utf-8", newline="") as f:
        f.write(t)


def current():
    c = re.search(r'app: "(\d+\.\d+\.\d+)"', read(F_CONFIG))
    vs_index = set(re.findall(r'\?v=(\d+\.\d+\.\d+)', read(F_INDEX)))
    sw = read(F_SW)
    vs_sw = set(re.findall(r'\?v=(\d+\.\d+\.\d+)', sw)) | set(re.findall(r'pacha-med-v(\d+\.\d+\.\d+)', sw))
    return (c.group(1) if c else None), vs_index, vs_sw


def main():
    cfg, vi, vs = current()
    if len(sys.argv) < 2:
        ok = {cfg} == vi == vs
        print("config.js: %s | index.html: %s | sw.js: %s -> %s" % (cfg, sorted(vi), sorted(vs), "OK, todo coincide" if ok else "DESFASADO"))
        sys.exit(0 if ok else 1)
    new = sys.argv[1].strip().lstrip("v")
    if not SEMVER.match(new):
        sys.exit("Versión inválida: usa MAYOR.MENOR.PARCHE, p. ej. 0.16.1")
    hoy = datetime.date.today().isoformat()
    t = read(F_CONFIG)
    t = re.sub(r'app: "\d+\.\d+\.\d+"', 'app: "%s"' % new, t, count=1)
    t = re.sub(r'build: "\d{4}-\d{2}-\d{2}"', 'build: "%s"' % hoy, t, count=1)
    write(F_CONFIG, t)
    t = re.sub(r'\?v=\d+\.\d+\.\d+', '?v=' + new, read(F_INDEX))
    write(F_INDEX, t)
    t = read(F_SW)
    t = re.sub(r'pacha-med-v\d+\.\d+\.\d+', 'pacha-med-v' + new, t)
    t = re.sub(r'\?v=\d+\.\d+\.\d+', '?v=' + new, t)
    write(F_SW, t)
    cfg, vi, vs = current()
    ok = {cfg} == vi == vs == {new}
    print("Versión %s (%s) aplicada en config.js, index.html y sw.js: %s" % (new, hoy, "OK" if ok else "REVISAR"))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
