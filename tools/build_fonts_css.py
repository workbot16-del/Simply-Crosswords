#!/usr/bin/env python3
"""Rebuild css/fonts.css from the bundled .woff2 files.

The faces are embedded as base64 data URIs so the game keeps working when
index.html is opened straight from disk: browsers treat file:// pages as an
opaque origin and block @font-face requests for sibling font files.

Usage (from the game folder):
    python tools/build_fonts_css.py
"""

import base64
import pathlib

FACES = [
    # (family, file, style, weight)
    ("Archivo Black", "archivo-black-latin-400.woff2", "normal", "400"),
    ("Libre Baskerville", "libre-baskerville-latin-400.woff2", "normal", "400"),
    ("Courier Prime", "courier-prime-latin-400.woff2", "normal", "400"),
    ("Inter", "inter-latin-500.woff2", "normal", "500"),
    ("Fira Sans", "fira-sans-latin-400.woff2", "normal", "400"),
    ("Lora", "lora-latin-400-italic.woff2", "italic", "400"),
    ("Anton", "anton-latin-400.woff2", "normal", "400"),
    ("Patrick Hand", "patrick-hand-latin-400.woff2", "normal", "400"),
    ("Alegreya", "alegreya-latin-500.woff2", "normal", "500"),
    ("JetBrains Mono", "jetbrains-mono-latin-400.woff2", "normal", "400"),
    ("EB Garamond", "eb-garamond-latin-500.woff2", "normal", "500"),
    ("Source Sans 3", "source-sans-3-latin-700.woff2", "normal", "700"),
]

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT_DIR = ROOT / "assets" / "fonts"
OUT = ROOT / "css" / "fonts.css"

HEADER = """/* Simply Crosswords - bundled free fonts (SIL Open Font License 1.1).
 *
 * Embedded as data URIs on purpose: the game is opened straight from disk,
 * and browsers treat file:// pages as an opaque origin, so @font-face
 * requests for sibling .woff2 files are blocked by CORS.
 *
 * Generated from assets/fonts/*.woff2 - see assets/fonts/README.md for the
 * family list, sources and licence files.
 */
"""


def main():
    blocks = [HEADER]
    for family, name, style, weight in FACES:
        payload = base64.b64encode((FONT_DIR / name).read_bytes()).decode("ascii")
        blocks.append(
            "\n@font-face {{\n"
            "  font-family: '{family}';\n"
            "  font-style: {style};\n"
            "  font-weight: {weight};\n"
            "  font-display: swap;\n"
            "  src: url(data:font/woff2;base64,{payload}) format('woff2');\n"
            "}}\n".format(family=family, style=style, weight=weight, payload=payload)
        )
    OUT.write_bytes("\n".join(blocks).encode("utf-8"))
    print("wrote {} ({:,} bytes)".format(OUT, OUT.stat().st_size))


if __name__ == "__main__":
    main()
