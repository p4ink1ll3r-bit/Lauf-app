// Kleine Bewegungen (v95): dezenter Übergang beim Reiterwechsel, fliegendes Herz zu „Meine Läufe“ beim Merken.
// Alles einmalig und kurz; bei „Bewegung reduzieren“ (RM aus app.js) nur der neue Stand ohne Animation.
(()=>{
const REIHE=["start","road","trail","fav"];
const nav=document.querySelector(".nav .in");
let vorTab=null,herz=null;

// Vor jedem Tippen den Stand merken (Capture: läuft vor den Klick-Handlern der App)
document.addEventListener("click",e=>{
  vorTab=state.tab;
  const h=e.target.closest(".heart");
  herz=h&&h.dataset.id?{id:h.dataset.id,war:state.favs.includes(h.dataset.id),vorher:state.favs.length,r:h.getBoundingClientRect()}:null;
},true);

// Nach dem Tippen (die App hat inzwischen neu gezeichnet) vergleichen
document.addEventListener("click",()=>{
  const v=vorTab,h=herz;vorTab=null;herz=null;
  setTimeout(()=>{
    if(v&&state.tab!==v&&$("detail").hidden)reiterWechsel(v,state.tab);
    if(h&&!h.war&&state.favs.includes(h.id))herzFliegt(h);
  },0);
});

// ---- Reiterwechsel: Inhalt gleitet ein kleines Stück aus der Richtung des neuen Reiters herein
function reiterWechsel(alt,neu){if(RM)return;
  const dx=(REIHE.indexOf(neu)>REIHE.indexOf(alt)?1:-1)*22;
  document.querySelectorAll("#hero,.head,#next,#quick,#filters,#out").forEach((el,i)=>{
    if(!el.offsetParent||el.hidden)return;
    el.animate([{opacity:0,transform:"translateX("+dx+"px)"},{opacity:1,transform:"none"}],{duration:280,delay:i*18,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"})})}

// ---- Merken: ein Herz fliegt im Bogen zum Reiter „Meine Läufe“, dort ploppt es und die Zahl springt um eins
function herzFliegt(h){
  const tab=nav.querySelector('[data-k="fav"]'),ic=tab&&tab.querySelector("svg"),n=$("n-fav");
  const neu=state.favs.length;
  const fertig=()=>{if(n){n.textContent=state.favs.length;n.classList.remove("hoch");void n.offsetWidth;n.classList.add("hoch")}
    if(ic){ic.classList.remove("plopp");void ic.offsetWidth;ic.classList.add("plopp")}};
  if(RM||!ic||!document.body.contains(tab)||!$("detail").hidden){fertig();return}   // auf der Laufseite ist der Reiter verdeckt: nur hochzählen
  if(n)n.textContent=h.vorher;   // erst wenn das Herz ankommt, zählt die Zahl hoch
  const z=ic.getBoundingClientRect(),x0=h.r.left+h.r.width/2,y0=h.r.top+h.r.height/2,x1=z.left+z.width/2,y1=z.top+z.height/2;
  const f=document.createElement("div");f.className="flugherz";f.innerHTML=HEART;f.style.left=(x0-14)+"px";f.style.top=(y0-14)+"px";document.body.appendChild(f);
  const dx=x1-x0,dy=y1-y0,hoch=Math.min(140,Math.max(60,Math.abs(dy)*.35));
  const a=f.animate([
    {transform:"translate(0,0) scale(.6)",opacity:0},
    {transform:"translate(0,-14px) scale(1.35)",opacity:1,offset:.18},
    {transform:"translate("+(dx*.5)+"px,"+(dy*.5-hoch)+"px) scale(1.1)",opacity:1,offset:.55},
    {transform:"translate("+dx+"px,"+dy+"px) scale(.55)",opacity:.9}
  ],{duration:720,easing:"cubic-bezier(.45,0,.3,1)",fill:"forwards"});
  a.onfinish=()=>{f.remove();if(state.favs.length>=neu)fertig()};
  setTimeout(()=>{if(f.isConnected){f.remove();fertig()}},1200)}
})();
