let R=[],PLZ=[],META={};
// Einstellungen: Datenordner, Teilen-Link und Adresse für „Fehler melden“ (leer = Meldung zum Kopieren)
const APP_VERSION="v97"; // gleich wie VERSION in service-worker.js; steht in den Einstellungen, damit man sieht, welche Fassung läuft
// In der iPhone-/Android-App (Capacitor) kommen Laufdaten, Teilen-Links und Kalenderdateien von der Website; ohne Netz gilt die mitgelieferte Kopie
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
// Android-App: andere Wörter, Kalender über Google statt .ics, Zurück-Taste
const ANDROID=NATIVE&&window.Capacitor.getPlatform()==="android";
const GERAET=ANDROID?"Handy":"iPhone";
const WEB_URL="https://p4ink1ll3r-bit.github.io/Lauf-app/";
// iPhone-Bausteine (Capacitor): nur in der App vorhanden, auf der Website null
const PL=n=>NATIVE&&window.Capacitor.Plugins&&window.Capacitor.Plugins[n]||null;
// Zuletzt geladene Laufdaten auf dem Gerät (nur iPhone-App): sofort zeigen, im Hintergrund erneuern
function idb(){return new Promise((ok,no)=>{const q=indexedDB.open("racehunt",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function cacheGet(k){try{const db=await idb();return await new Promise(ok=>{const q=db.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(e){return null}}
async function cachePut(k,v){try{const db=await idb();await new Promise(ok=>{const t=db.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=t.onerror=t.onabort=()=>ok()})}catch(e){}}
async function mitZeit(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{return await fetch(u,{cache:"no-cache",signal:c.signal})}finally{clearTimeout(t)}}
const DATA_DIR="data/";
const ICS_DIR=(NATIVE?WEB_URL:"")+"ics/";
async function holeDaten(name,opt){if(NATIVE){try{const r=await fetch(WEB_URL+"data/"+name,{cache:"no-cache"});if(r.ok)return r}catch(e){}}return fetch(DATA_DIR+name,opt)}
const REPORT_URL="https://gbaoxnsytnzcuxbkdrwc.supabase.co/rest/v1/reports";
const REPORT_KEY="sb_publishable_iuxJbdN94igdsBQ5-dtm5g_OxWYWGH9";   // öffentlicher Schlüssel: darf nur Meldungen anlegen
const APP_URL=NATIVE?WEB_URL:location.origin+location.pathname.replace(/index\.html$/,"");
const MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const WD=["So","Mo","Di","Mi","Do","Fr","Sa"];
const LONG=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
const TODAY=new Date();TODAY.setHours(0,0,0,0);
const $=id=>document.getElementById(id);
function km(a,b,c,d){const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*6371*Math.asin(Math.sqrt(x))}
function dt(s){return new Date(s+"T00:00:00")}
function fmt(s){const d=dt(s);return String(d.getDate()).padStart(2,"0")+"."+String(d.getMonth()+1).padStart(2,"0")+"."+d.getFullYear()}
function fmtS(s){const d=dt(s);return d.getDate()+"."+(d.getMonth()+1)+"."}
function longDate(s){const d=dt(s);return LONG[d.getDay()]+", "+d.getDate()+". "+MON[d.getMonth()]+" "+d.getFullYear()}
function lab(k){return k==="HM"?"Halbmarathon":k==="M"?"Marathon":/^[\d,]+$/.test(k)?k+" km":k}
function labS(k){return k==="HM"?"HM":k==="M"?"M":/^[\d,]+$/.test(k)?k:k}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function daysTo(s){return Math.round((dt(s)-TODAY)/864e5)}
function okUrl(u){return typeof u==="string"&&/^https?:\/\//i.test(u)?u:""}
const ISO=/^\d{4}-\d\d-\d\d$/;
function gutLauf(x){return !!x&&typeof x.id==="string"&&/^[a-z0-9-]+$/.test(x.id)&&typeof x.name==="string"&&ISO.test(x.date||"")&&typeof x.lat==="number"&&typeof x.lon==="number"}
// Knopf auf der Laufseite: „Zur Anmeldung“ nur, wenn die Anmeldeseite geprüft ist, sonst ehrlich sagen, wohin er führt
const KALHOST=/(^|\.)(hdsports\.(org|at)|running\.life|gotrail\.run|runme\.de|laufen\.de|haid\.app|runnersworld\.de|trainerday\.com|hlv\.de|blv-online\.de|laufdatensaar\.de|ladv\.de)$/;
function linkText(r){return r.ua?"Zur Anmeldung":KALHOST.test(host(r.u))?"Zum Laufkalender":"Zum Veranstalter"}
function host(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}}
const norm=s=>s.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss");

// Kleine Symbole
const SV=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const S='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const IC={
  back:SV('<path d="M15 5l-7 7 7 7" '+S+'/>'),
  share:SV('<circle cx="18" cy="5.5" r="2.5" '+S+'/><circle cx="6" cy="12" r="2.5" '+S+'/><circle cx="18" cy="18.5" r="2.5" '+S+'/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4" '+S+'/>'),
  heart:SV('<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>'),
  route:SV('<circle cx="6" cy="18" r="2.5" '+S+'/><circle cx="18" cy="6" r="2.5" '+S+'/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" '+S+'/>'),
  euro:SV('<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10h9M4 14h9" '+S+'/>'),
  flag:SV('<path d="M5 21V4M5 4h11l-2 4 2 4H5" '+S+'/>'),
  cal:SV('<rect x="3.5" y="5" width="17" height="15" rx="2.5" '+S+'/><path d="M3.5 10h17M8 3v4M16 3v4" '+S+'/>'),
  sun:SV('<circle cx="12" cy="12" r="4" '+S+'/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" '+S+'/>'),
  pack:SV('<path d="M7 8V6a5 5 0 0 1 10 0v2M5 8h14l-1 12H6z" '+S+'/><path d="M9.5 13h5" '+S+'/>'),
  info:SV('<circle cx="12" cy="12" r="9" '+S+'/><path d="M12 11v6M12 7.5v.5" '+S+'/>'),
  car:SV('<path d="M5 16h14M6.5 16l1.5-6h8l1.5 6M5 16v3M19 16v3" '+S+'/><circle cx="8" cy="16" r="1" fill="currentColor"/><circle cx="16" cy="16" r="1" fill="currentColor"/>'),
  whatsapp:SV('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" '+S+'/><path d="M9 9.5c.3 2 2.2 4.2 4.8 5l1.2-1.3-2-1-.8.8c-.8-.3-1.6-1-2-1.9l.8-.8-.9-2.1z" fill="currentColor"/>'),
  copy:SV('<rect x="8" y="8" width="12" height="12" rx="2" '+S+'/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" '+S+'/>'),
  ext:SV('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" '+S+'/>'),
  mtn:SV('<path d="M2.5 19.5l6.5-11 4 6.5 2.5-3.5 6 8z" '+S+'/>')
};
const HEART=IC.heart;

// „6 h“ ist keine 6-km-Strecke: ab 6 Stunden Ultra, kürzere Stundenläufe unter „Sonstige“; Meilen umrechnen
function kmWert(k){const v=parseFloat(String(k).replace(",","."));return/^[\d,]+$/.test(k)?v:/^[\d,]+ ?h$|Stunden/.test(k)?(v>=6?60:NaN):/min$/.test(k)?NaN:/Meilen|mi$/.test(k)?v*1.609:/Tage/.test(k)?60:v}
// Läufe-Datei in das interne Format übersetzen und Merkmale ableiten
function prepare(list){list=(Array.isArray(list)?list:[]).filter(gutLauf);const x0={};list.forEach(x=>x0[x.id]=x);R=list.map(x=>({id:x.id,t:x.type,n:x.name,o:x.place,at:x.land==="AT",bl:x.bl||"",la:x.lat,lo:x.lon,d:x.date,e:ISO.test(x.end||"")&&x.end>x.date?x.end:undefined,ok:x.confirmed,prev:x.prev_date,k:Array.isArray(x.distances)?x.distances.map(String):[],hm:x.elevation,note:x.note,u:okUrl(x.url),ua:okUrl(x.anmeldung_url),checked:x.checked,fee:x.fee,ro:x.reg_open,rc:x.reg_close,st:x.start_time,info:x.info,src:x.source,sp:x.start_place,pick:x.pickup,park:x.parking,aid:x.aid,course:x.course,extras:x.extras,showers:x.showers,gear:x.gear,gearNote:x.gear_note,gl:x.gear_levels,gs:x.gear_stand,wv:x.waiver,wp:okUrl(x.waiver_pdf),wu:okUrl(x.waiver_url),gw:x.gear_warn,prof:x.profile,gpx:okUrl(x.gpx),limit:x.limit,soldout:x.sold_out===true,soldPart:typeof x.sold_out==="string"?x.sold_out:"",cutoff:x.cutoff,incl:x.included,late:x.late_reg,gz:x.charity||""}));
R.forEach(r=>{
  r.oldId=r.n.toLowerCase().replace(/[^a-z0-9äöüß]+/g,"-")+"-"+r.d.slice(0,4);
  const kms=r.k.map(k=>k==="HM"||/bis HM/.test(k)?21.1:k==="M"?42.2:k==="Backyard"?60:kmWert(k));
  r.kms=kms;
  r.cls=new Set();kms.filter(x=>!isNaN(x)).forEach(x=>{if(x>=4&&x<=7)r.cls.add("5");else if(x>=8&&x<=12)r.cls.add("10");else if(x>=18&&x<=23)r.cls.add("hm");else if(x>=40&&x<=45)r.cls.add("m");else if(x>45)r.cls.add("ultra");else r.cls.add("o")});
  if(!r.cls.size)r.cls.add("o");
  r.maxKm=Math.max(0,...kms.filter(x=>!isNaN(x)));
  const hms=(r.hm||[]).filter(x=>x);r.hmMax=hms.length?Math.max(...hms):null;
  r.profs=new Set(hms.map(h=>h<500?"h1":h<1500?"h2":h<3000?"h3":"h4"));   // Höhenmeter-Stufen je Strecke: bis 500, 500–1.500, 1.500–3.000, über 3.000
  // Vorjahreswerte füllen Lücken (markiert), „na“ = Veranstalter macht dazu keine Angabe
  r.prevF=new Set();r.na=new Set((x0[r.id]&&x0[r.id].na||[]).map(k=>({start_time:"st",start_place:"sp",pickup:"pick",parking:"park",reg_close:"rc",reg_open:"ro"})[k]||k));const pv=x0[r.id]&&x0[r.id].prev||{};
  [["fee","fee"],["st","start_time"],["limit","limit"],["sp","start_place"],["pick","pickup"],["park","parking"],["aid","aid"]].forEach(([k,dk])=>{if(!r[k]&&pv[dk]){r[k]=pv[dk];r.prevF.add(k)}});
  r.price=priceFrom(r.fee,r.at);if(r.price&&r.prevF.has("fee"))r.price.prev=true;
});
state.favs=state.favs.map(f=>{const m=R.find(r=>r.oldId===f);return m?m.id:f});}
// „ab 24 €“ aus dem Startgeld-Text: kleinster Erwachsenen-Preis, ohne Kinderläufe, Aufschläge, Staffeln, Extras
const KIDX=/schüler|bambini|kinder|kids|jugend|\bu\s?\d{1,2}\b|zwerg|flitz|wichtel|hund|dog|staffel|team|pfand|shirt|walking|walker|wandern|hiking|nachmeld|serie|jg\.\s?20(?:09|1\d)/i;
// österreichische Wörter für Nachmeldung, Chipmiete und Kinderklassen nicht als „ab“-Preis lesen
const KIDX_AT=/nachnenn|chip-?(?:miete|gebühr)|leih|knirps|nachwuchs|\bminis?\b|ermäßigt|mitglieder|aufschlag|1 meile|800 m|rahmenbewerb|wanderklasse|\bjünger\b/i;
function priceFrom(fee,at){if(!fee)return null;const raw=String(fee);
  if(/übrige.*nicht angegeben/i.test(raw))return null;
  const f=raw.replace(/\([^)]*\)/g," "),vals=[];
  let kind=false;
  for(const seg of f.split(at?/[·]|(?=;)|,\s+/:/[·;]|,\s+/)){if(at&&kind&&!/;|[a-zäöü]{3,}/i.test(seg.replace(/vor ort|online/gi,"")))continue;kind=KIDX.test(seg)||!!at&&KIDX_AT.test(seg);if(kind)continue;
    for(const m of seg.matchAll(/((?:\d+(?:,\d+)?\s*[\/–-]\s*)*\d+(?:,\d+)?)\s*(?:€|EUR\b|Euro\b)/gi)){
      if(/\+\s*$/.test(seg.slice(0,m.index)))continue;
      m[1].split(/[\/–-]/).forEach(x=>{const v=parseFloat(x.trim().replace(",","."));if(v>=3)vals.push(v)})}}
  if(!vals.length)return /keine startgeb|kostenlos/i.test(raw)?{v:0,free:true,prev:/vorjahr/i.test(raw)}:null;
  const v=Math.min(...vals);return{v:Number.isInteger(v)?v:v.toFixed(2).replace(".",","),prev:/vorjahr/i.test(raw)}}
function priceTxt(p){return p.free?"kostenlos":"ab "+p.v+" €"}

let state={tab:"road",radius:100,home:null,dists:[],time:"all",hm:"all",stat:"all",gz:"all",moreF:false,favs:[],packed:{},reg:[],view:"list",cal:null,calDay:null,remind:7};
try{const s=JSON.parse(localStorage.getItem("strail2")||"{}");Object.assign(state,s)}catch(e){}
if(state.dist&&state.dist!=="all"&&!state.dists.length)state.dists=[state.dist];delete state.dist;   // alte Einzelauswahl der Strecke übernehmen
try{const o=JSON.parse(localStorage.getItem("strail")||"{}");if(Array.isArray(o.favs)&&!state.favs.length)state.favs=o.favs}catch(e){}
function heil(){const A=a=>Array.isArray(a)?a.filter(x=>typeof x==="string"):[];state.favs=A(state.favs);state.reg=A(state.reg);state.dists=A(state.dists);
  const p=state.packed,q={};if(p&&typeof p==="object"&&!Array.isArray(p))Object.keys(p).forEach(k=>{if(Array.isArray(p[k]))q[k]=p[k].filter(Number.isInteger)});state.packed=q;
  const h=state.home;if(!(h&&typeof h==="object"&&typeof h.lat==="number"&&typeof h.lon==="number"&&typeof h.name==="string"))state.home=null;
  state.radius=+state.radius>=10&&+state.radius<=200?+state.radius:100;
  const ISOD=/^\d{4}-\d{2}-\d{2}$/;if(!ISOD.test(state.tFrom||"")||!ISOD.test(state.tTo||"")){delete state.tFrom;delete state.tTo;if(state.time==="custom")state.time="all"}
  else{const t0=new Date();t0.setHours(0,0,0,0);if(new Date(state.tTo+"T00:00:00")<t0){delete state.tFrom;delete state.tTo;delete state.calAnchor;if(state.time==="custom")state.time="all"}}   // abgelaufener eigener Zeitraum
  state.stat="all";if(!["all","yes","free","silvester","advent","night","cross","hours","women"].includes(state.gz))state.gz="all";if(!["all","h1","h2","h3","h4"].includes(state.hm))state.hm="all";state.tl=Array.isArray(state.tl)?state.tl.filter(k=>["l1","l2","l3","l4"].includes(k)):[];
  const o=state.ort;if(!(o&&typeof o==="object"&&typeof o.la==="number"&&typeof o.lo==="number"&&typeof o.n==="string"&&o.r>=5&&o.r<=100))delete state.ort;if(!["d","nah","km","hm"].includes(state.sort))state.sort="d";
  if(!["road","trail","fav"].includes(state.tab))state.tab="road";if(!["list","cal"].includes(state.view))state.view="list";if(typeof state.push!=="boolean")delete state.push;
  const kl=state.kal;state.kal={};if(kl&&typeof kl==="object"&&!Array.isArray(kl))Object.keys(kl).forEach(k=>{if(typeof kl[k]==="string")state.kal[k]=kl[k]})}   // Läufe, die schon im iPhone-Kalender stehen
heil();
function save(){const v=JSON.stringify(state);try{localStorage.setItem("strail2",v)}catch(e){}
  const P=PL("Preferences");if(P)P.set({key:"strail2",value:v}).catch(()=>{});planePush()}
// iPhone-App: Einstellungen liegen zusätzlich im App-Speicher; fehlt der Browser-Speicher (vom System geleert), kommen sie von dort zurück
async function zustandAusApp(){const P=PL("Preferences");if(!P)return;
  try{if(localStorage.getItem("strail2"))return;const v=await P.get({key:"strail2"});if(!v||!v.value)return;
    Object.assign(state,JSON.parse(v.value));heil();if(["road","trail","fav"].includes(state.start))state.tab=state.start;else if(state.onboarded)state.tab="start";
    try{localStorage.setItem("strail2",v.value)}catch(e){}applyTheme()}catch(e){}}
if(["road","trail","fav"].includes(state.start))state.tab=state.start;   // Einstellung „Startseite beim Öffnen“
const SEL=["time","hm","gz"];
const DNAME={"5":"5 km","10":"10 km","hm":"Halbmarathon","m":"Marathon","ultra":"Ultra","o":"Andere Strecken"};
const DORDER=["5","10","hm","m","ultra","o"];
function isoD(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function fmtRange(a,b){const x=dt(a),y=dt(b),p=n=>String(n).padStart(2,"0");return a===b?p(x.getDate())+"."+p(x.getMonth()+1)+"."+x.getFullYear():p(x.getDate())+"."+p(x.getMonth()+1)+".–"+p(y.getDate())+"."+p(y.getMonth()+1)+"."+y.getFullYear()}
function buildFilters(){SEL.forEach(k=>$("f-"+k).addEventListener("change",e=>{state[k]=e.target.value;
    if(k==="time"&&state.time==="custom"&&!(state.tFrom&&state.tTo)){const b=new Date(TODAY);b.setDate(b.getDate()+14);state.tFrom=isoD(TODAY);state.tTo=isoD(b)}
    save();animNext=true;render()}));
  ["t-from","t-to"].forEach(id=>$(id).addEventListener("change",e=>{const v=e.target.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;
    if(id==="t-from"){state.tFrom=v;if(!state.tTo||state.tTo<v)state.tTo=v}else{state.tTo=v;if(!state.tFrom||state.tFrom>v)state.tFrom=v}
    state.time="custom";delete state.calAnchor;state.cal=state.tFrom.slice(0,7);save();animNext=true;render()}))}
function syncFilters(){
  SEL.forEach(k=>{const el=$("f-"+k);el.value=state[k];el.classList.toggle("on",state[k]!=="all")});
  $("w-hm").hidden=state.tab!=="trail";$("filters").hidden=true;
  const cu=state.time==="custom"&&state.tFrom&&state.tTo;$("f-time").querySelector("[value=custom]").textContent=cu?fmtRange(state.tFrom,state.tTo):"Eigener Zeitraum …";
  $("trange").hidden=!cu||$("filters").hidden;if(cu){$("t-from").value=state.tFrom;$("t-to").value=state.tTo;$("t-to").min=state.tFrom}}
// Über der Liste (v95): ein Suchfeld für Lauf ODER Ort, daneben der Filter-Knopf; aktive Filter als Pillen zum Wegtippen.
// Ein Ort aus der Suche („Läufe rund um Innsbruck“) grenzt die Liste ein, egal ob Nähe, Deutschland oder Österreich.
const SORTN={d:"Datum",nah:"Entfernung",km:"Länge",hm:"Höhenmeter"};
const ZEITN={weekend:"Dieses Wochenende",month:"Nächste 30 Tage",q:"Nächste 3 Monate",year:"Nächste 12 Monate",custom:"Eigener Zeitraum"};
const GZN={yes:"Guter Zweck",free:"Kostenlos",silvester:"Silvester & Neujahr",advent:"Nikolaus & Advent",night:"Nacht & Abend",cross:"Crosslauf",hours:"Stunden & Backyard",women:"Frauenlauf"};
const FIL='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
const LUPE='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
const PINI='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>';
const sortOk=()=>{const o=["d","km"];if(state.home||state.ort)o.splice(1,0,"nah");if(state.tab==="trail")o.push("hm");return o};
const aktSort=()=>sortOk().includes(state.sort)?state.sort:"d";
// Aktive Filter als Pillen: [Schlüssel, Text]
function pillen(){const p=[],trail=state.tab==="trail";
  if(trail){(state.tl||[]).forEach(k=>p.push(["tl:"+k,TLN[k]]));if(state.hm!=="all")p.push(["hm",HMS.find(h=>h[0]===state.hm)[1]+" Hm"])}
  else DORDER.filter(k=>state.dists.includes(k)).forEach(k=>p.push(["d:"+k,DNAME[k]]));
  if(state.time!=="all")p.push(["time",state.time==="custom"&&state.tFrom?fmtRange(state.tFrom,state.tTo):ZEITN[state.time]]);
  if(state.gz!=="all")p.push(["gz",GZN[state.gz]]);
  if(aktSort()!=="d")p.push(["sort","nach "+SORTN[aktSort()]]);
  return p}
function renderQuick(shown){const q=$("quick"),show=state.tab==="road"||state.tab==="trail";q.hidden=!show;if(!show)return;
  if(!q.querySelector(".such")){
    q.innerHTML='<div class="such"><div class="lsrow"><label class="lsfeld">'+LUPE+'<span class="sr">Lauf oder Ort suchen</span><input id="lq" type="search" autocomplete="off" enterkeyhint="search" placeholder="Lauf oder Ort suchen" aria-controls="lqs" aria-expanded="false"></label>'+
      '<button type="button" class="fbtn" data-fopen aria-haspopup="dialog" aria-label="Filter">'+FIL+'<span class="b" hidden></span></button></div><ul id="lqs" class="sugg qs lqs" role="listbox" hidden></ul><div class="pillen"></div></div>';
    lqVerbinden()}
  const p=pillen(),b=q.querySelector(".fbtn .b");b.textContent=p.length;b.hidden=!p.length;q.querySelector(".fbtn").setAttribute("aria-label","Filter"+(p.length?", "+p.length+" aktiv":""));
  const o=state.ort;
  q.querySelector(".pillen").innerHTML=(o?'<button type="button" class="pil ort" data-pill="ort">'+PINI+'Rund um '+esc(o.n)+' · '+o.r+' km<span aria-hidden="true">✕</span><span class="sr"> entfernen</span></button>':"")+
    p.map(x=>'<button type="button" class="pil" data-pill="'+x[0]+'">'+esc(x[1])+'<span aria-hidden="true">✕</span><span class="sr"> entfernen</span></button>').join("")+
    (p.length+(o?1:0)>1?'<button type="button" class="qlink" data-reset>Alle weg</button>':"");
  if(!$("fsheet").hidden)fsZeigen(shown)}
// Suchfeld: erst passende Orte („Läufe rund um …“), dann Läufe
let lqH=[],lqS=-1;
function ortTreffer(v){if(/^\d/.test(v)||norm(v).length<3)return[];const live=R.filter(r=>dt(r.e||r.d)>=TODAY&&r.t===state.tab);
  // „Graz“ zeigt Graz, nicht „Hart bei Graz“. Gleicher Name zweimal (Passau, auch ein Weiler in Kärnten): der Ort mit mehr Läufen gewinnt.
  const nv=norm(v),f=find(v),gleich=f.filter(e=>e.n===nv),vorn=f.filter(e=>e.n.startsWith(nv)),best={};
  for(const e of gleich.length?gleich:vorn.length?vorn:f){const n=live.filter(r=>km(e.la,e.lo,r.la,r.lo)<=30).length;if(n&&(!best[e.n]||best[e.n].n<n))best[e.n]={ort:e,n}}
  return Object.values(best).sort((a,b)=>b.n-a.n).slice(0,gleich.length?1:2)}
function lqZeigen(){const ul=$("lqs"),v=$("lq").value.trim();
  if(v.length<2){ul.hidden=true;$("lq").setAttribute("aria-expanded","false");return}
  const art=state.tab==="trail"?"Trails":"Straßenläufe";
  ul.innerHTML=lqH.length?lqH.map((h,i)=>h.ort?'<li role="option" class="ortli" data-i="'+i+'" aria-selected="'+(i===lqS)+'">'+PINI+'<span><b>Läufe rund um '+esc(h.ort.p)+(h.ort.at?' <i class="land">AT</i>':"")+'</b><span>'+h.n+' '+(h.n===1?(state.tab==="trail"?"Trail":"Straßenlauf"):art)+' im Umkreis von 30 km</span></span></li>':
      '<li role="option" data-i="'+i+'" aria-selected="'+(i===lqS)+'"><b>'+esc(h.r.n)+'</b><span>'+fmt(h.r.d)+' · '+esc(h.r.o)+(h.r.at?' (AT)':"")+' · '+(h.r.t==="trail"?"Trail":"Straße")+(state.favs.includes(h.r.id)?" · gemerkt":"")+'</span></li>').join(""):
    '<li class="none" role="option" aria-disabled="true">Nichts gefunden. <span>Probier einen Ort oder einen Teil vom Laufnamen.</span></li>';
  ul.hidden=false;$("lq").setAttribute("aria-expanded","true")}
function lqWahl(h){const f=$("lq");f.value="";lqH=[];lqS=-1;lqZeigen();f.blur();
  if(h.ort){state.ort={n:h.ort.p,la:h.ort.la,lo:h.ort.lo,r:30};save();animNext=true;render();const y=$("quick").getBoundingClientRect().top+scrollY-90;if(scrollY>y)scrollTo({top:y,behavior:RM?"auto":"smooth"})}
  else openDetail(h.r.id)}
function lqVerbinden(){const f=$("lq");
  f.addEventListener("input",()=>{const v=f.value.trim();lqH=ortTreffer(v).concat(findRaces(v).slice(0,6).map(r=>({r})));lqS=lqH.length?0:-1;lqZeigen()});
  f.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"&&lqH.length){lqS=(lqS+1)%lqH.length;lqZeigen();e.preventDefault()}
    else if(e.key==="ArrowUp"&&lqH.length){lqS=(lqS-1+lqH.length)%lqH.length;lqZeigen();e.preventDefault()}
    else if(e.key==="Enter"){e.preventDefault();if(lqH[lqS])lqWahl(lqH[lqS])}
    else if(e.key==="Escape"){f.value="";lqH=[];lqZeigen()}});
  f.addEventListener("blur",()=>setTimeout(()=>{$("lqs").hidden=true;f.setAttribute("aria-expanded","false")},150));
  $("lqs").addEventListener("mousedown",e=>{const li=e.target.closest("li[data-i]");if(li){e.preventDefault();lqWahl(lqH[+li.dataset.i])}})}
// Filter-Fenster: alles an einem Ort
function fsZeigen(n){const trail=state.tab==="trail",qc=(a,v,t,on)=>'<button type="button" class="qchip" '+a+'="'+v+'" aria-pressed="'+on+'">'+esc(t)+'</button>',
    blk=(t,h)=>'<div class="fsb"><span class="lbl">'+t+'</span><div class="fsc">'+h+'</div></div>',o=state.ort;
  $("fs-body").innerHTML=(o?'<div class="fsb"><div class="radrow"><span class="lbl" id="fs-rl">Umkreis um '+esc(o.n)+'</span><span class="rad"><span id="fs-radv">'+o.r+'</span> km</span></div><input id="fs-rad" type="range" min="5" max="100" step="5" value="'+o.r+'" aria-labelledby="fs-rl"><div class="rscale"><span>5 km</span><span>100 km</span></div></div>':"")+
    (trail?blk("Länge",Object.keys(TLN).map(k=>qc("data-ltl",k,TLN[k],(state.tl||[]).includes(k))).join(""))+blk("Höhenmeter",HMS.map(h=>qc("data-lhm",h[0],h[1],state.hm===h[0])).join(""))
      :blk("Strecke",["5","10","hm","m","ultra","o"].map(k=>qc("data-ld",k,DNAME[k],state.dists.includes(k))).join("")))+
    blk("Zeitraum",[["all","Egal"]].concat(Object.entries(ZEITN)).map(z=>qc("data-ltime",z[0],z[1],state.time===z[0])).join("")+
      (state.time==="custom"?'<div class="fsdat"><label><span>von</span><input type="date" id="fs-from" value="'+(state.tFrom||"")+'"></label><label><span>bis</span><input type="date" id="fs-to" min="'+(state.tFrom||"")+'" value="'+(state.tTo||"")+'"></label></div>':""))+
    blk("Besonderes",[["all","Egal"]].concat(Object.entries(GZN)).map(g=>qc("data-lgz",g[0],g[1],state.gz===g[0])).join(""))+
    blk("Sortieren",sortOk().map(k=>qc("data-lso",k,SORTN[k],aktSort()===k)).join(""));
  $("fs-ok").textContent=n===0?"Keine Treffer":(n===1?"1 Lauf":n+" Läufe")+" anzeigen";
  $("fs-reset").hidden=!pillen().length&&!o}
function filterKlick(e){const t=e.target,c=s=>t.closest(s);let x;
  if(c("[data-fopen]")){$("lq").blur();openSheet("fsheet");render();return true}
  if(c("[data-reset]")){SEL.forEach(k=>state[k]="all");state.tl=[];state.dists=[];state.sort="d";delete state.ort;delete state.tFrom;delete state.tTo;save();animNext=true;render();return true}
  if(x=c("[data-pill]")){const k=x.dataset.pill;
    if(k==="ort")delete state.ort;else if(k==="hm"||k==="gz")state[k]="all";else if(k==="time"){state.time="all";delete state.tFrom;delete state.tTo}else if(k==="sort")state.sort="d";
    else if(k.startsWith("d:"))state.dists=state.dists.filter(d=>d!==k.slice(2));else if(k.startsWith("tl:"))state.tl=(state.tl||[]).filter(d=>d!==k.slice(3));
    save();animNext=true;render();return true}
  if(x=c("[data-ld]")){const k=x.dataset.ld,i=state.dists.indexOf(k);if(i<0)state.dists.push(k);else state.dists.splice(i,1)}
  else if(x=c("[data-ltl]")){const k=x.dataset.ltl;state.tl=state.tl||[];const i=state.tl.indexOf(k);if(i<0)state.tl.push(k);else state.tl.splice(i,1)}
  else if(x=c("[data-lhm]"))state.hm=x.dataset.lhm;
  else if(x=c("[data-lgz]"))state.gz=x.dataset.lgz;
  else if(x=c("[data-lso]"))state.sort=x.dataset.lso;
  else if(x=c("[data-ltime]")){state.time=x.dataset.ltime;
    if(state.time==="custom"&&!(state.tFrom&&state.tTo)){const b=new Date(TODAY);b.setDate(b.getDate()+14);state.tFrom=isoD(TODAY);state.tTo=isoD(b)}
    if(state.time!=="custom"){delete state.tFrom;delete state.tTo}}
  else return false;
  save();animNext=true;render();return true}
$("quick").addEventListener("click",filterKlick);
$("fsheet").addEventListener("click",e=>{if(e.target.closest("#fs-ok")){closeSheets();return}if(e.target.closest("#fs-reset")){filterKlick({target:{closest:s=>s==="[data-reset]"?true:null}});return}filterKlick(e)});
$("fsheet").addEventListener("input",e=>{if(e.target.id!=="fs-rad"||!state.ort)return;const v=+e.target.value;state.ort.r=v;$("fs-radv").textContent=v;
  const n=R.filter(r=>r.t===state.tab&&dt(r.e||r.d)>=TODAY&&r.ortKm<=v&&passFilters(r)).length;$("fs-ok").textContent=n===0?"Keine Treffer":(n===1?"1 Lauf":n+" Läufe")+" anzeigen"});
$("fsheet").addEventListener("change",e=>{if(e.target.id==="fs-rad"){save();animNext=true;render();return}const id=e.target.id;if(id!=="fs-from"&&id!=="fs-to")return;const v=e.target.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;
  if(id==="fs-from"){state.tFrom=v;if(!state.tTo||state.tTo<v)state.tTo=v}else{state.tTo=v;if(!state.tFrom||state.tFrom>v)state.tFrom=v}
  state.time="custom";delete state.calAnchor;state.cal=state.tFrom.slice(0,7);save();animNext=true;render()});
// Kurze Rückmeldung unten („Gemerkt“, „Startpunkt gesetzt“ …)
let toastT=null;
function toast(msg){const t=$("toast");if(!t)return;t.textContent=msg;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),2400)}
// Dieses Wochenende: Samstag und Sonntag, am Wochenende selbst bis Sonntag
function weekendRange(){const sat=new Date(TODAY),wd=sat.getDay();if(wd!==0&&wd!==6)sat.setDate(sat.getDate()+6-wd);const sun=new Date(sat);if(sat.getDay()===6)sun.setDate(sun.getDate()+1);return[sat,sun]}
// Karten-Zusatzzeile: kurze Hinweise ja, Daten-Anmerkungen („Ausschreibung nennt …“) gehören nur auf die Detailseite
const NOTE_HIDE=/Ausschreibung nennt|beim Veranstalter prüfen|widerspr|nicht abrufbar|Quelle/i;
function cardNote(r){return r.note&&!NOTE_HIDE.test(r.note)?'<div class="meta note">'+esc(r.note)+'</div>':""}
// „Besonderes“: Guter Zweck und Kostenlos aus den geprüften Feldern, die übrigen Arten am Namen des Laufs erkannt
// „Besonderes“: meist am Namen erkannt; Silvester auch am Datum, Stundenläufe auch an der Strecke („6 h“, „Backyard“).
// Frauenläufe eng gefasst: „gegen Gewalt an Frauen“ oder der Frauensee sind keine Frauenläufe.
const SPECIAL={silvester:/s[iy]lvester|neujahr/i,advent:/nikolaus|advent|weihnacht|x-?mas|christkind/i,night:/(^|[^h])nacht|abendlauf|night|mondschein|fackel/i,cross:/cross/i,hours:/backyard|stunden|\b\d+ ?h\b/i,women:/frauenlauf|frauen-lauf|frauen berg|women|ladies|ma dame/i};
function isSpecial(r,k){if(k==="yes")return!!r.gz;if(k==="free"){const p=priceFrom(r.fee,r.at);return!!(p&&p.free)}const rx=SPECIAL[k];if(!rx)return false;
  if(rx.test(r.n||""))return true;
  if(k==="silvester")return/-12-31$|-01-01$/.test(r.d);
  if(k==="hours")return r.k.some(x=>rx.test(x));
  return false}
// Trail-Längen: bis 10 km, 10–20, 20–42, Ultra
const TLEN={l1:[0,10.5],l2:[10.5,20],l3:[20,43],l4:[43,1e9]},TLN={l1:"bis 10 km",l2:"10–20 km",l3:"20–42 km",l4:"Ultra"};
const HMS=[["all","Alle"],["h1","bis 500"],["h2","500–1.500"],["h3","1.500–3.000"],["h4","über 3.000"]];
const hmStufe=h=>h<500?"h1":h<1500?"h2":h<3000?"h3":"h4";
// Bei Trails: eine Strecke muss Länge UND Höhenmeter zugleich erfüllen (nicht die 25 km die Länge und die 70 km die Höhenmeter)
function trailPasst(r,skipDist){const tl=skipDist?[]:state.tl||[],hm=state.hm;if(!skipDist)r.pass=null;if(!tl.length&&hm==="all")return true;
  const p=r.kms.map((v,i)=>(!tl.length||tl.some(k=>v>=TLEN[k][0]&&v<TLEN[k][1]))&&(hm==="all"||!!(r.hm&&r.hm[i])&&hmStufe(r.hm[i])===hm)?i:-1).filter(i=>i>=0);
  if(!skipDist)r.pass=p;return p.length>0}
// Sortieren nach Höhenmetern/Länge: bei gesetzten Trail-Filtern zählt die passende Strecke, nicht die längste des Laufs
const sortHm=r=>r.pass&&r.pass.length?Math.max(...r.pass.map(i=>(r.hm&&r.hm[i])||0)):(r.hmMax||0);
const sortKm=r=>r.pass&&r.pass.length?Math.max(...r.pass.map(i=>r.kms[i]||0)):(r.maxKm||0);
function passFilters(r,skipDist,skipTime){
  if(r.t==="trail"){if(!trailPasst(r,skipDist))return false}
  else if(!skipDist&&state.dists.length&&!state.dists.some(k=>r.cls.has(k)))return false;
  if(skipTime){}
  else if(state.time==="weekend"){const[a,b]=weekendRange();if(!(dt(r.d)<=b&&dt(r.e||r.d)>=a))return false}
  else if(state.time==="custom"){if(state.tFrom&&state.tTo&&!(dt(r.d)<=dt(state.tTo)&&dt(r.e||r.d)>=dt(state.tFrom)))return false}
  else if(state.time!=="all"){const lim=new Date(TODAY);if(state.time==="month")lim.setDate(lim.getDate()+30);else if(state.time==="q")lim.setMonth(lim.getMonth()+3);else lim.setFullYear(lim.getFullYear()+1);if(dt(r.d)>lim)return false}
  if(state.gz!=="all"&&!isSpecial(r,state.gz))return false;
  return true;}

// Anmeldestatus: kurz für Karten und Kacheln
// sold_out: true = alles ausgebucht; Text = nur einzelne Strecken ausgebucht (der Text sagt welche)
function regInfo(r){
  if(r.soldout)return{c:"full",t:"Ausgebucht",s:"Ausgebucht"};
  const b=regInfo0(r);
  if(r.soldPart&&(!b||b.c!=="plain"))return{c:"hot",t:"Teils ausgebucht",s:"teils ausgebucht"};
  return b}
function regInfo0(r){
  if(r.rc&&daysTo(r.rc)<0)return{c:"plain",t:"Anmeldung zu",s:"geschlossen"};
  if(r.ro&&daysTo(r.ro)>0){const k=daysTo(r.ro);return{c:k<=14?"hot":"open",t:k<=14?"Anmeldung öffnet "+(k===1?"morgen":"in "+k+" T."):"Anmeldung ab "+fmtS(r.ro),s:"ab "+fmtS(r.ro)}}
  if(r.rc){const k=daysTo(r.rc);return{c:k<=14?"hot":"ok",t:k<=14?"Meldeschluss "+(k===0?"heute":k===1?"morgen":"in "+k+" T."):"Anmeldung bis "+fmtS(r.rc),s:"bis "+fmtS(r.rc)}}
  if(r.ro)return{c:"ok",t:"Anmeldung offen",s:"offen"};
  return null}

// Mehrtägige Läufe: im selben Monat „14–16“, über einen Monatswechsel Starttag und „bis 12.12.“
function spanne(r){const d=dt(r.d),end=r.e?dt(r.e):null,xm=!!end&&(end.getMonth()!==d.getMonth()||end.getFullYear()!==d.getFullYear()),rng=!!end&&!xm;
  return{d,end,xm,rng,day:rng?d.getDate()+"–"+end.getDate():d.getDate(),wd:xm?"bis "+fmtS(r.e):rng?WD[d.getDay()]+"–"+WD[end.getDay()]:WD[d.getDay()]}}
function card(r,favView){
  const sp=spanne(r),d=sp.d,end=sp.end,day=sp.day;
  const chips=r.k.map((k,i)=>'<span class="chip'+(r.t==="trail"?" trail":"")+(!favView&&r.pass&&r.pass.length&&r.pass.length<r.k.length&&r.pass.includes(i)?" passt":"")+'">'+esc(lab(k))+(r.hm&&r.hm[i]?' <small>· '+r.hm[i].toLocaleString("de-DE")+' Hm</small>':"")+"</span>").join("");
  const fav=state.favs.includes(r.id),reg=state.reg.includes(r.id),days=daysTo(r.d),ri=regInfo(r);
  let pills="";
  if(reg)pills+='<span class="pill reg">Angemeldet ✓</span>';
  else if(favView&&days>=0){const f=favFrist(r)||ri;pills+=(f?'<span class="pill '+f.c+'">'+f.t+'</span>':"")+'<button type="button" class="pill regq" data-regq="'+r.id+'" title="Antippen, wenn du dich angemeldet hast">Schon angemeldet?</button>'}
  else if(ri)pills+='<span class="pill '+ri.c+'">'+ri.t+'</span>';
  if(!r.ok)pills+='<span class="pill open" title="Termin geschätzt nach dem Vorjahr">Termin offen</span>';
  const right=r.price?(r.price.free?'<span class="price">kostenlos</span>':'<span class="price"><small>'+(r.price.prev?"ca. ":"ab ")+'</small>'+r.price.v+' €</span>'):"";
  const mon=MON[d.getMonth()].slice(0,3),wd=sp.wd;
  let dateBox;
  if(favView){const C=2*Math.PI*25,f=days<=0?1:Math.max(.06,Math.min(1,1-days/90));
    dateBox='<div class="ringd '+r.t+'"><div class="rg"><svg viewBox="0 0 58 58" aria-hidden="true"><circle class="bgc" cx="29" cy="29" r="25"/><circle class="fgc" cx="29" cy="29" r="25" stroke-dasharray="'+(C*f).toFixed(1)+' '+C.toFixed(1)+'"/></svg>'+
      '<span class="in"><span class="d'+(sp.rng||sp.xm?" range":"")+'">'+(sp.xm?fmtS(r.d):day)+'</span><span class="m'+(sp.xm?" x":"")+'">'+(sp.xm?"–"+fmtS(r.e):mon)+'</span></span></div><span class="left'+(days<=14?" near":"")+'">'+(days<0?"läuft":days===0?"Heute":days===1?"morgen":"noch "+days+" T.")+'</span></div>'}
  else dateBox='<div class="leaf '+r.t+(r.ok?"":" est")+'"><span class="m">'+mon+(d.getFullYear()!==TODAY.getFullYear()?" "+String(d.getFullYear()).slice(2):"")+'</span><span class="d'+(sp.rng?" range":"")+'">'+day+'</span><span class="w'+(sp.xm?" x":"")+'">'+wd+'</span></div>';
  return '<article class="card'+(r.t==="trail"?" trail":"")+(r.gz?" gz":"")+'" data-card="'+r.id+'">'+(r.gz?'<span class="gzband" title="'+esc(r.gz)+'">Guter Zweck</span>':"")+dateBox+
    '<div class="info"><h3><button class="open" type="button" data-open="'+r.id+'">'+esc(r.n)+'</button></h3>'+
    '<div class="meta"><span>'+esc(r.o)+(r.at?'<i class="land">AT</i>':"")+'</span>'+(r.dist==null?"":'<span class="fzk"><b>'+r.dist+' km</b>'+(fahrtMin(r)?'<i aria-hidden="true">·</i>'+AUTO+'<span class="vh">Fahrt </span>'+fahrtTxt(r):'')+'</span>')+'</div>'+
    '<div class="chips">'+chips+'</div>'+cardNote(r)+
    ((pills||right)?'<div class="row"><span class="pills">'+pills+'</span>'+right+'</div>':"")+'</div>'+
    '<button class="heart" type="button" data-id="'+r.id+'" aria-pressed="'+fav+'" aria-label="'+(fav?"Aus Meine Läufe entfernen":"Merken")+'">'+HEART+'</button>'+(favView?kalIcon(r):"")+'</article>';}
// Meine Läufe: Frist der nächsten 30 Tage und Kalender-Zeichen direkt auf der Karte
// „Preis steigt“: letzter Tag des jetzigen Startgelds, aus dem Startgeld-Text („35 € (bis 31.12.2026), 40 €“). Nur wenn danach klar ein weiterer Preis folgt
function preisFrist(r){if(!r.fee||r.prevF.has("fee")||!/€/.test(r.fee))return null;
  const t=r.fee,D="\\d{1,2}\\.\\d{1,2}\\.(?:20\\d\\d)?",heute=iso(TODAY),st=[];let m;
  const tag=x=>{const p=x.match(/(\d+)\.(\d+)\.(\d{4})?/),f=j=>j+"-"+p[2].padStart(2,"0")+"-"+p[1].padStart(2,"0");if(p[3])return f(p[3]);const j=+r.d.slice(0,4);return f(j)<=r.d?f(j):f(j-1)};
  const weg=/staffel|team|kinder|schüler|bambini|jugend|shirt|medaille|rabatt|gutschein|mitglied|erstatt|storn|abmeld|umschreib|ummeld|personalis|firmen|walk|wander|serie|gruppe/i;
  const nein=i=>{const x=t.slice(Math.max(t.lastIndexOf(";",i-1),t.lastIndexOf("·",i-1))+1,i);return weg.test(x.split(/[,)]/).pop())||/^\s*(staffel|\d+er-|team|serie|gesamte|alle |nur als)/i.test(x)};
  const re=new RegExp("(?:bis(?: zum| einschließlich| einschl\\.)? |(?:"+D+" ?[–-] ?))("+D+"(?: ?/ ?"+D+")*)","g");
  while(m=re.exec(t)){if(nein(m.index))continue;const rest=t.slice(re.lastIndex),l=m[1].split("/").map(tag);
    l.forEach((d,i)=>st.push({d,mehr:i<l.length-1||/^ ?\)?;?[^;]{0,40}?\b(danach|dann|später|anschließend)\b/i.test(rest)||/^ ?(?:\)[,;:]?|[,;:]) ?\d+(?:,\d\d)? ?(€|\/)/.test(rest)}))}
  const ab=new RegExp("\\bab (?:dem )?("+D+")","g");while(m=ab.exec(t)){if(nein(m.index))continue;if(/^[^;]{0,30}\d+(?:,\d\d)? ?(€|\/)/.test(t.slice(ab.lastIndex))&&/€/.test(t.slice(0,m.index)))st.push({d:iso(plus(tag(m[1]),-1)),mehr:true})}
  const alle=st.map(x=>x.d),ok=st.filter(x=>x.d>=heute&&x.d<r.d&&(!r.rc||x.d<r.rc)&&(x.mehr||alle.some(y=>y>x.d))).map(x=>x.d).sort();
  return ok[0]||null}
