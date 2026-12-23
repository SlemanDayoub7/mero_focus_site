"""Rebuild the subset self-hosted fonts from assets/fonts/full.

Run after editing site copy so any new Arabic or Latin glyphs are included:
    python _subset_fonts.py

The upstream font ships as two subsets (Arabic and Latin). They are merged
into one small file per weight so the page downloads 3 font files instead of 6.
"""
import html
import os
import re

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(ROOT, 'assets', 'fonts')
COPY_FILES = [
    'index.html', 'en/index.html',
    'privacy.html', 'en/privacy.html',
    'terms.html', 'en/terms.html',
    'i18n.js',
]
WEIGHTS = (400, 500, 600)

RANGES = [
    # Arabic
    (0x0600, 0x06FF), (0x0750, 0x077F), (0x0870, 0x088E), (0x0890, 0x0891),
    (0x0897, 0x08E1), (0x08E3, 0x08FF), (0x200C, 0x200E), (0x2010, 0x2011),
    (0x204F, 0x204F), (0x2E41, 0x2E41), (0xFB50, 0xFDFF), (0xFE70, 0xFE74),
    (0xFE76, 0xFEFC),
    # Latin
    (0x0000, 0x00FF), (0x0131, 0x0131), (0x0152, 0x0153), (0x02BB, 0x02BC),
    (0x02C6, 0x02C6), (0x02DA, 0x02DA), (0x02DC, 0x02DC), (0x0304, 0x0304),
    (0x0308, 0x0308), (0x0329, 0x0329), (0x2000, 0x206F), (0x20AC, 0x20AC),
    (0x2122, 0x2122), (0x2191, 0x2191), (0x2193, 0x2193), (0x2212, 0x2212),
    (0x2215, 0x2215), (0xFEFF, 0xFEFF), (0xFFFD, 0xFFFD),
]

# Arabic shaping features plus the Latin ligatures we rely on.
FEATURES = [
    'calt', 'ccmp', 'fina', 'init', 'liga', 'locl', 'medi', 'rlig',
    'kern', 'mark', 'mkmk',
]


def in_ranges(codepoint):
    return any(start <= codepoint <= end for start, end in RANGES)


def collect_chars():
    texts = []
    for rel in COPY_FILES:
        with open(os.path.join(ROOT, rel), encoding='utf-8') as handle:
            text = handle.read()
        text = re.sub(r'<script[\s\S]*?</script>', ' ', text)
        text = re.sub(r'<style[\s\S]*?</style>', ' ', text)
        text = re.sub(r'<[^>]+>', ' ', text)
        texts.append(html.unescape(text))
    # Keep printable ASCII so every numeral, punctuation mark and Latin letter stays covered.
    return set(chr(c) for c in range(0x20, 0x7F)) | set('\n'.join(texts))


def main():
    chars = collect_chars()
    codepoints = sorted(ord(c) for c in chars if in_ranges(ord(c)))

    for weight in WEIGHTS:
        parts = []
        for kind in ('arabic', 'latin'):
            source = os.path.join(FONTS, 'full', f'ibm-plex-sans-arabic-{weight}-{kind}.woff2')
            font = TTFont(source)
            font.flavor = None
            temp = os.path.join(FONTS, 'full', f'_merge-{weight}-{kind}.ttf')
            font.save(temp)
            parts.append(temp)

        merged = Merger().merge(parts)
        for temp in parts:
            os.remove(temp)

        options = subset.Options()
        options.flavor = 'woff2'
        options.layout_features = FEATURES
        options.hinting = False
        options.name_IDs = ['*']
        options.notdef_outline = True
        options.recalc_bounds = True
        subsetter = subset.Subsetter(options=options)
        subsetter.populate(unicodes=codepoints)
        subsetter.subset(merged)
        merged.flavor = 'woff2'

        target = os.path.join(FONTS, f'ibm-plex-sans-arabic-{weight}.woff2')
        before = sum(
            os.path.getsize(os.path.join(FONTS, f'ibm-plex-sans-arabic-{weight}-{kind}.woff2'))
            for kind in ('arabic', 'latin')
            if os.path.exists(os.path.join(FONTS, f'ibm-plex-sans-arabic-{weight}-{kind}.woff2'))
        )
        merged.save(target)
        print(f'{os.path.basename(target)}: {before} -> {os.path.getsize(target)}')

    # Remove the old split subset files from the fonts root (sources live in full/).
    for weight in WEIGHTS:
        for kind in ('arabic', 'latin'):
            old = os.path.join(FONTS, f'ibm-plex-sans-arabic-{weight}-{kind}.woff2')
            if os.path.exists(old):
                os.remove(old)


if __name__ == '__main__':
    main()
