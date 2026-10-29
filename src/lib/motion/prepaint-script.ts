import { documentTransitionKey, documentTransitionMaxAge } from "./document-transition";
import { reloadScrollPrepaintScript } from "./reload-scroll";

/** Shared parsing-time gate. A 404 handoff resumes the curtain without replaying intro. */
export const storefrontPrepaintScript = `
${reloadScrollPrepaintScript}
var caneHtml=document.documentElement;
caneHtml.setAttribute('data-storefront-motion','pending');
var caneAnimate=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var caneHandoff=false;
try {
  var caneRaw=window.sessionStorage.getItem('${documentTransitionKey}');
  window.sessionStorage.removeItem('${documentTransitionKey}');
  var caneSaved=JSON.parse(caneRaw||'null');
  if(caneAnimate&&caneSaved&&caneSaved.pathname===window.location.pathname&&
    typeof caneSaved.createdAt==='number'&&Date.now()-caneSaved.createdAt>=0&&
    Date.now()-caneSaved.createdAt<${documentTransitionMaxAge}) {
    caneHandoff=true;
    caneHtml.setAttribute('data-storefront-handoff',caneSaved.pathname);
    caneHtml.setAttribute('data-route-motion-hold',caneSaved.pathname);
  }
} catch {}
if(caneAnimate&&!caneHandoff)caneHtml.setAttribute('data-initial-intro','pending');
setTimeout(function(){
  caneHtml.removeAttribute('data-storefront-motion');
  if(caneHtml.hasAttribute('data-storefront-handoff')) {
    caneHtml.removeAttribute('data-storefront-handoff');
    caneHtml.removeAttribute('data-route-motion-hold');
    document.dispatchEvent(new Event('storefront:route-motion-release'));
  }
  if(!document.querySelector('[data-initial-intro-ready]')) {
    caneHtml.removeAttribute('data-initial-intro');
    document.dispatchEvent(new Event('storefront:route-motion-release'));
  }
},8000);`;