function fristen(r){if(r.soldout)return[];
  return[[r.ro,"Anmeldung öffnet"],[preisFrist(r),"Preis steigt danach"],[r.rc,"Meldeschluss"]].filter(x=>x[0]&&daysTo(x[0])>=0&&daysTo(x[0])<=30).map(x=>({r,d:x[0],t:x[1],k:daysTo(x[0])})).sort((a,b)=>a.k-b.k)}
function favFrist(r){if(r.soldPart)return null;const x=fristen(r)[0];
  return x?{c:x.k<=3?"hot":"open",t:x.t==="Preis steigt danach"?"Preis steigt nach dem "+fmtS(x.d):x.t+" "+whenTxt(x.k)}:null}
// Zeile „Nächste Frist“ zwischen angemeldeten und gemerkten Läufen, aufgeklappt alle der nächsten 30 Tage
let frAuf=false;
const frTitel=()=>frAuf?"Fristen in den nächsten 30 Tagen":"Nächste Frist",frText=n=>frAuf?"weniger":"+"+n+" weitere";
function fristBox(l){const x=l.flatMap(fristen).sort((a,b)=>a.k-b.k);if(!x.length)return"";
  const zeile=x=>{const d=dt(x.d);return'<button type="button" class="fzr" data-open="'+x.r.id+'"><span class="dt">'+d.getDate()+'<small>'+MON[d.getMonth()].slice(0,3)+'</small></span><span><b>'+esc(x.r.n)+'</b><i>'+x.t+'</i></span><span class="t '+urg(x.k)+'">'+whenTxt(x.k)+'</span></button>'};
  return'<section class="fz'+(frAuf&&x.length>1?" auf":"")+'" aria-label="Fristen"><div class="fzk"><span class="lbl">'+(x.length>1?frTitel():"Nächste Frist")+'</span>'+(x.length>1?'<button type="button" class="fzt" aria-expanded="'+frAuf+'" aria-controls="fzmehr"><span>'+frText(x.length-1)+'</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>':"")+'</div>'+zeile(x[0])+
    (x.length>1?'<div class="mehr" id="fzmehr"'+(frAuf?"":" inert")+'><div>'+x.slice(1).map(zeile).join("")+'</div></div>':"")+'</section>'}
