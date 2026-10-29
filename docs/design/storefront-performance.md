# Storefront performance constraints

The approved storefront artwork, text layout and CRAV-inspired entrance/navigation behavior are unchanged. The document intro has a separately configured 3.6-second nominal playback, with a small collective hop replacing its round particles.

- Fonts use full-glyph WOFF2, converted from the TTFs in Git history. `storefront-assets.json` keeps both runtime hashes and `sourceSha256`. As of 2026-10-29, runtime uses Mouse Memoirs 400 and Modak 400, plus Barlow Condensed 700 for carousel product names and missing Vietnamese glyphs. Four unused font files were removed (162,060 bytes saved); retained font binaries, glyphs and metrics are unchanged. Licenses and upstream metadata stay beside the retained fonts. See the section mapping in `docs/storefront-foundations.md`.
- `MediaImage` uses the same rem breakpoints as CSS. A `<source>` contains the real optimized image/SVG; the `<img>` fallback is a transparent pixel. This prevents React's eager preload from downloading an inactive layout. The browser selects a new source when the viewport changes. Artwork motion targets the image inside the picture.
- Intro SSR uses `intro-markup.json`, generated alongside the original tracks. Only the opt-in hook dynamically imports the controller/player and full keyframes. Interaction locking stays synchronous while the chunk loads. Reduced motion and late imports after cleanup must not initialize the player. Failure releases the gate; the existing prepaint watchdog remains available.
- Text/art controllers prepare under the intro/route curtain after font readiness. Initial tween states render immediately, with playheads paused at zero. Entrance playback, including SplitText and hero floating, waits for the existing release event. Duration, delay, easing, scroll thresholds and source keyframes stay intact. Activity/media cleanup cancels pending playback and restores authored DOM/styles.
- Read visibility and text labels before writing reveal markers. Compute static contact padding once per intro player. Text entrances remain viewport-triggered and revert their splits after completion. Nearby carousel labels prepare one per idle task behind the curtain or ahead of entry; preparation never starts playback and cleanup cancels queued work. Decorative repeated labels do not allocate another set of splits/triggers.

## Document intro playback

- `intro-keyframes.json` retains the active Figma tracks and source provenance. Both runtime data and generated SSR markup omit the unused round particles; the importer does not export them. The complete earlier export remains in Git history. `intro-config.ts` owns the runtime duration, drop/settle/hop joins and initial curtain timing; `intro-playback.ts` maps the monotonic runtime clock onto the original poses. Falling is about 12.5% faster. All nine products finish their source contact poses before the hop starts; source velocity stays continuous at the joins.
- `intro-hop.ts` adds one shared 500 ms lift, landing and smaller rebound after settling, before curtain reveal. Its transform wrapper has a bottom pivot and preserves area during mild jelly; the source product poses and settled positions are unchanged. It uses the same adaptive scene clock, returns to identity before reveal, and does not repeat during a readiness hold.
- `intro-viewport.ts` adapts entry and exit travel to viewport pixels. Only the outer viewport clips the intro; the scaled design/stage do not cut the falling products. Entry follows the reference's opacity and 0.8-to-1 scale, returning to the source poses at first impact. Preserve the source X/rotation/contact/settling tracks and the 0.85 composition scale.
- Use CRAV's 1000-pixel upward exit, cubic opacity/scale and bottom pivot, with its exit-to-curtain duration proportions scaled to the shorter intro. The group exits in about 425 ms while the three curtains finish in 760 ms. Products are gone while the curtain reveal is still in progress. Route transition timings are unchanged.
- Start `intro-page-readiness.ts` before awaiting intro artwork/fonts. It discovers the visible hydrated page, decodes only eager/high-priority artwork in the viewport, and rechecks that selection on resize. It stops observing after discovery and stops entirely once reveal begins or the intro is disposed. Image failures settle; stalled image decoding has a six-second fallback and the controller keeps its ten-second fail-open.
- Pending page assets gradually slow the scene from its falling phase. Speed changes are smoothed, the source clock never rewinds, and a small collective breath continues if the finite scene reaches its reveal boundary before readiness. The breath fades into the upward exit. Curtain reveal begins only after readiness/fallback; a late callback cannot restart a disposed intro. Reduced-motion visits still skip the controller and vectors.
- `intro-jelly.ts` blends short windows around discrete contact-pose changes. The SVG keeps unit area and its authored bottom contact point, with bounded squash/stretch. This smooths pose switches without a new physics dependency or edits to the original trajectories.
- The progress bar is a scene indicator, not a measured byte percentage; it stays below 100% while the page is pending. A 3.6-second animation is not a guarantee of a 3.6-second navigation-to-interaction time.

## Classics and travel

- Autoplay translates the rail track with a compositor transform at the same 36 pixels per second. Focus, touch/pen and horizontal wheel input transfer the current position back to native scrolling; resume and resize preserve the product-set phase. Offscreen/hidden/reduced-motion cleanup pauses the loop and removes its layer hint.
- Sticker flap position uses a transform instead of animating its layout inset. Preserve its geometry, clipping, lighting and scrub behavior.
- Desktop Take Away catch-up uses a 0.55-second scrub above the existing 1024px boundary; compact stays at 0.7 seconds. The authored path, scroll landmarks and destination reveals still follow the rendered plane.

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
