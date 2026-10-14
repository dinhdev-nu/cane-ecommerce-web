"""Lossless WOFF2 conversion; requires fonttools[woff] (build tooling only).

Usage: python scripts/design/compress-storefront-fonts.py /path/to/upstream-fonts
The source directory contains the family subdirectories from public/fonts/storefront.
Keep upstream TTFs outside public; source hashes are retained in the manifest.
"""
import hashlib
import json
import sys
from pathlib import Path

from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[2]
source_root = Path(sys.argv[1]).resolve()
manifest_path = root / "docs/design/storefront-assets.json"
manifest_text = manifest_path.read_text(encoding="utf-8")
manifest = json.loads(manifest_text)
for entry in manifest["fonts"]:
    relative = Path(entry["path"]).relative_to("/fonts/storefront").with_suffix(".ttf")
    source = source_root / relative
    source_hash = hashlib.sha256(source.read_bytes()).hexdigest()
    assert source_hash == entry.get("sourceSha256", entry["sha256"]), source
    output = root / "public/fonts/storefront" / relative.with_suffix(".woff2")
    original = TTFont(source, recalcBBoxes=False, recalcTimestamp=False)
    original.flavor = "woff2"
    original.save(output)
    compressed = TTFont(output, recalcBBoxes=False, recalcTimestamp=False)
    assert original.getGlyphOrder() == compressed.getGlyphOrder()
    assert original.getBestCmap() == compressed.getBestCmap()
    # Preserve advances, kerning, OpenType shaping, hints and every glyph outline.
    for tag in ("hmtx", "hhea", "OS/2", "cmap", "GSUB", "GPOS", "kern", "fpgm", "prep", "cvt "):
        if tag in original:
            assert original.getTableData(tag) == compressed.getTableData(tag), (source, tag)
    for name in original.getGlyphOrder():
        before = original["glyf"][name]
        after = compressed["glyf"][name]
        assert before.getCoordinates(original["glyf"]) == after.getCoordinates(compressed["glyf"]), (source, name)
        if hasattr(before, "program"):
            assert before.program.getBytecode() == after.program.getBytecode(), (source, name)
    data = output.read_bytes()
    entry.update(path="/fonts/storefront/" + relative.with_suffix(".woff2").as_posix(),
                 sourceSha256=source_hash, sha256=hashlib.sha256(data).hexdigest(), bytes=len(data))
    print(f"{relative}: {source.stat().st_size} -> {len(data)} bytes; glyphs/metrics/shaping verified")
# Preserve the precision/serialization of unrelated Figma geometry in the manifest.
start = manifest_text.index('  "fonts": [')
end = manifest_text.index('\n  "filter":', start)
fonts = '  "fonts": ' + json.dumps(manifest["fonts"], indent=2).replace('\n', '\n  ') + ',\n'
manifest_path.write_text(manifest_text[:start] + fonts + manifest_text[end:], encoding="utf-8")