function kalZeichen(an){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18'+(an?"M8.5 15.5l2.5 2.3 4.5-4.6":"M12 13v5M9.5 15.5h5")+'"/></svg>'}
function kalIcon(r){if(ANDROID)return"";const an=!!state.kal[r.id];
  return KAL?'<button type="button" class="kic'+(an?" an":"")+'" data-kal="'+esc(r.id)+'" aria-label="'+(an?"Steht im Kalender":"In Kalender speichern")+'">'+kalZeichen(an)+'</button>':'<a class="kic" href="'+ICS_DIR+encodeURIComponent(r.id)+'.ics" aria-label="In den Kalender (Apple)">'+kalZeichen(false)+'</a>'}
// Kasten „Dein nächster Lauf“, in allen Reitern gleich: „+2 weitere“ oben rechts klappt alle angemeldeten Läufe auf
let angAuf=false;
const angText=n=>angAuf?"weniger":"+"+n+(n===1?" weiterer":" weitere");
function angBox(l){const tage=k=>k<0?"läuft":k===0?"heute":k===1?"morgen":k+" Tage",mehr=l.length>1;
  return'<section class="ang'+(mehr?" viele":"")+(mehr&&angAuf?" auf":"")+'" aria-label="Angemeldet">'+(mehr?'<div class="angh"><span class="lbl">Dein nächster Lauf</span><button type="button" class="angk" aria-expanded="'+angAuf+'" aria-controls="angmehr"><span>'+angText(l.length-1)+'</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div>':"")+
    '<button type="button" class="next" data-open="'+l[0].id+'">'+nextHTML(l[0])+'</button>'+(mehr?
    '<div class="mehr" id="angmehr"'+(angAuf?"":" inert")+'><div>'+l.slice(1).map(r=>{const d=dt(r.d);return'<button type="button" class="azeile" data-open="'+r.id+'"><span class="dt">'+d.getDate()+'<small>'+MON[d.getMonth()].slice(0,3)+'</small></span><span><b>'+esc(r.n)+'</b><i>'+esc(r.o)+'</i></span><span class="t">'+tage(daysTo(r.d))+'</span></button>'}).join("")+'</div></div>':"")+'</section>'}
function angKlick(e){const k=e.target.closest(".angk");if(!k)return false;angAuf=!angAuf;const b=k.closest(".ang");b.classList.toggle("auf",angAuf);b.querySelector(".mehr").inert=!angAuf;k.setAttribute("aria-expanded",angAuf);k.firstChild.textContent=angText(b.querySelectorAll(".azeile").length);return true}
function nextHTML(r){const k=daysTo(r.d);
  return'<span class="lbl">Dein nächster Lauf</span><strong>'+esc(r.n)+'</strong><span class="big">'+(k<0?"Läuft":k===0?"Heute":k+"<small>"+(k===1?"Tag":"Tage")+"</small>")+'</span><span class="sub">'+longDate(r.d)+' · '+esc(r.o)+'</span>'}

function leafHTML(r){const sp=spanne(r),d=sp.d,day=sp.day;
  return '<div class="leaf '+r.t+(r.ok?"":" est")+'"><span class="m">'+MON[d.getMonth()].slice(0,3)+(d.getFullYear()!==TODAY.getFullYear()?" "+String(d.getFullYear()).slice(2):"")+'</span><span class="d'+(sp.rng?" range":"")+'">'+day+'</span><span class="w'+(sp.xm?" x":"")+'">'+sp.wd+'</span></div>'}
// Kalender-Links (Google, Outlook)
function ymd(d){return d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function plus(x,k){const d=dt(x);d.setDate(d.getDate()+k);return d}
function gcal(title,start,end,details,loc,time){let dates;
  if(time&&/^\d\d:\d\d$/.test(time)){const h=Math.min(23,parseInt(time,10)+4);dates=ymd(dt(start))+"T"+time.replace(":","")+"00/"+ymd(dt(start))+"T"+String(h).padStart(2,"0")+time.slice(3)+"00"}
  else dates=ymd(dt(start))+"/"+ymd(plus(end||start,1));
  return"https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(title)+"&dates="+dates+(time?"&ctz=Europe%2FBerlin":"")+"&details="+encodeURIComponent(details)+"&location="+encodeURIComponent(loc)}
function ocal(title,start,end,details,loc){return"https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&allday=true&subject="+encodeURIComponent(title)+"&startdt="+start+"&enddt="+iso(plus(end||start,1))+"&body="+encodeURIComponent(details)+"&location="+encodeURIComponent(loc)}
// Mehrere Startzeiten je Strecke stehen nur im Infotext („5 km 9:40, Halbmarathon 10:20“). Gibt es nach der Startzeit noch spätere Starts ab 4,5 km, heißt es „ab 09:40“
function startsVon(r){if(!/^\d\d:\d\d$/.test(r.st||"")||r.prevF.has("st"))return null;
  const t=[r.info,r.note].filter(x=>typeof x==="string").join(" . ").replace(/laut RUNME \([^)]*\)/g,""),S="(?:\\d{1,3}(?:[,.]\\d+)?(?:\\s*-?km)?|Halbmarathon|Marathon|HM)",
    re=new RegExp("(^|[^\\d,.:\\wäöüß])("+S+"(?:(?:,| und|/| &| \\+) ?"+S+")*)((?:[ :-]|um|ca\\.|Start|Lauf|Hauptlauf|\\(Hauptlauf\\))*)([01]?\\d|2[0-3])([:.])([0-5]\\d)(?![\\d.]|:\\d)( Uhr)?","g"),L=new Map();let m;
  while(m=re.exec(t)){if(m[5]==="."&&!m[7])continue;const vor=t.slice(0,m.index+m[1].length).split(/[;.|:]\s|, | und /).pop();
    if(/walk|wander|kinder|schüler|bambini|jugend|staffel|siegerehrung|cut|ziel|bis |letzte|vorjahr|\b202[0-6]\b/i.test(vor))continue;
    const st=m[4].padStart(2,"0")+":"+m[6],km=/km/.test(m[2]);
    m[2].split(/, | und |\/| & | \+ /).forEach(d=>{d=d.trim();const z=parseFloat(d.replace(",","."));if(/^\d/.test(d)?(!km||z<4.5):false)return;
      const n=/^\d/.test(d)?d.replace(/\s*-?km/,"")+" km":d==="HM"?"Halbmarathon":d;if(!L.has(n))L.set(n,st);else if(L.get(n)!==st)L.set(n,"")})}
  const a=[...L].filter(x=>x[1]).sort((x,y)=>x[1]<y[1]?-1:x[1]>y[1]?1:0);
  return a.length>1&&a[0][1]===r.st&&a[a.length-1][1]>r.st?a:null}
const abSt=r=>startsVon(r)?"ab ":"";
function startText(r){const a=startsVon(r);if(!a)return" · Start "+r.st+" Uhr";const z={};a.forEach(([d,t])=>(z[t]=z[t]||[]).push(d));return" · Startzeiten: "+Object.keys(z).sort().map(t=>z[t].join(" und ")+" "+t).join(", ")+" Uhr"}
function calDetails(r){return r.k.map(lab).join(", ")+(r.st?startText(r):"")+(r.u?" · Infos: "+r.u:"")+" (aus Race Hunt)"}
// Apple Kalender (iPhone): auf der Website verlinkt der Knopf auf ics/<id>.ics, die Dateien erzeugt scripts/ics.py beim Veröffentlichen.
// In der iPhone-App trägt der eigene Baustein (ios/App/App/KalenderPlugin.swift) dieselben Termine direkt ein, ohne Safari-Fenster
const KAL=PL("Kalender");
function kalTermine(r){const T=86400,H=3600,out=[],u=r.u||"",st=r.prevF.has("st")||!/^\d\d:\d\d$/.test(r.st||"")?"":r.st,ort=(!r.prevF.has("sp")&&r.sp)||r.o||"",frei=!state.reg.includes(r.id);
  if(frei&&r.ro&&daysTo(r.ro)>=0)out.push({titel:"Anmeldung startet: "+r.n,notiz:"Heute startet die Anmeldung für "+r.n+" am "+fmt(r.d)+". (aus Race Hunt)",url:u,ganztag:true,start:r.ro,ende:r.ro,alarme:[8*H]});
  if(frei&&r.rc&&daysTo(r.rc)>=0)out.push({titel:"Meldeschluss: "+r.n,notiz:"Letzter Tag zur Anmeldung für "+r.n+" am "+fmt(r.d)+". (aus Race Hunt)",url:u,ganztag:true,start:r.rc,ende:r.rc,alarme:[-7*T+9*H,-3*T+9*H,-T+9*H]});
  const lauf={titel:r.ok?r.n:r.n+" (Termin nicht bestätigt)",notiz:r.k.map(lab).join(", ")+(st?startText(r):"")+" (aus Race Hunt)",ort,url:u,alarme:[-7*T,-T]};
  if(st)out.push({...lauf,ganztag:false,start:r.d+"T"+st,ende:r.d+"T"+(+st.slice(0,2)>19?"23:59":String(+st.slice(0,2)+4).padStart(2,"0")+st.slice(2))});
  else out.push({...lauf,ganztag:true,start:r.d,ende:r.e||r.d,alarme:[-7*T+9*H,-T+9*H]});
  return out}
function kalArt(t){return /^Anmeldung startet/.test(t.titel)?"Anmeldestart":/^Meldeschluss/.test(t.titel)?"Meldeschluss":"Lauftag"}
function kalStand(r){return[r.d,r.prevF.has("st")?"":r.st||"",r.rc||"",r.ro||""].join("|")}
function kalText(r){const a=kalTermine(r).map(kalArt).reverse();return(a.length>1?a.slice(0,-1).join(", ")+" und "+a[a.length-1]:a[0])+", mit Erinnerungen"}
// Knopf auf der Laufseite: Kalenderblatt des Laufs, rechts Plus, nach dem Speichern grün mit Haken
function kalKnopf(r){const an=!!state.kal[r.id];return leafHTML(r)+'<span class="nt"><b>'+(an?"Im iPhone-Kalender":"In Kalender speichern")+'</b><small>'+(an?"Ansehen oder wieder entfernen":kalText(r))+'</small></span><span class="rund"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(an?"M5 12.5l4.5 4.5L19 7.5":"M12 5v14M5 12h14")+'"/></svg></span>'}
function kalZeigen(id){const r=R.find(x=>x.id===id),an=!!state.kal[id];document.querySelectorAll('[data-kal="'+CSS.escape(id)+'"]').forEach(b=>{b.classList.toggle("an",an);
  if(b.classList.contains("kalbtn")){if(r)b.innerHTML=kalKnopf(r)}else{b.innerHTML=kalZeichen(an);b.setAttribute("aria-label",an?"Steht im Kalender":"In Kalender speichern")}})}
let kalLaeuft=false;
async function kalEintragen(id){const r=R.find(x=>x.id===id);if(!r||kalLaeuft)return;kalLaeuft=true;
  try{const a=await KAL.eintragen({termine:kalTermine(r)});
    if(a&&a.ok){state.kal[id]=kalStand(r);save();kalZeigen(id);toast(a.anzahl>1?a.anzahl+" Termine eingetragen ✓":"Lauftag eingetragen ✓")}
    else kalFenster("Race Hunt darf nichts eintragen","Erlaube es in den iPhone-Einstellungen unter Race Hunt → Kalender, dann klappt es beim nächsten Tippen.",'<button class="cta" type="button" data-kaleinst>Einstellungen öffnen</button>')}
  catch(e){toast("Eintragen hat nicht geklappt. Versuch es noch einmal.")}
  kalLaeuft=false}
// Entfernen: löscht nur die eigenen Einträge dieses Laufs; das iPhone fragt dabei einmal nach vollem Zugriff
async function kalEntfernen(id,neu){const r=R.find(x=>x.id===id);if(!r||kalLaeuft)return;kalLaeuft=true;const tag=(state.kal[id]||r.d).split("|")[0];let weiter=false;
  try{const a=await KAL.entfernen({tag,titel:[r.n,r.n+" (Termin nicht bestätigt)","Meldeschluss: "+r.n,"Anmeldung startet: "+r.n]});
    if(a&&a.ok){delete state.kal[id];save();kalZeigen(id);weiter=!!neu;if(!neu)toast(a.anzahl?"Aus dem Kalender entfernt ✓":"Im Kalender war kein Eintrag mehr")}
    else kalFenster("Race Hunt darf nichts entfernen","Zum Löschen verlangt das iPhone vollen Zugriff auf den Kalender. Erlaube ihn in den Einstellungen unter Race Hunt → Kalender, oder lösche den Termin selbst im Kalender.",
      '<button class="cta" type="button" data-kalauf="'+esc(tag)+'">Kalender öffnen</button><button class="btn" type="button" data-kaleinst>Einstellungen öffnen</button><button class="btn" type="button" data-kalweg="'+esc(id)+'">Habe ich selbst gelöscht</button>')}
  catch(e){toast("Entfernen hat nicht geklappt. Versuch es noch einmal.")}
  kalLaeuft=false;if(weiter)kalEintragen(id)}
function kalFenster(titel,text,knopf,zu){$("asksheet").innerHTML='<div class="in"><div class="grip"></div><h2 id="ask-h">'+esc(titel)+'</h2><p class="src">'+esc(text)+'</p><div class="shareopts">'+knopf+(zu===false?"":'<button class="btn" type="button" data-kalzu>Abbrechen</button>')+'</div></div>';openSheet("asksheet")}
function kalTipp(id){const r=R.find(x=>x.id===id);if(!r)return;const alt=state.kal[id];if(!alt){kalEintragen(id);return}
  if(alt===kalStand(r))kalFenster("Steht im Kalender ✓","Beim Entfernen löscht Race Hunt den Lauftag und die Fristen dieses Laufs. Das iPhone fragt dafür einmal nach vollem Zugriff.",
    '<button class="cta" type="button" data-kalauf="'+esc(alt.split("|")[0])+'">Im Kalender ansehen</button><button class="btn" type="button" data-kalraus="'+esc(id)+'">Aus dem Kalender entfernen</button><button class="btn" type="button" data-kalzu>Schließen</button>',false);
  else kalFenster("Angaben haben sich geändert","Termin, Startzeit oder Fristen sind neu, seit du den Lauf eingetragen hast. Beim Aktualisieren ersetzt Race Hunt die alten Einträge. Das iPhone fragt dafür einmal nach vollem Zugriff.",
    '<button class="cta" type="button" data-kalneu="'+esc(id)+'">Aktualisieren</button><button class="btn" type="button" data-kalauf="'+esc(alt.split("|")[0])+'">Alten Eintrag ansehen</button>')}
if(KAL){document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-kal]");if(b)kalTipp(b.dataset.kal)});
  $("asksheet").addEventListener("click",e=>{const n=e.target.closest("[data-kalneu]");if(n){closeSheets();kalEntfernen(n.dataset.kalneu,true);return}
    const x=e.target.closest("[data-kalraus]");if(x){closeSheets();kalEntfernen(x.dataset.kalraus);return}
    const a=e.target.closest("[data-kalauf]");if(a){closeSheets();KAL.oeffnen({tag:a.dataset.kalauf}).catch(()=>toast("Der Kalender lässt sich gerade nicht öffnen."));return}
    const w=e.target.closest("[data-kalweg]");if(w){closeSheets();delete state.kal[w.dataset.kalweg];save();kalZeigen(w.dataset.kalweg);toast("Haken entfernt");return}
    if(e.target.closest("[data-kaleinst]")){closeSheets();KAL.einstellungen().catch(()=>{});return}
    if(e.target.closest("[data-kalzu]"))closeSheets()})}

// Kopfbild aus den Daten: Trail = Bergsilhouette (Höhe nach Hm), Straße = Straße mit Start/Ziel
function heroSVG(r){
  if(r.t==="trail"){const h=Math.sqrt(Math.min(1,(r.hmMax||500)/3000)),peak=95-h*70;
    return '<svg viewBox="0 0 600 190" role="img" aria-label="Bergsilhouette'+(r.hmMax?", bis "+r.hmMax+" Höhenmeter":"")+'"><rect width="600" height="190" fill="var(--trail-soft)"/><circle cx="480" cy="58" r="18" fill="var(--trail)" opacity=".55"/>'+
    '<path d="M0 190 L0 '+(peak+90)+' L110 '+(peak+55)+' L190 '+(peak+85)+' L300 '+(peak+30)+' L380 '+(peak+70)+' L460 '+(peak+48)+' L600 '+(peak+100)+' L600 190Z" fill="var(--trail)" opacity=".35"/>'+
    '<path d="M0 190 L0 165 L90 '+(peak+110)+' L170 155 L260 '+(peak+95)+' L350 150 L450 '+(peak+115)+' L600 158 L600 190Z" fill="var(--ink)" opacity=".55"/>'+
    '<path d="M60 186 C160 172 210 180 300 168 S470 158 560 172" fill="none" stroke="var(--trail)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/></svg>'}
  return '<svg viewBox="0 0 600 190" role="img" aria-label="Straßenlauf"><rect width="600" height="190" fill="var(--road-soft)"/>'+
    '<path d="M255 40 L345 40 L600 190 L0 190Z" fill="var(--road)" opacity=".85"/>'+
    '<path d="M300 46 L300 190" stroke="var(--u-mark)" stroke-width="6" stroke-dasharray="18 16"/>'+
    '<path d="M0 140 L600 140" stroke="var(--surface)" stroke-width="10" stroke-dasharray="14 14" opacity=".9"/>'+
    '<rect x="150" y="58" width="10" height="132" fill="var(--road-ink)"/><rect x="440" y="58" width="10" height="132" fill="var(--road-ink)"/>'+
    '<rect x="140" y="54" width="320" height="34" rx="4" fill="var(--u-mark)"/>'+
    '<text x="300" y="79" text-anchor="middle" font-family="Saira Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="24" letter-spacing="3" fill="#1D2733">START · ZIEL</text></svg>'}
function profileSVG(r){const p=r.prof;if(!Array.isArray(p)||p.length<3)return"";
  const W=600,H=140,maxK=p[p.length-1][0],alts=p.map(q=>q[1]),lo=Math.min(...alts),hi=Math.max(...alts),sp=Math.max(50,hi-lo);
  const pts=p.map(q=>[(q[0]/maxK*(W-40)+30).toFixed(1),(H-20-(q[1]-lo)/sp*(H-40)).toFixed(1)]);
  return '<figure class="prof"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Höhenprofil von '+lo+' bis '+hi+' Meter über '+maxK+' Kilometer"><path d="M'+pts[0][0]+' '+(H-20)+' L'+pts.map(x=>x.join(" ")).join(" L")+' L'+pts[pts.length-1][0]+' '+(H-20)+'Z" fill="var(--trail-soft)"/><path d="M'+pts.map(x=>x.join(" ")).join(" L")+'" fill="none" stroke="var(--trail)" stroke-width="2.5" stroke-linejoin="round"/>'+
   '<text x="30" y="14" font-size="12" fill="var(--muted)">'+hi+' m</text><text x="30" y="'+(H-4)+'" font-size="12" fill="var(--muted)">0 km</text><text x="'+(W-10)+'" y="'+(H-4)+'" font-size="12" text-anchor="end" fill="var(--muted)">'+maxK+' km</text></svg></figure>'}
// Pflichtausrüstung: oben je Strecke Pflicht / empfohlen / keine Pflicht, dann die Liste zum Abhaken
const GLV={pflicht:["Pflicht","pf"],empfohlen:["Empfohlen","em"],keine:["Keine genannt","kn"],offen:["Unklar","kn"]};
function gearBox(r){
  const hasG=r.gear&&r.gear.length,hasL=r.gl&&r.gl.length;
  if(hasL){const done=(state.packed&&state.packed[r.id])||[];
    const lv=new Set(r.gl.map(x=>x.level)),sum=lv.has("pflicht")?(lv.size===1?["Pflicht","pf"]:["Pflicht, nicht überall","pf"]):lv.has("empfohlen")?["Nur empfohlen","em"]:lv.has("offen")?["Unklar","kn"]:["Keine Pflicht genannt","kn"];
    return gearWrap(sum,
     (r.gs?'<span class="gstand'+(/Vorjahr/.test(r.gs)?" old":"")+'">'+esc(r.gs)+'</span>':"")+
     '<div class="glv">'+r.gl.map(x=>{const l=GLV[x.level]||GLV.offen;return '<div class="gr"><span class="gk">'+esc(/^\d+([,.]\d+)?$/.test(x.km)?x.km+" km":x.km)+'</span><span class="gp '+l[1]+'">'+l[0]+'</span><span class="gc">'+esc(x.check||"")+'</span></div>'}).join("")+'</div>'+
     (r.gw?'<p class="gwarn">'+esc(r.gw)+'</p>':"")+
     (hasG?'<span class="src" id="packcount">'+done.length+' von '+r.gear.length+' eingepackt</span><ul class="pack">'+
       r.gear.map((g,i)=>'<li><label><input type="checkbox" data-pack="'+r.id+'" value="'+i+'"'+(done.includes(i)?" checked":"")+'><span>'+esc(g)+'</span></label></li>').join("")+'</ul>':"")+
     (r.gearNote?'<span class="src">'+esc(r.gearNote)+'</span>':""))}
  if(!hasG){if(r.t!=="trail"||!(r.maxKm>25))return"";
    return '<section class="box"><h3>'+IC.pack+'Pflichtausrüstung</h3><p class="miss">Noch nicht erfasst. Auf längeren Trailstrecken gibt es meist eine Pflichtausrüstung, sie steht in der Ausschreibung des Veranstalters.'+(r.u?' <a href="'+esc(r.u)+'" target="_blank" rel="noopener">Zur Veranstalterseite</a>':"")+'</p></section>'}
  const done=(state.packed&&state.packed[r.id])||[];
  return gearWrap(["Liste ansehen","kn"],'<span class="src" id="packcount">'+done.length+' von '+r.gear.length+' eingepackt</span><ul class="pack">'+
   r.gear.map((g,i)=>'<li><label><input type="checkbox" data-pack="'+r.id+'" value="'+i+'"'+(done.includes(i)?" checked":"")+'><span>'+esc(g)+'</span></label></li>').join("")+'</ul>'+
   (r.gearNote?'<span class="src">'+esc(r.gearNote)+'</span>':""))}
// Ausklappbarer Kasten: zu sieht man nur die Kurzfassung (Pflicht, empfohlen …), auf die Strecken und die Liste kommen beim Aufklappen
function gearWrap(sum,body){return '<details class="box gearbox"><summary><h3>'+IC.pack+'Pflichtausrüstung</h3><span class="gsum '+sum[1]+'">'+sum[0]+'</span></summary><div class="gbody">'+body+'</div></details>'}
function flagBtn(id,kind,txt){return '<button type="button" class="flag" data-report="'+id+'" data-kind="'+kind+'">'+IC.flag+(txt||"Falsch?")+'</button>'}
function missLine(arr,id){return arr.length?'<p class="miss">Noch offen: '+arr.join(", ")+' – wird nachgetragen.<button type="button" class="linkbtn inl" data-report="'+id+'" data-kind="Info ergänzen">Weißt du es? Ergänzen</button></p>':""}
function V(r,k,suf){const v=r[k];if(!v)return r.na.has(k)?'<span class="na">Keine Angabe des Veranstalters</span>':"";return esc(v)+(suf||"")+(r.prevF.has(k)?' <span class="vj">Vorjahr</span>':"")}
// Anfahrt: Routen-Knöpfe, auf dem Handy steht die passende Karten-App zuerst
const IS_IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const IS_MOBILE=IS_IOS||/Android/i.test(navigator.userAgent);
const NAV_IC={
  pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>'};
// Ziel der Route: der Startplatz nur mit Postleitzahl (ohne landen Karten-Apps sonst im falschen Ort), sonst die Koordinaten, meist die Ortsmitte
function navZiel(r){if(!r.sp||r.prevF.has("sp"))return null;
  const t=r.sp.replace(/\([^)]*\)/g," ").split(/;|\s[–-]\s/)[0].replace(/^\s*(Start(?: und Ziel| ?\/ ?Ziel)?|Treffpunkt)(?: am| im| in| an der| auf dem| bei)?:?\s+/i,"").replace(/\s+/g," ").replace(/[,.\s]+$/,"").trim();
  return(r.at?/\b\d{4} \p{L}/u:/\b\d{5} \p{L}/u).test(t)&&t.length<=110&&!/\b(ziel|startunterlagen|startnummern|bzw|oder)\b/i.test(t)?t:null}
const navGenau=r=>!!navZiel(r)||/\.\d{4}/.test(String(r.la))&&/\.\d{4}/.test(String(r.lo));
// Kleine gezeichnete Karte (bei jedem Lauf gleich, keine echte Karte)
const NAV_MAP='<svg class="mk" viewBox="0 0 60 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="60" height="76" class="l"/><path class="p" d="M4.8 7.60h14.39v25.84h-14.39z M39.6 41.80h18.0v30.40h-18.0z"/><path class="w" d="M-5 69.92C12.0 53.19 18.0 76.0 30.0 62.31S48.0 15.20 65 16.72"/><g class="s"><path d="M-5 41.80H65M24.0 -5V81M46.80 -5L36.0 81M-5 15.20L65 1.52"/></g><path class="r" d="M3.59 73.72L24.0 41.80H39"/><g transform="translate(39 40) scale(0.95)"><path d="M0 0C-7-8-10-12-10-17a10 10 0 0 1 20 0C10-12 7-8 0 0z" class="n"/><circle cy="-17" r="3.8" fill="#fff"/></g></svg>',NAV_COPY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/></svg>';
function navBox(titel,loc,dist,amaps,gmaps){const apple=IS_IOS,zwei=(u,n)=>'<a href="'+u+'" target="_blank" rel="noopener">'+NAV_IC.pin+n+'</a>';
  return'<a class="kalbtn" href="'+(apple?amaps:gmaps)+'" target="_blank" rel="noopener" aria-label="'+esc(titel)+' in '+(apple?"Apple Karten":"Google Maps")+' öffnen"><span class="mt">'+NAV_MAP+'</span><span class="nt"><b>'+esc(titel)+'</b><small>'+[loc?esc(loc):"",dist].filter(Boolean).join('<br>')+'</small></span><span class="rund"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M12.5 6l6 6-6 6"/></svg></span></a>'+
    '<div class="kl">'+(apple?zwei(gmaps,"Google Maps"):ANDROID?"":zwei(amaps,"Apple Karten"))+'<button type="button" data-copyaddr="'+esc(loc||titel.replace("Route nach ",""))+'">'+NAV_COPY+'<span>Adresse kopieren</span></button></div>'}
// Statusbanner über den Anmelde-Knöpfen: sagt auf einen Blick, ob man sich noch anmelden kann
const ST_IC={
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12.5l2.7 2.7L16 9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5.2l3.2 1.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6.6 6.6l10.8 10.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'};
function statusBanner(r){
  const rd=r.rc?daysTo(r.rc):null,od=r.ro?daysTo(r.ro):null,tag=k=>k<=0?"heute":k===1?"morgen":"in "+k+" Tagen";
  let c,ic,t,s;
  if(r.soldout){c="full";ic="stop";t="Ausgebucht";s="Alle Startplätze sind vergeben."}
  else if(r.soldPart&&!(r.rc&&rd<0)){c="hot";ic="stop";t="Teilweise ausgebucht";s=esc(r.soldPart)}
  else if(r.rc&&rd<0){c="plain";ic="stop";t="Meldeschluss vorbei";s="Letzter Tag war "+longDate(r.rc)+". "+(r.late?"Nachmeldung: "+esc(r.late):"Ob eine Nachmeldung geht, steht beim Veranstalter.")}
  else if(od!==null&&od>0){c=od<=14?"hot":"open";ic="clock";t="Anmeldung öffnet "+tag(od);s="Start der Anmeldung: "+longDate(r.ro)}
  else if(r.rc){c=rd<=7?"hot":"ok";ic=rd<=7?"clock":"ok";t=rd<=7?"Meldeschluss "+tag(rd):"Anmeldung offen";s=(rd<=7?"Letzter Tag: ":"Bis ")+longDate(r.rc)+(rd>7?" · noch "+rd+" Tage":"")}
  else if(r.ro){c="ok";ic="ok";t="Anmeldung offen";s="Einen Meldeschluss nennt der Veranstalter bisher nicht."}
  else if(!r.ok){c="open";ic="clock";t="Termin noch nicht bestätigt";s=(r.prev?"Das Datum ist nach dem Vorjahr geschätzt.":"Das Datum stammt aus einem Laufkalender, der Veranstalter hat es noch nicht bestätigt.")+" Anmeldung und Preise stehen noch nicht fest."}
  else return"";
  return'<div class="status s-'+c+'" role="status">'+ST_IC[ic]+'<div><b>'+t+'</b><span>'+s+'</span></div></div>'}
// Startgeld: steht der Text klar als „Strecke … Betrag €“, wird er zur Liste; sonst bleibt er Text
function priceList(txt){if(!txt)return"";
  const parts=[];
  for(const g of txt.split(/\s*[;·]\s*/)){const items=g.split(/,\s+(?=[0-9A-ZÄÖÜ])/).map(s=>s.trim()).filter(Boolean),late=/^Nachmeldung/i.test(items[0]||"");
    items.forEach((s,i)=>parts.push(late&&i>0&&!/^Nachmeldung/i.test(s)?"Nachmeldung "+s:s))}   // „Nachmeldung A 17 €, B 10 €“: auch B ist Nachmeldung
  if(parts.length<2)return"";
  const re=/(\+?\d{1,4}(?:[.,]\d{1,2})?)\s?(?:€|Euro)/g,rows=[];
  for(const p of parts){const m=[...p.matchAll(re)];if(m.length!==1)return"";
    const label=p.replace(m[0][0],"").replace(/\s*\bje\b\s*$/i,"").replace(/^[\s:–-]+|[\s:–-]+$/g,"");
    rows.push([label||"Startgeld",m[0][1]+" €"])}
  return'<ul class="prices">'+rows.map(x=>'<li'+(/^Nachmeldung/i.test(x[0])?' class="late"':"")+'><span>'+esc(x[0])+'</span><b class="pv">'+esc(x[1])+'</b></li>').join("")+'</ul>'}
function kvRows(rows){const have=rows.filter(x=>x[1]);return have.length?'<dl class="kv">'+have.map(x=>'<dt>'+x[0]+'</dt><dd>'+x[1]+'</dd>').join("")+'</dl>':""}

// Detailseite
let lastFocus=null,curId=null,animNext=true;
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function riseIn(el){if(RM)return;[...el.children].slice(0,14).forEach((c,i)=>{c.classList.add('rise');c.style.setProperty('--i',i)})}
function countUp(el,to){if(RM||!el||to<2)return;const t0=performance.now(),d=650;const f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/d)),v=Math.round(to*(1-Math.pow(1-p,3)));el.firstChild.nodeValue=String(v);if(p<1)requestAnimationFrame(f)};el.firstChild.nodeValue='0';requestAnimationFrame(f)}
function openDetail(id){const r=R.find(x=>x.id===id);if(!r)return;if($("detail").hidden)lastFocus=document.activeElement;curId=id;
  const fav=state.favs.includes(r.id),reg=state.reg.includes(r.id),days=daysTo(r.d),ri=regInfo(r),loc=(r.sp||r.o),det=calDetails(r);
  const legs=r.k.map((k,i)=>{const h=r.hm&&r.hm[i];return'<div class="leg'+(r.t==="trail"?" trail":"")+'"><span>'+esc(lab(k))+'</span>'+(h?'<span class="bar2" style="max-width:'+Math.max(12,Math.min(160,h/20))+'px"></span><span>'+h.toLocaleString("de-DE")+' Hm</span>':"")+'</div>'}).join("");
  const when=longDate(r.d)+(r.e?" bis "+longDate(r.e):"");
  const tile=(label,v,sub)=>'<div class="stat"><span class="lbl">'+label+'</span><span class="v'+(v?"":" dim")+'">'+(v||"offen")+'</span>'+(sub?'<span class="s">'+sub+'</span>':"")+'</div>';
  const kmNum=k=>k==="HM"?21.1:k==="M"?42.2:/^[\d,]+$/.test(k)?parseFloat(k.replace(",",".")):-1,kmTop=r.k.reduce((x,k)=>x==null||kmNum(k)>kmNum(x)?k:x,null),kmMax=kmTop==null?"":lab(kmTop);
  const tiles=tile("Strecken",r.k.length===1?esc(lab(r.k[0])):r.k.length?r.k.length+" Strecken":"",r.k.length>1?"bis "+esc(kmMax):"")+
    (r.t==="trail"?tile("Höhenmeter",r.hmMax?"bis "+r.hmMax.toLocaleString("de-DE"):"",r.hmMax?"Hm":""):tile("Startzeit",r.st?abSt(r)+esc(r.st):"",r.st?(r.prevF.has("st")?"Uhr · Vorjahr":"Uhr"):""))+
    tile("Startgeld",r.price?priceTxt(r.price):(r.fee?"siehe unten":""),r.price&&r.price.prev?"Vorjahrespreis":"")+
    tile("Anmeldung",ri?ri.s:"",ri&&ri.c==="hot"?ri.t:"");
  // Anmeldung & Kosten
  const plist=priceList(r.fee);
  const regRows=[["Anmeldung",ri&&(r.ro||ri.c==="full"||ri.c==="plain")?esc(ri.t):""],["Anmeldestart",r.ro?fmt(r.ro):""],["Meldeschluss",r.rc?fmt(r.rc):""],["Startgeld",plist?"":V(r,"fee")],
    ["Teilnehmer&shy;limit",V(r,"limit")+(r.soldout?' <span class="pill full">ausgebucht</span>':"")],["Im Startgeld",r.incl?esc(r.incl):""],["Nachmeldung",r.late?esc(r.late):""]];
  const regMiss=[];if(!r.fee&&!r.na.has("fee"))regMiss.push("Startgeld");if(!r.rc&&!r.na.has("rc"))regMiss.push("Meldeschluss");if(!r.ro&&!r.rc&&!r.na.has("ro"))regMiss.push("Anmeldestart");if(!r.limit&&!r.na.has("limit"))regMiss.push("Teilnehmerlimit");
  // Am Lauftag
  const dayMain=[["Startzeit",r.st?'<span class="bigv">'+abSt(r)+esc(r.st)+' Uhr</span>'+(r.prevF.has("st")?' <span class="vj">Vorjahr</span>':""):V(r,"st"," Uhr")],["Start&shy;unterlagen",V(r,"pick")],["Anreise &amp; Parken",V(r,"park")],["Umkleide &amp; Duschen",r.showers?esc(r.showers):""]];
  const dayMore=[["Start/Ziel",V(r,"sp")],["Verpflegung",V(r,"aid")],["Vor Ort",r.extras?esc(r.extras):""]];
  const dayHtml=kvRows(dayMain)+(dayMore.some(x=>x[1])?'<details class="more"'+(dayMain.some(x=>x[1])?"":" open")+'><summary>Mehr zum Lauftag</summary>'+kvRows(dayMore)+'</details>':"");
  const dayMiss=[];[["st","Startzeit"],["pick","Startunterlagen"],["park","Parken"],["aid","Verpflegung"]].forEach(([k,l])=>{if(!r[k]&&!r.na.has(k))dayMiss.push(l)});
  const nz=navZiel(r),zl=nz?encodeURIComponent(nz):r.la+","+r.lo,gmaps="https://www.google.com/maps/dir/?api=1&destination="+zl,amaps="https://maps.apple.com/?daddr="+zl+(nz?"":"&q="+encodeURIComponent(r.n));
  $("detail").innerHTML='<div class="in">'+
   '<div class="dhero '+r.t+'"><div class="htools"><button class="rb" type="button" data-close aria-label="Zurück">'+IC.back+'</button><div class="grp">'+
     '<button class="rb" type="button" data-share="'+r.id+'" aria-label="Lauf teilen">'+IC.share+'</button>'+
     '<button class="rb heart" type="button" data-id="'+r.id+'" aria-pressed="'+fav+'" aria-label="'+(fav?"Aus Meine Läufe entfernen":"Merken")+'">'+HEART+'</button></div></div>'+
     '<div class="top">'+leafHTML(r)+'<div class="tt"><span class="kick">'+(r.t==="trail"?"Trail":"Straße")+' · '+esc(r.o)+(r.at?', Österreich':"")+'</span><h2 id="d-title">'+esc(r.n)+'</h2><span class="when">'+when+'</span></div></div>'+
     '<div class="pills">'+(r.ok?'<span class="pill ok">Termin bestätigt</span>':'<span class="pill open">Termin offen'+(r.prev?' · Vorjahr '+fmt(r.prev):'')+'</span>')+
     (reg?'<span class="pill reg">Angemeldet ✓</span>':"")+'<span class="hchip">'+(days<=0?"Heute":(days===1?"morgen":"noch <b>"+days+"</b> Tage"))+'</span>'+(r.dist==null?"":'<span class="hchip"><b>'+r.dist+'</b> km'+(fahrtMin(r)?' · '+fahrtTxt(r)+' Fahrt':' entfernt')+'</span>')+'</div></div>'+
   '<div class="regbar'+(r.ua||r.u?"":" solo")+'" role="group" aria-label="Anmeldung">'+statusBanner(r)+
     (r.ua||r.u?'<a class="cta" href="'+esc(r.ua||r.u)+'" target="_blank" rel="noopener" data-goreg="'+r.id+'">'+linkText(r)+' '+IC.ext.replace('<svg','<svg width="16" height="16"')+'</a>':"")+
     '<button type="button" class="regbtn" data-reg="'+r.id+'" aria-pressed="'+reg+'">'+(reg?"✓ Angemeldet":"Ich bin angemeldet")+'</button>'+
     '<span class="reghint">Schon angemeldet? Hake es hier ab, dann steht der Lauf unter „Meine Läufe“.</span></div>'+
   '<div class="stats">'+tiles+'</div>'+
   (r.gz?'<section class="box gzbox"><h3>Guter Zweck</h3><div>'+esc(r.gz)+'.</div><span class="gzsrc">Laut Veranstalter</span></section>':"")+
   '<section class="box"><h3>'+IC.route+'Strecke</h3>'+(r.course?'<div>'+esc(r.course)+'</div>':"")+(r.cutoff?'<div><b>Zeitlimit:</b> '+esc(r.cutoff)+'</div>':"")+'<div class="legs">'+legs+'</div>'+profileSVG(r)+
     (r.gpx?'<div class="btns"><a class="btn" href="'+esc(r.gpx)+'" target="_blank" rel="noopener">GPX-Track '+IC.ext+'</a></div>':"")+'</section>'+
   '<section class="box"><h3>'+IC.euro+'Anmeldung &amp; Kosten'+flagBtn(r.id,"Kosten oder Fristen falsch")+'</h3>'+(plist?plist+(r.prevF.has("fee")?'<span class="vj">Vorjahr</span>':""):"")+kvRows(regRows)+missLine(regMiss,r.id)+'</section>'+
   '<section class="box"><h3>'+IC.flag+'Am Lauftag'+flagBtn(r.id,"Lauftag-Infos falsch")+'</h3>'+dayHtml+missLine(dayMiss,r.id)+'</section>'+
   '<section class="box"><h3>'+IC.car+'Anfahrt</h3>'+
     navBox(navGenau(r)?"Route zum Start":"Route nach "+r.o,loc===r.o?"":loc,r.dist==null?"":r.dist+' km Luftlinie ab '+esc(state.home.name.replace(/^\d{4,5}\s/,""))+(fahrtMin(r)?', mit dem Auto '+fahrtTxt(r)+' (geschätzt)':''),amaps,gmaps)+'</section>'+
   '<section class="box" id="wx"><h3>'+IC.sun+'Wetter in '+esc(r.o)+'</h3><div id="wxbody" class="na">Vorhersage wird geladen …</div>'+
     '<div class="btns"><a class="btn" href="https://www.meteoblue.com/de/wetter/woche/'+r.la.toFixed(3)+'N'+r.lo.toFixed(3)+'E" target="_blank" rel="noopener">Wetter öffnen '+IC.ext+'</a></div></section>'+
   waiverBox(r)+gearBox(r)+
   '<section class="box"><h3>'+IC.cal+'In den Kalender</h3>'+(KAL?'<button type="button" class="kalbtn'+(state.kal[r.id]?" an":"")+'" data-kal="'+esc(r.id)+'">'+kalKnopf(r)+'</button>':'<div class="btns">'+(ANDROID?"":'<a class="btn" href="'+ICS_DIR+encodeURIComponent(r.id)+'.ics">Apple Kalender (iPhone), mit Erinnerungen</a>')+'<a class="btn" href="'+esc(gcal(r.n,r.d,r.e,det,loc,r.st))+'" target="_blank" rel="noopener">Google '+IC.ext+'</a><a class="btn" href="'+esc(ocal(r.n,r.d,r.e,det,loc))+'" target="_blank" rel="noopener">Outlook '+IC.ext+'</a>'+
     (r.rc&&daysTo(r.rc)>=0?'<a class="btn" href="'+esc(gcal("Meldeschluss: "+r.n,r.rc,null,"Letzter Tag zur Anmeldung für "+r.n+" am "+fmt(r.d)+(r.u?" · "+r.u:""),""))+'" target="_blank" rel="noopener">Meldeschluss (Google) '+IC.ext+'</a>':"")+'</div><span class="src">'+(ANDROID?"Race Hunt erinnert dich auch per Mitteilung: bei gemerkten Läufen an Anmeldestart und Meldeschluss, bei angemeldeten am Vorabend (Einstellungen → Mitteilungen).":"Die Apple-Datei enthält Lauftag, Meldeschluss und Anmeldestart, soweit sie noch kommen, mit Erinnerungen: Lauftag eine Woche und einen Tag vorher, Meldeschluss 7, 3 und 1 Tag vorher.")+'</span>')+'</section>'+
   ((r.info||r.note)?'<section class="box"><h3>'+IC.info+'Gut zu wissen</h3>'+(r.info?'<div>'+esc(r.info)+'</div>':"")+(r.note?'<div>'+esc(r.note)+'</div>':"")+'</section>':"")+
   '<span class="src">'+(r.u?'Infos: <a href="'+esc(r.u)+'" target="_blank" rel="noopener">'+esc(host(r.u))+'</a>':"")+(r.src?(r.u?' · ':'')+'Termin-Quelle: '+esc(host(r.src)):"")+(r.checked?' · geprüft am '+fmt(r.checked):"")+'. Angaben ohne Gewähr.</span>'+
   '<button type="button" class="reportbig" data-report="'+r.id+'">'+IC.flag+'Stimmt etwas nicht? Melden</button><span class="src rnote">Dauert eine halbe Minute und hilft allen Läufern.</span>'+
  '</div>';
  $("detail").hidden=false;$("detail").scrollTop=0;loadWeather(r,days);document.body.classList.add("locked");$("detail").querySelector("[data-close]").focus({preventScroll:true,focusVisible:false})}
