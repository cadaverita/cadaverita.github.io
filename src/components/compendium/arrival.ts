// Runs in the head. A visitor who comes through the moth door has just seen this page behind
// the other one, so it should not appear to load again: the sigil does not draw itself anew,
// and the last picture of the page stays up until the background code is drawn, two seconds at
// most. The picture is a view transition; a browser without them goes straight to the page.
export const ARRIVAL = `(function(){try{
if(document.referrer.split("?")[0]!=location.origin+"/")return;
var add=function(css){var s=document.createElement("style");s.textContent=css;document.head.appendChild(s);return function(){s.remove()}};
setTimeout(add(".sg{animation-delay:-3s!important}"),4000);
var end=add("@view-transition{navigation:auto}@keyframes held{to{opacity:1}}::view-transition-group(root){animation:none}::view-transition-old(root){animation:held 2s;mix-blend-mode:normal}::view-transition-new(root){display:none}");
var v,done,skip=function(){if(v&&done)setTimeout(function(){v.skipTransition()},100)};
addEventListener("etched",function(){done=1;skip()},{once:true});
addEventListener("pagereveal",function(e){
v=e.viewTransition;if(!v)return end();
v.ready.catch(function(){});v.finished.then(end,end);skip()
},{once:true})
}catch(e){}})()`.replace(/\n/g, "");
