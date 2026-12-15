#!/usr/bin/env python3
"""Deterministic Sunbreaker build: concatenates src/ into the single-file root index.html.

Usage:
  python3 tools/build.py            # write index.html
  python3 tools/build.py --check    # exit 1 if index.html is out of date with src/
  python3 tools/build.py --stdout   # print the build to stdout

Only the Python standard library is used. Output depends solely on the files listed in
src/manifest.json (UTF-8, byte-exact concatenation), so the same inputs always give the
same bytes.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
OUT = ROOT / "index.html"
CSS_TOKEN = re.compile(r"/\*@@CSS:([A-Za-z0-9_./-]+)@@\*/")
JS_TOKEN = "/*@@JS@@*/"


def read(rel):
    path = (SRC / rel).resolve()
    if SRC.resolve() not in path.parents:
        raise SystemExit(f"manifest path escapes src/: {rel}")
    return path.read_text(encoding="utf-8")


def build():
    manifest = json.loads((SRC / "manifest.json").read_text(encoding="utf-8"))
    template = read(manifest["template"])
    listed = set(manifest["css"])
    used = CSS_TOKEN.findall(template)
    if sorted(used) != sorted(listed):
        raise SystemExit(f"template CSS tokens {used} do not match manifest {sorted(listed)}")
    html = CSS_TOKEN.sub(lambda m: read(m.group(1)), template)
    if html.count(JS_TOKEN) != 1:
        raise SystemExit("template must contain exactly one JS token")
    script = "".join(read(rel) for rel in manifest["js"])
    closing = "<" + "/script"
    if closing in script.lower():
        raise SystemExit("script source must not contain a closing script tag")
    return html.replace(JS_TOKEN, script)


def main(argv):
    out = build()
    digest = hashlib.sha256(out.encode("utf-8")).hexdigest()
    if "--stdout" in argv:
        sys.stdout.write(out)
        return 0
    if "--check" in argv:
        current = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
        if current != out:
            print("index.html is stale: run python3 tools/build.py", file=sys.stderr)
            return 1
        print(f"index.html matches src/ (sha256 {digest})")
        return 0
    OUT.write_text(out, encoding="utf-8", newline="")
    print(f"wrote index.html ({len(out.encode('utf-8'))} bytes, sha256 {digest})")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