// Detailseite schließen: kurz zur Seite wegschieben (nur wenn Bewegung erlaubt), dann ausblenden
const MOTION=!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
function closeDetail(sofort){const d=$("detail");if(d.hidden||d.classList.contains("leaving"))return;
  const finish=()=>{d.classList.remove("leaving");d.hidden=true;curId=null;document.body.classList.remove("locked");render();
    const b=lastFocus&&lastFocus.dataset&&lastFocus.dataset.open?document.querySelector('[data-open="'+lastFocus.dataset.open+'"]'):null;if(b)b.focus({preventScroll:true})};
  if(!MOTION||sofort===true){finish();return}
  d.classList.add("leaving");let done=false;const go=()=>{if(!done){done=true;finish()}};
  d.addEventListener("animationend",go,{once:true});setTimeout(go,320)}
function toggleFav(id){const i=state.favs.indexOf(id);if(i<0)state.favs.push(id);else{state.favs.splice(i,1);state.reg=state.reg.filter(x=>x!==id)}save();if(i<0)pushFragen()}
// Mitteilungen (nur iPhone-App): bei gemerkten Läufen Anmeldestart und Meldeschluss, bei angemeldeten der Vorabend; geplant wird nur auf dem Gerät
const PUSH_INFO="Race Hunt erinnert dich bei gemerkten Läufen an den Anmeldestart und den Meldeschluss (so viele Tage vorher wie oben eingestellt, mindestens 3, und am letzten Tag) und am Vorabend deiner angemeldeten Läufe. Die Erinnerungen werden nur auf deinem "+GERAET+" geplant.";
const PUSH_AUS="Mitteilungen sind für Race Hunt ausgeschaltet. Du kannst sie in den "+(ANDROID?"Einstellungen deines Handys unter Apps → Race Hunt → Benachrichtigungen":"iPhone-Einstellungen unter Race Hunt → Mitteilungen")+" erlauben.";
function pushId(k){let h=7;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))|0;return(h>>>0)%2147483646+1}
function pushPlan(){const out=[],lim=Date.now()+60000,days=Math.max(3,+state.remind||0);
  const at=(iso,h,minus)=>{const d=dt(iso);d.setDate(d.getDate()-(minus||0));d.setHours(h,0,0,0);return d};
  R.forEach(r=>{if(!state.favs.includes(r.id))return;const reg=state.reg.includes(r.id);
    if(!reg&&r.ro)out.push({r,k:"ro",when:at(r.ro,9),title:"Anmeldung offen",body:r.n+": Ab heute kannst du dich anmelden."});
    if(!reg&&r.rc){out.push({r,k:"rc"+days,when:at(r.rc,18,days),title:"Meldeschluss in "+days+" Tagen",body:r.n+": Letzter Tag zur Anmeldung ist "+longDate(r.rc)+"."});
      out.push({r,k:"rc0",when:at(r.rc,9),title:"Heute ist Meldeschluss",body:r.n+": Heute ist der letzte Tag zur Anmeldung."})}
    if(reg&&r.ok)out.push({r,k:"eve",when:at(r.d,18,1),title:"Morgen: "+r.n,body:(r.st?"Start "+(abSt(r)||"um ")+r.st+" Uhr":"Startzeit siehe App")+" in "+r.o+". Wetter und Packliste findest du in Race Hunt."})});
  return out.filter(x=>x.when.getTime()>lim).sort((a,b)=>a.when-b.when).slice(0,60)}
