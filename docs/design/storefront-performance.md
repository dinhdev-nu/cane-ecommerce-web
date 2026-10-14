# Storefront performance constraints

The approved storefront artwork, text layout and CRAV-inspired entrance/navigation timings are unchanged. The document intro has a separately configured 3.6-second nominal playback, approved after the performance pass.

- Fonts use full-glyph WOFF2, converted from the TTFs in Git history. `storefront-assets.json` keeps both runtime hashes and `sourceSha256`. Licenses and upstream metadata stay beside the fonts. No glyph subset, weight substitution, metrics change or fallback adjustment is applied.
- `MediaImage` uses the same rem breakpoints as CSS. A `<source>` contains the real optimized image/SVG; the `<img>` fallback is a transparent pixel. This prevents React's eager preload from downloading an inactive layout. The browser selects a new source when the viewport changes. Artwork motion targets the image inside the picture.
- Intro SSR uses `intro-markup.json`, generated alongside the original tracks. Only the opt-in hook dynamically imports the controller/player and full keyframes. Interaction locking stays synchronous while the chunk loads. Reduced motion and late imports after cleanup must not initialize the player. Failure releases the gate; the existing prepaint watchdog remains available.
- Text/art controllers prepare under the intro/route curtain after font readiness. Initial tween states render immediately, with playheads paused at zero. Entrance playback, including SplitText and hero floating, waits for the existing release event. Duration, delay, easing, scroll thresholds and source keyframes stay intact. Activity/media cleanup cancels pending playback and restores authored DOM/styles.
- Read visibility and text labels before writing reveal markers. Compute static contact padding once per intro player. SplitText remains viewport-triggered and reverts after completion.

## Document intro playback

- Keep `intro-keyframes.json` and generated SSR markup as the archived Figma source. `intro-config.ts` owns the runtime duration, drop/settle joins and curtain timing; `intro-playback.ts` maps the monotonic runtime clock onto the original poses. Falling is about 12.5% faster; most of the shortening occurs after the last landing. The compressed settle has continuous velocity at its joins.
- Preserve the collective upward lift/fade at its authored 750 ms. Only the source tail after the cluster is invisible is compressed to fit the 3.6-second scene; this avoids making the lift hard to notice. The clock stays continuous at that additional join and the curtain timing is unchanged.
- Start `intro-page-readiness.ts` before awaiting intro artwork/fonts. It discovers the visible hydrated page, decodes only eager/high-priority artwork in the viewport, and rechecks that selection on resize. It stops observing after discovery and stops entirely once reveal begins or the intro is disposed. Image failures settle; stalled image decoding has a six-second fallback and the controller keeps its ten-second fail-open.
- Pending page assets gradually slow the scene from its falling phase. Speed changes are smoothed, the source clock never rewinds, and a small collective breath continues if the finite scene reaches its reveal boundary before readiness. The breath fades into the upward exit. Curtain reveal begins only after readiness/fallback; a late callback cannot restart a disposed intro. Reduced-motion visits still skip the controller and vectors.
- `intro-jelly.ts` blends short windows around discrete contact-pose changes. The SVG keeps unit area and its authored bottom contact point, with bounded squash/stretch. This smooths pose switches without a new physics dependency or edits to the original trajectories.
- The progress bar is a scene indicator, not a measured byte percentage; it stays below 100% while the page is pending. A 3.6-second animation is not a guarantee of a 3.6-second navigation-to-interaction time.

## Reproducing font conversion

Use Python with `fonttools[woff]` installed in tooling outside application dependencies. Recover the upstream family directories from Git history or an approved source. Then run:

```text
python scripts/design/compress-storefront-fonts.py /path/to/upstream-fonts
node scripts/design/check-storefront-assets.mjs
```

The converter verifies source hashes, glyph coordinates/hints, character maps, advances, kerning and shaping tables before updating the font inventory. Keep upstream TTFs outside `public` to avoid duplicate runtime assets.

## Validation

Run build, lint, unit tests and the asset validator. Test production in Chrome: normal/reduced motion, preference changes during intro, failed player chunk, responsive source selection/resize, both direct routes, navigation and Back/Forward with retained Activity DOM. Compare settled text/image rectangles and line breaks against the approved baseline. Store screenshots, browser traces and measurements outside the application repository.

Interpret performance metrics carefully: nominal intro playback is 3.6 seconds and extends on slow loads; animated LCP candidates can differ. A short release task verifies the handoff improvement, not reduced total CPU cost or a guaranteed Core Web Vitals score. Report setup tasks separately; do not treat moving work behind the curtain as eliminating it.
