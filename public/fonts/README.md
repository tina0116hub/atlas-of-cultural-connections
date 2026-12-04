# Fonts

**Empty by design.** The site uses a system font stack — an old-style serif for display and the
platform UI sans for text:

- display: Iowan Old Style → Palatino Linotype → Book Antiqua → Palatino → Georgia → Songti SC
- text: system-ui → Segoe UI → Roboto → Noto Sans → Microsoft YaHei

This avoids a third-party font request, a render-blocking download, and a font-licensing question,
and it renders Chinese text with the reader's own platform fonts.

If a licensed typeface is added later:

1. Store the files here with the licence text beside them.
2. Add `@font-face` rules in `src/styles/`, with `font-display: swap` and only the weights used.
3. Update the source register with the font's licence and attribution.
4. Re-measure the layout: the tokens assume metric-compatible fallbacks.

Never load a font from a third-party CDN — it leaks visitor IPs and adds an unavailable dependency.