var pushT=0,pushOpen=null;
function planePush(){if(!PL("LocalNotifications"))return;clearTimeout(pushT);pushT=setTimeout(pushJetzt,800)}
async function pushJetzt(){const N=PL("LocalNotifications");if(!N||!R.length)return;
  try{const pend=await N.getPending();if(pend&&pend.notifications&&pend.notifications.length)await N.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
    const p=await N.checkPermissions();if(p.display!=="granted"||state.push===false)return;
    const list=pushPlan().map(x=>({id:pushId(x.r.id+"|"+x.k),title:x.title,body:x.body,schedule:{at:x.when,allowWhileIdle:true},isExactNotification:false,extra:{id:x.r.id}}));
    if(list.length)await N.schedule({notifications:list})}catch(e){}}
async function pushWeg(){const N=PL("LocalNotifications");if(!N)return;try{const pend=await N.getPending();if(pend&&pend.notifications&&pend.notifications.length)await N.cancel({notifications:pend.notifications.map(n=>({id:n.id}))})}catch(e){}}
// Beim ersten Merken oder Anmelden fragt das iPhone einmal, ob Race Hunt Mitteilungen schicken darf
async function pushFragen(){const N=PL("LocalNotifications");if(!N||typeof state.push==="boolean")return;
  try{let p=await N.checkPermissions();if(p.display!=="granted"&&p.display!=="denied")p=await N.requestPermissions();state.push=p.display==="granted";save()}catch(e){}}
async function syncPush(){const g=$("pushgrp"),N=PL("LocalNotifications");if(!g)return;if(!N){g.hidden=true;return}g.hidden=false;
  let p={};try{p=await N.checkPermissions()}catch(e){}const on=state.push!==false&&p.display==="granted";
  document.querySelectorAll("[data-push]").forEach(b=>b.setAttribute("aria-checked",(b.dataset.push==="1")===on));
  $("pushinfo").textContent=p.display==="denied"?PUSH_AUS:PUSH_INFO}
if(PL("LocalNotifications"))try{PL("LocalNotifications").addListener("localNotificationActionPerformed",ev=>{const id=ev&&ev.notification&&ev.notification.extra&&ev.notification.extra.id;
  if(!id)return;if(R.some(r=>r.id===id))openDetail(id);else pushOpen=id})}catch(e){}
function syncHeart(b,id){const on=state.favs.includes(id);b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"Aus Meine Läufe entfernen":"Merken")}
$("detail").addEventListener("click",e=>{if(e.target.closest("[data-close]")){closeDetail();return}
  const sh=e.target.closest("[data-share]");if(sh){shareRace(sh.dataset.share);return}  const ca=e.target.closest("[data-copyaddr]");if(ca){const ct=ca.querySelector("span")||ca,txt=ct.textContent;
    (navigator.clipboard?navigator.clipboard.writeText(ca.dataset.copyaddr):Promise.reject()).then(()=>{ct.textContent="Kopiert ✓"}).catch(()=>{ct.textContent="Nicht möglich, bitte markieren und kopieren"}).finally(()=>setTimeout(()=>{ct.textContent=txt},2000));return}
  const rp=e.target.closest("[data-report]");if(rp){openReport(rp.dataset.report,rp.dataset.kind);return}
  const rg=e.target.closest("[data-reg]");if(rg){const id=rg.dataset.reg,i=state.reg.indexOf(id);
    if(i<0){state.reg.push(id);if(!state.favs.includes(id))state.favs.push(id)}else state.reg.splice(i,1);save();if(i<0)pushFragen();
    const on=state.reg.includes(id);rg.setAttribute("aria-pressed",on);rg.textContent=on?"✓ Angemeldet":"Ich bin angemeldet";
    toast(on?"Als angemeldet markiert ✓":"Anmeldung wieder entfernt");
    const h=$("detail").querySelector(".heart");if(h)syncHeart(h,id);return}
  const b=e.target.closest(".heart");if(b){const id=b.dataset.id;toggleFav(id);syncHeart(b,id);toast(state.favs.includes(id)?"Gemerkt · steht unter „Meine Läufe“":"Aus „Meine Läufe“ entfernt");
    const rg2=$("detail").querySelector("[data-reg]");if(rg2&&!state.reg.includes(id)){rg2.setAttribute("aria-pressed","false");rg2.textContent="Ich bin angemeldet"}}});
$("detail").addEventListener("change",e=>{const c=e.target.closest("[data-pack]");if(!c)return;const id=c.dataset.pack,i=+c.value;
  state.packed=state.packed||{};const a=state.packed[id]||(state.packed[id]=[]),k=a.indexOf(i);c.checked?(k<0&&a.push(i)):(k>=0&&a.splice(k,1));save();
  const r=R.find(x=>x.id===id);if($("packcount")&&r)$("packcount").textContent=a.length+" von "+r.gear.length+" eingepackt"});

// Bottom-Sheets (Standort, Teilen)
let sheetFocus=null;
function openSheet(id){sheetFocus=document.activeElement;$("backdrop").hidden=false;$(id).hidden=false;document.body.classList.add("locked");const f=$(id).querySelector("input,button,a");if(f)f.focus()}
// Erster Start: das Standort-Fenster als Begrüßung („Wo läufst du?“), danach nie wieder von selbst
function openWelcome(){$("locsheet").classList.add("welcome");$("loc-h").textContent="Wo läufst du?";$("loc-done").textContent="Läufe anzeigen";
  openSheet("locsheet");$("backdrop").hidden=true;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}
function endWelcome(){const s=$("locsheet");if(!s.classList.contains("welcome"))return;
  s.classList.remove("welcome");$("loc-h").textContent="Startpunkt ändern";$("loc-done").textContent="Fertig";state.onboarded=true;save()}
// Fenster am Strich oder oben nach unten wischen schließt sie (nicht im Begrüßungsbildschirm)
document.querySelectorAll(".bsheet").forEach(sh=>{let y0=null,x0=0,dy=0,t0=0,drag=false;
  sh.addEventListener("touchstart",e=>{y0=null;if(e.touches.length!==1||sh.classList.contains("welcome"))return;
    if(!e.target.closest(".grip,h2"))return;   // gezogen wird nur am Strich oder an der Überschrift
    const t=e.touches[0];y0=t.clientY;x0=t.clientX;dy=0;t0=Date.now();drag=false},{passive:true});
  sh.addEventListener("touchmove",e=>{if(y0===null)return;const t=e.touches[0];dy=t.clientY-y0;
    if(!drag){if(dy>8&&dy>Math.abs(t.clientX-x0))drag=true;else if(Math.abs(t.clientX-x0)>12){y0=null;return}}
    if(drag){if(dy<0)dy=0;sh.style.animation="none";sh.style.transition="none";sh.style.transform="translateY("+dy+"px)";e.preventDefault()}},{passive:false});
  sh.addEventListener("touchend",()=>{if(y0===null)return;y0=null;if(!drag)return;drag=false;
    const schnell=dy/Math.max(1,Date.now()-t0)>0.6;sh.style.transition="transform .18s ease";
    if(dy>110||schnell){sh.style.transform="translateY(100%)";setTimeout(closeSheets,170)}else sh.style.transform=""});
  sh.addEventListener("touchcancel",()=>{y0=null;drag=false;sh.style.transform=""})});
function closeSheets(){if(!$("locsheet").hidden)commitStart();document.querySelectorAll(".bsheet").forEach(s=>{s.style.animation="";s.style.transform="";s.style.transition=""});endWelcome();const ni=document.querySelector(".nav .in");if(ni)ni.dataset.i=["road","trail","fav"].indexOf(state.tab);["locsheet","sharesheet","setsheet","asksheet","legalsheet","bellsheet","datasheet","fsheet"].forEach(i=>$(i).hidden=true);$("backdrop").hidden=true;if($("detail").hidden&&$("report").hidden)document.body.classList.remove("locked");if(sheetFocus&&sheetFocus.focus)sheetFocus.focus()}
$("backdrop").addEventListener("click",()=>{if(!$("locsheet").hidden&&!commitStart())return;closeSheets()});
$("loc").addEventListener("click",()=>{$("startinfo").classList.remove("err");$("startinfo").textContent="";if(state.onboarded||homeShown)showHome();openSheet("locsheet")});
// Getippte, aber nicht aus der Liste gewählte PLZ/Ort gilt beim Schließen: der erste Vorschlag wird genommen
function commitStart(){const f=$("start"),v=f.value.trim();if(!v||f.parentElement.classList.contains("gesetzt"))return true;
  const h=hits.length?hits:find(v);if(h[0]){choose(h[0]);return true}
  $("startinfo").classList.add("err");$("startinfo").textContent="Kein Ort gefunden. Versuch es mit einer Postleitzahl.";return false}
$("loc-done").addEventListener("click",()=>{if(commitStart())closeSheets()});
// Einstellungen: Darstellung Automatisch / Hell / Dunkel (auf dem Gerät gespeichert)
const HOST_THEME=document.documentElement.getAttribute("data-theme");
function applyTheme(){const t=state.theme||"auto",el=document.documentElement;
  if(t==="auto"){if(HOST_THEME)el.setAttribute("data-theme",HOST_THEME);else el.removeAttribute("data-theme")}else el.setAttribute("data-theme",t);
  document.querySelectorAll("[data-theme-set]").forEach(b=>b.setAttribute("aria-checked",b.dataset.themeSet===t))}
$("gear").addEventListener("click",()=>{syncRemind();syncStart();$("dist-sum").textContent=distSum();document.querySelector(".nav .in").dataset.i=3;$("set-stand").textContent=$("stand").textContent+"Die Läufe werden jede Nacht geprüft. App-Version "+APP_VERSION+".";openSheet("setsheet");const c=$("setsheet").querySelector('[aria-checked="true"]');if(c)c.focus()});
$("setsheet").addEventListener("click",e=>{const b=e.target.closest("[data-theme-set]");if(b){state.theme=b.dataset.themeSet;save();applyTheme()}
  const rb=e.target.closest("[data-remind]");if(rb){state.remind=+rb.dataset.remind;save();syncRemind();render()}});
$("remind").addEventListener("click",e=>{const o=e.target.closest("[data-open]");if(o)openDetail(o.dataset.open)});
$("bell").addEventListener("click",()=>{const its=remindItems();state.seen={};its.forEach(x=>{state.seen[x.r.id+"|"+x.t]=urg(x.k)});save();
  $("bell-n").hidden=true;$("bell").classList.remove("wig");
  $("bl-t").innerHTML=its.map(x=>'<button type="button" class="soonrow" data-open="'+x.r.id+'"><span>'+x.t+': <b>'+esc(x.r.n)+'</b></span><span class="'+urg(x.k)+'">'+whenTxt(x.k)+'</span></button>').join("");openSheet("bellsheet")});
