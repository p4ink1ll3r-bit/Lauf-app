// Begrüßung beim allerersten Start (v95): Willkommen → Wo willst du laufen? → Straße oder Trail? → Welche Strecken?
// Jede Seite mit einem Antippen erledigt, „Überspringen“ immer sichtbar, alles später über Zahnrad und Ort änderbar.
(()=>{
const W=document.createElement("div");W.id="wk";W.hidden=true;W.setAttribute("role","dialog");W.setAttribute("aria-modal","true");W.setAttribute("aria-labelledby","wk-h");document.body.appendChild(W);
const SV=(p,vb)=>'<svg viewBox="'+(vb||"0 0 24 24")+'" aria-hidden="true">'+p+'</svg>';
const S=(p)=>SV('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</g>');
const IC={
  nah:SV('<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2.6"/><path d="M12 6.8c-2.3 0-4 1.7-4 3.9 0 2.8 4 6.5 4 6.5s4-3.7 4-6.5c0-2.2-1.7-3.9-4-3.9z" fill="var(--accent)"/><circle cx="12" cy="10.7" r="1.5" fill="var(--surface)"/>'),
  de:SV('<rect width="30" height="6.67" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.33" width="30" height="6.67" fill="#FFCE00"/>',"0 0 30 20"),
  at:SV('<rect width="30" height="20" fill="#C8102E"/><rect y="6.67" width="30" height="6.67" fill="#fff"/>',"0 0 30 20"),
  road:S('<path d="M9 3L5 21M15 3l4 18"/><path d="M12 4v3M12 10.5v3M12 17v3"/>'),
  trail:S('<path d="M2.5 19.5l6.5-11 4 6.5 2.5-3.5 6 8z"/>'),
  ziel:S('<path d="M5 21V4M5 4h11l-2 3.5 2 3.5H5"/>'),
  uhr:S('<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3h4M12 3v3.5"/>'),
  herz:S('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>')};
const flaggen='<span class="wk2f">'+IC.de+IC.at+'</span>';
let schritt=0,wo="near",art="both",gps=false;
const punkte=()=>'<div class="wkp" aria-hidden="true">'+[1,2,3].map(i=>'<i class="'+(i<=schritt?"an":"")+'"></i>').join("")+'</div>';
const kopf=(t,s)=>'<div class="wkk">'+(schritt>1?'<button type="button" class="wkz" data-wk="zurueck" aria-label="Zurück">‹</button>':'<span></span>')+punkte()+'<button type="button" class="wks" data-wk="fertig">Überspringen</button></div><h2 id="wk-h">'+t+'</h2>'+(s?'<p class="wksub">'+s+'</p>':"");
const wahl=(k,v,ic,t,s,an)=>'<button type="button" class="wkw" data-'+k+'="'+v+'" aria-pressed="'+an+'"><span class="wki">'+ic+'</span><span><b>'+t+'</b>'+(s?'<small>'+s+'</small>':"")+'</span></button>';
// Aufbau jeder Seite: dunkler Kopf (Titel, Fortschritt), heller Inhalt, Knopf unten fest
const oben=()=>'<div class="wkk">'+(schritt>1?'<button type="button" class="wkz" data-wk="zurueck" aria-label="Zurück"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'<span></span>')+punkte()+'<button type="button" class="wks" data-wk="fertig">Überspringen</button></div>';
const seite=(kl,kopf,inhalt,knopf)=>'<div class="wkseite '+kl+'"><header class="wkkopf">'+kopf+'</header><div class="wkbody">'+inhalt+'</div><footer class="wkfuss">'+knopf+'</footer></div>';
const titel=(t,s)=>oben()+'<h2 id="wk-h">'+t+'</h2>'+(s?'<p class="wksub">'+s+'</p>':"");
const weiter=(t,a)=>'<button type="button" class="cta wkcta" data-wk="'+(a||"weiter")+'">'+t+'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
const kachel=(k,v,t,s,an,kl)=>'<button type="button" class="wkt '+(kl||"")+'" data-'+k+'="'+v+'" aria-pressed="'+an+'"><span class="wkth"><b>'+t+'</b>'+(s?'<small>'+s+'</small>':"")+'</span><span class="wkhak" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>';
let zuletzt="";
function zeichne(neu,dir){let h="";
  if(schritt===0){h='<div class="wkseite s0"><div class="wkstart"><svg class="rhm wklogo" viewBox="43 0 6343 1830" role="img" aria-label="Race Hunt – find your next race"><use href="#rhm"/></svg>'+
    '<h2 id="wk-h">Willkommen bei<br>Race Hunt!</h2><p class="wksub">Auf der Suche nach deiner nächsten Challenge? Dann bist du hier richtig.</p>'+
    '<ul class="wkl"><li>'+IC.ziel+'<span><b>Alle Läufe</b>Straße und Trail in Deutschland und Österreich</span></li><li>'+IC.uhr+'<span><b>Nichts verpassen</b>Termine, Startgeld und Meldeschluss auf einen Blick</span></li><li>'+IC.herz+'<span><b>Bis zur Startlinie</b>Läufe merken, Countdown, alles zum Lauftag</span></li></ul></div>'+
    '<footer class="wkfuss">'+weiter("Los geht's")+'<button type="button" class="wks unten" data-wk="fertig">Überspringen</button></footer></div>'}
  else if(schritt===1){h=seite("s1",titel("Wo willst du laufen?","Du kannst das jederzeit oben in der App ändern."),
    '<div class="wkws">'+wahl("wo","near",IC.nah,"In meiner Nähe","rund um deinen Ort, über die Grenze hinweg",wo==="near")+wahl("wo","de",IC.de,"Deutschland","",wo==="de")+wahl("wo","at",IC.at,"Österreich","",wo==="at")+wahl("wo","both",flaggen,"Beides","Deutschland und Österreich",wo==="both")+'</div>'+
    (wo==="near"?'<div class="wkort"><button type="button" class="geo big wkgeo" data-wk="gps"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/></svg>Meinen Standort nutzen</button><div class="or">oder</div><div class="field wkfeld'+(state.home?" gesetzt":"")+'"><input id="wk-ort" type="text" inputmode="search" autocomplete="off" placeholder="PLZ oder Ort eingeben" aria-label="PLZ oder Ort" value="'+(state.home?esc(state.home.name):"")+'"><span class="wkok" aria-hidden="true">✓</span><ul id="wk-sug" class="sugg" hidden></ul></div>'+
      '<div class="wkrad"><span class="lbl">Umkreis</span><div class="wkrc">'+[20,50,100,150,200].map(k=>'<button type="button" class="qchip" data-rad="'+k+'" aria-pressed="'+(state.radius===k)+'">'+k+'</button>').join("")+'<span class="wkkm">km</span></div></div><p class="wkinfo" id="wk-info"></p></div>':""),
    weiter("Weiter"))}
  else if(schritt===2){h=seite("s2",titel("Straße oder Trail?","Wähle, was du am liebsten läufst."),
    '<div class="wkts">'+kachel("art","road","Straße","Stadtläufe, Halbmarathon, Marathon",art==="road","road")+kachel("art","trail","Trail","Bergläufe und Trails mit Höhenmetern",art==="trail","trail")+kachel("art","both","Beides","Straße und Trail",art==="both","both")+'</div>',
    weiter("Weiter"))}
  else{const r=art!=="trail",t=art!=="road";
    const gross=(a,v,txt,sub,an)=>'<button type="button" class="wkg" data-'+a+'="'+v+'" aria-pressed="'+an+'"><b>'+txt+'</b>'+(sub?'<small>'+sub+'</small>':"")+'</button>';
    h=seite("s3",titel("Welche Strecken?","Wähle so viele du willst. Nichts gewählt zeigt alle."),
    (r?'<div class="wkgr"><span class="lbl">'+(t?"Straße":"Strecke")+'</span><div class="wkgs'+(t?"":" einzeln")+'">'+(t?[["5","5 km",""],["10","10 km",""],["hm","Halbmarathon","21,1 km"],["m","Marathon","42,2 km"],["ultra","Ultra","über 42 km"]]:[["5","5 km","schneller Einstieg"],["10","10 km","der Klassiker"],["hm","Halbmarathon","21,1 km"],["m","Marathon","42,2 km"],["ultra","Ultra","alles über 42 km"]]).map(x=>gross("wd",x[0],x[1],x[2],state.dists.includes(x[0]))).join("")+'</div></div>':"")+
    (t?'<div class="wkgr"><span class="lbl">'+(r?"Trail · Länge":"Länge")+'</span><div class="wkgs">'+(false?[["l1","bis 10 km","kurz und knackig"],["l2","10–20 km",""],["l3","20–42 km",""],["l4","Ultra","über 42 km"]]:[["l1","bis 10 km","kurz und knackig"],["l2","10–20 km","die klassische Trail-Länge"],["l3","20–42 km","lange Trails bis Marathon"],["l4","Ultra","alles über 42 km"]]).map(x=>gross("wt",x[0],x[1],x[2],(state.tl||[]).includes(x[0]))).join("")+'</div></div>'+
      '<div class="wkgr"><span class="lbl">'+(r?"Trail · Höhenmeter":"Höhenmeter")+'</span><div class="wkgs wkhm">'+[["all","Egal","alle Läufe"],["h1","bis 500 Hm","eher flach"],["h2","500–1.500 Hm","hügelig"],["h3","1.500–3.000 Hm","richtig Berg"],["h4","über 3.000 Hm","alpin"]].map(x=>gross("wh",x[0],x[1],x[2],state.hm===x[0])).join("")+'</div></div>':"")+
    '<p class="wkhinw">Ort und Umkreis änderst du später oben in der App, die Strecken direkt über den Listen.</p>',
    weiter("Läufe zeigen","fertig"))}
  if(!neu)W.classList.remove("neu");   // Antippen einer Auswahl: nichts noch einmal hereinfahren lassen
  W.innerHTML=h;if(neu)W.scrollTop=0;
  if(neu){W.dataset.dir=dir||"vor";W.classList.remove("neu");void W.offsetWidth;W.classList.add("neu");clearTimeout(W._t);W._t=setTimeout(()=>W.classList.remove("neu"),1800)}
  if(zuletzt){const z=W.querySelector(zuletzt);if(z)z.classList.add("jetzt");zuletzt=""}}
function oeffnen(){schritt=0;zuletzt="";wo=["de","at","both"].includes(state.wo)?state.wo:"near";art=["road","trail","both"].includes(state.art)?state.art:"both";W.hidden=false;document.body.classList.add("locked","wkoffen");zeichne(true)}
// Abschluss: Begrüßung fährt nach oben weg, darunter die passende Liste (Trail → Trails, Straße oder Beides → Straße).
// Beim nächsten Öffnen kommt wie immer die Startseite (start.js).
const RUHIG=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function fertig(){state.wo=wo;state.art=art;state.onboarded=true;state.tab=art==="trail"?"trail":"road";save();
  if(typeof closeSheets==="function")closeSheets();
  const zeigen=()=>{animNext=true;render();scrollTo(0,0)};
  const zu=()=>{W.hidden=true;W.classList.remove("geht");document.body.classList.remove("wkoffen","locked")};
  if(RUHIG||W.hidden){zu();zeigen();return}
  W.classList.add("geht");document.body.classList.remove("wkoffen");
  setTimeout(zeigen,330);setTimeout(zu,950)}
W.addEventListener("click",e=>{const b=e.target.closest("button,li");if(!b)return;
  const a=b.dataset.wk;
  if(a==="weiter"){if(schritt===1&&wo==="near"&&!state.home){const i=$("wk-info");i.textContent="Wähle noch deinen Standort oder gib PLZ oder Ort ein. Oder nimm Deutschland oder Österreich.";i.classList.add("err");return}schritt++;zeichne(true,"vor");return}
  if(a==="zurueck"){schritt=Math.max(0,schritt-1);zeichne(true,"zurueck");return}
  if(a==="fertig"){fertig();return}
  if(a==="gps"){gps=true;$("geo").click();warteOrt();return}
  if(b.dataset.wo){wo=b.dataset.wo;zuletzt='[data-wo="'+wo+'"]';zeichne();return}
  if(b.dataset.art){art=b.dataset.art;zuletzt='[data-art="'+art+'"]';zeichne();return}
  if(b.dataset.rad){state.radius=+b.dataset.rad;save();zeichne();return}
  if(b.dataset.wd){zuletzt='[data-wd="'+b.dataset.wd+'"]';const k=b.dataset.wd,i=state.dists.indexOf(k);if(i<0)state.dists.push(k);else state.dists.splice(i,1);save();zeichne();return}
  if(b.dataset.wh){state.hm=b.dataset.wh;save();zuletzt='[data-wh="'+state.hm+'"]';zeichne();return}
  if(b.dataset.wt){zuletzt='[data-wt="'+b.dataset.wt+'"]';state.tl=state.tl||[];const k=b.dataset.wt,i=state.tl.indexOf(k);if(i<0)state.tl.push(k);else state.tl.splice(i,1);save();zeichne();return}
  if(b.dataset.wsug!=null){const e2=wkHits[+b.dataset.wsug];if(e2){choose(e2);zeichne()}return}});
// Ortssuche in der Begrüßung (gleiche Suche wie im Startpunkt-Fenster)
let wkHits=[];
W.addEventListener("input",e=>{if(e.target.id!=="wk-ort")return;e.target.parentElement.classList.remove("gesetzt");wkHits=find(e.target.value).slice(0,6);const u=$("wk-sug");
  u.innerHTML=wkHits.map((h,i)=>'<li><button type="button" data-wsug="'+i+'"><b>'+esc(h.z)+'</b> '+esc(h.p)+(h.at?'<i class="land">AT</i>':"")+'</button></li>').join("");u.hidden=!wkHits.length});
// Standort per GPS: warten, bis der Startpunkt gesetzt ist (oder ein Hinweis kommt)
function warteOrt(){const t0=Date.now(),h0=state.home&&state.home.name;const iv=setInterval(()=>{const i=$("wk-info");
  if(state.home&&state.home.name!==h0){clearInterval(iv);zeichne();return}
  const s=$("startinfo");if(i&&s&&s.textContent){i.textContent=s.textContent;i.classList.toggle("err",s.classList.contains("err"))}
  if(Date.now()-t0>35000)clearInterval(iv)},400)}
window.willkommen=oeffnen;
if(window.WK_WARTET&&!state.onboarded){window.WK_WARTET=false;oeffnen()}   // Läufe waren schon geladen, bevor diese Datei kam
// Vorschau: ?willkommen zeigt die Begrüßung auch, wenn schon eingerichtet
if(new URLSearchParams(location.search).has("willkommen"))setTimeout(oeffnen,600);
})();
