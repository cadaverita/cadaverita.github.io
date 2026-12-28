import { BACK_KEY, COVER_ID, PLACE_KEY } from "../../lib/doorstep.ts";

// Runs in the page's head, before anything is drawn. When the visitor comes back through the
// moth door it covers the page, so its top is not seen before the place they left. MothDoor
// takes the cover off; if that never happens, it comes off by itself. The place is kept, and
// used only for a visitor who pressed "Return to the surface": the link leaves a mark, which
// is taken away here, so it serves once. Other projects share this web address, so having come
// from one of its pages is not enough. Not for a reload or the Back button either, where the
// browser knows the place already. With no referrer, the third line throws and the page opens
// as usual.
// A style element, because React leaves it alone and expects nothing in its place.
export const COVER = `(function(){try{
var s=sessionStorage,back=s.getItem("${BACK_KEY}"),at=s.getItem("${PLACE_KEY}");
s.removeItem("${BACK_KEY}");
var r=new URL(document.referrer),n=performance.getEntriesByType("navigation")[0];
if(!back||r.origin!=location.origin||r.pathname=="/"||!/^\\d+$/.test(at)||n&&n.type!="navigate")return;
var c=document.createElement("style");
c.id="${COVER_ID}";c.dataset.at=at;
c.textContent='html::before{content:"";position:fixed;inset:0;z-index:2147483647;background:#020000}*{transition:none!important}';
document.head.appendChild(c);
setTimeout(function(){c.textContent=""},2500)
}catch(e){}})()`.replace(/\n/g, "");
