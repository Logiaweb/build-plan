"""Embed the Allo font into an HTML file so it works offline and inside claude.ai artifacts.

Usage: python3 embed_font.py path/to/page.html

Replaces the text ALLO_FONT_SRC in the file with a base64 data URI of AlloVariable.woff2.
"""
import base64
import pathlib
import sys

font = pathlib.Path(__file__).resolve().parent.parent / "assets" / "AlloVariable.woff2"
page = pathlib.Path(sys.argv[1])

html = page.read_text(encoding="utf-8")
if "ALLO_FONT_SRC" not in html:
    sys.exit("No ALLO_FONT_SRC placeholder found in the page.")

data = base64.b64encode(font.read_bytes()).decode("ascii")
page.write_text(html.replace("ALLO_FONT_SRC", f"data:font/woff2;base64,{data}"), encoding="utf-8")
print(f"Embedded Allo into {page}")
