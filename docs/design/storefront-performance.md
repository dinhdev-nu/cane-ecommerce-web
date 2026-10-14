# Storefront performance constraints

The approved artwork, text layout and CRAV-inspired entrance/navigation timings are unchanged.

- Fonts use full-glyph WOFF2, converted from the TTFs in Git history. `storefront-assets.json` keeps both runtime hashes and `sourceSha256`. Licenses and upstream metadata stay beside the fonts. No glyph subset, weight substitution, metrics change or fallback adjustment is applied.
- `MediaImage` uses the same rem breakpoints as CSS. A `<source>` contains the real optimized image/SVG; the `<img>` fallback is a transparent pixel. This prevents React's eager preload from downloading an inactive layout. The browser selects a new source when the viewport changes. Artwork motion targets the image inside the picture.
- Intro SSR uses `intro-markup.json`, generated alongside the original tracks. Only the opt-in hook dynamically imports the controller/player and full keyframes. Interaction locking stays synchronous while the chunk loads. Reduced motion and late imports after cleanup must not initialize the player. Failure releases the gate; the existing prepaint watchdog remains available.
- Text/art controllers prepare under the intro/route curtain after font readiness. Initial tween states render immediately, with playheads paused at zero. Entrance playback, including SplitText and hero floating, waits for the existing release event. Duration, delay, easing, scroll thresholds and source keyframes stay intact. Activity/media cleanup cancels pending playback and restores authored DOM/styles.
- Read visibility and text labels before writing reveal markers. Compute static contact padding once per intro player. SplitText remains viewport-triggered and reverts after completion.

## Reproducing font conversion

Use Python with `fonttools[woff]` installed in tooling outside application dependencies. Recover the upstream family directories from Git history or an approved source. Then run:

```text
python scripts/design/compress-storefront-fonts.py /path/to/upstream-fonts
node scripts/design/check-storefront-assets.mjs
```

The converter verifies source hashes, glyph coordinates/hints, character maps, advances, kerning and shaping tables before updating the font inventory. Keep upstream TTFs outside `public` to avoid duplicate runtime assets.

## Validation

Run build, lint, unit tests and the asset validator. Test production in Chrome: normal/reduced motion, preference changes during intro, failed player chunk, responsive source selection/resize, both direct routes, navigation and Back/Forward with retained Activity DOM. Compare settled text/image rectangles and line breaks against the approved baseline. Store screenshots, browser traces and measurements outside the application repository.

Interpret performance metrics carefully: the 4.5-second intro is intentional and animated LCP candidates can differ. A short release task verifies the handoff improvement, not reduced total CPU cost or a guaranteed Core Web Vitals score. Report setup tasks separately; do not treat moving work behind the curtain as eliminating it.
