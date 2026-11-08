# GSAP 3.15.0 lifecycle cleanup

`gsap@3.15.0.patch` removes each native MediaQueryList listener when its GSAP
matchMedia context is disposed. Upstream tracks this retention in
[GSAP issue #654](https://github.com/greensock/GSAP/issues/654).

The original implementation removes disposed contexts from GSAP's media registry,
but leaves the browser listeners attached. Repeated storefront navigation therefore
accumulates MediaQueryList objects/listeners, even after garbage collection.

The patch records the queries when registering them and unregisters them only in
the full `Context.kill(..., matchMedia)` path. A temporary revert while changing a
breakpoint keeps its listeners, so subsequent preference/viewport changes continue
to work.

The patch also gives `ScrollTrigger.batch()`'s function-valued `batchMax` refresh
listener a cleanup in its owning GSAP context. Originally, every Products activation
adds an anonymous listener to ScrollTrigger's global refresh array. That listener
retains the batch callback, its delayed-call tween, and a disposed media context.
Heap snapshots show one such tween/context surviving each complete route circuit,
even after the larger context-history leak is fixed. The scoped cleanup preserves
the existing responsive batch size and reveal timing.

It covers GSAP's source, ESM and CommonJS core/ScrollTrigger entries used by this
repo; the standalone minified distributions are not used here.

pnpm applies the version-specific patch through `pnpm-workspace.yaml`; the exact
GSAP version and patch hash are locked. Do not edit installed `node_modules` files.
Git keeps `*.patch` in LF through `.gitattributes`, including Windows checkouts
with `core.autocrlf=true`, so the patched source bytes stay consistent. Preserve
this rule when editing or adding a dependency patch.

When upgrading to an upstream release that fixes these issues, remove the patch and
its registration, then run both `pnpm test:e2e` and `pnpm test:e2e:memory` before
accepting the upgrade. The lifecycle suite checks changing breakpoints and reduced
motion; the memory suite checks listeners, contexts and live animations during
repeated navigation. Issue #654 documents the native media-query listener problem;
the batch-listener finding above comes from this repository's heap comparisons.
