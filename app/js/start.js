// Startseite (v95): Startnummer mit Countdown, Spruch des Tages, Fristen, Danach, In deiner Nähe, Meine Läufe.
// Läuft nach app.js und legt sich um render(): Reiter „start“ zeichnet diese Seite statt der Liste.
// Wann sie kommt: beim allerersten Start die Begrüßung (Standort), danach bei jedem Öffnen der App
// und nach mehr als 30 Minuten im Hintergrund; nach kurzem Wechseln bleibt die App, wo sie war.
(()=>{
const nav=document.querySelector(".nav .in");
const PF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
const I=p=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const SIC={uhr:I('<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3h4M12 3v3.5M18 7l1.5-1.5"/>'),kal:I('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
  pin:I('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),herz:I('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>')};
const sic=k=>'<span class="sic">'+SIC[k]+'</span>';

// ---- Sprüche: Momente zuerst, sonst eine feste Mischung aus persönlichen und allgemeinen (jeder einmal, bevor sich einer wiederholt)
const ALLG=["Die Laufschuhe scharren schon.","Die Medaillenwand hat noch Platz.","Die Sicherheitsnadeln liegen bereit.","Training ist gut. Startlinie ist besser.","Irgendwo wartet schon ein Zielbogen auf dich.","Der beste Lauf ist der nächste.","Lieber Startlinie als Sofa.","Wer sich anmeldet, trainiert auch.","Ein Finisher-Shirt kann man nie genug haben.","Muskelkater vergeht, die Medaille bleibt.","„Nie wieder!“ – bis zur nächsten Anmeldung.","Pace egal, Hauptsache Ziel.","Kein Lauf ohne Zielsprint.","Laufen ist günstiger als Therapie. Meistens.","Höhenmeter sind die schönsten Meter.","Der Verpflegungsstand ist das beste Buffet der Stadt.","Der Laufkalender ist noch nicht voll genug.","Heute Training, bald Zielfoto.","Der Wecker klingelt um 5, und du freust dich. Komisch eigentlich.","Laufschuhe kaufen zählt auch als Training. Oder?","Andere gehen brunchen. Du holst deine Startnummer ab.","Wer läuft, darf auch Pizza.","Ein Lauf ohne Zielfoto hat nicht stattgefunden.","Regen ist nur Wetter. Mit Startnummer wird's ein Abenteuer.","Kilometer 1 lügt. Immer.","Zu schnell losgelaufen? Willkommen im Club.","Die Schlange vor dem Dixi gehört zum Lauf dazu.","Wer im Ziel lacht, hat alles richtig gemacht.","Bananen schmecken nirgends so gut wie am Verpflegungsstand.","Das Finisher-Foto kauft man dann doch. Jedes Mal.","Nach dem Lauf ist vor der Anmeldung.","Uhr geladen, Schuhe geschnürt. Fehlt nur noch der Lauf.","Die schönste Musik: der Startschuss."];
// Strecke in km, nur wenn der Lauf genau eine Distanz hat (sonst wissen wir nicht, welche du läufst)
const kmVon=r=>{const e=r.k.length===1?r.k[0]:null;return e==="HM"?21.1:e==="M"?42.2:e&&/^[\d,]+$/.test(e)?parseFloat(e.replace(",",".")):null};
function reihe(L,doy){const M=[...new Set(L)];let z=7;for(let i=M.length-1;i>0;i--){z=(z*9301+49297)%233280;const j=Math.floor(z/233280*(i+1));[M[i],M[j]]=[M[j],M[i]]}return M[doy%M.length]}
function spruch(n,k,doy,mine,reg,gem){
  if(R.some(r=>state.reg.includes(r.id)&&daysTo(r.e||r.d)===-1))return"Glückwunsch! Treppen sind heute freiwillig.";   // Tag nach dem Lauf (auch wenn sonst nichts mehr ansteht)
  if(!mine.length)return reihe(["Ganz schön ruhig hier … zu ruhig.","Noch kein Lauf geplant? Das ändern wir.","Die Laufschuhe fragen schon, wann's losgeht."],doy);
  if(k===0)return"Heute ist Lauftag. Nicht zu schnell loslaufen!";
  if(k===1)return"Letzte Nacht vor dem Start. Wecker lieber zweimal stellen.";
  if(gem.some(r=>!r.soldout&&r.rc&&daysTo(r.rc)===0))return"Heute ist Meldeschluss. Jetzt oder nächstes Jahr.";
  if(k!=null&&k<=7)return(k===7?"Noch eine Woche.":"Noch "+k+" Tage.")+" Jetzt nicht mehr übertreiben.";
  if(!n){const G=["Du schaust ja nur. Wie jedes Mal vor der Anmeldung.","Gemerkt ist noch nicht angemeldet."];
    if(gem.length>1)G.push(gem.length+" Läufe gemerkt, 0 angemeldet. Wir sehen dich.");
    return reihe(G.concat(ALLG),doy)}
  const e=n.k.length===1?n.k[0]:null,km=kmVon(n),was=e==="HM"?"Halbmarathon":e==="M"?"Marathon":km?String(e)+"-km-Lauf":null,
    KM=km?km.toLocaleString("de-DE")+" km":null,P=[];
  if(was)P.push("Ein "+was+" ist günstiger als Therapie. Meistens.","Wer hatte eigentlich die Idee mit dem "+was+"? Ach ja. Du.","Dein Sofa vermisst dich. Der "+was+" nicht.");
  else P.push("Laufen ist günstiger als Therapie. Meistens.","Wer hatte eigentlich die Idee mit der Anmeldung? Ach ja. Du.","Dein Sofa vermisst dich. Die Startlinie nicht.");
  P.push("Du hast dir das selbst ausgesucht. Und sogar dafür bezahlt.","Die Anmeldung war der leichteste Teil.","Du hast es bestimmt schon allen erzählt. Gut so.","Angemeldet. Jetzt gibt's kein Zurück mehr.");
  if(k>14)P.push("Noch "+k+" Tage. Also noch ewig. Oder quasi morgen.");
  if(KM)P.push("Ja, du musst die ganzen "+KM+" laufen. Nicht nur bis zur Verpflegung.");
  if(km>=10)P.push("„Wie weit ist das?“ – „"+KM+".“ – „Mit dem Auto?“","Bei Kilometer "+Math.floor(km-3)+" fragst du dich, warum. Im Ziel weißt du's wieder.");
  if(km>45)P.push(KM+". Freiwillig. Gegen Startgebühr.");
  if(n.t==="trail")P.push("Bergauf gehen ist auch Laufen. Steht nur nirgends.");
  if(n.hmMax)P.push("Die Höhenmeter hast du dir selbst ausgesucht.");
  if(reg.length>1){const z=reg.length,b=reg[1];   // mehrere Anmeldungen
    P.push(z+" Startnummern. Du meinst es ernst.",z+" Läufe angemeldet. Das nennt man dann Saison.");
    if(b.o&&b.o!==n.o)P.push("Erst "+n.o+", dann "+b.o+". Dazwischen: Pizza.");
    for(let i=0;i<z-1;i++){const g=daysTo(reg[i+1].d)-daysTo(reg[i].d);if(g>0&&g<=21){const w=Math.ceil(g/7);P.push(g===1?"Zwei Läufe an zwei Tagen hintereinander. Mutig.":"Zwei Läufe in "+(g<7?g+" Tagen":w===1?"einer Woche":w+" Wochen")+". Mutig.");break}}
    const ks=reg.map(kmVon);if(ks.every(x=>x))P.push("Deine Saison: "+z+" Läufe, "+Math.round(ks.reduce((a,x)=>a+x,0)).toLocaleString("de-DE")+" km.")}
  return reihe(P.concat(ALLG),doy)}

// ---- Kopf der Startseite (dunkel, unter der Leiste): Datum, Spruch, Startnummer
const HERO=document.createElement("div");HERO.id="hero";document.querySelector("header.bar").after(HERO);
const geh=t=>{state.tab=t;save();render();scrollTo(0,0)};
// „Lauf suchen“: die Liste, die in der Begrüßung gewählt wurde (Trail → Trails, sonst Straße)
const lieblings=()=>state.art==="trail"?"trail":"road";
HERO.addEventListener("click",e=>{const o=e.target.closest("[data-open]");if(o){openDetail(o.dataset.open);return}const g=e.target.closest("[data-geh]");if(g)geh(g.dataset.geh)});
$("out").addEventListener("click",e=>{
  if(e.target.closest("#lsuch")){e.stopImmediatePropagation();geh(lieblings());return}
  const g=e.target.closest("[data-geh]");if(!g)return;e.stopImmediatePropagation();geh(g.dataset.geh)},true);
// Lupe oben auf der Startseite: in die Liste wechseln und dort das Suchfeld öffnen (das alte Feld ist hier ausgeblendet)
$("sbtn").addEventListener("click",e=>{if(state.tab!=="start")return;e.stopImmediatePropagation();geh(lieblings());setTimeout(()=>{const f=$("lq");if(f){f.focus();scrollTo({top:Math.max(0,$("quick").getBoundingClientRect().top+scrollY-90),behavior:"auto"})}},380)},true);
// „Lauf suchen“ ohne gemerkte Läufe: das Startpunkt-Fenster, danach die Straßenläufe
let lsuch=false;
$("loc-done").addEventListener("click",()=>{if(!lsuch)return;setTimeout(()=>{if(!$("locsheet").hidden)return;lsuch=false;geh("road")},0)});
// Einstellungen öffnen setzt die Markierung unten nicht auf einen anderen Reiter
$("gear").addEventListener("click",()=>{nav.dataset.i=["road","trail","fav"].indexOf(state.tab)});

// Beim Öffnen: Inhalte gleiten einmal herein, die Zahl auf der Startnummer zählt einmal hoch
const RUHIG=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let frisch=true,wetterGeholt=false;
function zaehl(){const n=HERO.querySelector(".bib .bn:not(.leer)");if(!n||RUHIG)return;const z=parseInt(n.textContent,10);if(!(z>0))return;const t0=performance.now(),D=750;
  const f=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);n.textContent=Math.round(z*e);if(p<1)requestAnimationFrame(f)};n.textContent="0";requestAnimationFrame(f)}

const alt=render;
render=function(){
  const st=state.tab==="start";if(st)state.tab="road";
  window.NUR_KOPF=st;try{alt()}finally{window.NUR_KOPF=false}
  if(!st){document.body.classList.remove("start");return}
  state.tab="start";document.body.classList.add("start");nav.dataset.i="s";$("sbtn").hidden=false;
  document.querySelectorAll(".tab[role=tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.k==="start"));
  const live=R.filter(r=>daysTo(r.e||r.d)>=0).sort((a,b)=>a.d.localeCompare(b.d)),mine=live.filter(r=>state.favs.includes(r.id)),
    reg=mine.filter(r=>state.reg.includes(r.id)),gem=mine.filter(r=>!state.reg.includes(r.id));
  const heute=TODAY.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"});
  const W=(typeof WXD!=="undefined"&&WXD["wetter.json"]||{}).j,wx=r=>{const t=W&&W.laeufe&&W.laeufe[r.id]&&W.laeufe[r.id].tage.find(x=>x[0]===r.d);return t?wxSym(t[1])+t[2]+"°":""};
  const n=reg[0],k=n?daysTo(n.d):null,doy=Math.floor((TODAY-new Date(TODAY.getFullYear(),0,0))/864e5),spr=spruch(n,k,doy,mine,reg,gem);
  if(n&&k<=7&&!wetterGeholt&&typeof wxDatei==="function"){wetterGeholt=true;wxDatei("wetter.json",6e5).then(()=>{if(state.tab==="start")render()}).catch(()=>{})}
  const PINS='<span class="pin p1"></span><span class="pin p2"></span><span class="pin p3"></span><span class="pin p4"></span>';
  let bib;
  if(n){const d=dt(n.d),st=n.st&&!n.prevF.has("st")?abSt(n)+n.st+" Uhr":"";
    bib='<button type="button" class="bib" data-open="'+n.id+'">'+PINS+'<span class="bt">'+esc(n.n)+'</span><span class="bn">'+(k===0?"0":k)+'</span><span class="bl">'+(k===0?"Heute ist Lauftag":k===1?"Tag bis zum Start":"Tage bis zum Start")+'</span>'+
      (k<=7?'<span class="lt"><span><small>Start</small>'+(st||"offen")+'</span><span><small>Wetter</small>'+(wx(n)||"kommt noch")+'</span></span><span class="bf">Alles zum Lauftag ›</span>'
        :'<span class="bf">'+WD[d.getDay()]+', '+d.getDate()+'. '+MON[d.getMonth()]+' · '+esc(n.o)+(st?' · '+st:"")+'</span>')+'</button>'}
  else bib='<button type="button" class="bib" data-geh="'+(mine.length?"fav":lieblings())+'">'+PINS+'<span class="bt">Deine nächste Startnummer</span><span class="bn leer">?</span><span class="bl">'+(mine.length?"Noch nirgends angemeldet":"Noch kein Lauf geplant")+'</span><span class="bf">'+(mine.length?mine.length+(mine.length===1?" Lauf":" Läufe")+" gemerkt ›":"Such dir einen aus ›")+'</span></button>';
  HERO.innerHTML='<span class="hdat">'+heute+'</span><p class="hspr'+(spr.length>48?' lang':'')+'">'+esc(spr)+'</p>'+bib;
  let h="";
  if(!mine.length)h+='<button type="button" class="cta lsuch" id="lsuch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Lauf suchen</button><p class="rus">Tippe bei einem Lauf aufs Herz, dann siehst du hier Fristen und Infos zu deinen Läufen.</p>';
  // Fristen der gemerkten Läufe (nächste 30 Tage), die drei nächsten
  const f30=gem.flatMap(fristen).sort((a,b)=>a.k-b.k).filter(x=>x.k<=30);
  if(f30.length)h+='<div class="jh"><h3>'+sic("uhr")+'Fristen</h3>'+(f30.length>3?'<button type="button" data-geh="fav">alle '+f30.length+PF+'</button>':"")+'</div><div class="tl">'+
    f30.slice(0,3).map(x=>{const d=dt(x.d);return'<button type="button" class="ti" data-open="'+x.r.id+'"><i class="'+urg(x.k)+'"></i><em class="'+urg(x.k)+'">'+whenTxt(x.k)+' · '+d.getDate()+'. '+MON[d.getMonth()].slice(0,3)+'</em><b>'+esc(x.r.n)+'</b><small>'+x.t.replace(" danach","")+'</small></button>'}).join("")+'</div>';
  // weitere angemeldete Läufe
  const weiter=reg.slice(1);
  if(weiter.length)h+='<div class="jh"><h3>'+sic("kal")+'Danach</h3></div><section class="stb">'+weiter.map(r=>{const d=dt(r.d),kk=daysTo(r.d),info=[r.st&&!r.prevF.has("st")?"Start "+abSt(r)+r.st:"",r.k.map(lab).slice(-1)[0],state.kal[r.id]?"im Kalender":""].filter(Boolean);
    return'<button type="button" class="hl" data-open="'+r.id+'"><span class="dt">'+d.getDate()+'<small>'+MON[d.getMonth()].slice(0,3)+'</small></span><span><b>'+esc(r.n)+'</b><small>'+esc(info.join(" · "))+'</small></span><em>'+kk+'<small>Tage</small></em></button>'}).join("")+'</section>';
  // Vorschläge im eigenen Umkreis: 1 bis 16 Wochen hin, nicht gemerkt, nicht ausgebucht; gleiche Strecke wie bei deinen Läufen zählt am meisten
  const KL={"5":1,"10":1,hm:1,m:1,ultra:1},mn={};mine.forEach(r=>r.cls.forEach(c=>mn[c]=(mn[c]||0)+1));
  const vs=live.filter(r=>(state.art!=="road"||r.t==="road")&&(state.art!=="trail"||r.t==="trail")&&r.dist!=null&&r.dist<=state.radius&&!state.favs.includes(r.id)&&!r.soldout&&daysTo(r.d)>=7&&daysTo(r.d)<=112)
    .map(r=>({r,p:([...r.cls].some(c=>mn[c]&&KL[c])?4:0)+(r.ok?1:0)-r.dist/25})).sort((a,b)=>b.p-a.p).slice(0,5).map(v=>v.r).sort((a,b)=>a.d.localeCompare(b.d));
  if(vs.length)h+='<div class="jh"><h3>'+sic("pin")+'In deiner Nähe</h3><button type="button" data-geh="road">alle'+PF+'</button></div><div class="vsw">'+vs.map(r=>{const d=dt(r.d);
    return'<button type="button" class="vc" data-open="'+r.id+'"><span class="vd">'+d.getDate()+'<small>'+MON[d.getMonth()].slice(0,3)+'</small></span><b>'+esc(r.n)+'</b><small class="w">'+esc(r.k.map(lab).slice(-1)[0]||"")+'<br>'+r.dist+' km entfernt</small></button>'}).join("")+'</div>';
  if(mine.length)h+='<button type="button" class="jl" data-geh="fav">'+sic("herz")+'Meine Läufe<span>'+mine.length+PF+'</span></button>';
  $("out").innerHTML=h;
  if(frisch){frisch=false;document.body.classList.add("ein");setTimeout(()=>document.body.classList.remove("ein"),900);zaehl()}
};

// ---- Wann die Startseite kommt (Einstellung „Beim Öffnen zeigen“: Start ist die Voreinstellung, Straße/Trail/Gemerkt bleiben wählbar)
const auf=()=>["road","trail","fav"].includes(state.start)?state.start:"start";
if(state.onboarded)state.tab=auf();
let weg=0;
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"){weg=Date.now();return}
  if(!weg||Date.now()-weg<30*60000||!state.onboarded||!R.length)return;
  weg=0;if(typeof closeDetail==="function")closeDetail(true);if(typeof closeSheets==="function")closeSheets();
  state.tab=auf();frisch=true;render();scrollTo(0,0)});
if(R.length)render();
})();
