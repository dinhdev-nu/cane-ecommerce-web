export const RELOAD_SCROLL_RESET_EVENT = "storefront:reload-scroll-reset";
export const RELOAD_SCROLL_READY_EVENT = "storefront:reload-scroll-ready";

/** Prevent native restoration before hydration; runtime owns the final reset under intro. */
export const reloadScrollPrepaintScript = `
(function(){
  var navigation=window.performance.getEntriesByType('navigation')[0];
  if(!navigation||navigation.type!=='reload')return;
  var html=document.documentElement;
  html.setAttribute('data-reload-scroll','pending');
  html.setAttribute('data-reload-scroll-restoration',window.history.scrollRestoration);
  window.history.scrollRestoration='manual';
  // Guest order fragments carry access credentials and must survive reload.
  if(window.location.hash&&window.location.pathname!=='/orders/view'&&window.location.pathname!=='/en/orders/view'){
    window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
  }
  window.scrollTo({top:0,left:0,behavior:'instant'});
  function ready(){
    var restoration=html.getAttribute('data-reload-scroll-restoration');
    if(!restoration)return;
    html.setAttribute('data-reload-scroll-ready','true');
    window.history.scrollRestoration=restoration;
    document.dispatchEvent(new Event('${RELOAD_SCROLL_READY_EVENT}'));
  }
  if(document.readyState==='complete')ready();
  else window.addEventListener('pageshow',function(){
    window.requestAnimationFrame(ready);
  },{once:true});
})();`;

export function resetReloadScroll() {
  if (document.documentElement.dataset.reloadScroll !== "pending") return;
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.dispatchEvent(new Event(RELOAD_SCROLL_RESET_EVENT));
}

/** End resets before the curtain opens, never in a late load/pageshow callback. */
export function completeReloadScroll() {
  resetReloadScroll();
  delete document.documentElement.dataset.reloadScroll;
}

/** ScrollTrigger caches this mode internally, so its setter must restore it too. */
export function restoreReloadScrollHistory(
  restore: (mode: "auto" | "manual") => void,
  beforeNavigation = false,
) {
  const { dataset } = document.documentElement;
  const mode = dataset.reloadScrollRestoration;
  if ((mode !== "auto" && mode !== "manual") || (!beforeNavigation && !dataset.reloadScrollReady))
    return;
  restore(mode);
  delete dataset.reloadScrollRestoration;
  delete dataset.reloadScrollReady;
}
