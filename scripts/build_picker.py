#!/usr/bin/env python3
"""Build the component picker page from picker.json and the component pictures.

Usage: python3 build_picker.py plan/picker.json plan/img plan/site

Writes plan/site/index.html (font embedded) and plan/site/img/*.jpg (resized when
Pillow is installed, copied otherwise). Each option with a "name" gets the picture
img/<name>.(png|jpg) if one exists. Prints the page path.
"""
import base64
import json
import os
import shutil
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
skill = here.parent


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    data_path, img_dir, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    data = json.loads(data_path.read_text(encoding="utf-8"))
    (out / "img").mkdir(parents=True, exist_ok=True)
    try:
        from PIL import Image
    except ImportError:
        Image = None

    done = {}
    def picture(name):
        if name in done:
            return done[name]
        src = next((img_dir / f"{name}{ext}" for ext in (".png", ".jpg", ".jpeg", ".webp") if (img_dir / f"{name}{ext}").exists()), None)
        rel = None
        if src:
            if Image:
                im = Image.open(src).convert("RGB")
                im.thumbnail((900, 900))
                im.save(out / "img" / f"{name}.jpg", quality=82)
                rel = f"img/{name}.jpg"
            else:
                shutil.copy(src, out / "img" / src.name)
                rel = f"img/{src.name}"
        done[name] = rel
        return rel

    missing = []
    for sec in data.get("sections", []):
        for slot in sec.get("slots", []):
            for opt in slot.get("options", []):
                if opt.get("name"):
                    opt["image"] = picture(opt["name"])
                    if not opt["image"]:
                        missing.append(opt["name"])

    html = (skill / "assets" / "picker-template.html").read_text(encoding="utf-8")
    payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    html = html.replace("__TITLE__", data.get("title", "Build plan").replace("<", "&lt;")).replace("__DATA__", payload)
    font = skill / "assets" / "AlloVariable.woff2"
    html = html.replace("ALLO_FONT_SRC", "data:font/woff2;base64," + base64.b64encode(font.read_bytes()).decode("ascii"))
    (out / "index.html").write_text(html, encoding="utf-8")
    print(out / "index.html")
    if missing:
        print("No picture for: " + ", ".join(sorted(set(missing))))


if __name__ == "__main__":
    main()