$("bl-t").addEventListener("click",e=>{const o=e.target.closest("[data-open]");if(o){closeSheets();openDetail(o.dataset.open)}});
$("bl-done").addEventListener("click",closeSheets);
$("sbtn").addEventListener("click",()=>{$("field").hidden=false;$("q").focus()});
$("q").addEventListener("blur",()=>setTimeout(()=>{if(!$("q").value.trim())$("field").hidden=true},250));
$("set-done").addEventListener("click",closeSheets);
$("gear").addEventListener("click",syncPush);
$("setsheet").addEventListener("click",async e=>{const b=e.target.closest("[data-push]");if(!b)return;const N=PL("LocalNotifications");if(!N)return;
  if(b.dataset.push==="1"){let p={};try{p=await N.checkPermissions();if(p.display!=="granted"&&p.display!=="denied")p=await N.requestPermissions()}catch(err){}state.push=p.display==="granted"}
  else state.push=false;save();syncPush()});
if(ANDROID)document.documentElement.dataset.android="";
if(ANDROID&&$("pu-l"))$("pu-l").textContent="Mitteilungen aufs Handy";
if(NATIVE&&$("rm-src"))$("rm-src").textContent="Oben in der App steht „Bald dran“, wenn bei gemerkten Läufen der Anmeldestart oder der Meldeschluss in so vielen Tagen naht, und eine Woche vor dem Lauf.";
// Platzhalter: Punkte, die noch nicht fertig sind, und die Rechtstexte (Inhalt folgt vor dem öffentlichen Start)
$("setsheet").addEventListener("click",e=>{
  const s=e.target.closest("[data-soon]");if(s){toast(s.dataset.soon+" kommt bald");return}
  const l=e.target.closest("[data-legal]");if(l){$("lg-h").textContent=l.dataset.legal;$("lg-t").innerHTML=LEGAL[l.dataset.legal]||"";$("setsheet").hidden=true;$("legalsheet").hidden=false;$("legalsheet").scrollTop=0;$("lg-done").focus()}});
$("lg-done").addEventListener("click",()=>{$("legalsheet").hidden=true;$("setsheet").hidden=false});
$("set-loc").addEventListener("click",()=>{$("setsheet").hidden=true;$("locsheet").hidden=false;$("start").focus()});
// Meine Distanzen: die Streckenwahl liegt im Startpunkt-Fenster und bleibt auf dem Gerät gespeichert
function distSum(){const n={"5":"5 km","10":"10 km",hm:"HM",m:"M",ultra:"Ultra",o:"Andere"};return state.dists.length?DORDER.filter(k=>state.dists.includes(k)).map(k=>n[k]||k).join(", "):"Alle"}
$("set-dist").addEventListener("click",()=>{$("setsheet").hidden=true;$("locsheet").hidden=false;$("dchips").scrollIntoView({block:"center"})});
// Startseite beim Öffnen
function syncStart(){document.querySelectorAll("[data-start]").forEach(b=>b.setAttribute("aria-checked",b.dataset.start===(["road","trail","fav"].includes(state.start)?state.start:"start")))}
$("setsheet").addEventListener("click",e=>{const b=e.target.closest("[data-start]");if(b){state.start=b.dataset.start;save();syncStart()}});
// Sichern und Wiederherstellen: ein Code zum Aufbewahren (iPhone-App-Fenster können keine Dateien speichern)
const BACKUP_KEYS=["favs","reg","packed","home","radius","dists","theme","remind","start","view"];
function backupCode(){const o={};BACKUP_KEYS.forEach(k=>{if(state[k]!==undefined)o[k]=state[k]});return"PH1:"+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function restoreCode(c){let o;try{c=c.trim();if(!c.startsWith("PH1:"))throw 0;o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))))}catch(e){return"Der Code ist nicht gültig. Kopiere ihn vollständig, er beginnt mit PH1:."}
  const ids=a=>Array.isArray(a)?a.filter(x=>typeof x==="string"&&R.some(r=>r.id===x)):[];
  if(o.favs)state.favs=ids(o.favs);if(o.reg)state.reg=ids(o.reg).filter(x=>state.favs.includes(x));
  if(o.packed&&typeof o.packed==="object")state.packed=o.packed;
  if(o.home&&typeof o.home.lat==="number"&&typeof o.home.lon==="number"&&typeof o.home.name==="string")state.home={name:o.home.name,lat:o.home.lat,lon:o.home.lon};
  if([20,30,50,75,100,150,200].includes(+o.radius)||(+o.radius>=10&&+o.radius<=200))state.radius=+o.radius;
  if(Array.isArray(o.dists))state.dists=o.dists.filter(k=>DORDER.includes(k));
  if(["auto","light","dark"].includes(o.theme))state.theme=o.theme;
  if([0,3,7,14].includes(+o.remind))state.remind=+o.remind;
  if(["start","last","road","trail","fav"].includes(o.start))state.start=o.start;
  heil();save();applyTheme();syncRemind();syncStart();render();return"Wiederhergestellt: "+state.favs.length+" gemerkte Läufe, davon "+state.reg.length+" angemeldet."}
$("set-backup").addEventListener("click",()=>{$("da-code").value=backupCode();$("da-in").value="";$("da-msg").textContent="";$("setsheet").hidden=true;$("datasheet").hidden=false;$("da-done").focus()});
$("da-copy").addEventListener("click",async()=>{const t=$("da-code");try{await navigator.clipboard.writeText(t.value);$("da-msg").textContent="Kopiert ✓ Jetzt in einer Notiz ablegen."}catch(err){t.focus();t.select();$("da-msg").textContent="Code markiert – jetzt kopieren (lange tippen)."}});
$("da-restore").addEventListener("click",()=>{const v=$("da-in").value;$("da-msg").textContent=v.trim()?restoreCode(v):"Füge zuerst den Code ein."});
$("da-done").addEventListener("click",()=>{$("datasheet").hidden=true;$("setsheet").hidden=false});
// Alles zurücksetzen: zweimal tippen
let resetArmed=0;
$("set-reset").addEventListener("click",()=>{const em=$("reset-em");
  if(!resetArmed){resetArmed=setTimeout(()=>{resetArmed=0;em.textContent="löschen"},4000);em.textContent="nochmal tippen";return}
  clearTimeout(resetArmed);try{localStorage.removeItem("strail2")}catch(e){}
  const P=PL("Preferences");Promise.all([P?P.remove({key:"strail2"}).catch(()=>{}):0,pushWeg()]).finally(()=>location.reload())});
// Feedback geben: gleiche Sammelstelle wie die Fehlermeldungen, Art „feedback“
function openFeedback(){const el=$("report");reportFocus=document.activeElement;closeSheets();
  el.innerHTML='<div class="in"><button class="back" type="button" data-rclose>← Zurück</button><h2 id="rp-title" class="rph">Feedback geben</h2>'+
   '<p class="src">Was gefällt dir, was fehlt, was nervt? Schreib einfach los.</p>'+
   '<form id="rform" class="rform" novalidate><label><span class="lbl">Dein Feedback</span><textarea name="text" rows="6" placeholder="z. B. Mir fehlt der Filter für Läufe mit Hund"></textarea></label>'+
   '<p class="src rnote2">Bitte keine persönlichen Daten eintragen (Name, Telefon, E-Mail). Wir brauchen sie nicht.</p>'+
   '<button class="cta" type="submit">Feedback absenden</button><div id="rmsg" class="src" aria-live="polite"></div></form></div>';
  el.dataset.race="";el.dataset.mode="feedback";el.hidden=false;el.scrollTop=0;document.body.classList.add("locked");el.querySelector("[data-rclose]").focus()}
$("set-feedback").addEventListener("click",openFeedback);

// Angemeldet? Nach „Zur Anmeldung“ fragt die App beim Zurückkommen nach
function setReg(id){if(!state.reg.includes(id))state.reg.push(id);if(!state.favs.includes(id))state.favs.push(id);save();pushFragen();toast("Als angemeldet gespeichert ✓");
  const rg=$("detail").querySelector('[data-reg="'+id+'"]');if(rg){rg.setAttribute("aria-pressed","true");rg.textContent="✓ Angemeldet";const h=$("detail").querySelector(".heart");if(h)syncHeart(h,id)}}
document.addEventListener("click",e=>{const a=e.target.closest("[data-goreg]");if(a&&!state.reg.includes(a.dataset.goreg)){state.pendingReg={id:a.dataset.goreg,t:Date.now()};save()}});
function askReg(){const p=state.pendingReg;if(!p||!R.length||!$("asksheet").hidden)return;
  if(Date.now()-p.t<4000)return;
  if(Date.now()-p.t>3*864e5||state.reg.includes(p.id)){state.pendingReg=null;save();return}
  const r=R.find(x=>x.id===p.id);if(!r){state.pendingReg=null;save();return}
  $("asksheet").innerHTML='<div class="in"><div class="grip"></div><h2 id="ask-h">Hast du dich angemeldet?</h2><p class="src"><b>'+esc(r.n)+'</b> · '+longDate(r.d)+'</p>'+
   '<p class="src">Dann landet der Lauf unter „Meine Läufe → Angemeldet“, mit Countdown und Lauftag-Infos.</p>'+
   '<div class="shareopts"><button class="cta" type="button" data-askyes="'+r.id+'">Ja, ich bin angemeldet</button><button class="btn" type="button" data-askno>Noch nicht</button></div>'+
   '<div class="askflag"><span>Haben Datum und Preis gestimmt?</span><button type="button" class="flag" data-askreport="'+r.id+'">'+IC.flag+'Nein, melden</button></div></div>';
  openSheet("asksheet")}
$("asksheet").addEventListener("click",e=>{const y=e.target.closest("[data-askyes]");
  if(y){setReg(y.dataset.askyes);state.pendingReg=null;save();closeSheets();render();return}
  const ar=e.target.closest("[data-askreport]");if(ar){closeSheets();openReport(ar.dataset.askreport,"Kosten oder Fristen falsch");return}
  if(e.target.closest("[data-askno]")){state.pendingReg=null;save();closeSheets()}});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")setTimeout(askReg,400)});
window.addEventListener("focus",()=>setTimeout(askReg,400));

// Teilen: in der iPhone-App das Teilen-Menü des iPhones, sonst System-Teilen des Browsers, sonst WhatsApp oder Text kopieren
async function teileNativ(o){const S=PL("Share");if(!S)return false;try{await S.share(o);return true}catch(e){return /cancel/i.test(String(e&&(e.message||e)))}}
function shareText(r){return r.n+" – "+longDate(r.d)+" in "+r.o+" ("+r.k.map(lab).join(", ")+")."+(r.u?" Infos: "+r.u:"")}
async function shareRace(id){const r=R.find(x=>x.id===id);if(!r)return;const link=APP_URL+"#"+r.id,txt=shareText(r);
  if(await teileNativ({title:r.n,text:txt,url:link,dialogTitle:"Lauf teilen"}))return;
  if(navigator.share){try{await navigator.share({title:r.n,text:txt,url:link});return}catch(e){if(e&&e.name==="AbortError")return}}
  const full=txt+"\nIn der App: "+link;
  $("sharesheet").innerHTML='<div class="in"><div class="grip"></div><h2 id="sh-h">Lauf teilen</h2><p class="src">'+esc(r.n)+' · '+fmt(r.d)+'</p><div class="shareopts">'+
   '<a class="btn" href="https://wa.me/?text='+encodeURIComponent(full)+'" target="_blank" rel="noopener">'+IC.whatsapp+'Per WhatsApp schicken</a>'+
   '<button class="btn" type="button" data-copyshare>'+IC.copy+'Text kopieren</button></div>'+
   '<textarea readonly rows="4" class="copy" id="sharetxt">'+esc(full)+'</textarea><button class="back" type="button" data-shclose>Schließen</button></div>';
  openSheet("sharesheet")}
// App weiterempfehlen (Einstellungen): gleiche Wege wie beim Lauf teilen
async function shareApp(){const txt="Race Hunt: alle Straßen- und Trailläufe in ganz Deutschland und Österreich mit Terminen, Startgeld und Meldeschluss. Kostenlos, ohne Anmeldung.";
  if(await teileNativ({title:"Race Hunt",text:txt,url:APP_URL,dialogTitle:"App weiterempfehlen"}))return;
  if(navigator.share){try{await navigator.share({title:"Race Hunt",text:txt,url:APP_URL});return}catch(e){if(e&&e.name==="AbortError")return}}
  const full=txt+"\n"+APP_URL;$("setsheet").hidden=true;
  $("sharesheet").innerHTML='<div class="in"><div class="grip"></div><h2 id="sh-h">App weiterempfehlen</h2><p class="src">Schick die App an Freunde und Lauftreff.</p><div class="shareopts">'+
   '<a class="btn" href="https://wa.me/?text='+encodeURIComponent(full)+'" target="_blank" rel="noopener">'+IC.whatsapp+'Per WhatsApp schicken</a>'+
   '<button class="btn" type="button" data-copyshare>'+IC.copy+'Text kopieren</button></div>'+
   '<textarea readonly rows="4" class="copy" id="sharetxt">'+esc(full)+'</textarea><button class="back" type="button" data-shclose>Schließen</button></div>';
  openSheet("sharesheet")}
$("set-share").addEventListener("click",shareApp);
$("sharesheet").addEventListener("click",async e=>{if(e.target.closest("[data-shclose]")){closeSheets();return}
  const c=e.target.closest("[data-copyshare]");if(c){const t=$("sharetxt");try{await navigator.clipboard.writeText(t.value);c.innerHTML=IC.copy+"Kopiert ✓"}catch(err){t.focus();t.select();c.innerHTML=IC.copy+"Text markiert – jetzt kopieren"}}});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(!$("backdrop").hidden)closeSheets();else if(!$("report").hidden)closeReport();else closeDetail()});

// Fehler melden / Lauf fehlt – wird an REPORT_URL gesendet; das Sonntags-Update prüft die Meldungen
const KINDS=["Info ergänzen","Termin falsch","Kosten oder Fristen falsch","Link funktioniert nicht","Lauftag-Infos falsch","Lauf findet nicht statt","Sonstiges"];
let reportFocus=null;
function openReport(id,kind){const r=id?R.find(x=>x.id===id):null,el=$("report");reportFocus=document.activeElement;
  el.innerHTML='<div class="in"><button class="back" type="button" data-rclose>← Zurück</button>'+
   '<h2 id="rp-title" class="rph">'+(r?"Fehler melden":"Lauf fehlt? Melden")+'</h2>'+
   (r?'<p class="src">Zu: <b>'+esc(r.n)+'</b> am '+fmt(r.d)+'</p>':'<p class="src">Welcher Lauf fehlt? Je mehr du weißt, desto schneller ist er drin.</p>')+
   '<form id="rform" class="rform" novalidate>'+
   (r?'<label><span class="lbl">Worum geht es?</span><select name="kind">'+KINDS.map(k=>'<option'+(k===(kind||"Termin falsch")?" selected":"")+'>'+k+'</option>').join("")+'</select></label>':
     '<label><span class="lbl">Name des Laufs</span><input name="name" autocomplete="off"></label>'+
     '<label><span class="lbl">Ort</span><input name="place" autocomplete="off"></label>'+
     '<label><span class="lbl">Datum, falls bekannt</span><input name="date" type="date"></label>'+
     '<label><span class="lbl">Link zum Veranstalter</span><input name="link" type="url" placeholder="https://"></label>')+
   '<label><span class="lbl">'+(r?"Was ist richtig?":"Weitere Hinweise")+'</span><textarea name="text" rows="4" placeholder="'+(r?"z. B. 2027 ist der Lauf am 12. Juni, Startgeld 35 €":"z. B. Distanzen, Höhenmeter")+'"></textarea></label>'+
   '<p class="src rnote2">Bitte keine persönlichen Daten eintragen (Name, Telefon, E-Mail). Wir brauchen sie nicht.</p>'+
   '<button class="cta" type="submit">Meldung absenden</button><div id="rmsg" class="src" aria-live="polite"></div></form></div>';
  el.dataset.race=id||"";el.dataset.mode="";el.hidden=false;el.scrollTop=0;document.body.classList.add("locked");el.querySelector("[data-rclose]").focus()}
function closeReport(){$("report").hidden=true;if($("detail").hidden)document.body.classList.remove("locked");if(reportFocus&&reportFocus.focus)reportFocus.focus()}
$("missing").addEventListener("click",()=>openReport(null));
$("report").addEventListener("click",async e=>{if(e.target.closest("[data-rclose]")){closeReport();return}
  const c=e.target.closest("[data-copy]");if(c){const t=$("report").querySelector(".copy");try{await navigator.clipboard.writeText(t.value);c.textContent="Kopiert ✓"}catch(err){t.focus();t.select();c.textContent="Text markiert – jetzt kopieren"}}});
$("report").addEventListener("submit",async e=>{e.preventDefault();const f=e.target,o={};new FormData(f).forEach((v,k)=>{v=String(v).trim();if(v)o[k]=v});
  const id=$("report").dataset.race||null,msg=$("rmsg"),fb=$("report").dataset.mode==="feedback";
  if(fb&&!o.text){msg.textContent="Schreib kurz, was dir einfällt.";return}
  if(!fb&&id&&!o.text){msg.textContent="Schreib kurz dazu, was richtig ist.";return}
  if(!fb&&!id&&!o.name){msg.textContent="Bitte gib mindestens den Namen des Laufs an.";return}
  const r=id?R.find(x=>x.id===id):null,rec=Object.assign({type:fb?"feedback":id?"fehler":"fehlt",race:id,race_name:r?r.n:null,status:"neu",created:new Date().toISOString()},o);
  const btn=f.querySelector("[type=submit]");btn.disabled=true;msg.textContent="Wird gesendet …";
  let ok=false;try{if(REPORT_URL){const res=await fetch(REPORT_URL,{method:"POST",headers:{"Content-Type":"application/json",apikey:REPORT_KEY,Prefer:"return=minimal"},body:JSON.stringify(rec)});ok=res.ok}}catch(err){}
  if(ok){f.innerHTML='<div class="empty"><strong>Danke für deine Meldung!</strong>Sie wird geprüft und eingearbeitet.</div><button class="back" type="button" data-rclose>Schließen</button>'}
  else{const txt="Race-Hunt-Meldung"+(r?" zu "+r.n+" ("+fmt(r.d)+")":" – Lauf fehlt")+": "+Object.values(o).join(" · ");
    msg.innerHTML='Die Meldung konnte nicht direkt gesendet werden. Schick sie uns bitte per E-Mail an <a href="mailto:race-hunt@web.de?subject='+encodeURIComponent("Race-Hunt-Meldung")+'&amp;body='+encodeURIComponent(txt)+'">race-hunt@web.de</a> (antippen öffnet dein Mailprogramm) oder kopier den Text:<textarea readonly rows="3" class="copy">'+esc(txt)+'</textarea><button type="button" class="back" data-copy>Text kopieren</button>';btn.disabled=false}});

// Lauf-Suche
function findRaces(q){const n=norm(q.trim());if(n.length<2)return[];const live=R.filter(r=>dt(r.e||r.d)>=TODAY),a=[],b=[];
  for(const r of live){const nn=norm(r.n),no=norm(r.o);if(nn.startsWith(n)||nn.split(/[\s\-–]+/).some(w=>w.startsWith(n)))a.push(r);else if(nn.includes(n)||no.includes(n))b.push(r)}
  const by=(x,y)=>x.d.localeCompare(y.d);return a.sort(by).concat(b.sort(by)).slice(0,8)}
let qh=[],qs=-1;
function showQ(){const ul=$("qsugg"),v=$("q").value.trim();
  if(v.length<2){ul.hidden=true;$("q").setAttribute("aria-expanded","false");return}
  ul.innerHTML=qh.length?qh.map((r,i)=>'<li role="option" data-i="'+i+'" aria-selected="'+(i===qs)+'"><b>'+esc(r.n)+'</b><span>'+fmt(r.d)+' · '+esc(r.o)+(r.at?' (AT)':"")+' · '+(r.t==="trail"?"Trail":"Straße")+(state.reg.includes(r.id)?" · angemeldet":state.favs.includes(r.id)?" · gemerkt":"")+'</span></li>').join(""):'<li class="none" role="option" aria-disabled="true">Kein Lauf gefunden. <span>Fehlt einer? Ganz unten auf „Lauf fehlt?“ tippen.</span></li>';
  ul.hidden=false;$("q").setAttribute("aria-expanded","true")}
function pickQ(r){$("q").value="";qh=[];qs=-1;showQ();$("q").blur();openDetail(r.id)}
$("q").addEventListener("input",e=>{qh=findRaces(e.target.value);qs=qh.length?0:-1;showQ()});
$("q").addEventListener("keydown",e=>{
  if(e.key==="ArrowDown"&&qh.length){qs=(qs+1)%qh.length;showQ();e.preventDefault()}
  else if(e.key==="ArrowUp"&&qh.length){qs=(qs-1+qh.length)%qh.length;showQ();e.preventDefault()}
  else if(e.key==="Enter"){e.preventDefault();if(qh[qs])pickQ(qh[qs])}
  else if(e.key==="Escape"){$("q").value="";qh=[];showQ()}});
