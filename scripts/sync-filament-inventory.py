#!/usr/bin/env python3
"""
Nerdy Misfits — Daily Live Filament Inventory & Embedded Photo Sync
===================================================================
Downloads the FILAMENT INVENTORY Google Sheet (export?format=zip, or htmlview),
extracts all in-cell spool/sample pictures from Column A into assets/filaments/,
removes out-of-stock items (QTY <= 0), cleans typos, strips internal links, and
updates:
  1. filament-inventory-data.js
  2. PHOTO_MAP & FALLBACK_CATALOG inside api/filament-inventory.js

Run manually or automatically via GitHub Actions every day at 6:00 AM EST:
  python scripts/sync-filament-inventory.py
  python scripts/sync-filament-inventory.py --zip path/to/FILAMENT_INVENTORY.zip
"""

import argparse
import html as html_lib
import io
import json
import os
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    Image = None

SHEET_ID = "1bX6ofAxEnghIJD_OBGwtq_lInJ9LnF6CciF2Gws7cEU"
EXPORT_ZIP_URL = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/export?format=zip"
HTMLVIEW_URL = f"https://docs.google.com/spreadsheets/d/{SHEET_ID}/htmlview?gid=0"

TYPO_MAP = {
    "PLA PRI": "PLA PRO",
    "MATTE EARTH BRONW": "MATTE EARTH BROWN",
    "GREEN/WHITE CRYTSAL": "GREEN/WHITE CRYSTAL",
    "RAINBOW GLODEN SERIES": "RAINBOW GOLDEN SERIES",
    "FLORESCENT YELLOW": "FLUORESCENT YELLOW",
    "FUSCHIA": "FUCHSIA",
    "TRI_EXTRUSION": "TRI-EXTRUSION",
}

REPO_ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = REPO_ROOT / "assets" / "filaments"
DATA_JS_PATH = REPO_ROOT / "filament-inventory-data.js"
API_JS_PATH = REPO_ROOT / "api" / "filament-inventory.js"


def clean_val(v: str) -> str:
    s = re.sub(r"\s+", " ", html_lib.unescape(str(v or ""))).strip().upper()
    return TYPO_MAP.get(s, s)


def strip_tags(s: str) -> str:
    return re.sub(r"<[^>]+>", " ", str(s or "")).strip()


