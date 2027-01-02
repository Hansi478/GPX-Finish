// Rechenkern: Strecke messen, Checkpoints zuordnen und die Wegpunkte in einer Kopie der GPX-Datei neu schreiben
const Core=(()=>{
const R=6371008.8,rad=Math.PI/180;
const hav=(a,b)=>{const p=(b.lat-a.lat)*rad,l=(b.lon-a.lon)*rad,s=Math.sin(p/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(l/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(s)))};
const CUE=/^((turn|slight|sharp|keep|bear|make a) )*(left|right|straight|u-?turn|continue|generic|roundabout)( (on|onto|at|to|toward|towards|turn)\b.*)?$|^((scharf|leicht|halb|schräg) )*(links|rechts|geradeaus|kreisverkehr|wenden)( (abbiegen|auf|in|halten)\b.*)?$/i;

function measure(raw){
  const p=[];let d=0;
  for(const q of raw){
    if(!Number.isFinite(q.lat)||!Number.isFinite(q.lon))continue;
    const l=p[p.length-1];
    if(l){const s=hav(l,q);if(s<.3)continue;d+=s}
    p.push(q.u?{lat:q.lat,lon:q.lon,ele:q.ele,d,u:q.u}:{lat:q.lat,lon:q.lon,ele:q.ele,d});
  }
  return p;
}
const total=p=>p[p.length-1].d;
function at(p,d){
  if(d<=0)return{...p[0],d:0};if(d>=total(p))return{...p[p.length-1]};
  let a=0,b=p.length-1;while(b-a>1){const m=(a+b)>>1;p[m].d<=d?a=m:b=m}
  const A=p[a],B=p[b],t=(d-A.d)/(B.d-A.d);
  return{lat:A.lat+t*(B.lat-A.lat),lon:A.lon+t*(B.lon-A.lon),ele:A.ele+t*(B.ele-A.ele),d};
}
// Alle Vorbeifahrten der Route an einem Ort, dazu die nächste Stelle überhaupt
function passes(p,w,T=150){
  const kx=Math.cos(w.lat*rad)*R*rad,ky=R*rad,list=[];let cur=null,best=null;
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],ax=(a.lon-w.lon)*kx,ay=(a.lat-w.lat)*ky,dx=(b.lon-w.lon)*kx-ax,dy=(b.lat-w.lat)*ky-ay,L=dx*dx+dy*dy;
    const t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,off=Math.hypot(ax+t*dx,ay+t*dy),d=a.d+t*(b.d-a.d);
    if(!best||off<best.off)best={off,d};
    if(off<=T){
      if(cur&&d-cur.last<500){if(off<cur.off){cur.off=off;cur.d=d}cur.last=d}
      else list.push(cur={off,d,last:d});
    }
  }
  return{list,best};
}
// Wegpunkte in Dateireihenfolge auf die Strecke legen
function place(p,wpts){
  const len=total(p),cps=[],far=[];let last=0,finish='Ziel';
  for(const w of wpts){
    const {list,best}=passes(p,w);
    if(/\bstart\b/i.test(w.name)&&!/ziel|finish|ende?\b/i.test(w.name)&&list[0]&&list[0].d<300)continue;
    let hit=list.find(x=>x.d>last+200)||list[0];
    if(!hit){if(best.off<=1000)hit=best;else{far.push(w.name||'ohne Namen');continue}}
    if(hit.d<300)continue;
    if(len-hit.d<300){finish=rein(w.name)||finish;continue}
    cps.push({name:rein(w.name),roh:w.name,d:hit.d,lat:w.lat,lon:w.lon,sym:w.sym,...(w.inf?{inf:w.inf}:{})});last=hit.d;
  }
  return{cps:tidy(cps),finish,far};
}
function tidy(cps,gap=200){
  const out=[];
  for(const c of [...cps].sort((a,b)=>a.d-b.d)){
    const l=out[out.length-1];
    if(l&&c.d-l.d<gap){for(const f of['name','roh'])if(c[f]&&!(l[f]||'').split(' / ').includes(c[f]))l[f]=l[f]?l[f]+' / '+c[f]:c[f];if(c.inf&&c.inf!==l.inf)l.inf=(l.inf?l.inf+'\n':'')+c.inf;if(c.g)l.g={...c.g,...l.g}}
    else out.push({...c});
  }
  return out;
}
// Abschnitte von Checkpoint zu Checkpoint: s Anfang, e Ende, n Länge in Metern
function legs(p,cps,finish){
  let s=0;
  return[...cps.map((c,i)=>({name:c.name||`Cp${i+1}`,e:c.d})),{name:finish||'Ziel',e:total(p)}].map(c=>{const l={name:c.name,s,e:c.e,n:c.e-s};s=c.e;return l});
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const infText=(t,n)=>{t=String(t||'').replace(/<br\s*\/?>|<\/p>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/[ \t]+/g,' ').replace(/ ?\n ?/g,'\n').replace(/\n{3,}/g,'\n\n').trim();return t===n?'':t.slice(0,500)};
function parse(text){
  const x=new DOMParser().parseFromString(text,'application/xml');
  if(x.getElementsByTagName('parsererror').length||x.documentElement.localName!=='gpx')throw Error('Das ist keine GPX-Datei. Exportiere deine Route als GPX und wähle sie noch einmal.');
  const all=n=>[...x.getElementsByTagNameNS('*',n)],kid=(e,n)=>e&&[...e.children].find(c=>c.localName===n)?.textContent.trim()||'';
  const pt=e=>({lat:parseFloat(e.getAttribute('lat')),lon:parseFloat(e.getAttribute('lon')),ele:parseFloat(kid(e,'ele'))});
  let raw=all('trkpt').map(pt);if(raw.length<2)raw=all('rtept').map(pt);
  const p=measure(raw);
  if(p.length<2)throw Error('In dieser Datei steckt keine Strecke. Nimm den GPX-Export der Route, nicht nur den der Wegpunkte.');
  if(total(p)<1000)throw Error('Die Strecke ist kürzer als 1 km. Für Abschnitte ist das zu wenig.');
  const w=all('wpt').map(e=>({...pt(e),name:kid(e,'name')||kid(e,'desc')||kid(e,'sym'),sym:kid(e,'sym'),inf:kid(e,'name')?infText(kid(e,'desc'),kid(e,'name')):''})).filter(w=>Number.isFinite(w.lat)&&Number.isFinite(w.lon));
  const wp=w.filter(w=>!CUE.test(w.name));
  return{name:kid(all('trk')[0],'name')||kid(all('rte')[0],'name')||kid(all('metadata')[0],'name'),points:p,src:text,type:kid(all('trk')[0],'type'),cues:w.length-wp.length,...place(p,wp)};
}
const safe=s=>String(s).normalize('NFC').replace(/[^\p{L}\p{N} ._-]+/gu,' ').replace(/\s+/g,' ').trim().slice(0,60)||'Tour';
// Nummern und Kilometerangaben, die schon im Namen stehen, fallen weg; die App schreibt sie neu
const KM='\\+?\\s*\\d{1,4}(?:[.,]\\d+)?\\s*(?:km|kilometer)(?![\\p{L}\\d/])',TR='[\\s:|,;.–—-]*',RAUS=[
  [`^(.*\\S)\\s+(?:bis zum |bis )?ziel\\s+(?:noch\\s+)?${KM}$`,'$1'],
  [`${TR}[([]?\\bnoch:?\\s*${KM}(?:\\s+bis\\s+(?:zum\\s+)?ziel)?[)\\]]?${TR}`,' '],
  [`^(?:cp|checkpoint)\\.?\\s*\\d{1,3}(?=[\\s:|,;.–—-]|\\+\\d)${TR}(?=\\S)`,''],
  [`^[([]?${KM}[)\\]]?${TR}`,''],[`${TR}[([]?${KM}[)\\]]?$`,''],
  [`^[([]?km\\s*\\d{1,4}(?:[.,]\\d+)?(?![\\d\\p{L}])[)\\]]?${TR}`,''],[`${TR}[([]?\\bkm\\s*\\d{1,4}(?:[.,]\\d+)?[)\\]]?$`,'']].map(([r,z])=>[new RegExp(r,'iu'),z]);
function rein(n){
  const T=[];
  for(let t of String(n).split(' / ')){let v;do{v=t;for(const[r,z]of RAUS)t=t.replace(r,z).trim()}while(t!==v);if(t&&!T.includes(t))T.push(t)}
  return T.join(' / ');
}
// Nur der Ortsname: Nummern und alte Restangaben fallen weg, lange Namen werden gekürzt
function short(n){
  n=String(n).trim().replace(/^Cp\d+ noch \d+\s*Km\s*/i,'').replace(/\s*Ziel noch \d+$/,'').replace(/^(nr|cp|checkpoint)\.?\s*\d*$/i,'').trim();
  if(n.length<=24)return n;
  const l=n.split(/[\s,–-]+/).pop();return l.length>2&&l.length<=24?l:n.slice(0,23).trim();
}
// Eine Zeile auf dem DURA ist kurz und läuft nicht durch: gemessen am Foto vom 29.12.2026, dort passte „p1 +6Km Altenwahlinge“.
// Schmale Buchstaben zählen weniger als breite
const PLATZ=11.3,breit=t=>{let s=0;for(const z of t)s+=/[iljI.,'|!:; ]/.test(z)?.26:/[frt()\/-]/.test(z)?.36:/[sckvxyz]/.test(z)?.5:/[mwMW@%]/.test(z)?.88:/[A-ZÄÖÜ]/.test(z)?.65:.59;return s};
const kuerze=(t,platz=PLATZ)=>{if(breit(t)<=platz)return t;let n=[...t];while(n.length&&breit(n.join('').trimEnd()+'.')>platz)n.pop();const v=n.join('').trimEnd(),x=v.replace(/\s+\S{1,2}$/,(m,i)=>/\s$/.test(t.slice(0,v.length+1))?m:''),o=ohneRest(x);return(/Km\s*$|^Cp\d+(\+\d+Km)?$/.test(o)?v:o).replace(/[\s,./(–-]+$/,'')+'.'};
// Ein gekürzter Name endet nicht auf „an der“ und besteht nie nur aus „der“
const KLEIN=/(?:^|\s+)(?:der|die|das|des|dem|den|am|an|im|in|bei|beim|zur|zum|zu|von|vom|und|auf|ob)$/i,ohneRest=n=>{let v;do{v=n;n=n.replace(KLEIN,'')}while(n!==v);return n};
const kurzName=(n,z=24)=>{if(n.length<=z)return n;const g=n.slice(0,z),w=/\s/.test(n[z])?g:g.replace(/\s+\S*$/,''),o=ohneRest(w.trim());return(o.length>3?o:g).trim()};
// Name auf dem DURA: Cp1+20Km Name, die Zahl ist die Strecke von dort bis zum Ziel (bis 0.1.2: Cp1 +20Km Name)
// Ohne Kilometer steht nur der Name da
const label=(p,c,i,km=true)=>{const t=n=>km?`Cp${i+1}+${Math.round((total(p)-c.d)/1000)}Km${n?' '+n:''}`:n||`Cp${i+1}`,n=durName(c);return kuerze(fehlt(c)&&art(c)&&breit(t(n))>PLATZ?t(n.replace(/^keine? /,'k. ')):t(n))};
// ---- Was ein Checkpoint ist. k: gewähltes Zeichen, sonst aus dem Namen. g: 1 da, 0 fehlt (z: der ganze Ort). inf: Text dazu
const WARTS=[['c',/camping|zeltplatz|campsite/],['s',/shelter|schutzhütte|schutzhuette/],['h',/übernacht|hotel|pension(?!är)|hostel|herberge|schlafplatz|schlafen/],['t',/(?<!\p{L})wc(?!\p{L})|toilette/],['w',/(?<!\p{L})(trink)?wasser(stelle|hahn|spender)?(?!\p{L})|nachfüll|brunnen(?!\p{L})/],['b',/bäcker|backhaus|backshop/],['r',/fahrradladen|radladen|fahrradwerkstatt|bike ?shop/],['a',/apotheke/],['k',/tankstelle|tank ?treff|tankhof|autohof|tanken(?!\p{L})|(?<!\p{L})(tanke|aral|shell|esso|jet|total|star)(?!\p{L})/],['l',/(?<!\p{L})(rewe|edeka|aldi|lide?l|e-center|netto|penny|kaufland|nahkauf|supermarkt|hofladen|dorfladen|kiosk|laden)(?!\p{L}{3})/],['e',/café|(?<!\p{L})(cafe|imbiss|bistro|pizzeria|eisdiele|verpflegung|gasthof|gasthaus)(?!\p{L}{3})|restaurant/],['d',/(?<!\p{L})(bahnhof|hbf)(?!\p{L})/]].map(([a,m])=>[a,new RegExp(m.source,'iu')]),ARTM=new Map();
const ausNamen=n=>{if(!n)return'';if(ARTM.has(n))return ARTM.get(n);let b='',v=1e9;if(!/check\s?poi/i.test(n))for(const[a,m]of WARTS){const i=n.search(m);if(i>=0&&i<v){v=i;b=a}}if(ARTM.size>3000)ARTM.clear();ARTM.set(n,b);return b};
const art=c=>c.k??ausNamen(c.name);
const fehlt=c=>{const a=art(c);return c.g?.z===0||!!a&&(c.g?.[a]===0||c.g?.[a]!==1&&/^kein(e|en)?\s/i.test(c.name||''))};
const hat=(c,a)=>c.g?.z!==0&&(c.g?.[a]!=null?c.g[a]===1:!fehlt(c)&&(art(c)===a||a==='e'&&art(c)==='b'));
const KEIN={w:'kein Wasser',t:'kein WC',e:'kein Essen',b:'kein Bäcker',l:'kein Laden',h:'kein Hotel',k:'keine Tanke',s:'kein Shelter',c:'kein Camping',r:'kein Radladen',a:'keine Apotheke',d:'kein Bahnhof',v:'kein Rastplatz',m:'keine Haltestelle'};
const kein=c=>KEIN[art(c)]||'nicht nutzbar';
// „Toiletten: NICHT vorhanden“ ist eindeutig, „Eigentlich NICHT vorhanden“ oder „eventuell“ nicht
const SAGT=[['t','toiletten?|wc'],['w','(?:trink)?wasser'],['e','verpflegung|essen'],['l','laden|supermarkt'],['h','übernachtung|schlafplatz']].map(([a,w])=>[a,new RegExp(`(?<!\\p{L})(kein(?:e|en)?\\s+)?(?:${w})(?!\\p{L})\\s*(:?)\\s*([^\\n.;,]{0,40})`,'iu')]);
function ausText(t){const g={};for(const[a,m]of SAGT){const x=String(t||'').match(m);if(!x||/eigentlich|eventuell|evtl|vielleicht|ggf/i.test(x[3])||/(eigentlich|eventuell|evtl\.?|vielleicht|ggf\.?)\s*$/i.test(t.slice(0,x.index)))continue;if(x[1]&&!x[2]||/^(leider\s+)?(nicht|kein(e|en)?|nein)(?!\p{L})/iu.test(x[3]))g[a]=0;else if(x[2]&&/^(ja|vorhanden|gibt es)(?!\p{L})/iu.test(x[3]))g[a]=1}return g}
// Name für die kurze Zeile auf dem DURA
const DK=[[/Übernachtung(?!\p{L})/giu,'Nacht'],[/Check\s?poi(?:n?t|n)(?!\p{L})/giu,'Check'],[/Tankstelle(?!\p{L})/giu,'Tanke'],[/Bäckerei(?!\p{L})/giu,'Bäcker'],[/Toiletten?(?!\p{L})/giu,'WC']];
const dur=n=>{n=String(n||'');for(const[a,b]of DK)n=n.replace(a,b);return n};
const durName=c=>fehlt(c)?art(c)?kein(c):'zu: '+dur(c.name||''):dur(c.name);
// Kopie der GPX-Datei: Wegpunkte und Routenname neu, alles andere bleibt Zeichen für Zeichen.
// km: Kilometer im Namen. neu: Strecke wurde durch Umwege geändert und wird neu geschrieben. typ: fehlender Radtyp
function edit(src,p,cps,title,{km=true,neu=false,typ=''}={}){
  const q=(src.match(/<([\w-]+:)?gpx[\s>]/)||[])[1]||'',t=n=>q+n;
  let s=src.replace(new RegExp(`[ \\t]*<${t('wpt')}\\b[^>]*?(/>|>[\\s\\S]*?</${t('wpt')}>)\\r?\\n?`,'g'),'');
  const w=cps.map((c,i)=>{const a=c.lat!=null&&hav(c,at(p,c.d))<150?c:at(p,c.d);return`  <${t('wpt')} lat="${a.lat.toFixed(6)}" lon="${a.lon.toFixed(6)}">\n    <${t('name')}>${esc(label(p,c,i,km))}</${t('name')}>\n${c.inf?`    <${t('desc')}>${esc(c.inf)}</${t('desc')}>\n`:''}    <${t('sym')}>${esc(c.sym||'Flag, Blue')}</${t('sym')}>\n  </${t('wpt')}>\n`}).join('');
  const linie=p.map(o=>`      <${t('trkpt')} lat="${o.lat}" lon="${o.lon}">${Number.isFinite(o.ele)?`<${t('ele')}>${o.ele}</${t('ele')}>`:''}</${t('trkpt')}>`).join('\n');
  if(!new RegExp(`<${t('trkpt')}\\b`).test(s)){
    const e=s.search(new RegExp(`[ \\t]*<${t('rte')}\\b`));
    s=s.slice(0,e)+`  <${t('trk')}>\n    <${t('trkseg')}>\n`+linie+`\n    </${t('trkseg')}>\n  </${t('trk')}>\n</${t('gpx')}>\n`;
  }else if(neu){const a=s.search(new RegExp(`<${t('trkseg')}\\b`)),z=s.lastIndexOf(`</${t('trkseg')}>`);s=s.slice(0,a)+`<${t('trkseg')}>\n`+linie+'\n    '+s.slice(z)}
  // Radtyp setzen; der Dateityp in einem <link> bleibt unberührt
  if(typ){const a=s.search(new RegExp(`<${t('trk')}\\b`)),z=s.search(new RegExp(`[ \\t]*<${t('trkseg')}\\b`)),l=[];
    const k=s.slice(a,z).replace(new RegExp(`<${t('link')}[\\s\\S]*?</${t('link')}>`,'g'),x=>`\u0001${l.push(x)-1}\u0001`).replace(new RegExp(`\\s*<${t('type')}>[^<]*</${t('type')}>`),'').replace(/\u0001(\d+)\u0001/g,(_,i)=>l[i]);
    s=s.slice(0,a)+k.replace(/\s*$/,'\n')+`    <${t('type')}>${esc(typ)}</${t('type')}>\n`+s.slice(z)}
  const i=s.search(new RegExp(`[ \\t]*<${t('(rte|trk)')}\\b`));s=s.slice(0,i)+w+s.slice(i);
  const nm=`<${t('name')}>${esc(title)}</${t('name')}>`,old=new RegExp(`<${t('name')}>[^<]*</${t('name')}>|<${t('name')}><!\\[CDATA\\[[\\s\\S]*?\\]\\]></${t('name')}>`);
  s=s.replace(new RegExp(`(<${t('trk')}\\b[^>]*>)([\\s\\S]*?)(?=<${t('trkseg')}\\b)`),(_,a,b)=>a+(old.test(b)?b.replace(old,()=>nm):`\n    ${nm}`+b));
  return s.replace(new RegExp(`(<${t('metadata')}\\b[^>]*>)([\\s\\S]*?)(</${t('metadata')}>)`),(_,a,b,c)=>a+(/^\s*$/.test(b)?b:b.replace(new RegExp(`^(\\s*)<${t('name')}>[^<]*</${t('name')}>`),(_,g)=>g+nm))+c);
}

// ---------------------------------------------------------------- Umwege
// Nächste Stelle der Strecke zu einem Ort, gesucht nur zwischen den Metern von und bis
function nahe(p,w,von=0,bis=1e12){
  const kx=Math.cos(w.lat*rad)*R*rad,ky=R*rad;let off=1e12,d=0;
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i];if(b.d<von)continue;if(a.d>bis)break;
    const ax=(a.lon-w.lon)*kx,ay=(a.lat-w.lat)*ky,dx=(b.lon-w.lon)*kx-ax,dy=(b.lat-w.lat)*ky-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,v=Math.hypot(ax+t*dx,ay+t*dy);
    if(v<off){off=v;d=a.d+t*(b.d-a.d)}
  }
  return{off,d};
}
const laenge=L=>L.reduce((s,o,i)=>i?s+hav(L[i-1],o):0,0),runde=o=>({...o,lat:+o.lat.toFixed(6),lon:+o.lon.toFixed(6)});
// weg: Antwort des Planers, von der Strecke über das Ziel z zurück zur Strecke. m: Meter der Strecke bei z, w: Suchweite.
// Ergebnis: hin (gleicher Weg hin und zurück) und durch (vorn ab, hinten wieder drauf), je mit Mehrweg in Metern
// immer: durch auch dann, wenn hin und zurück kürzer wäre, zum Beispiel beim Ziehen der Linie
function umweg(p,weg,z,m,w,fest,immer){
  const von=m-w-400,bis=m+w+400;let k=0,v=1e12;weg.forEach((o,i)=>{const e=hav(o,z);if(e<v){v=e;k=i}});
  const spitze=weg[k];if(nahe(p,spitze,von,bis).off<=14)return{an:nahe(p,spitze,von,bis).d,rest:v};
  // Vom Ziel weg gehen, bis die Strecke erreicht ist
  const bein=L=>{
    if(fest){const e=L[L.length-1];return L.length<2?null:{d:nahe(p,e,von,bis).d,G:L.slice(1,-1),ele:NaN}}
    const G=[];let vor=null;
    for(let i=1;i<L.length;i++){
      const a=L[i-1],b=L[i],n=Math.max(1,Math.ceil(hav(a,b)/5));
      for(let j=1;j<=n;j++){const t=j/n,q={lat:a.lat+t*(b.lat-a.lat),lon:a.lon+t*(b.lon-a.lon),ele:a.ele+t*(b.ele-a.ele)},s=nahe(p,q,von,bis);
        if(vor&&s.off>=vor.off)return{d:vor.d,G,ele:vor.ele};if(s.off<=14)vor={...s,ele:q.ele}}
      if(!vor)G.push(b);
    }
    if(vor)return{d:vor.d,G,ele:vor.ele};
    const e=L[L.length-1],s=nahe(p,e,von,bis);return s.off<=120?{d:s.d,G,ele:e.ele}:null;
  };
  const vorn=bein(weg.slice(0,k+1).reverse()),hinten=bein(weg.slice(k)),ab=b=>runde({...at(p,b.d),ele:b.ele});
  for(const b of[vorn,hinten])if(b)b.l=laenge([spitze,...b.G,ab(b)]);
  // Höhen an die der Strecke anschließen, damit an den Übergängen keine Stufe entsteht
  const hoehen=(L,da,db)=>{const A=at(p,da).ele,B=at(p,db).ele,g=laenge(L);if(!Number.isFinite(A)||!Number.isFinite(B))return L.map(({lat,lon})=>({lat,lon,ele:NaN}));
    // Ohne Höhen vom Planer: gleichmäßig zwischen den Höhen der Strecke, das erfindet keinen Anstieg
    if(!L.every(o=>Number.isFinite(o.ele))){let s=0;return L.map((o,i)=>{if(i)s+=hav(L[i-1],o);return{lat:o.lat,lon:o.lon,ele:+(A+(B-A)*(g?s/g:0)).toFixed(1)}})}
    const u=A-L[0].ele,x=B-L[L.length-1].ele;let s=0;return L.map((o,i)=>{if(i)s+=hav(L[i-1],o);const t=g?s/g:0;return{lat:o.lat,lon:o.lon,ele:+(o.ele+(1-t)*u+t*x).toFixed(1)}})};
  const r={rest:v};const b=!hinten||vorn&&vorn.l<=hinten.l?vorn:hinten;if(!b)return null;
  r.hin={von:b.d,bis:b.d,zu:b.l,mehr:2*b.l,k:1+b.G.length,L:hoehen([ab(b),...[...b.G].reverse(),spitze,...b.G,ab(b)].map(runde),b.d,b.d)};
  if(vorn&&hinten&&hinten.d-vorn.d>20){const e=hinten.d-vorn.d,mehr=vorn.l+hinten.l-e;if(immer||mehr<r.hin.mehr-50)r.durch={von:vorn.d,bis:hinten.d,zu:vorn.l,mehr,ersetzt:e,k:1+vorn.G.length,L:hoehen([ab(vorn),...[...vorn.G].reverse(),spitze,...hinten.G,ab(hinten)].map(runde),vorn.d,hinten.d)}}
  return r;
}
// Umweg v in die Strecke setzen, u ist seine Kennung. alt: was er ersetzt, für den Rückweg
function einbau(p,v,u){
  const in_=o=>o.d>=v.von-.05&&o.d<=v.bis+.05;
  return{p:measure([...p.filter(o=>o.d<v.von-.05),...v.L.map(o=>({...o,u})),...p.filter(o=>o.d>v.bis+.05)]),alt:p.filter(in_).map(o=>[o.lat,o.lon,o.ele,o.u||0])};
}
const aus=a=>a.map(([lat,lon,ele,u])=>({lat,lon,ele:ele==null?NaN:ele,...(u?{u}:{})}));
function ausbau(p,u,alt){let a=-1,z=-1;p.forEach((o,i)=>{if(o.u===u){if(a<0)a=i;z=i}});return a<0?p:measure([...p.slice(0,a),...aus(alt),...p.slice(z+1)])}
// Ergebnis der Wegsuche auf dem iPhone in dieselbe Form bringen wie die Antwort des Planers
function ausNetz(p,e,z,m,w,immer){
  if(e.an!=null)return{an:e.an,rest:e.rest};const H=e.hin,r=umweg(p,[...H].reverse().concat(H.slice(1)),H[0],m,w,true);if(!r)return null;if(!r.hin)return{...r,rest:e.rest};
  delete r.durch;r.rest=e.rest;if(e.durch){const d=umweg(p,[...e.durch[0]].reverse().concat(e.durch[1].slice(1)),H[0],m,w,true,immer)?.durch;if(d&&(immer||d.mehr<r.hin.mehr-50))r.durch=d}return r;
}
return{art,fehlt,hat,kein,ausText,dur,infText,measure,total,at,passes,place,tidy,legs,parse,esc,safe,rein,short,kurzName,label,breit,kuerze,edit,hav,nahe,umweg,ausNetz,einbau,ausbau,aus};
})();
