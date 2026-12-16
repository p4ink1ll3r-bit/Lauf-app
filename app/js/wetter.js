// Wetter am Lauf. Die Daten liegen fertig auf unserer Seite (scripts/wetter.py), das Handy fragt keinen Wetterdienst.
// Vier Stufen: noch lange hin = typisches Wetter, 10 bis 4 Tage = erste Vorhersage, 3 bis 1 Tage = genauer, Lauftag = Stunde für Stunde.
// Nutzt aus app.js: $, esc, dt, iso, WD, MON, TODAY, abSt, holeDaten
const WX_NAME={sun:"sonnig",part:"teils bewölkt",cloud:"bewölkt",rain:"Regen",shower:"Schauer",snow:"Schnee",storm:"Gewitter",fog:"Nebel"};
let wxNr=0;
function wxSym(k,cls){const u="wxg"+(++wxNr),S="#F5B52E",B="#4C9BD8";
  const wolke=(y,d)=>'<defs><linearGradient id="'+u+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+(d?"#B4C0C9":"#EDF2F5")+'"/><stop offset="1" stop-color="'+(d?"#7F8F9C":"#A9B7C2")+'"/></linearGradient></defs><path transform="translate(0 '+y+')" d="M15 37h20a9 9 0 0 0 1-18 12.5 12.5 0 0 0-23.8 3.4A7.4 7.4 0 0 0 15 37z" fill="url(#'+u+')" stroke="#8496A3" stroke-width=".8"/>';
  const sonne=(x,y,r)=>'<g stroke="'+S+'" stroke-width="2.6" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(a=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return '<path d="M'+(x+c*(r+3.5)).toFixed(1)+' '+(y+s*(r+3.5)).toFixed(1)+'L'+(x+c*(r+6.5)).toFixed(1)+' '+(y+s*(r+6.5)).toFixed(1)+'"/>'}).join("")+'</g><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+S+'"/>';
  const tropfen=(x,y)=>'<path d="M'+x+' '+y+'l-2.5 6" stroke="'+B+'" stroke-width="3" stroke-linecap="round"/>';
  const f={sun:()=>sonne(24,24,10),part:()=>sonne(18,17,7.5)+wolke(5),cloud:()=>wolke(0),
    rain:()=>wolke(-6,1)+tropfen(17,35)+tropfen(25,35)+tropfen(33,35),
    shower:()=>sonne(17,14,6.5)+wolke(-1)+tropfen(20,40)+tropfen(30,40),
    snow:()=>wolke(-6)+[[16,37],[25,41],[34,37]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.4" fill="#7DB9E6"/>').join(""),
    storm:()=>wolke(-6,1)+'<path d="M26 27l-7 10h6l-3 8 9-11h-6l3-7z" fill="'+S+'"/>',
    fog:()=>wolke(-7)+'<path d="M9 36h30M13 42h22" stroke="#8496A3" stroke-width="3" stroke-linecap="round"/>',
    drop:()=>'<path d="M24 7c7 9 11 15 11 21a11 11 0 0 1-22 0c0-6 4-12 11-21z" fill="'+B+'"/>',
    wind:()=>'<path d="M6 18h23a5 5 0 1 0-5-6M6 26h32a5 5 0 1 1-5 6M6 34h15" fill="none" stroke="#7F97A8" stroke-width="3" stroke-linecap="round"/>',
    therm:()=>'<path d="M20 27V11a4 4 0 0 1 8 0v16a9 9 0 1 1-8 0z" fill="none" stroke="#7F97A8" stroke-width="3"/><circle cx="24" cy="34" r="5" fill="#E2603A"/><path d="M24 32V18" stroke="#E2603A" stroke-width="3"/>'};
  return '<svg viewBox="0 0 48 48" aria-hidden="true"'+(cls?' class="'+cls+'"':"")+'>'+(f[k]||f.cloud)()+'</svg>'}

const wxZahl=n=>String(n).replace("-","−").replace(".",",");
const wxGrad=n=>n==null?"–":wxZahl(n)+"°";
const wxNass=k=>k==="rain"||k==="shower"||k==="snow"||k==="storm";
function wxKopf(art,symbol,oben,gross,text){return '<div class="wxsky '+art+'"><span class="wxo">'+oben+'</span><span class="wxt">'+gross+'</span><span class="wxx">'+text+'</span>'+wxSym(symbol,"wxbig")+'</div>'}
const wxArt=k=>k==="sun"?"sun":k==="rain"||k==="snow"||k==="storm"?"rain":"part";
function wxWerte(a){a=a.filter(x=>x[1]);return a.length?'<div class="wxfak">'+a.map(x=>'<div>'+wxSym(x[0])+'<b>'+x[1]+'</b><small>'+x[2]+'</small></div>').join("")+'</div>':""}
function wxTage(r,tage){const heute=iso(TODAY);return '<ol class="wxrow" style="grid-template-columns:repeat('+tage.length+',minmax(0,1fr))" aria-label="Wetter rund um den Lauftag">'+tage.map(x=>{const d=dt(x[0]),lauf=x[0]>=r.d&&x[0]<=(r.e||r.d);
  return '<li class="wxd'+(lauf?" race":"")+'"><span class="wd">'+(x[0]===heute?"Heute":WD[d.getDay()])+'</span><small>'+d.getDate()+'.'+(d.getMonth()+1)+'.</small>'+wxSym(x[1])+'<span class="vh">'+(WX_NAME[x[1]]||"")+'</span><b>'+wxGrad(x[2])+'</b><small>'+wxGrad(x[3])+'</small>'+(x[4]==null?"":'<span class="rp">'+x[4]+' %</span>')+(lauf?'<span class="tagr">Lauf</span>':"")+'</li>'}).join("")+'</ol>'}
// „Stand heute, 18:42 Uhr“; alles in deutscher Zeit, so wie es in der Datei steht
function wxStand(s){const tag=s.slice(0,10),g=new Date(TODAY);g.setDate(g.getDate()-1);return "Stand "+(tag===iso(TODAY)?"heute":tag===iso(g)?"gestern":dt(tag).getDate()+"."+(dt(tag).getMonth()+1)+".")+", "+s.slice(11,16)+" Uhr"}
const wxAlt=s=>Date.now()-new Date(s).getTime()>12*36e5;
const wxQuelle=w=>'<span class="src">'+wxStand(w.stand)+', mehrmals am Tag neu'+(w.ort&&w.ort[1]>20?'. Werte von '+esc(w.ort[0])+', '+w.ort[1]+' km entfernt':"")+'. Datenbasis: Deutscher Wetterdienst, eigene Darstellung</span>';
const wxAltHin=w=>wxAlt(w.stand)?'<span class="wxbadge">Älterer Stand, gerade nichts Neueres da</span>':"";

// Nasse Phase ab dem Start finden (bis 10 Stunden danach). Stunde: [Uhr, Symbol, Grad, Regenrisiko, mm, Wind, Böen, gefühlt]
function wxRegenAb(std,ab){const x=std.find(s=>s[0]>=ab&&s[0]<=ab+10&&(wxNass(s[1])||(s[3]||0)>=50));return x||null}
function wxWort(x){return x[1]==="snow"?"Schnee":x[1]==="storm"?"Gewitter":x[1]==="shower"||x[1]==="rain"?WX_NAME[x[1]]:"Regen möglich"}
function wxText(std,ab,start){const n=wxRegenAb(std,ab);if(!n)return "Trocken"+(start?" auf deinem Lauf":"");
  return n[0]===ab&&start?wxWort(n)+" schon zum Start":(n[0]>ab?"Erst trocken, ab ":"Ab ")+n[0]+" Uhr "+wxWort(n)}
function wxTipp(std,ab){const n=wxRegenAb(std,ab),lauf=std.filter(s=>s[0]>=ab&&s[0]<=ab+8),s0=lauf[0]||std[0];
  const heiss=Math.max(...lauf.map(s=>s[2])),kalt=s0[7]==null?s0[2]:s0[7];
  const t=lauf.some(s=>s[1]==="storm")?["storm","Gewitter möglich: Achte auf Durchsagen des Veranstalters"]:n&&n[1]==="snow"?["snow","Schnee möglich: Schuhe mit gutem Profil"]:n?["rain",(n[0]===ab?"Es wird nass":"Ab "+n[0]+" Uhr nass")+": Regenjacke griffbereit"]:
    heiss>=25?["sun","Bis "+heiss+"°: genug trinken, Kopf schützen"]:kalt<=2?["therm",(s0[7]==null?"":"Gefühlt ")+wxGrad(kalt)+" zum Start: Handschuhe und Mütze"]:null;
  return t?'<div class="wxtipp">'+wxSym(t[0])+t[1]+'</div>':""}
function wxStart(r){const h=r.st?parseInt(r.st,10):NaN;return h>=0&&h<24?h:null}
const wxUhr=r=>abSt(r)+r.st.replace(/^0/,"").replace(":00","")+" Uhr"+(r.prevF&&r.prevF.has("st")?" (Vorjahr)":"");

function wxTypisch(r,t,jahre){const [hi,lo,nass,n,ort,weg]=t,d=dt(r.d),teil=d.getDate()<=10?"Anfang":d.getDate()<=20?"Mitte":"Ende";
  const ab=new Date(d);ab.setDate(ab.getDate()-10);const schnee=hi<=1;
  const text=(nass*10<=n*3?"Meist trocken":nass*10<=n*5?(schnee?"Öfter Schnee":"Öfter mal Regen"):(schnee?"Oft Schnee":"Oft nass"))+(lo<=0?", morgens Frost":lo<8?", morgens kühl":hi>=24?", mittags warm":"");
  return wxKopf("typ",nass*10<=n*3?"part":schnee?"snow":"shower","Typisch für "+teil+" "+MON[d.getMonth()],wxGrad(lo)+'<small> bis </small>'+wxGrad(hi),text)+
    '<p class="wxzeile">In <b>'+(nass||"keinem")+' von '+n+' Jahren</b> hat es an diesem Tag '+(schnee?"geregnet oder geschneit":"geregnet")+'</p><div class="wxjahre" aria-hidden="true">'+Array.from({length:n},(_,i)=>wxSym("drop",i<nass?"":"aus")).join("")+'</div>'+
    '<span class="src">Keine Vorhersage, sondern Mittelwerte '+jahre+(ort?' der Wetterstation '+esc(ort)+(weg>0?" ("+weg+" km entfernt)":""):"")+'. '+(ab>TODAY?'Die echte Vorhersage kommt ab dem '+ab.getDate()+'.'+(ab.getMonth()+1)+'.'+ab.getFullYear()+'. ':"")+'Datenbasis: Deutscher Wetterdienst, gemittelt</span>'}

function wxVorhersage(r,w,tage){const T=w.tage.find(x=>x[0]===r.d),std=(w.std&&w.std[r.d])||[],h=wxStart(r),ab=h==null?8:h,s=std.find(x=>x[0]===ab);
  const wann=tage===1?"Morgen":tage===2?"Übermorgen":["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"][dt(r.d).getDay()];
  if(tage>3||!s)return '<span class="wxbadge">Erste Vorhersage, noch unsicher</span>'+wxAltHin(w)+
    wxKopf(wxArt(T[1]),T[1],wann+", "+dt(r.d).getDate()+". "+MON[dt(r.d).getMonth()],wxGrad(T[2]),(WX_NAME[T[1]][0].toUpperCase()+WX_NAME[T[1]].slice(1))+(T[3]==null?"":", nachts "+wxGrad(T[3])))+wxTage(r,w.tage)+wxQuelle(w);
  return wxAltHin(w)+wxKopf(wxArt(T[1]),T[1],wann+(h==null?", "+dt(r.d).getDate()+". "+MON[dt(r.d).getMonth()]:", Start "+wxUhr(r)),wxGrad(T[2]),wxText(std,ab,h!=null))+
    wxWerte([["therm",wxGrad(s[2]),h==null?"um 8 Uhr":"zum Start"],["drop",T[4]==null?"":T[4]+" %","Regenrisiko"],["wind",s[5]==null?"":s[5]+" km/h","Wind"]])+wxTage(r,w.tage)+wxTipp(std,ab)+wxQuelle(w)}

function wxLauftag(r,w,tag){const std=w.std[tag],erster=tag===r.d,h=erster?wxStart(r):null,ab=h==null?8:h,s=std.find(x=>x[0]===ab)||std[0];
  const von=Math.max(0,ab-1),zeigen=std.filter(x=>x[0]>=von&&x[0]<=von+12),lauf=std.filter(x=>x[0]>=ab&&x[0]<=ab+8),mm=lauf.reduce((p,x)=>p+(x[4]||0),0),boe=Math.max(...lauf.map(x=>x[6]||x[5]||0));
  return wxAltHin(w)+wxKopf(wxArt(s[1]),s[1],"Heute"+(h==null?"":", Start "+wxUhr(r)),wxGrad(s[2]),wxText(std,ab,h!=null))+
    '<ol class="wxstd" tabindex="0" aria-label="Wetter Stunde für Stunde">'+zeigen.map(x=>'<li class="'+(h!=null&&x[0]===h?"st":"")+'"><span class="h">'+(h!=null&&x[0]===h?'<span class="vh">'+h+' Uhr, </span>Start':x[0]+" Uhr")+'</span>'+wxSym(x[1])+'<span class="vh">'+WX_NAME[x[1]]+'</span><b>'+wxGrad(x[2])+'</b>'+(x[3]==null?"<small>&nbsp;</small>":'<small>'+x[3]+' %</small>')+'</li>').join("")+'</ol>'+
    wxWerte([s[7]==null?["therm",wxGrad(s[2]),h==null?"um 8 Uhr":"zum Start"]:["therm",wxGrad(s[7]),"gefühlt"],["drop",wxZahl(Math.round(mm*10)/10)+" mm","Regen"],["wind",boe?boe+" km/h":"","Böen"]])+wxTipp(std,ab)+wxQuelle(w)}

const WXD={};
// Datei laden und kurz merken; die Vorhersage nach 10 Minuten neu holen
async function wxDatei(name,ms){const c=WXD[name];if(c&&Date.now()-c.t<ms)return c.j;
  try{const x=await holeDaten(name,{cache:"no-cache"});if(!x.ok)throw 0;const j=await x.json();WXD[name]={t:Date.now(),j};return j}catch(e){if(c)return c.j;return null}}
async function loadWeather(r,days){const id=r.id,heute=iso(TODAY),ende=r.e||r.d,el=$("wxbody");if(!el)return;
  const zeig=(html,leer)=>{const e=$("wxbody");if(!e||curId!==id)return;e.className=leer?"na":"wx";e.innerHTML=html};
  if(ende<heute){zeig("Dieser Lauf ist schon vorbei.",true);return}
  if(days<=10){const j=await wxDatei("wetter.json",6e5),w=j&&j.laeufe&&j.laeufe[id];
    if(w&&w.tage&&w.tage.length){
      if(heute>=r.d&&w.std&&w.std[heute]){zeig(wxLauftag(r,w,heute));return}
      if(days>0&&w.tage.some(x=>x[0]===r.d)){zeig(wxVorhersage(r,w,days));return}}}
  if(days>0){const j=await wxDatei("wetter_typisch.json",864e5),t=j&&j.laeufe&&j.laeufe[id];if(t){zeig((days<=10?'<span class="wxbadge">Vorhersage gerade nicht da</span>':"")+wxTypisch(r,t,j.jahre));return}}
  zeig("Für diesen Lauf ist gerade kein Wetter da. Über den Knopf unten kommst du zur Vorhersage im Netz.",true)}

// Unterschrift, Attest, Einverständnis der Eltern: auffälliger Hinweis, mit dem Formular des Veranstalters (nur verlinkt, nie kopiert)
function waiverBox(r){if(!r.wv)return"";const t=r.wv,titel=/haftung/i.test(t)?"Haftungsausschluss":/attest/i.test(t)?"Ärztliches Attest":/eltern|erziehungs|minderj/i.test(t)?"Unter 18: Einverständnis der Eltern":"Unterschrift nötig";
  return '<section class="box"><h3>'+IC.flag+'Papiere für den Start'+flagBtn(r.id,"Lauftag-Infos falsch")+'</h3><div class="haft"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17c2-2 2 1 4-1"/></svg><div><b>'+titel+'</b><p>'+esc(t)+'</p></div></div>'+
   (r.wp?'<div class="btns"><a class="btn" href="'+esc(r.wp)+'" target="_blank" rel="noopener">'+(/attest/i.test(titel)?"Attest-Formular":"Formular")+' öffnen (PDF) '+IC.ext+'</a></div><span class="src">Direkt von '+esc(host(r.wp))+'. Ausdrucken und ausgefüllt mitbringen.</span>':r.wu?'<div class="btns"><a class="btn" href="'+esc(r.wu)+'" target="_blank" rel="noopener">Text beim Veranstalter lesen '+IC.ext+'</a></div>':"")+'</section>'}
