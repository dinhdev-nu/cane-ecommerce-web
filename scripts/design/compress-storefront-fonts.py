"""WOFF2 conversion/subsetting; requires fonttools[woff], uharfbuzz for subsets.

Usage: python scripts/design/compress-storefront-fonts.py /path/to/upstream-fonts
       python scripts/design/compress-storefront-fonts.py /path/to/upstream-fonts --family modak --family mouse-memoirs
The source directory contains the family subdirectories from public/fonts/storefront.
Keep upstream TTFs outside public; source hashes are retained in the manifest.
"""
import argparse
import hashlib
import json
import unicodedata
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools import subset


def latin_vietnamese_codepoints(cmap):
    # A language repertoire, never a snapshot of today's page text.
    ranges = ((0x20, 0x24F), (0x300, 0x36F), (0x1E00, 0x1EFF),
              (0x2000, 0x206F), (0x20A0, 0x20CF), (0x2100, 0x214F),
              (0x2190, 0x21FF), (0x2200, 0x22FF), (0xFEFF, 0xFEFF),
              (0xFFFD, 0xFFFD))
    return {c for c in cmap if "LATIN" in unicodedata.name(chr(c), "")
            or any(start <= c <= end for start, end in ranges)}


def verify_retained_glyphs(original, compressed):
    assert all(original.getBestCmap().get(c) == g for c, g in compressed.getBestCmap().items())
    for name in compressed.getGlyphOrder():
        before, after = original["glyf"][name], compressed["glyf"][name]
        assert before.getCoordinates(original["glyf"]) == after.getCoordinates(compressed["glyf"]), name
        assert original["hmtx"][name] == compressed["hmtx"][name], name
        if hasattr(before, "program"):
            assert before.program.getBytecode() == after.program.getBytecode(), name
    for tag, fields in {
        "hhea": ("ascent", "descent", "lineGap"),
        "OS/2": ("sTypoAscender", "sTypoDescender", "sTypoLineGap", "usWinAscent", "usWinDescent", "fsSelection"),
        "head": ("unitsPerEm",),
    }.items():
        for field in fields:
            assert getattr(original[tag], field) == getattr(compressed[tag], field), (tag, field)
    for tag in ("fpgm", "prep", "cvt ", "gasp"):
        if tag in original:
            assert original.getTableData(tag) == compressed.getTableData(tag), tag


def verify_shaping(source, compressed, glyph_order):
    import uharfbuzz as hb
    original = TTFont(source)
    original_order = original.getGlyphOrder()
    ttf = BytesIO()
    compressed.flavor = None
    compressed.save(ttf)
    fonts = [hb.Font(hb.Face(source.read_bytes())), hb.Font(hb.Face(ttf.getvalue()))]
    orders = [original_order, glyph_order]
    cmap = compressed.getBestCmap()
    samples = {chr(c) for c in cmap}
    samples |= {unicodedata.normalize("NFD", text) for text in list(samples)}
    samples |= {chr(a) + chr(b) for a in range(0x20, 0x7F) for b in range(0x20, 0x7F)}
    samples |= {"Nước mía nguyên chất — ĐƯỜNG, GIẤM, TRÀ, KẸO; 25.000 ₫",
                "ẮẰẲẴẶ ẤẦẨẪẬ ẾỀỂỄỆ ỐỒỔỖỘ ỚỜỞỠỢ ỨỪỬỮỰ ÝỲỶỸỴ"}
    for text in samples:
        results = []
        for font, order in zip(fonts, orders):
            buf = hb.Buffer()
            buf.add_str(text)
            buf.guess_segment_properties()
            hb.shape(font, buf)
            results.append([(order[g.codepoint], p.x_advance, p.y_advance, p.x_offset, p.y_offset)
                            for g, p in zip(buf.glyph_infos, buf.glyph_positions)])
        assert results[0] == results[1], ("Shaping changed", repr(text))
    return len(samples)

root = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source_root", type=Path)
parser.add_argument("--family", action="append", help="Convert only this public/fonts/storefront subdirectory; repeat for multiple families.")
parser.add_argument("--subset-latin-vietnamese", action="store_true", help="Keep Latin/Vietnamese and common symbols for the two Vietnamese derivatives; preserved in the manifest for future builds.")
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
    working = TTFont(source, recalcBBoxes=False, recalcTimestamp=False)
    use_subset = entry.get("subset") == "latin-vietnamese" or (
        args.subset_latin_vietnamese and relative.parts[0] in {"modak", "mouse-memoirs"})
    if use_subset:
        keep = latin_vietnamese_codepoints(original.getBestCmap())
        coverage = json.loads((root / "docs/design/font-glyph-coverage.json").read_text(encoding="utf-8"))
        required = {ord(c) for c in coverage["requiredVietnameseCharacters"]} | set(range(0x20, 0x7F))
        required |= {int(c[2:], 16) for c in coverage["combiningMarks"]}
        assert required <= keep, "Incomplete Vietnamese source repertoire"
        options = subset.Options()
        options.layout_features = ["*"]
        options.glyph_names = True
        options.name_IDs = ["*"]
        options.name_legacy = True
        options.name_languages = ["*"]
        options.hinting = True
        options.notdef_outline = True
        options.legacy_kern = True
        subsetter = subset.Subsetter(options=options)
        subsetter.populate(unicodes=keep)
        subsetter.subset(working)
        assert set(working.getBestCmap()) == keep, "Subset lost requested characters"
    working.flavor = "woff2"
    buffer = BytesIO()
    working.save(buffer)
    data = buffer.getvalue()
    compressed = TTFont(BytesIO(data), recalcBBoxes=False, recalcTimestamp=False)
    # post format 3 omits names: restore the source labels by glyph ID for
    # comparisons, including unencoded glyphs retained by layout closure.
    if compressed["post"].formatType == 3.0:
        compressed.setGlyphOrder(working.getGlyphOrder())
    assert working.getGlyphOrder() == compressed.getGlyphOrder()
    assert working.getBestCmap() == compressed.getBestCmap()
    verify_retained_glyphs(original, compressed)
    if use_subset:
        shaping_cases = verify_shaping(source, compressed, working.getGlyphOrder())
        print(f"{relative}: {shaping_cases} source/subset shaping comparisons passed")
    # Preserve advances, kerning, OpenType shaping, hints and every glyph outline.
    for tag in ("hmtx", "hhea", "OS/2", "cmap", "GSUB", "GPOS", "GDEF", "kern", "fpgm", "prep", "cvt "):
        if tag in working:
            assert working.getTableData(tag) == compressed.getTableData(tag), (source, tag)
    for name in working.getGlyphOrder():
        before = working["glyf"][name]
        after = compressed["glyf"][name]
        assert before.getCoordinates(working["glyf"]) == after.getCoordinates(compressed["glyf"]), (source, name)
        if hasattr(before, "program"):
            assert before.program.getBytecode() == after.program.getBytecode(), (source, name)
    output.write_bytes(data)
    entry.update(path="/fonts/storefront/" + relative.with_suffix(".woff2").as_posix(),
                 sourceSha256=source_hash, sha256=hashlib.sha256(data).hexdigest(), bytes=len(data))
    if use_subset:
        entry["subset"] = "latin-vietnamese"
    print(f"{relative}: {source.stat().st_size} -> {len(data)} bytes; glyphs/metrics/shaping verified")
# Preserve the precision/serialization of unrelated Figma geometry in the manifest.
start = manifest_text.index('  "fonts": [')
end = manifest_text.index('\n  "filter":', start)
fonts = '  "fonts": ' + json.dumps(manifest["fonts"], indent=2).replace('\n', '\n  ') + ',\n'
manifest_path.write_text(manifest_text[:start] + fonts + manifest_text[end:], encoding="utf-8")