def slugify(s: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", str(s or "").lower()).strip("-")
    return s or "filament"


def infer_hex(tok: str) -> str:
    t = str(tok or "").lower()
    table = [
        ("starry", "#1d4ed8"), ("bone", "#e7e5d8"), ("sakura", "#f9a8d4"),
        ("ice blue", "#bae6fd"), ("sky blue", "#38bdf8"), ("ocean", "#0369a1"),
        ("navy", "#1e3a8a"), ("lake cyan", "#06b6d4"), ("galaxy", "#1e1b4b"),
        ("blue", "#2563eb"), ("cherry", "#be123c"), ("merlot", "#7f1d1d"),
        ("brick red", "#991b1b"), ("rosehip", "#e11d48"), ("red", "#dc2626"),
        ("magenta", "#d946ef"), ("fuchsia", "#d946ef"), ("pink", "#f472b6"),
        ("lilac", "#d8b4fe"), ("deep purple", "#581c87"), ("violet", "#7c3aed"),
        ("purple", "#7e22ce"), ("gold", "#eab308"), ("bronze", "#b45309"),
        ("copper", "#c2410c"), ("orange", "#f97316"), ("fluorescent yellow", "#eaff00"),
        ("yellow", "#facc15"), ("neon green", "#39ff14"), ("mint", "#6ee7b7"),
        ("light green", "#4ade80"), ("pine green", "#166534"), ("olive", "#4d7c0f"),
        ("dark green", "#14532d"), ("greenery", "#22c55e"), ("jungle", "#3f6212"),
        ("green", "#16a34a"), ("fluorite", "#2dd4bf"), ("charcoal", "#1f2937"),
        ("black", "#111827"), ("silver", "#cbd5e1"), ("moonstone", "#cbd5e1"),
        ("marble", "#e2e8f0"), ("glacier grey", "#94a3b8"), ("gray", "#64748b"),
        ("grey", "#64748b"), ("clear", "#e0f2fe"), ("white", "#f8fafc"),
        ("dark oak", "#451a03"), ("rosewood", "#5c1f1f"), ("birch", "#d6b88d"),
        ("oak", "#92400e"), ("earth", "#7c5836"), ("brown", "#6b4423"),
    ]
    for k, hx in table:
        if k in t:
            return hx
    return "#34d399"


def make_swatch_bg(color: str, ftype: str, ext: str) -> str:
    cl, tl = color.lower(), ftype.lower()
    if "rainbow" in cl or "carnival" in cl or "dreamland" in cl:
        return "linear-gradient(135deg,#f472b6 0%,#a78bfa 25%,#38bdf8 50%,#34d399 75%,#fde047 100%)"
    if "rocket pop" in cl:
        return "linear-gradient(135deg,#ef4444 0% 33%,#f8fafc 33% 66%,#2563eb 66% 100%)"
    if cl == "fire":
        return "linear-gradient(135deg,#ef4444 0%,#f97316 50%,#facc15 100%)"
    if "wood" in tl:
        hx = infer_hex(color)
        return f"repeating-linear-gradient(120deg,{hx} 0px,#3b2313 6px,{hx} 12px,#2a180c 18px)"
    parts = [p.strip() for p in color.split("/") if p.strip()]
    if len(parts) >= 3:
        c1, c2, c3 = infer_hex(parts[0]), infer_hex(parts[1]), infer_hex(parts[2])
        return f"conic-gradient(from 35deg,{c1} 0deg 118deg,{c2} 122deg 238deg,{c3} 242deg 358deg,{c1} 360deg)"
    if len(parts) == 2:
        return f"linear-gradient(135deg,{infer_hex(parts[0])} 0% 48%,{infer_hex(parts[1])} 52% 100%)"
    hx = infer_hex(color)
    if "glow" in cl:
        return f"radial-gradient(circle at 32% 28%,#ffffff 0%,{hx} 42%,#0b1120 100%)"
    if "silk" in tl or "shiny" in tl or "diamond" in tl or "stardust" in cl:
        return f"radial-gradient(circle at 30% 25%,rgba(255,255,255,0.75) 0%,{hx} 48%,#0f172a 100%)"
    return f"linear-gradient(145deg,{hx} 0%,{hx}cc 65%,#0f172a 100%)"


def build_categories(color: str, ftype: str, ext: str):
    cl, tl, el = color.lower(), ftype.lower(), ext.lower()
    tags = []
    if any(k in tl for k in ("silk", "shiny")) or any(k in cl for k in ("metal", "gold", "copper", "silver")):
        tags.append("silk")
    if "glow" in cl or "gid" in cl:
        tags.append("glow")
    if "tri" in el or "quad" in el or "dual" in el or "coextrusion" in el:
        tags.append("multi")
    if "gradient" in el or "rainbow" in cl:
        tags.append("rainbow")
    if "matte" in cl or "wood" in tl or "marble" in cl:
        tags.append("matte")
    if "stardust" in cl or "diamond" in tl or "sparkle" in cl or "galaxy" in cl or "twinkling" in cl:
        tags.append("sparkle")
    if "petg" in tl or "tpu" in tl:
        tags.append("specialty")
    if not tags:
        tags.append("solid")
    return tags


def format_display_name(color: str) -> str:
    words = []
    for w in color.split(" "):
        if w in ("PLA", "TPU", "PETG", "GID"):
            words.append(w)
        elif "/" in w:
            parts = w.split("/")
            words.append(" / ".join(p[:1].upper() + p[1:].lower() if p else "" for p in parts))
        else:
            words.append(w[:1].upper() + w[1:].lower())
    out = " ".join(words)
    out = re.sub(r"Glow-in-dark", "Glow-in-Dark", out, flags=re.I)
    return re.sub(r"\s+", " ", out).strip()


def compute_short_tag(color: str, ftype: str, ext: str) -> str:
    cl, tl, el = color.lower(), ftype.lower(), ext.lower()
    if "quad" in el and "silk" in tl:
        return "Quad-Silk"
    if "quad" in el:
        return "Quad-Color"
    if "tri" in el and "silk" in tl:
        return "Tri-Silk"
    if "glow" in cl and "starry" in cl:
        return "Glow+Sparkle"
    if "glow" in cl or "gid" in cl:
        return "Glow-in-Dark"
    if ("coextrusion" in el or "dual" in el) and "silk" in tl:
        return "Dual-Silk"
    if ("coextrusion" in el or "dual" in el) and "matte" in cl:
        return "Matte Dual"
    if "dual" in el:
        return "Dual-Color"
    if "gradient" in el and "silk" in tl:
        return "Silk Rainbow"
    if "gradient" in el or "rainbow" in cl:
        return "Rainbow"
    if "wood" in tl:
        return "Wood PLA"
    if "tpu" in tl:
        return "Flexible TPU"
    if "petg" in tl:
        return "Outdoor PETG"
    if "stardust" in cl:
        return "Stardust"
    if "silk" in tl:
        return "Silk PLA"
    if "matte" in cl:
        return "Matte PLA"
    return ftype.title()


def save_optimized_jpg(raw_bytes: bytes, dest_path: Path) -> bool:
    dest_path.parent.mkdir(parents=True, exist_ok=True)
    if Image is not None:
        try:
            with Image.open(io.BytesIO(raw_bytes)) as im:
                im = im.convert("RGB")
                im.thumbnail((640, 640), Image.Resampling.LANCZOS)
                im.save(dest_path, format="JPEG", quality=86, optimize=True)
            return True
        except Exception:
            pass
    dest_path.write_bytes(raw_bytes)
    return True


def fetch_url_bytes(url: str) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) NerdyMisfits-DailySync/2.0",
            "Accept": "*/*",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def parse_sheet_html(html_text: str, image_resolver):
    trs = re.findall(r"<tr[^>]*>.*?</tr>", html_text, flags=re.S | re.I)
    items = []
    photo_map = {}

    row_idx = 0
    for tr in trs:
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, flags=re.S | re.I)
        if len(tds) < 7:
            continue

        # Skip header row
        first_text = clean_val(strip_tags(tds[0]))
        brand_raw = clean_val(strip_tags(tds[2]))
        if first_text == "PICTURE" or brand_raw == "BRAND":
            continue

        row_idx += 1
        pic_td = tds[0]
        brand = brand_raw
        color = clean_val(strip_tags(tds[3]))
        ftype = clean_val(strip_tags(tds[4]))
        ext = clean_val(strip_tags(tds[5]))
        qty_txt = re.sub(r"[^0-9]", "", strip_tags(tds[6]))
        qty = int(qty_txt) if qty_txt else 0

        if qty <= 0 or not color:
            continue

        img_match = re.search(r'<img[^>]+src="([^"]+)"', pic_td, flags=re.I)
        pic_url_text = strip_tags(pic_td).strip()
        raw_img_src = html_lib.unescape(img_match.group(1)) if img_match else (
            pic_url_text if re.match(r"^https?://", pic_url_text, re.I) else ""
        )

        rel_img_path = ""
        if raw_img_src:
            slug = f"{slugify(brand)}-{slugify(color)}-{slugify(ftype)}.jpg"
            saved = image_resolver(raw_img_src, ASSETS_DIR / slug)
            if saved:
                rel_img_path = f"assets/filaments/{slug}"

        key_full = f"{brand}|{color}|{ftype}|{ext}"
        key_short = f"{color}|{ftype}|{ext}"
        if rel_img_path:
            photo_map[key_short] = rel_img_path
            photo_map[key_full] = rel_img_path

        cl, tl, el = color.lower(), ftype.lower(), ext.lower()
        specialty = any([
            "tri" in el, "quad" in el, "glow" in cl, "gid" in cl, "wood" in tl,
            "tpu" in tl, "petg" in tl, "diamond" in tl, "stardust" in cl, "rainbow" in cl,
        ])

        items.append({
            "id": f"fil-{row_idx}",
            "name": format_display_name(color),
            "rawColor": color,
            "brand": brand,
            "type": ftype,
            "extrusion": ext,
            "qty": qty,
            "tag": compute_short_tag(color, ftype, ext),
            "categories": build_categories(color, ftype, ext),
            "specialty": specialty,
            "image": rel_img_path,
            "swatchBg": make_swatch_bg(color, ftype, ext),
        })

    # Apply photo_map fallback for matching rows without duplicate cell images
    for it in items:
        if not it["image"]:
            kf = f"{it['brand']}|{it['rawColor']}|{it['type']}|{it['extrusion']}"
            ks = f"{it['rawColor']}|{it['type']}|{it['extrusion']}"
            it["image"] = photo_map.get(kf) or photo_map.get(ks) or ""

    items.sort(key=lambda x: (0 if x["image"] else 1, -x["qty"], x["name"].lower()))
    return items, photo_map