$("qsugg").addEventListener("mousedown",e=>{const li=e.target.closest("li[data-i]");if(li){e.preventDefault();pickQ(qh[+li.dataset.i])}});
$("q").addEventListener("blur",()=>setTimeout(()=>{$("qsugg").hidden=true;$("q").setAttribute("aria-expanded","false")},150));

$("next").addEventListener("click",e=>{if(angKlick(e))return;const o=e.target.closest("[data-open]");if(o)openDetail(o.dataset.open)});
document.querySelectorAll(".vb").forEach(b=>b.addEventListener("click",()=>{state.view=b.dataset.v;save();animNext=true;render()}));
function calMonth(){const t=TODAY;return state.cal||(t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0"))}
function shiftMonth(k){const [Y,M]=calMonth().split("-").map(Number),d=new Date(Y,M-1+k,1);state.cal=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");save()}
let calJump=false;
// Kalender: Tag antippen = Läufe dieses Tages (Samstag = ganzes Wochenende), danach späteren Tag = Zeitraum bis dahin; gleicher Tag nochmal = aufheben.
// Die Auswahl ist derselbe „Eigene Zeitraum“ wie im Filter.
function calPick(iso){const cu=state.time==="custom"&&state.tFrom&&state.tTo;
  if(cu&&state.calAnchor&&iso>state.calAnchor){state.tTo=iso;delete state.calAnchor}
  else if(cu&&state.calAnchor===iso){state.time="all";delete state.tFrom;delete state.tTo;delete state.calAnchor;save();render();return}
  else{const d=dt(iso),e=new Date(d);if(d.getDay()===6)e.setDate(e.getDate()+1);state.time="custom";state.tFrom=iso;state.tTo=isoD(e);state.calAnchor=iso}
  save();calJump=true;render()}
function calHTML(grid,list,favView){
  const [Y,M]=calMonth().split("-").map(Number),first=new Date(Y,M-1,1),nd=new Date(Y,M,0).getDate(),off=(first.getDay()+6)%7,byDay={};
  grid.forEach(r=>{const d=dt(r.d),e=r.e?dt(r.e):d;for(let x=new Date(d);x<=e;x.setDate(x.getDate()+1))if(x.getFullYear()===Y&&x.getMonth()===M-1)(byDay[x.getDate()]=byDay[x.getDate()]||[]).push(r)});
  const cu=state.time==="custom"&&state.tFrom&&state.tTo,A=cu?state.tFrom:"",B=cu?state.tTo:"",p2=n=>String(n).padStart(2,"0");
  let g='<div class="cal"><div class="calhead"><button type="button" class="calnav" data-cal="-1" aria-label="Vorheriger Monat">‹</button><strong>'+MON[M-1]+' '+Y+'</strong><button type="button" class="calnav" data-cal="1" aria-label="Nächster Monat">›</button></div><div class="calgrid">';
  ["Mo","Di","Mi","Do","Fr","Sa","So"].forEach(w=>g+='<span class="cwd">'+w+'</span>');
  for(let i=0;i<off;i++)g+='<span></span>';
  for(let d=1;d<=nd;d++){const rs=byDay[d]||[],iso=Y+"-"+p2(M)+"-"+p2(d),isT=Y===TODAY.getFullYear()&&M-1===TODAY.getMonth()&&d===TODAY.getDate(),inr=cu&&iso>=A&&iso<=B;
    g+='<button type="button" class="cday'+(rs.length?" has":"")+(isT?" today":"")+(inr?" inr":"")+(iso===A?" rs":"")+(iso===B?" re":"")+'" data-day="'+iso+'" aria-pressed="'+inr+'" aria-label="'+d+'. '+MON[M-1]+(rs.length?", "+rs.length+(rs.length>1?" Läufe":" Lauf"):", kein Lauf")+'"><span class="n">'+d+'</span><span class="dots">'+rs.slice(0,3).map(r=>'<i class="'+r.t+(state.reg.includes(r.id)?" reg":"")+'"></i>').join("")+'</span></button>'}
  g+='</div><div class="calkey"><span><i></i>Straße</span><span><i class="trail"></i>Trail</span><span><i class="regk"></i>angemeldet</span></div>';
  g+='<p class="calhint">'+(cu&&state.calAnchor?"Für einen Zeitraum jetzt einen späteren Tag antippen.":"Tag antippen zeigt seine Läufe, Samstag das ganze Wochenende. Danach einen späteren Tag antippen für einen Zeitraum.")+'</p></div>';
  const inMonth=r=>{const d=dt(r.d),e=r.e?dt(r.e):d;return (d.getFullYear()===Y&&d.getMonth()===M-1)||(e.getFullYear()===Y&&e.getMonth()===M-1)};
  const ov=r=>dt(r.d)<=dt(B)&&dt(r.e||r.d)>=dt(A);
  const shown=cu?(favView?list.filter(ov):list):grid.filter(inMonth);
  const lab=A===B?Number(A.slice(8))+". "+MON[Number(A.slice(5,7))-1]:fmtRange(A,B);
  g+='<h2 class="month" id="calres">'+(cu?lab+" · "+shown.length+(shown.length===1?" Lauf":" Läufe")+' <button type="button" class="qlink qreset" data-calclear aria-label="Auswahl aufheben">✕ aufheben</button>':MON[M-1]+" "+Y+" · "+shown.length+(shown.length===1?" Lauf":" Läufe"))+'</h2>';
  return g+(shown.length?shown.map(r=>card(r,favView)).join(""):'<div class="empty"><strong>'+(cu?"Keine Läufe in diesem Zeitraum":"Keine Läufe in diesem Monat")+'</strong>'+(cu?"Wähle einen anderen Tag oder vergrößere den Umkreis.":"Blättere mit den Pfeilen weiter"+(favView?".":" oder vergrößere den Umkreis."))+'</div>')}
// Erinnerungen in der App: bei gemerkten Läufen naht Anmeldestart, Meldeschluss (state.remind Tage vorher) oder der Lauftag (7 Tage)
function remindItems(){const days=+state.remind||0;if(!days)return[];const out=[];
  R.forEach(r=>{if(!state.favs.includes(r.id))return;const reg=state.reg.includes(r.id);
    if(!reg&&r.ro&&daysTo(r.ro)>=0&&daysTo(r.ro)<=days)out.push({r,k:daysTo(r.ro),t:"Anmeldung öffnet"});
    if(!reg&&r.rc&&daysTo(r.rc)>=0&&daysTo(r.rc)<=days)out.push({r,k:daysTo(r.rc),t:"Meldeschluss"});
    const kd=daysTo(r.d);if(r.ok&&kd>=0&&kd<=7)out.push({r,k:kd,t:reg?"Dein Lauf":"Lauftag"})});
  return out.sort((a,b)=>a.k-b.k)}
function whenTxt(k){return k===0?"heute":k===1?"morgen":"in "+k+" Tagen"}
function urg(k){return k<=1?"u3":k<=3?"u2":"u1"}
// Glocke: eine Frist gilt als gesehen, bis sie in die nächste Stufe (gelb, orange, rot) rutscht
let wigDone=false,wigOn=false;
function seenKey(x){return(state.seen||{})[x.r.id+"|"+x.t]}
function syncRemind(){document.querySelectorAll("[data-remind]").forEach(b=>b.setAttribute("aria-checked",+b.dataset.remind===+state.remind))}
// Geschätzte Fahrzeit aus der Luftlinie: 10 Min. + 0,85 Min. je km, in den Bergen ×1,25; nur ungefähr, daher „ca.“
function fahrtMin(r){if(r.dist==null||r.dist<3)return null;   // im eigenen Ort keine Fahrzeit
  const alpin=(r.at&&/Tirol|Vorarlberg|Salzburg|Kärnten|Steiermark/.test(r.bl||""))||(r.hmMax||0)>=800;
  let m=(10+r.dist*.85)*(alpin?1.25:1);m=m<60?Math.max(10,Math.round(m/5)*5):Math.round(m/15)*15;return m}
const AUTO='<svg class="auto" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M6.3 6.2A2 2 0 0 1 8.2 5h7.6a2 2 0 0 1 1.9 1.2L19.2 10H4.8z" opacity=".5"/><path fill-rule="evenodd" d="M5 10h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2zM7 12.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM17 12.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/><rect x="4.6" y="16" width="3.6" height="3.2" rx="1"/><rect x="15.8" y="16" width="3.6" height="3.2" rx="1"/></svg>';
function fahrtTxt(r){const m=fahrtMin(r);if(m==null)return"";const h=Math.floor(m/60),mm=m%60;return"ca. "+(h?h+":"+String(mm).padStart(2,"0")+" Std.":mm+" Min.")}
const WO=()=>["de","at","both"].includes(state.wo)?state.wo:"near";
const WON=()=>WO()==="at"?"Österreich":WO()==="de"?"Deutschland":"Deutschland und Österreich";
function woUI(){const w=WO();document.querySelectorAll("#woseg [data-wo]").forEach(b=>b.setAttribute("aria-checked",b.dataset.wo===w));$("locsheet").classList.toggle("wo-land",w!=="near")}
document.addEventListener("click",e=>{const w=e.target.closest("[data-wo]");if(w){state.wo=w.dataset.wo;save();render()}});
function render(){
  if(!R.length)return;const anim=animNext;animNext=false;
  $("radv").textContent=state.radius;$("radius").value=state.radius;
  document.querySelectorAll("#rchips button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.k===state.radius));
  document.querySelectorAll("#dchips button").forEach(b=>b.setAttribute("aria-pressed",state.dists.includes(b.dataset.k)));
  const H=state.home;
  const ort=H?H.name.replace(/^\d{4,5}\s/,""):"Startpunkt wählen";$("loc-t").textContent=ort;$("loc-r").textContent=H?"· "+state.radius+" km":"";if(WO()!=="near"){$("loc-t").textContent=WO()==="at"?"Österreich":WO()==="de"?"Deutschland":"Deutschland & Österreich";$("loc-r").textContent="";$("loc").classList.remove("long")}woUI();$("loc").classList.toggle("long",ort.length>16);
  if(!$("startinfo").classList.contains("err"))$("startinfo").textContent="";
  if((state.onboarded||homeShown)&&document.activeElement!==$("start"))showHome();
  const O=state.ort;R.forEach(r=>{r.dist=H?Math.round(km(H.lat,H.lon,r.la,r.lo)):O?Math.round(km(O.la,O.lo,r.la,r.lo)):null;r.ortKm=O?km(O.la,O.lo,r.la,r.lo):null});   // ohne Startpunkt: keine Entfernung, kein Umkreis
  const live=R.filter(r=>dt(r.e||r.d)>=TODAY);
  state.favs=state.favs.filter(id=>R.some(r=>r.id===id));state.reg=(state.reg||[]).filter(id=>state.favs.includes(id));
  const regs=live.filter(r=>state.reg.includes(r.id)).sort((a,b)=>a.d.localeCompare(b.d)),nx=$("next");
  if(regs.length){const r=regs[0],k=daysTo(r.d);nx.dataset.id=r.id;
    nx.hidden=state.tab!=="fav"||state.view==="list";/* nur noch im Kalender von „Meine Läufe“; Straße/Trail haben die Startseite dafür */nx.innerHTML=nx.hidden?"":angBox(regs);if(anim&&k>1)countUp(nx.querySelector(".big"),k)}
  else{nx.hidden=true;nx.innerHTML="";nx.dataset.id=""}
  const rAll=remindItems(),rm=$("remind"),ri2=state.tab==="fav"?[]:rAll.filter(x=>x.k<=3).slice(0,6),bl=$("bell");
  if(ri2.length){rm.innerHTML=ri2.map(x=>'<button type="button" class="sc '+urg(x.k)+'" data-open="'+x.r.id+'"><b>'+whenTxt(x.k)+'</b><span>'+x.t+' · '+esc(x.r.n)+'</span></button>').join("");rm.hidden=false}
  else{rm.innerHTML="";rm.hidden=true}
  const fresh=rAll.filter(x=>seenKey(x)!==urg(x.k)).length;
  if(fresh&&!wigDone){wigDone=true;wigOn=true;setTimeout(()=>{wigOn=false;bl.classList.remove("wig")},1600)}
  bl.hidden=!rAll.length;bl.className="ibtn bell "+(rAll.length?urg(rAll[0].k):"")+(fresh&&wigOn?" wig":"");$("bell-n").textContent=fresh;$("bell-n").hidden=!fresh;
  document.querySelectorAll(".vb").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===state.view));
  const inRadius=r=>O?r.ortKm<=O.r:WO()==="near"?(!H||r.dist<=state.radius):WO()==="both"||(r.at?"at":"de")===WO();
  const near=live.filter(r=>inRadius(r)&&passFilters(r));
  $("n-road").textContent=near.filter(r=>r.t==="road").length;
  $("n-trail").textContent=near.filter(r=>r.t==="trail").length;
  $("n-fav").textContent=state.favs.length;
  document.querySelectorAll(".tab[role=tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.k===state.tab));$("sbtn").hidden=state.tab==="road"||state.tab==="trail";
  document.querySelector(".nav .in").dataset.i=["road","trail","fav"].indexOf(state.tab);
  syncFilters();
  document.body.className="mode-"+state.tab+($("detail").hidden&&$("report").hidden&&$("backdrop").hidden?"":" locked");
  const active=["time","gz"].filter(k=>state[k]!=="all").length+(state.tab==="trail"&&state.hm!=="all"?1:0);
  const dsel=state.tab==="trail"?(state.tl||[]).length:state.dists.length;   // gewählte Strecken bzw. Trail-Längen
  let list,favView=state.tab==="fav";
  if(favView)list=live.filter(r=>state.favs.includes(r.id));
  else list=near.filter(r=>r.t===state.tab);
  list.sort((a,b)=>a.d.localeCompare(b.d)||(a.dist||0)-(b.dist||0));
  const sortier=favView?"d":aktSort();
  if(sortier==="nah")list.sort((a,b)=>(a.dist??1e9)-(b.dist??1e9)||a.d.localeCompare(b.d));
  if(sortier==="km")list.sort((a,b)=>sortKm(b)-sortKm(a)||a.d.localeCompare(b.d));
  if(sortier==="hm")list.sort((a,b)=>sortHm(b)-sortHm(a)||a.d.localeCompare(b.d));
  renderQuick(list.length,live.filter(r=>r.t===state.tab&&inRadius(r)&&passFilters(r,true)).length);
  $("tag").textContent=state.tab==="road"?"Straßenläufe":state.tab==="trail"?"Trails & Bergläufe":"Meine Läufe";
  const hc=t=>'<span class="hchip">'+t+'</span>';
  $("sub").innerHTML=favView?hc("<b>"+state.reg.length+"</b> angemeldet")+hc("<b>"+(state.favs.length-state.reg.length)+"</b> gemerkt"):
    hc("<b>"+list.length+"</b> "+(list.length===1?"Lauf":"Läufe")+" "+(O?"rund um "+esc(O.n):WO()!=="near"?"in "+(WO()==="both"?"DE und AT":WON()):H?"im Umkreis "+state.radius+" km":"in DE und AT"));
  if(window.NUR_KOPF)return;   // Startseite: nur Zahlen und Kopf, die Liste darunter wird nicht gebraucht
  if(state.view==="cal"){const grid=favView?list:live.filter(r=>r.t===state.tab&&inRadius(r)&&passFilters(r,false,true));
    $("out").innerHTML=calHTML(grid,list,favView);if(anim)riseIn($("out"));if(calJump){calJump=false;requestAnimationFrame(()=>setTimeout(()=>{const h=$("calres");if(!h)return;const y=h.getBoundingClientRect().top+window.scrollY-12;window.scrollTo({top:y,behavior:RM?"auto":"smooth"});setTimeout(()=>{if(Math.abs(window.scrollY-y)>40)window.scrollTo(0,y)},700)},30))}return}
  if(!list.length){
    const nearest=H&&!O?Math.min(...live.map(r=>r.dist)):0;let msg;
    if(favView){$("out").innerHTML='<div class="empty emptyfav">'+HEART+'<strong>Noch nichts gemerkt</strong><p>Tippe bei einem Lauf auf das Herz, dann steht er hier mit Fristen und Countdown.</p><button type="button" class="cta" data-goto="road">Läufe ansehen</button></div>';return}
    else if(nearest>200)msg='<strong>Hier sind noch keine Läufe erfasst</strong>Der nächste bekannte Lauf ist '+nearest+' km von '+esc(H.name)+' entfernt. Bisher sind Läufe in ganz Deutschland und ganz Österreich erfasst.';
    else if(O&&!active&&!dsel)msg='<strong>Keine Läufe rund um '+esc(O.n)+'</strong>Vergrößere den Umkreis unter Filter oder tippe auf ✕ beim Ort.';
    else if(active||dsel||(state.tab==="trail"&&state.hm!=="all"))msg='<strong>Keine Treffer mit diesen Filtern</strong>Lockere die Filter, wähle weitere Strecken'+(WO()==="near"?' oder vergrößere den Umkreis.':'.');
    else if(!H)msg='<strong>Keine Läufe gefunden</strong>Schau später noch einmal vorbei.';
    else msg='<strong>Keine Läufe im Umkreis von '+state.radius+' km</strong>Tipp oben auf deinen Standort und vergrößere den Umkreis.';
    $("out").innerHTML='<div class="empty">'+msg+'</div>';return}
  let html="",cur="";
  if(favView){const regL=list.filter(r=>state.reg.includes(r.id)),favL=list.filter(r=>!state.reg.includes(r.id));
    if(regL.length)html+=angBox(regL);
    html+=fristBox(favL);
    if(favL.length)html+='<h2 class="month">Gemerkt, noch nicht angemeldet</h2>'+favL.map(r=>card(r,true)).join("");
    $("out").innerHTML=html;if(anim){riseIn($("out"));const b=document.querySelector(".ang .big");if(b&&daysTo(regL[0].d)>1)countUp(b,daysTo(regL[0].d))}return}
  for(const r of list){const d=dt(r.d),key=d.getFullYear()+"-"+d.getMonth();
    if(sortier==="d"&&key!==cur){cur=key;html+='<h2 class="month">'+MON[d.getMonth()]+" "+d.getFullYear()+"</h2>"}
    html+=card(r,false)}
  $("out").innerHTML=html;if(anim)riseIn($("out"));}

$("out").addEventListener("click",e=>{
  const h=e.target.closest(".heart");if(h){toggleFav(h.dataset.id);toast(state.favs.includes(h.dataset.id)?"Gemerkt · steht unter „Meine Läufe“":"Aus „Meine Läufe“ entfernt");render();return}
  const gt=e.target.closest("[data-goto]");if(gt){state.tab=gt.dataset.goto;save();animNext=true;render();window.scrollTo({top:0,behavior:RM?"auto":"smooth"});return}
  if(angKlick(e))return;
  const fk=e.target.closest(".fzt");if(fk){frAuf=!frAuf;const b=fk.closest(".fz");b.classList.toggle("auf",frAuf);b.querySelector(".mehr").inert=!frAuf;fk.setAttribute("aria-expanded",frAuf);b.querySelector(".lbl").textContent=frTitel();fk.firstChild.textContent=frText(b.querySelectorAll(".mehr .fzr").length);return}
  if(e.target.closest("[data-kal]"))return;   // Kalender-Zeichen: kalTipp
  const rq=e.target.closest("[data-regq]");if(rq){setReg(rq.dataset.regq);render();return}
  const cn=e.target.closest("[data-cal]");if(cn){shiftMonth(+cn.dataset.cal);render();return}
  const dy=e.target.closest("[data-day]");if(dy){calPick(dy.dataset.day);return}
  if(e.target.closest("[data-calclear]")){state.time="all";delete state.tFrom;delete state.tTo;delete state.calAnchor;save();render();return}
  if(e.target.closest("a"))return;
  let o=e.target.closest("[data-open]");if(!o){const c=e.target.closest(".card");if(c)o=c.querySelector("[data-open]")}
  if(o)openDetail(o.dataset.open)});
$("radius").addEventListener("input",e=>{state.radius=+e.target.value;save();render()});
$("rchips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;state.radius=+b.dataset.k;save();render()});
$("dchips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k,i=state.dists.indexOf(k);
  if(i<0)state.dists.push(k);else state.dists.splice(i,1);save();animNext=true;render()});
$("wsearch").addEventListener("click",()=>{closeSheets();$("field").hidden=false;setTimeout(()=>$("q").focus(),80)});
document.querySelectorAll(".tab[role=tab]").forEach(b=>b.addEventListener("click",()=>{if(state.tab===b.dataset.k)return;state.tab=b.dataset.k;save();animNext=true;render();window.scrollTo({top:0,behavior:RM?"auto":"smooth"})}));

// Startpunkt: PLZ/Ort-Suche (offline)
// Vollständig getippte PLZ zuerst: „9020“ meint Klagenfurt, nicht 90201 in Deutschland
const genau=(l,z)=>l.filter(e=>e.z===z).concat(l.filter(e=>e.z!==z));
function find(q){q=q.trim();if(!q)return[];
  if(/^\d+$/.test(q))return genau(PLZ.filter(e=>e.z.startsWith(q)),q).slice(0,8);
  // PLZ und Ort in beliebiger Reihenfolge („94330 Aiterhofen“, „Aiterhofen, 94330“): die PLZ entscheidet, der Ortsname sortiert vor
  const zm=q.match(/\d{3,5}/);
  if(zm){const z=zm[0],n=norm(q.replace(/\d+/g," ").replace(/[,;]/g," ").replace(/\s+/g," ").trim()),c=genau(PLZ.filter(e=>e.z.startsWith(z)),z);
    if(!n)return c.slice(0,8);
    return c.filter(e=>e.n.startsWith(n)).concat(c.filter(e=>!e.n.startsWith(n)&&e.n.includes(n)),c.filter(e=>!e.n.includes(n))).slice(0,8)}
  q=q.replace(/(^|\s)st\.?\s+/gi,"$1Sankt ");
  const n=norm(q),a=[],b=[],seen=new Set();
  for(const e of PLZ){const k=e.p+(e.at?"|AT":"");if(seen.has(k))continue;if(e.n.startsWith(n)){seen.add(k);a.push(e)}else if(b.length<20&&e.n.includes(n)){seen.add(k);b.push(e)}}
  a.sort((x,y)=>x.p.length-y.p.length);return a.concat(b).slice(0,8)}
let hits=[],sel=-1;
function showSugg(){const ul=$("sugg");
  if(!hits.length){ul.hidden=true;$("start").setAttribute("aria-expanded","false");return}
  ul.innerHTML=hits.map((e,i)=>'<li role="option" data-i="'+i+'" aria-selected="'+(i===sel)+'"><b>'+e.z+'</b><span>'+esc(e.p)+(e.at?'<i class="land">AT</i>':"")+'</span></li>').join("");
  ul.hidden=false;$("start").setAttribute("aria-expanded","true")}
// Der gewählte Startpunkt steht im Eingabefeld selbst (mit Haken), nicht klein darunter
let homeShown=false;
function showHome(){if(!state.home)return;const s=$("start");s.value=state.home.name;s.parentElement.classList.add("gesetzt");homeShown=true}
function choose(e){animNext=true;state.home={name:e.z+" "+e.p,lat:e.la,lon:e.lo};hits=[];sel=-1;showSugg();$("startinfo").classList.remove("err");$("startinfo").textContent="";save();showHome();render();$("start").blur();toast("Startpunkt: "+e.p)}
$("start").addEventListener("input",e=>{e.target.parentElement.classList.remove("gesetzt");hits=find(e.target.value);sel=hits.length?0:-1;showSugg()});
$("start").addEventListener("focus",e=>{if(e.target.parentElement.classList.contains("gesetzt"))setTimeout(()=>e.target.select(),0)});
$("start").addEventListener("keydown",e=>{
  if(e.key==="ArrowDown"&&hits.length){sel=(sel+1)%hits.length;showSugg();e.preventDefault()}
  else if(e.key==="ArrowUp"&&hits.length){sel=(sel-1+hits.length)%hits.length;showSugg();e.preventDefault()}
  else if(e.key==="Enter"){e.preventDefault();if(hits[sel])choose(hits[sel]);else if($("start").value.trim()){$("startinfo").classList.add("err");$("startinfo").textContent="Kein Ort gefunden. Versuch es mit einer Postleitzahl."}}
  else if(e.key==="Escape"){hits=[];showSugg()}});
$("sugg").addEventListener("mousedown",e=>{const li=e.target.closest("li");if(li){e.preventDefault();choose(hits[+li.dataset.i])}});
$("start").addEventListener("blur",()=>setTimeout(()=>{hits=[];showSugg();if(homeShown&&!$("startinfo").classList.contains("err"))showHome()},150));
// Ortsname für „Mein Standort“: unter den 15 nächsten PLZ-Einträgen gewinnt der häufigste Name (so zählen Firmen-PLZ wie „Essanelle“ nicht)
function nearestPlace(la,lo){const c=Math.cos(la*Math.PI/180),near=[];
  for(const e of PLZ){const d=(e.la-la)**2+((e.lo-lo)*c)**2;if(near.length<15||d<near[near.length-1].d){near.push({e,d});near.sort((a,b)=>a.d-b.d);if(near.length>15)near.pop()}}
  if(!near.length)return null;const cnt={};near.forEach(x=>cnt[x.e.p]=(cnt[x.e.p]||0)+1);
  return near.find(x=>cnt[x.e.p]===Math.max(...Object.values(cnt))).e}
function geoFail(msg){$("geo").removeAttribute("aria-busy");const s=$("startinfo");s.classList.add("err");s.textContent=msg}
function setzeStandort(la,lo){$("geo").removeAttribute("aria-busy");const n=nearestPlace(la,lo);
  state.home={name:"Mein Standort"+(n?" (bei "+n.p+")":""),lat:la,lon:lo};$("startinfo").classList.remove("err");$("startinfo").textContent="";save();showHome();render();toast("Startpunkt: "+state.home.name)}
// iPhone-App: Standort direkt über iOS (eine Abfrage mit dem Text aus der App, iOS merkt sich die Antwort)
async function standortNativ(g){const G=PL("Geolocation"),s=$("startinfo");
  const AUS="Der Standort ist für Race Hunt ausgeschaltet. Du kannst ihn in den "+(ANDROID?"Einstellungen deines Handys unter Apps → Race Hunt → Berechtigungen":"iPhone-Einstellungen unter Race Hunt → Standort")+" erlauben. Oder gib PLZ oder Ort ein.";
  g.setAttribute("aria-busy","true");s.classList.remove("err");s.textContent="Standort wird abgefragt …";
  const A=ANDROID?"coarseLocation":"location";   // Android: der ungefähre Standort reicht für den Umkreis
  try{let p=await G.checkPermissions();if(p[A]==="denied"){geoFail(AUS);return}
    if(p[A]!=="granted"){p=await G.requestPermissions({permissions:[A]});if(p[A]==="denied"){geoFail(AUS);return}}
    let pos;try{pos=await G.getCurrentPosition({enableHighAccuracy:false,timeout:12000,maximumAge:600000})}
    catch(e){if(/denied|permission|authori/i.test(String(e&&(e.message||e))))throw e;s.textContent="Suche mit GPS … das kann einen Moment dauern.";pos=await G.getCurrentPosition({enableHighAccuracy:true,timeout:30000,maximumAge:0})}
    setzeStandort(pos.coords.latitude,pos.coords.longitude)}
  catch(e){const m=String(e&&(e.message||e));
    geoFail(/denied|permission|authori/i.test(m)?AUS:/disabled|services|not enabled/i.test(m)?ANDROID?"Der Standort ist an deinem Handy ausgeschaltet. Schalte ihn in den Schnelleinstellungen ein und tippe noch einmal. Oder gib PLZ oder Ort ein.":"Die Ortungsdienste deines iPhones sind aus. Du findest sie unter Einstellungen → Datenschutz & Sicherheit → Ortungsdienste. Oder gib PLZ oder Ort ein.":"Dein Standort konnte gerade nicht ermittelt werden. Versuch es noch einmal, am besten im Freien, oder gib PLZ oder Ort ein.")}}
$("geo").addEventListener("click",()=>{const g=$("geo");
  if(PL("Geolocation")){standortNativ(g);return}
  if(!("geolocation" in navigator)){geoFail("Dein Gerät kann den Standort hier nicht teilen. Gib PLZ oder Ort ein.");return}
  g.setAttribute("aria-busy","true");$("startinfo").classList.remove("err");$("startinfo").textContent="Standort wird abgefragt …";
  const HILFE="Erlaube den Standort für diese Seite in den Einstellungen deines Browsers (zum Beispiel über das Schloss- oder Einstellungs-Symbol neben der Adresse) und tippe dann noch einmal. Oder gib PLZ oder Ort ein.";
  // Wartet so lange auf deine Antwort, wie du brauchst; nach ein paar Sekunden kommt nur ein Hinweis, abgebrochen wird nicht
  const hint=setTimeout(()=>{if(g.getAttribute("aria-busy")==="true")$("startinfo").textContent="Warte auf die Freigabe. Erscheint kein Fenster, erlaube den Standort in den Browser-Einstellungen für diese Seite."},6000);
  const stop=()=>{clearTimeout(hint)};
  // Erst schnell über das Netz; liefert das nichts, ein zweiter Versuch mit GPS (genauer, aber langsamer)
  const fragen=hoch=>{try{navigator.geolocation.getCurrentPosition(p=>{stop();setzeStandort(p.coords.latitude,p.coords.longitude)},
    err=>{if(err&&err.code!==1&&!hoch){$("startinfo").textContent="Suche mit GPS … das kann einen Moment dauern.";fragen(true);return}
      stop();geoFail(!err||err.code===1?"Der Standort ist für diese Seite nicht freigegeben. "+HILFE:
      err.code===2?"Dein Handy liefert keinen Standort. Prüfe, ob die Ortung (GPS) eingeschaltet und für deinen Browser erlaubt ist, oder gib PLZ oder Ort ein.":
      "Das Ermitteln dauert zu lange. Versuch es noch einmal, am besten im Freien, oder gib PLZ oder Ort ein.")},
    {enableHighAccuracy:!!hoch,timeout:hoch?30000:12000,maximumAge:hoch?0:600000})}
    catch(e){stop();geoFail("Standortzugriff ist hier nicht möglich. Gib PLZ oder Ort ein.")}};
  if(navigator.permissions&&navigator.permissions.query){
    navigator.permissions.query({name:"geolocation"}).then(r=>{if(r.state==="denied"){stop();geoFail("Der Standort ist für diese Seite gesperrt. "+HILFE)}else fragen(false)},()=>fragen(false))}
  else fragen(false)});

buildFilters();applyTheme();
$("out").innerHTML='<div class="empty"><strong>Läufe werden geladen …</strong>Einen Moment.</div>';
function gutStand(j){return !!j&&Array.isArray(j.races)&&j.races.length>0&&typeof j.updated==="string"}
// Österreich: eigene Datei, wird zu den deutschen Läufen gemischt (fehlt sie, bleibt es bei Deutschland)
let ATJ=null;
async function ladeAT(){try{let t=null;
    if(NATIVE){const [c,b]=await Promise.all([cacheGet("racesat"),fetch(DATA_DIR+"races-at.json").then(r=>r.ok?r.text():null).catch(()=>null)]);
      const k=[c,b].map(t=>{try{return t?JSON.parse(t):null}catch(e){return null}}).filter(gutStand).sort((a,b)=>a.updated<b.updated?1:a.updated>b.updated?-1:0);if(k.length)ATJ=k[0]}
    if(!ATJ){const res=await holeDaten("races-at.json",{cache:"no-cache"});if(res.ok){const j=await res.json();if(gutStand(j))ATJ=j}}}catch(e){}}
async function auffrischenAT(){try{const res=await mitZeit(WEB_URL+"data/races-at.json",20000);if(!res.ok)return false;const t=await res.text(),j=JSON.parse(t);if(!gutStand(j))return false;
  await cachePut("racesat",t);const neu=!ATJ||j.updated!==ATJ.updated||j.races.length!==ATJ.races.length;ATJ=j;return neu}catch(e){return false}}
function zeigeLaeufe(j){META=j;prepare(j.races.concat(ATJ?ATJ.races:[]));$("stand").textContent="Läufe-Stand: "+fmt(j.updated)+" · "+R.length+" Läufe. "}
// iPhone-App: frische Daten von der Website holen (höchstens 20 Sekunden), speichern und nur bei Änderungen neu zeichnen
async function auffrischen(len){const at=await auffrischenAT();try{const res=await mitZeit(WEB_URL+"data/races.json",20000);if(!res.ok)throw 0;const t=await res.text(),j=JSON.parse(t);if(!gutStand(j))throw 0;
  await cachePut("races",t);if(at||t.length!==len||j.updated!==META.updated){zeigeLaeufe(j);render();planePush()}}catch(e){if(at&&META){zeigeLaeufe(META);render()}}}
(async()=>{
  if(NATIVE)await zustandAusApp();
  let len=0;const atLaden=ladeAT();
  try{let j=null;
    if(NATIVE){const [c,b]=await Promise.all([cacheGet("races"),fetch(DATA_DIR+"races.json").then(r=>r.ok?r.text():null).catch(()=>null)]);
      const k=[c,b].map(t=>{try{return t?{t,j:JSON.parse(t)}:null}catch(e){return null}}).filter(x=>x&&gutStand(x.j)).sort((a,b)=>a.j.updated<b.j.updated?1:a.j.updated>b.j.updated?-1:0);
      if(k.length){j=k[0].j;len=k[0].t.length}}
    if(!j){const res=await holeDaten("races.json",{cache:"no-cache"});if(!res.ok)throw 0;j=await res.json()}
    if(!gutStand(j))throw 0;
    await atLaden;zeigeLaeufe(j);render();
    const h=decodeURIComponent((location.hash||"").slice(1));if(h&&R.some(r=>r.id===h))openDetail(h);
    if(pushOpen&&R.some(r=>r.id===pushOpen)){openDetail(pushOpen);pushOpen=null}
    else if(!state.onboarded&&!h){if(window.willkommen)willkommen();else{window.WK_WARTET=true;setTimeout(()=>{if(window.WK_WARTET){window.WK_WARTET=false;openWelcome()}},2500)}}   // Begrüßung (willkommen.js) kann einen Moment später geladen seinelse setTimeout(askReg,800);
    planePush()}
  catch(e){$("out").innerHTML='<div class="empty"><strong>Läufe konnten nicht geladen werden</strong>Prüf deine Verbindung und lade die Seite neu.</div>'}
  // iPhone-App: Startbild (Race-Hunt-Schriftzug) erst ausblenden, wenn die Läufe da sind (sonst kurz weiß); spätestens nach 4 s blendet es sich selbst aus
  if(NATIVE){const S=PL("SplashScreen");if(S)requestAnimationFrame(()=>setTimeout(()=>S.hide({fadeOutDuration:250}).catch(()=>{}),60))}
  if(NATIVE)auffrischen(len);
  try{const [res,ra]=await Promise.all([fetch(DATA_DIR+"plz.json"),fetch(DATA_DIR+"plz-at.json").catch(()=>null)]);const j=(await res.json()).concat(ra&&ra.ok?await ra.json().catch(()=>[]):[]);PLZ=j.map(a=>({z:a[0],p:a[1],la:a[2],lo:a[3],at:a[4]==="AT",n:norm(a[1].replace(/(^|\s)St\. /g,"$1Sankt "))}))}
  catch(e){$("start").placeholder="Ortssuche gerade nicht verfügbar"}
})();
// iPhone-App: vom linken Rand nach rechts wischen führt von der Laufseite (oder vom Melden) zurück, die Seite folgt dabei dem Finger
if(NATIVE&&!ANDROID)["detail","report"].forEach(id=>{const el=$(id),weg=()=>id==="detail"?closeDetail(true):closeReport();let an=false,zieht=false,x0=0,y0=0,dx=0,lx=0,lt=0,v=0;
  const leer=()=>{el.classList.remove("wisch","geht");el.style.transition="";el.style.transform=""};
  const zurueckfedern=()=>{el.style.transition="transform .2s cubic-bezier(.2,.8,.2,1)";el.style.transform="none";setTimeout(()=>{if(!zieht)leer()},210)};
  el.addEventListener("touchstart",e=>{if(zieht){zieht=false;zurueckfedern()}an=false;if(e.touches.length!==1||el.classList.contains("leaving")||el.classList.contains("wisch"))return;
    const t=e.touches[0];if(t.clientX>30)return;an=true;x0=lx=t.clientX;y0=t.clientY;lt=e.timeStamp;dx=v=0},{passive:true});
  el.addEventListener("touchmove",e=>{if(!an)return;const t=e.touches[0],mx=t.clientX-x0,my=Math.abs(t.clientY-y0);
    if(!zieht){if(my>10&&my>mx){an=false;return}if(mx<8)return;zieht=true;el.classList.add("wisch");el.style.transition="none"}
    e.preventDefault();dx=Math.max(0,mx);const z=e.timeStamp-lt;if(z>0)v=(t.clientX-lx)/z;lx=t.clientX;lt=e.timeStamp;el.style.transform="translateX("+dx+"px)"},{passive:false});
  el.addEventListener("touchend",e=>{an=false;if(!zieht)return;zieht=false;if(e.timeStamp-lt>120)v=0;
    if(dx<innerWidth*.35&&v<.5||v<-.2){zurueckfedern();return}
    if(!MOTION){leer();weg();return}
    el.classList.add("geht");el.style.transition="transform .2s ease-out";el.style.transform="translateX(100%)";setTimeout(()=>{weg();leer()},200)});
  el.addEventListener("touchcancel",()=>{an=false;if(zieht){zieht=false;zurueckfedern()}})});
// Android: Die Zurück-Taste schließt erst das oberste Fenster, dann die Laufseite, dann „Meine Läufe“; ganz vorne verlässt sie die App
function zurueck(){
  if(!$("legalsheet").hidden){$("lg-done").click();return true}
  if(!$("datasheet").hidden){$("da-done").click();return true}
  const wk=$("wk");if(wk&&!wk.hidden){const z=wk.querySelector('[data-wk="zurueck"]');if(z){z.click();return true}return false}   // Begrüßung: einen Schritt zurück
  const offen=[...document.querySelectorAll(".bsheet")].some(x=>!x.hidden);
  if(offen){if($("locsheet").classList.contains("welcome"))return false;closeSheets();return true}
  if(!$("report").hidden){closeReport();return true}
  if(!$("detail").hidden){closeDetail();return true}
  if(!$("field").hidden){$("q").value="";$("q").dispatchEvent(new Event("input",{bubbles:true}));$("field").hidden=true;return true}
  const st=document.querySelector('.nav [data-k="start"]');if(st&&state.tab!=="start"){st.click();window.scrollTo(0,0);return true}   // aus jedem Reiter erst zur Startseite
  return false}
if(ANDROID){const A=PL("App");if(A)A.addListener("backButton",()=>{if(!zurueck())(A.minimizeApp?A.minimizeApp():A.exitApp())});
}
// iPhone-/Android-App: Uhrzeit und Akku oben sind hell, solange der dunkle Kopf darunter liegt, sonst richten sie sich nach der Seite darunter; der Strich unten (Android) immer nach der Seite
if(NATIVE&&PL("SystemBars")){const B=PL("SystemBars"),ton={};let warte=0;
  const setze=(bar,st)=>{if(ton[bar]===st)return;ton[bar]=st;B.setStyle({style:st,bar}).catch(()=>{})};
  const leiste=()=>{warte=0;const cs=getComputedStyle(document.documentElement),sat=parseFloat(cs.getPropertyValue("--sat"))||0;
    if(!sat){setze("StatusBar","DEFAULT");if(ANDROID)setze("NavigationBar","DEFAULT");return}   // ältere Geräte: die App liegt unter der Leiste
    const c=(cs.getPropertyValue("--bg")||"").trim(),n=parseInt(c.slice(1),16),dunkel=c.length===7&&(n>>16)+(n>>8&255)+(n&255)<380;
    const l=$("locsheet"),weg=e=>e.hidden||e.classList.contains("geht")||e.classList.contains("leaving"),kopf=weg($("detail"))&&weg($("report"))&&(l.hidden||!l.classList.contains("welcome"))&&document.querySelector(".bar").getBoundingClientRect().bottom>sat*.6;
    if(ANDROID){const o=scrollY<4?"":kopf?"kopf":"seite",d=document.body.dataset;if(o!==(d.oben||"")){if(o)d.oben=o;else delete d.oben}}   // deckender Streifen hinter der Uhrzeit, siehe app.css
    setze("StatusBar",kopf||dunkel?"DARK":"LIGHT");if(ANDROID)setze("NavigationBar",dunkel?"DARK":"LIGHT")};
  const neu=()=>{if(!warte)warte=setTimeout(leiste,60)},M=new MutationObserver(neu);
  M.observe(document.documentElement,{attributes:true});["detail","report","locsheet"].forEach(i=>M.observe($(i),{attributes:true,attributeFilter:["hidden","class"]}));
  addEventListener("scroll",neu,{passive:true});addEventListener("resize",neu);matchMedia("(prefers-color-scheme: dark)").addEventListener("change",neu);neu()}
// iPhone-App: Kalenderdateien im Safari-Fenster der App öffnen; die Kalender-App direkt würde daraus ein Abo machen (ohne Erinnerungen)
if(NATIVE)document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href$=".ics"]'),B=PL("Browser");if(!a||!B)return;e.preventDefault();e.stopPropagation();
  B.open({url:a.href,presentationStyle:"popover"}).catch(()=>{location.href=a.href})},true);
// Offline-Betrieb der Website (in der iPhone-App nicht nötig)
if("serviceWorker" in navigator&&!NATIVE)addEventListener("load",()=>navigator.serviceWorker.register("service-worker.js").catch(()=>{}));
