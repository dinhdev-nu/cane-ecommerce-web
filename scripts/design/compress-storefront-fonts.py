"""Lossless WOFF2 conversion; requires fonttools[woff] (build tooling only).

Usage: python scripts/design/compress-storefront-fonts.py /path/to/upstream-fonts
       python scripts/design/compress-storefront-fonts.py /path/to/upstream-fonts --family modak --family mouse-memoirs
The source directory contains the family subdirectories from public/fonts/storefront.
Keep upstream TTFs outside public; source hashes are retained in the manifest.
"""
import argparse
import hashlib
import json
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source_root", type=Path)
parser.add_argument("--family", action="append", help="Convert only this public/fonts/storefront subdirectory; repeat for multiple families.")
args = parser.parse_args()
source_root = args.source_root.resolve()
manifest_path = root / "docs/design/storefront-assets.json"
manifest_text = manifest_path.read_text(encoding="utf-8")
manifest = json.loads(manifest_text)
families = {Path(entry["path"]).relative_to("/fonts/storefront").parts[0] for entry in manifest["fonts"]}
if args.family and (unknown := set(args.family) - families):
    parser.error(f"Unknown font families: {', '.join(sorted(unknown))}")
for entry in manifest["fonts"]:
    relative = Path(entry["path"]).relative_to("/fonts/storefront").with_suffix(".ttf")
    if args.family and relative.parts[0] not in args.family:
        continue
    source = source_root / relative
    source_hash = hashlib.sha256(source.read_bytes()).hexdigest()
    assert source_hash == entry.get("sourceSha256", entry["sha256"]), source
    output = root / "public/fonts/storefront" / relative.with_suffix(".woff2")
    original = TTFont(source, recalcBBoxes=False, recalcTimestamp=False)
    original.flavor = "woff2"
    buffer = BytesIO()
    original.save(buffer)
    data = buffer.getvalue()
    compressed = TTFont(BytesIO(data), recalcBBoxes=False, recalcTimestamp=False)
    assert original.getGlyphOrder() == compressed.getGlyphOrder()
    assert original.getBestCmap() == compressed.getBestCmap()
    # Preserve advances, kerning, OpenType shaping, hints and every glyph outline.
    for tag in ("hmtx", "hhea", "OS/2", "cmap", "GSUB", "GPOS", "GDEF", "kern", "fpgm", "prep", "cvt "):
        if tag in original:
            assert original.getTableData(tag) == compressed.getTableData(tag), (source, tag)
    for name in original.getGlyphOrder():
        before = original["glyf"][name]
        after = compressed["glyf"][name]
        assert before.getCoordinates(original["glyf"]) == after.getCoordinates(compressed["glyf"]), (source, name)
        if hasattr(before, "program"):
            assert before.program.getBytecode() == after.program.getBytecode(), (source, name)
    output.write_bytes(data)
    entry.update(path="/fonts/storefront/" + relative.with_suffix(".woff2").as_posix(),
                 sourceSha256=source_hash, sha256=hashlib.sha256(data).hexdigest(), bytes=len(data))
    print(f"{relative}: {source.stat().st_size} -> {len(data)} bytes; glyphs/metrics/shaping verified")
# Preserve the precision/serialization of unrelated Figma geometry in the manifest.
start = manifest_text.index('  "fonts": [')
end = manifest_text.index('\n  "filter":', start)
fonts = '  "fonts": ' + json.dumps(manifest["fonts"], indent=2).replace('\n', '\n  ') + ',\n'
manifest_path.write_text(manifest_text[:start] + fonts + manifest_text[end:], encoding="utf-8")