def sync_from_zip_bytes(zip_bytes: bytes, dry_run: bool = False):
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
        html_names = [n for n in zf.namelist() if n.lower().endswith(".html")]
        if not html_names:
            raise RuntimeError("No Sheet HTML found inside downloaded Google Sheet ZIP.")
        sheet_html = zf.read(html_names[0]).decode("utf-8", errors="replace")

        def resolve_zip_img(src: str, dest: Path) -> bool:
            if src in zf.namelist():
                if not dry_run:
                    save_optimized_jpg(zf.read(src), dest)
                return True
            if src.startswith("http"):
                try:
                    if not dry_run:
                        save_optimized_jpg(fetch_url_bytes(src), dest)
                    return True
                except Exception:
                    return False
            return False

        return parse_sheet_html(sheet_html, resolve_zip_img)


def sync_from_htmlview(html_text: str, dry_run: bool = False):
    def resolve_remote_img(src: str, dest: Path) -> bool:
        if not src.startswith("http"):
            return False
        try:
            if not dry_run:
                save_optimized_jpg(fetch_url_bytes(src), dest)
            return True
        except Exception:
            return False

    return parse_sheet_html(html_text, resolve_remote_img)


def write_outputs(items, photo_map):
    # 1. Write browser snapshot file: filament-inventory-data.js
    data_js = (
        "// Auto-generated by scripts/sync-filament-inventory.py (Daily Google Sheet Sync)\n"
        f"// Active In-Stock Colors: {len(items)} | Total Spools: {sum(i['qty'] for i in items)} | Photos: {sum(1 for i in items if i['image'])}\n"
        f"window.NERDY_MISFITS_FILAMENT_FALLBACK = {json.dumps(items, ensure_ascii=False)};\n"
    )
    DATA_JS_PATH.write_text(data_js, encoding="utf-8")

    # 2. Update PHOTO_MAP & FALLBACK_CATALOG inside api/filament-inventory.js
    api_text = API_JS_PATH.read_text(encoding="utf-8")
    new_photo_line = f"const PHOTO_MAP = {json.dumps(photo_map, ensure_ascii=False)};"
    new_fallback_line = f"const FALLBACK_CATALOG = {json.dumps(items, ensure_ascii=False)};"

    api_text, n1 = re.subn(r"^const PHOTO_MAP = .*?;$", lambda _: new_photo_line, api_text, count=1, flags=re.M)
    api_text, n2 = re.subn(r"^const FALLBACK_CATALOG = .*?;$", lambda _: new_fallback_line, api_text, count=1, flags=re.M)
    if n1 != 1 or n2 != 1:
        raise RuntimeError(f"Could not update PHOTO_MAP ({n1}) / FALLBACK_CATALOG ({n2}) in {API_JS_PATH}")

    API_JS_PATH.write_text(api_text, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip", dest="zip_path", help="Optional local Google Sheet export ZIP path")
    ap.add_argument("--dry-run", action="store_true", help="Parse and print stats without writing files")
    args = ap.parse_args()

    items = []
    photo_map = {}
    source_used = ""

    if args.zip_path:
        zip_bytes = Path(args.zip_path).read_bytes()
        items, photo_map = sync_from_zip_bytes(zip_bytes, dry_run=args.dry_run)
        source_used = f"local_zip:{args.zip_path}"
    else:
        # Try export?format=zip first (includes ALL embedded in-cell images directly!)
        try:
            raw = fetch_url_bytes(EXPORT_ZIP_URL)
            if raw[:2] == b"PK":
                items, photo_map = sync_from_zip_bytes(raw, dry_run=args.dry_run)
                source_used = "google_sheet_export_zip"
        except Exception as e:
            print(f"[INFO] export?format=zip unavailable ({e}); trying htmlview...")

        if not items:
            try:
                raw_html = fetch_url_bytes(HTMLVIEW_URL).decode("utf-8", errors="replace")
                if "<table" in raw_html.lower() and "accounts.google.com" not in raw_html.lower():
                    items, photo_map = sync_from_htmlview(raw_html, dry_run=args.dry_run)
                    source_used = "google_sheet_htmlview"
            except Exception as e:
                print(f"[INFO] htmlview unavailable ({e}).")

    if not items:
        print(
            "[SKIP] Google Sheet is currently Restricted (401/Login). "
            "Set FILAMENT INVENTORY sheet sharing to 'Anyone with the link -> Viewer' "
            "so daily automated inventory + photo sync can download updates!"
        )
        sys.exit(0)

    total_spools = sum(i["qty"] for i in items)
    photo_count = sum(1 for i in items if i["image"])
    print(f"[OK] Synced from {source_used}: {len(items)} active colors, {total_spools} spools, {photo_count} real photos.")

    if not args.dry_run:
        write_outputs(items, photo_map)
        print(f"[OK] Updated {DATA_JS_PATH.name}, {API_JS_PATH.name}, and assets/filaments/.")


if __name__ == "__main__":
    main()
