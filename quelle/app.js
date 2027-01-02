{
const $=i=>document.getElementById(i),esc=Core.esc,rad=Math.PI/180;
const nf=new Intl.NumberFormat('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1}),km=m=>nf.format(m/1000),strecke=m=>m<995?`${Math.max(10,Math.round(m/10)*10)}\u00a0m`:`${km(m)}\u00a0km`;
const TYP={racebike:'Rennrad',mtb_easy:'Gravel',mtb:'Mountainbike',mtb_advanced:'Mountainbike',touringbicycle:'Tourenrad',e_racebike:'E-Rennrad',e_mtb_easy:'E-Gravel',e_mtb:'E-Mountainbike',e_touringbicycle:'E-Bike',cycling:'Fahrrad',gravel_cycling:'Gravel',road_biking:'Rennrad',mountain_biking:'Mountainbike',running:'Laufen',jogging:'Laufen',hike:'Wandern',hiking:'Wandern',walking:'Gehen'};
// Feld „Dein Name“ in Rückfragen
const NAMFELD=()=>`<label for="frn">Dein Name</label><input id="frn" value="${esc(OPT.name||'')}" maxlength="30" autocomplete="off" enterkeyhint="done">`;
// Winkel zum Aufklappen: nach rechts, unten oder oben
const WINKEL=r=>`<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="${{r:'M6 3L12 9L6 15',u:'M3 6L9 12L15 6',o:'M3 12L9 6L15 12'}[r]}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// Mitteilungen an web.js, das sie im Browser erledigt
const post=window.__post=[];
// Womit die App läuft, für Hinweise wie „Dafür braucht das iPhone Internet“
const GERAET=/iPhone/.test(navigator.userAgent)?'iPhone':/iPad/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1?'iPad':/Android/.test(navigator.userAgent)?'Handy':'Gerät';

// ---------------------------------------------------------------- Zeichen
const FARBE={w:'#0a6db4',t:'#3b4a63',e:'#b0215a',b:'#7a4a1e',l:'#6d3bbd',k:'#4b5563',c:'#0b6b5d',h:'#0b6b5d',r:'#0e7490',a:'#c81e1e',d:'#20262e',v:'#5c6b12',x:'#1b1f1a'};
const WORT={s:'Shelter',w:'Wasser',e:'Essen',b:'Bäcker',l:'Laden',t:'WC',c:'Camping',h:'Hotel',k:'Tanken',r:'Fahrrad',a:'Apotheke',d:'Bahnhof',v:'Sehen',m:'Halt'};
const EINZELN={s:'Shelter',w:'Wasser',e:'Essen',b:'Bäcker',l:'Laden',t:'WC',c:'Camping',h:'Hotel',k:'Tankstelle',r:'Fahrrad',a:'Apotheke',d:'Bahnhof',v:'Rastplatz',m:'Haltestelle',x:'Eigener Punkt'};
const UNTER={cemetery:'Friedhof',grave_yard:'Friedhof',drinking_water:'Trinkwasser',picnic_site:'Rastplatz',viewpoint:'Aussicht',museum:'Museum',castle:'Schloss',swimming_area:'Badestelle',cafe:'Café',ice_cream:'Eis',fast_food:'Imbiss',biergarten:'Biergarten',hostel:'Herberge',guest_house:'Pension',hospital:'Klinik',bicycle_repair_station:'Radstation',butcher:'Fleischer',beverages:'Getränke'};
const INNEN={x:'<path d="M7 21V4h11l-3 4 3 4H7"/>',e:'<path d="M5 3v5a2.5 2.5 0 0 0 5 0V3M7.5 3v18M17 21V3c-2.5 1.5-3.5 5-3.5 9H17"/>',b:'<path d="M6 19h12a1 1 0 0 0 1-1v-6c1.500-.7 2-1.800 2-3 0-2-1.500-4-4-4H7C4.500 5 3 7 3 9c0 1.200.5 2.300 2 3v6a1 1 0 0 0 1 1ZM9.500 9v3M14.500 9v3"/>',l:'<path d="M2.500 4h3l2.600 11h9.800l2.200-8H6.400"/><path d="M9.500 19.500h.01M16.500 19.500h.01" stroke-width="4"/>',w:'<path d="M12 3c3.500 4.300 6 7.700 6 11a6 6 0 0 1-12 0c0-3.300 2.500-6.700 6-11Z" fill="#fff"/>',k:'<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3.500 21h12M7.500 8h4M14 12h1.500a1.500 1.500 0 0 1 1.500 1.500V17a1.500 1.500 0 0 0 3 0V9l-3-3"/>',c:'<path d="M12 5 3 20h18ZM12 12l-4 8M12 12l4 8"/>',h:'<path d="M3 5v15M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-7v6"/><path d="M7 12.300h.01" stroke-width="4.500"/>',r:'<circle cx="6" cy="16.500" r="3.700"/><circle cx="18" cy="16.500" r="3.700"/><path d="M6 16.500 9.500 9h5.500l3 7.500M9.500 9l4 7.500 2.500-6M8 6.500h3M14.500 6.500h2"/>',a:'<path d="M12 4.500v15M4.500 12h15" stroke-width="5"/>',d:'<path d="M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2ZM5 11h14M8 18l-2 3M16 18l2 3"/><path d="M8.700 14.600h.01M15.300 14.600h.01" stroke-width="3.400"/>',v:'<path d="m12 3.500 2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6-4.400-4.200 6-.8Z" fill="#fff"/>',t:'<path d="m1.800 7 2.300 10L6.800 9l2.700 8L11.800 7M21.500 9.200A4.300 4.300 0 0 0 18 7.300c-2.500 0-4 2-4 4.700s1.500 4.700 4 4.700a4.300 4.300 0 0 0 3.500-1.900"/>'};
const svg=(k,g=28)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${g}" height="${g}" viewBox="0 0 28 28" aria-hidden="true">${k==='s'?'<rect x="1.500" y="1.500" width="25" height="25" rx="6" fill="#ffd21f" stroke="#000" stroke-width="2"/><g transform="translate(5 4.600) scale(.75)"><path d="M3 11.500 12 4l9 7.500M5.500 10v10.500M18.500 10v10.500M5.500 15.500h13" fill="none" stroke="#000" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"/></g>':k==='m'?'<circle cx="14" cy="14" r="12" fill="#ffd21f" stroke="#0a6b34" stroke-width="3"/><path d="M10 8.500v11M18 8.500v11M10 14h8" fill="none" stroke="#0a6b34" stroke-width="3.200"/>':`<circle cx="14" cy="14" r="12.500" fill="${FARBE[k]}" stroke="#fff" stroke-width="2"/><g transform="translate(6.200 6.200) scale(.65)" fill="none" stroke="#fff" stroke-width="2.700" stroke-linejoin="round" stroke-linecap="round">${INNEN[k]}</g>`}</svg>`;
const FAHNE='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 14V2.500h8.500l-2 3 2 3H4" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
const KREUZ=(g=22)=>`<svg width="${g}" height="${g}" viewBox="0 0 22 22" aria-hidden="true"><path d="M4 4 18 18M18 4 4 18" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/></svg>`;
const PFEIL='<svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M11.500 2.500 3 11l8.500 8.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BILDER={};for(const k of['s','m',...Object.keys(FARBE)]){const i=new Image();i.onload=()=>{BILDER[k]=i;neuMalen()};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(k,96))}

// ---------------------------------------------------------------- Zustand
let S=null,PUNKTE=[],ORTE=new Map(),AUS=new Set(['m']),A={art:'tour'},ORT=null,FOLGT=false,OFFEN=-1,OPT={km:true,rad:'',watt:150,fahrer:80,pause:0,start:'08:00',weite:2,auto:true,wind:true,rnr:0,raeder:[{n:'Rennrad',kg:9,a:'rennrad'},{n:'Gravelbike',kg:11,a:'gravel'},{n:'MTB',kg:13,a:'mtb'}],gep:[{n:'Trinken, Werkzeug',kg:2,an:true},{n:'Gepäck',kg:5,an:false}]},GEL=new Set(),MEHR=[],HIER=false;
const V={x:.5,y:.5,s:2**17};let B=0,H=0,q=1,angefasst=false;
const zoom=()=>Math.log2(V.s/512),X=x=>(x-V.x)*V.s+B/2,Y=y=>(y-V.y)*V.s+H/2;
const T=()=>Core.total(S.points),stelle=d=>{const p=Core.at(S.points,d);return[Karte.nx(p.lon),Karte.ny(p.lat)]};
const nameVon=(p)=>{if(p.k==='x')return p.ort||'Punkt';const w=p.k==='s'||p.k==='m'?(p.n||EINZELN[p.k]):(p.n||UNTER[p.u]||EINZELN[p.k]),o=p.ort||'';let n=w;if(o&&!w.toLowerCase().includes(o.toLowerCase())&&(w+' '+o).length<=24)n=w+' '+o;return Core.kurzName(n)};

// ---------------------------------------------------------------- Ausschnitt
const oben=()=>{const r=$('leiste').getBoundingClientRect();return(A.art==='details'?r.top-4:r.bottom)+4},unten=()=>WEIT?H:blattOben();
function passe(L,rand=34){
  let a=1,b=1,c=0,d=0;for(const[x,y]of L){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
  const o=oben(),u=unten(),s=Math.min((B-2*rand)/Math.max(1e-9,c-a),(u-o-2*rand)/Math.max(1e-9,d-b),512*2**15);
  return{s,x:(a+c)/2,y:(b+d)/2-((o+u)/2-H/2)/s};
}
let flug=0;
function fliege(z,ms=420){
  cancelAnimationFrame(flug);const a={...V},t0=performance.now();
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)ms=0;
  const f=t=>{const u=ms?Math.min(1,(t-t0)/ms):1,e=1-(1-u)**3;V.s=a.s*(z.s/a.s)**e;const k=Math.abs(z.s-a.s)<1?e:(1/V.s-1/a.s)/(1/z.s-1/a.s);V.x=a.x+(z.x-a.x)*k;V.y=a.y+(z.y-a.y)*k;lege();neuMalen();if(u<1)flug=requestAnimationFrame(f);else ruhe()};flug=requestAnimationFrame(f);
}
const mitte=(x,y,s=V.s)=>({x,y:y-((oben()+unten())/2-H/2)/s,s});

// ---------------------------------------------------------------- Zeichnen
const RAND=80,grund=$('grund'),gg=grund.getContext('2d',{alpha:false}),og=$('oben').getContext('2d');let G0=null,GV=null,gemalt=0,geordnet=0,kost=20,wartet=0;
// Breites Fenster (PC, quer gehaltenes Tablet): links stehen Tour und Checkpoints, die Karte beginnt bei LX
const LINKS=380;let WEIT=false,LX=0;
function fenster(){WEIT=innerWidth>=900&&innerHeight>=560;LX=WEIT?LINKS:0;document.documentElement.classList.toggle('weit',WEIT);document.body.classList.toggle('ohne',!S)}
function groesse(){fenster();B=innerWidth-LX;H=innerHeight;q=Math.min(3,devicePixelRatio||1);for(const[c,w,h]of[[grund,B+2*RAND,H+2*RAND],[$('oben'),B,H]]){c.width=w*q;c.height=h*q;c.style.width=w+'px';c.style.height=h+'px'}}
// vx, vy: so viele Punkte neben der Mitte zeichnen, damit beim Ziehen vorn mehr Karte bereitliegt
function maleGrund(vx=0,vy=0){
  const t0=performance.now(),mx=V.x+vx/V.s,my=V.y+vy/V.s,art=ansicht(),r=Karte.zeichne(gg,B+2*RAND,H+2*RAND,mx,my,V.s,q,art,art==='h'?routenRaster(mx,my):null);G0={x:mx,y:my,s:V.s};GV={...V};gemalt=performance.now();kost=.5*kost+.5*(gemalt-t0);lege();
  const t='© '+(art==='k'?'OpenStreetMap, OpenMapTiles, OpenFreeMap':art==='h'?'Mapterhorn, OpenStreetMap, OpenMapTiles':r.quelle+', OpenStreetMap');if($('quelle').textContent!==t){$('quelle').textContent=t;$('quelle').classList.toggle('lang',t.length>58)}
  $('hlinie').hidden=!r.schritt;if(r.schritt)$('hlinie').textContent=`Linien alle ${r.schritt} m`;document.body.classList.toggle('mith',!!r.schritt);
  if(navigator.onLine===false&&art!=='k'&&KHIN!==S&&(art==='s'||!r.hoehen)){KHIN=S;melde(art==='s'?'Satellitenbilder brauchen Internet.':'Die Höhen sind hier nicht gespeichert. Speichere die Route mit Internet neu.')}
  for(const o of r.orte){const k=o.n+Math.round(o.x*4000);if(!ORTE.has(k))ORTE.set(k,o)}
  return r.fehlt;
}
// Karte, Satellit oder Höhen
let KHIN=null,SPS=null;const ansicht=()=>/^[sh]$/.test(OPT.ka)?OPT.ka:'k';
// Darstellung: '' immer hell, 's' wie das System mit heller Karte, 'n' Nacht, auch die Karte. Die Wahl liegt zusätzlich im localStorage, damit beim Start nichts hell aufblitzt
let NACHT=false;const SYSD=matchMedia('(prefers-color-scheme:dark)');
// Ohne Wahl richtet sich die App nach dem Gerät: 'h' immer hell, 'n' Nacht, alles andere wie das System
const dar=v=>v==='h'||v==='n'?v:'s';
function darstellung(v=OPT.dar){v=dar(v);const d=v==='n'||v==='s'&&SYSD.matches,k=document.documentElement;NACHT=v==='n'&&ansicht()==='k';k.classList.toggle('dunkel',d);k.classList.toggle('nacht',v==='n');k.dataset.ka=ansicht();const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#1c1c1e':'#ff7a00'}
try{darstellung(localStorage.getItem('darstellung')||'')}catch(e){}
// Kleine Bilder der drei Ansichten: oben die Karte, unten der Bereich mit der Tour
const darBild=k=>{const teil=(x,b,hell)=>`<rect x="${x}" width="${b}" height="84" fill="${k==='n'?'#3a3a3c':'#f4f0e4'}"/><rect x="${x}" y="84" width="${b}" height="66" fill="${hell?'#ff7a00':'#1c1c1e'}"/>`,kn=(x,y,b,h,f)=>`<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${h/3}" fill="${f}"/>`;
  return`<svg width="76" height="139" viewBox="0 0 82 150" aria-hidden="true"><clipPath id="da${k}"><rect width="82" height="150" rx="11"/></clipPath><g clip-path="url(#da${k})">${k==='s'?teil(0,41,1)+teil(41,41,0):teil(0,82,k==='h')}<path d="M12 66Q24 22 42 40T70 24" fill="none" stroke="#1a1109" stroke-width="7" stroke-linecap="round"/><path d="M12 66Q24 22 42 40T70 24" fill="none" stroke="#ff7a00" stroke-width="4.500" stroke-linecap="round"/>${kn(9,97,26,7,k==='n'?'#f5f5f7':'#1a1109')}${kn(8,120,27,16,k==='n'?'#3a3a3c':'#fff')}${kn(47,120,27,16,k==='h'?'#1a1109':'#ff8a1f')}</g><rect x=".75" y=".75" width="80.500" height="148.500" rx="10.500" fill="none" stroke="#a19a8f" stroke-width="1.500"/></svg>`};
const DARW=()=>({s:['Wie das System','Dunkel, wenn dein '+GERAET+' dunkel eingestellt ist. Die Karte bleibt hell.'],h:['Hell','Immer hell und orange.'],n:['Nacht','Immer dunkel, auch die Karte.']});
const darHtml=()=>`<div class="fb"><div class="darst" role="radiogroup" aria-label="Darstellung">${Object.entries(DARW()).map(([k,[w]])=>`<button data-tu="dar" data-k="${k}" role="radio" aria-checked="${dar(OPT.dar)===k}">${darBild(k)}<b>${w}</b><i aria-hidden="true"></i></button>`).join('')}</div><p>${DARW()[dar(OPT.dar)][1]}</p></div>`;
const darNeu=()=>{darstellung();try{localStorage.setItem('darstellung',OPT.dar||'')}catch(e){}if(S){ordne();neuMalen()}};SYSD.addEventListener?.('change',()=>{if(dar(OPT.dar)==='s')darNeu()});
// Wo die Route liegt, stehen keine Höhenzahlen. Die Farben richten sich nach den Höhen der ganzen Tour
function routenRaster(mx=V.x,my=V.y){
  if(SPS!==S.points){SPS=S.points;let a=1e9,b=-1e9;for(const p of S.points)if(Number.isFinite(p.ele)){a=Math.min(a,p.ele);b=Math.max(b,p.ele)}Karte.setzeSpanne(b>a?[a-(b-a)*.05,b+(b-a)*.12]:null)}
  const M=new Set(),dx=B/2+RAND-mx*V.s,dy=H/2+RAND-my*V.s;let u=null;
  for(const[wx,wy]of S.welt){const x=wx*V.s+dx,y=wy*V.s+dy;if(u&&Math.max(Math.min(u[0],x),-40)<=Math.min(Math.max(u[0],x),B+2*RAND+40)&&Math.max(Math.min(u[1],y),-40)<=Math.min(Math.max(u[1],y),H+2*RAND+40)){const n=Math.min(400,Math.ceil(Math.hypot(x-u[0],y-u[1])/9));for(let i=0;i<=n;i++){const a=u[0]+(x-u[0])*i/Math.max(1,n),b=u[1]+(y-u[1])*i/Math.max(1,n);for(const[p,q]of[[0,0],[13,0],[-13,0],[0,11],[0,-11]])M.add(((a+p)/20|0)+'_'+((b+q)/20|0))}}u=[x,y]}
  return M;
}
const KBILD={k:'<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="2" y="2" width="22" height="22" rx="4" fill="#f4f0e4" stroke="#1a1108" stroke-width="1.800"/><path d="M3 17L11 12L15 3M11 12L23 19" fill="none" stroke="#ff7a00" stroke-width="3"/></svg>',s:'<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="2" y="2" width="22" height="22" rx="4" fill="#3d6b45"/><path d="M2 15l9-4 5 13H5a3 3 0 0 1-3-3Z" fill="#b9a36a"/><path d="M14 2h7a3 3 0 0 1 3 3v8l-8-3Z" fill="#86ab5d"/><rect x="2" y="2" width="22" height="22" rx="4" fill="none" stroke="#1a1108" stroke-width="1.800"/></svg>',h:'<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="2" y="2" width="22" height="22" rx="4" fill="#dfe3b4" stroke="#1a1108" stroke-width="1.800"/><path d="M5 17q1-9 8-10t8 7-7 6-9-3ZM9 15.500q1-4.500 4-4.500t4 3.500-4 3-4-2Z" fill="none" stroke="#8a4f22" stroke-width="1.800"/></svg>'};
function kartenMenue(){const m=$('kmenu');$('kwahl').setAttribute('aria-expanded',!m.hidden);if(!m.hidden)m.innerHTML=[['k','Karte'],['s','Satellit'],['h','Höhen']].map(([k,t])=>`<button data-tu="kz" data-k="${k}" role="radio" aria-checked="${ansicht()===k}"><span>${KBILD[k]}</span>${t}${ansicht()===k?'<svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true"><path d="M2 8l6 6L18 2" fill="none" stroke="#1a1108" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</button>`).join('')}
addEventListener('pointerdown',e=>{if(!$('kmenu').hidden&&!e.target.closest?.('#kmenu,#kwahl')){$('kmenu').hidden=true;kartenMenue()}},true);
function lege(){if(!G0)return;const k=V.s/G0.s;grund.style.transform=`translate(${X(G0.x)-k*(B+2*RAND)/2}px,${Y(G0.y)-k*(H+2*RAND)/2}px) scale(${k})`}
function schiebe(){lege();mitziehen();neuMalen()}
// Beim Ziehen und Zoomen: Karte neu zeichnen, bevor ein Rand zu sehen ist oder wenn neue Kacheln da sind. Langsame Geräte zeichnen seltener
let bewegt=false,frischeK=false;
function mitziehen(){
  if(!G0||!S||B<50||H<50)return;const j=performance.now(),seit=j-gemalt;if(seit<Math.max(50,kost*3))return;
  const k=V.s/G0.s,l=X(G0.x)-k*(B+2*RAND)/2,o=Y(G0.y)-k*(H+2*RAND)/2,rand=Math.min(-l,-o,l+k*(B+2*RAND)-B,o+k*(H+2*RAND)-H);
  if(rand>(k<.98?66:34)&&k<1.7&&!(frischeK&&seit>220))return;frischeK=false;
  const dx=(V.x-GV.x)*V.s,dy=(V.y-GV.y)*V.s,w=Math.hypot(dx,dy),a=Math.abs(k-1)<.02&&w>12?RAND*.55/w:0;maleGrund(dx*a,dy*a);if(j-geordnet>350){geordnet=j;ordne()}
}
function ruhe(){bewegt=false;if(!S||B<50||H<50)return;maleGrund();ordne();neuMalen();zeigeHier()}
Karte.wenn(()=>{frischeK=true;if(wartet||!S||B<50)return;wartet=setTimeout(()=>{wartet=0;if(!S)return;if(bewegt){schiebe();return}maleGrund();ordne();neuMalen()},Math.max(60,160-(performance.now()-gemalt)))});
// Kacheln im Ausschnitt, für die noch keine Punkte geladen sind
function offen(){
  const n=16384,z=1/V.s,x0=V.x-B/2*z,x1=V.x+B/2*z,y0=V.y+(oben()-H/2)*z,y1=V.y+(unten()-H/2)*z,L=[];if((x1-x0)*(y1-y0)*n*n>90)return[];
  for(let x=Math.floor(x0*n);x<=Math.floor(x1*n);x++)for(let y=Math.floor(y0*n);y<=Math.floor(y1*n);y++)if(!GEL.has(x+'/'+y))L.push([x,y]);return L;
}
function zeigeHier(){const e=$('hier');e.disabled=HIER;e.textContent=HIER?'Punkte werden geladen …':'Punkte hier laden';e.hidden=!HIER&&(!PUNKTE.length||!offen().length)}
async function ladeHier(){
  const L=offen(),s=S,P=S.points;if(!L.length||HIER)return;HIER=true;zeigeHier();if(OFFP)await OFFP;const r=await Karte.sammle(L,P,1e9,a=>balken(Math.max(.02,a)));HIER=false;balken(1);if(S!==s)return;
  if(r.fehler>=L.length){melde(`Die Punkte ließen sich nicht laden. Dafür braucht das ${GERAET} Internet.`);zeigeHier();return}
  const da=new Set(PUNKTE.map(p=>p.id)),N=r.punkte.filter(p=>!da.has(p.k+p.la+p.lo)&&!(p.k==='m'&&da.has('s'+p.la+p.lo)));if(!r.fehler)for(const[x,y]of L){GEL.add(x+'/'+y);MEHR.push([x,y])}
  nimmPunkte([...PUNKTE,...N],r.orte,[...FLINIEN,...r.faehren]);post.push({art:'lege',id:S.id,punkte:PUNKTE.map(({x,y,id,...p})=>p),orte:[...ORTE.values()].map(o=>({n:o.n,k:o.k,la:o.la??Karte.la(o.y),lo:o.lo??Karte.lo(o.x)})),faehren:FLINIEN,mehr:MEHR});
  zeigeHier();const w=N.filter(p=>p.k!=='m').length;melde(w?`${w} neue Punkte geladen.`:'Hier gibt es keine weiteren Punkte.');
}
let bild=0;function neuMalen(){if(!bild)bild=requestAnimationFrame(()=>{bild=0;if(S&&B>50)maleOben()})}

// Weg der Strecke im Bild, Punkte unter 1,2 Bildpunkten Abstand fallen weg
function weg(a,b){
  const p=new Path2D(),W=S.welt,P=S.points;let lx=1e9,ly=1e9,drin=false,n=0;
  const i0=a>0?S.points.findIndex(o=>o.d>=a):0,rest=b<T()?S.points.findIndex(o=>o.d>b):P.length,i1=rest<0?P.length:rest,L=[];
  if(a>0)L.push(stelle(a));for(let i=Math.max(0,i0);i<i1;i++)L.push(W[i]);if(b<T())L.push(stelle(b));
  let vor=null;for(const o of L){const x=X(o[0]),y=Y(o[1]),nah=x>-200&&x<B+200&&y>-200&&y<H+200;
    if(nah||drin||(vor&&!(x<-200&&vor[0]<-200||x>B+200&&vor[0]>B+200||y<-200&&vor[1]<-200||y>H+200&&vor[1]>H+200))){if(!drin){vor?p.moveTo(...vor):p.moveTo(x,y);lx=ly=1e9}if(Math.abs(x-lx)+Math.abs(y-ly)>1.2||!nah||o===L[L.length-1]){p.lineTo(x,y);lx=x;ly=y;n++}}
    drin=nah;vor=[x,y]}
  return p;
}
function strich(p,b,f){for(const[w,c]of[[b+5.5,'#fff'],[b+2.6,'#1d1206'],[b,f]]){og.strokeStyle=c;og.lineWidth=w;og.stroke(p)}}
const kreis=(x,y,r,f,s,w)=>{og.beginPath();og.arc(x,y,r,0,7);if(f){og.fillStyle=f;og.fill()}if(s){og.strokeStyle=s;og.lineWidth=w;og.stroke()}};
function schrift(t,x,y,g,w,an='center',f='#1b1f1a'){og.font=`${w} ${g}px Sofia,'Helvetica Neue',Arial,sans-serif`;og.textAlign=an;og.lineJoin='round';og.strokeStyle=NACHT?'#1c1c1e':'#fff';og.lineWidth=3.6;og.strokeText(t,x,y);og.fillStyle=NACHT&&f==='#1b1f1a'?'#d1d1d6':f;og.fillText(t,x,y)}
const zeichenG=()=>{const z=zoom();return z<10.2?{s:21,p:16,m:0,cp:13}:z<12.3?{s:27,p:20.5,m:15,cp:15}:{s:30,p:26,m:19,cp:16}};
// Wetterzeichen, auf der Karte und als kleines Bild in Listen gleich gezeichnet
const WPFEIL='M0 -17L11 -2H5V15H-5V-2H-11Z',WOLKE='M5.5 14.5H17a4.2 4.2 0 0 0 .6-8.35A6 6 0 0 0 6.2 7.3 3.65 3.65 0 0 0 5.5 14.5Z',STRAHL=[0,45,90,135,180,225,270,315].map(w=>{const c=Math.cos(w*Math.PI/180),s=Math.sin(w*Math.PI/180);return`M${(11+7.2*c).toFixed(1)} ${(11+7.2*s).toFixed(1)}L${(11+10*c).toFixed(1)} ${(11+10*s).toFixed(1)}`}).join(''),TROPF='M7.5 17l-1.2 3M12 17l-1.2 3M16.5 17l-1.2 3',FLOCKE='M6.500 18.500h.01M11.500 20.500h.01M16.500 18.500h.01',MOND='M14.500 3.500a8 8 0 1 0 4.500 11.500A7.200 7.200 0 0 1 14.500 3.500Z';
// art: s Sonne, r Regen, n Schnee, w Wolken, m klare Nacht. Jede Zeile: Pfad, Füllung, Strich, Breite
const WETTER={s:[['M11 6.1a4.9 4.9 0 1 0 .01 0Z','#ffc21a','#1a1108',1.6],[STRAHL,'','#1a1108',2]],r:[[WOLKE,'#cfe3f5','#0b4f96',1.7],[TROPF,'','#0b62b8',2]],n:[[WOLKE,'#eef3f8','#0b4f96',1.7],[FLOCKE,'','#0b62b8',3.2]],w:[[WOLKE,'#e3e5e8','#5b5f66',1.7]],m:[[MOND,'#dfe3f0','#3f434a',1.7]]};
const wetterBild=k=>`<svg class="wet" width="22" height="22" viewBox="0 0 23 22" aria-hidden="true">${WETTER[k].map(([p,f,s,b])=>`<path d="${p}" fill="${f||'none'}" stroke="${s}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
// g: Gegenwind in km/h. In Listen zeigt der Pfeil aus Sicht des Fahrers: nach unten von vorn, nach oben von hinten
let wpNr=0;const windBild=g=>{const n=Math.abs(g)<=NEUTRAL,i='wp'+wpNr++;return`<svg class="wpf" width="17" height="21" viewBox="-14 -20 28 38" style="transform:rotate(${n?90:g>0?180:0}deg)" aria-hidden="true">${n?`<clipPath id="${i}"><path d="${WPFEIL}"/></clipPath><path d="${WPFEIL}" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path clip-path="url(#${i})" d="M-21 -41L21 1M-21 -31L21 11M-21 -21L21 21M-21 -11L21 31M-21 -1L21 41" stroke="#3f434a" stroke-width="3.4"/><path d="${WPFEIL}" fill="none" stroke="#3f434a" stroke-width="2.6" stroke-linejoin="round"/>`:`<path d="${WPFEIL}" fill="${windFarbe(g)}" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"/>`}</svg>`};
function maleWind(w,x,y){
  const p=new Path2D(WPFEIL);og.save();og.translate(x,y);og.rotate((w.r+180)*Math.PI/180);og.lineJoin='round';og.lineWidth=6;og.strokeStyle='#fff';og.stroke(p);
  if(Math.abs(w.g)<=NEUTRAL){og.fillStyle='#fff';og.fill(p);og.save();og.clip(p);og.lineWidth=2.4;og.strokeStyle='#3f434a';og.beginPath();for(let k=-40;k<40;k+=6){og.moveTo(-14,k);og.lineTo(14,k+28)}og.stroke();og.restore();og.lineWidth=2.4;og.strokeStyle='#3f434a';og.stroke(p)}else{og.fillStyle=windFarbe(w.g);og.fill(p)}og.restore();
  // Windstärke in km/h am Pfeil
  if(w.z){const t=String(Math.round(w.v)),b=t.length>2?17:t.length>1?13:10,X0=x+w.z[0],Y0=y+w.z[1];og.save();og.beginPath();og.roundRect(X0-b,Y0-10,2*b,20,10);og.fillStyle=NACHT?'#2c2c2e':'#fff';og.fill();og.lineWidth=2;og.strokeStyle=Math.abs(w.g)<=NEUTRAL?'#3f434a':windFarbe(w.g);og.stroke();og.font='800 14px Sofia,Arial,sans-serif';og.textAlign='center';og.textBaseline='middle';og.fillStyle=NACHT?'#f5f5f7':'#1a1108';og.fillText(t,X0,Y0+1);og.restore()}
}
// Schild an der Strecke: Zeichen, Temperatur und Regenmenge, je nachdem, was eingeblendet ist
const schildMass=w=>[w.k&&!w.c&&!w.mm?16:w.k&&w.mm?38:w.k&&w.c?27:w.k?16:19,w.c&&w.mm?18:15];
function maleSchild(w,x,y){
  const[b,h]=schildMass(w),l=w.k?(w.c||w.mm?x-b+5:x-11):0;og.save();og.beginPath();og.roundRect(x-b,y-h,2*b,2*h,h);og.fillStyle=NACHT?'#2c2c2e':'#fff';og.fill();og.lineWidth=2;og.strokeStyle=w.mm?NACHT?'#3d8fe0':'#0b62b8':NACHT?'#48484a':'#1a1108';og.stroke();
  if(w.k){og.save();og.translate(l,y-11);og.lineCap=og.lineJoin='round';for(const[p,f,s,b]of WETTER[w.k]){const q=new Path2D(p);if(f){og.fillStyle=f;og.fill(q)}og.strokeStyle=NACHT&&s==='#1a1108'?'#f5f5f7':NACHT&&s==='#0b62b8'?'#5aa9f5':s;og.lineWidth=b;og.stroke(q)}og.restore()}
  og.textBaseline='middle';og.textAlign=w.k?'left':'center';const tx=w.k?l+26:x;if(w.c){og.font='800 15px Sofia,Arial,sans-serif';og.fillStyle=NACHT?'#f5f5f7':'#1a1108';og.fillText(w.c,tx,y+(w.mm?-6:1))}if(w.mm){og.font=`700 ${w.c?11.5:13}px Sofia,Arial,sans-serif`;og.fillStyle=NACHT?'#8fc4ff':'#0b3f78';og.fillText(w.mm,tx,y+(w.c?8:1))}og.restore();
}
let WE=[],PL=[],NA=[],WA=[],FR=[];const NEUTRAL=5,windFarbe=g=>g>NEUTRAL?'#c81e1e':g<-NEUTRAL?'#0a7d3c':'#5b5f66';
function maleOben(){
  og.setTransform(q,0,0,q,0,0);og.clearRect(0,0,B,H);og.lineJoin=og.lineCap='round';
  for(const n of NA)if(n.unter)schrift(n.t,X(n.x)+n.dx,Y(n.y)+n.dy,n.g,n.w,n.an,n.f);
  const b=Math.min(9,Math.max(3.6,3.6+(zoom()-9)*.85));
  if(ORT?.m!=null&&ORT.nah){strich(weg(0,ORT.m),b,'#a9a59d');strich(weg(ORT.m,T()),b,'#ff7a00')}else strich(weg(0,T()),b,'#ff7a00');
  maleAbschnitte(b);maleWahl(b);maleBelag(b);
  // Fahrtrichtung: weiße Pfeilspitzen auf der Linie
  {const l=b*.55+4.6;for(const f of FR){const x=X(f.x),y=Y(f.y),u=f.u,v=f.v;og.beginPath();og.moveTo(x+u*l,y+v*l);og.lineTo(x-u*l*.8-v*l*.85,y-v*l*.8+u*l*.85);og.lineTo(x-u*l*.35,y-v*l*.35);og.lineTo(x-u*l*.8+v*l*.85,y-v*l*.8-u*l*.85);og.closePath();og.strokeStyle='#1d1206';og.lineWidth=3.2;og.stroke();og.fillStyle='#fff';og.fill()}}
  if(A.art==='punkt'||A.art==='stopp'){
    const p=A.p,L=A.um?.linie,z=new Path2D();if(L)L.forEach(([a,c],i)=>i?z.lineTo(X(a),Y(c)):z.moveTo(X(a),Y(c)));else{const f=stelle(A.um?.an??p.m);z.moveTo(X(f[0]),Y(f[1]));z.lineTo(X(p.x),Y(p.y))}
    if(L){og.strokeStyle='#fff';og.lineWidth=b+4;og.stroke(z);og.setLineDash([9,8])}else og.setLineDash([.1,7]);og.strokeStyle='#1b1f1a';og.lineWidth=L?Math.max(4,b-1):3.5;og.stroke(z);og.setLineDash([])}
  for(const n of NA)if(!n.unter)schrift(n.t,X(n.x)+n.dx,Y(n.y)+n.dy,n.g,n.w,n.an,n.f);
  for(const e of PL)if(BILDER[e.p.k])og.drawImage(BILDER[e.p.k],X(e.p.x)+e.dx-e.g/2,Y(e.p.y)+e.dy-e.g/2,e.g,e.g);
  for(const w of WE)maleSchild(w,X(w.x)+w.dx,Y(w.y)+w.dy);
  for(const w of WA)maleWind(w,X(w.x),Y(w.y));
  const g=zeichenG(),[sx,sy]=S.welt[0],[zx,zy]=S.welt[S.welt.length-1];
  for(const[x,y]of Math.hypot((sx-zx)*V.s,(sy-zy)*V.s)>14?[[sx,sy],[zx,zy]]:[[sx,sy]]){const a=X(x),c=Y(y);kreis(a,c,g.cp-2,'#1b1f1a','#fff',2.5);og.strokeStyle='#fff';og.lineWidth=1.8;og.beginPath();og.moveTo(a-3.5,c+6.5);og.lineTo(a-3.5,c-6);og.lineTo(a+4.5,c-6);og.lineTo(a+2.5,c-3);og.lineTo(a+4.5,c);og.lineTo(a-3.5,c);og.stroke()}
  for(const o of AUFF){const[wx,wy]=stelle((o[0]+o[1])/2),x=X(wx),y=Y(wy);if(x<-30||x>B+30||y<-30||y>H+30)continue;kreis(x,y,17,'#fff6cc','#1a1108',2.5);og.save();og.translate(x-11.9,y-12.500);og.scale(.7,.7);og.lineJoin=og.lineCap='round';SCHIFFP.forEach((d,n)=>{const w=new Path2D(d);if(n<2){og.fillStyle=['#fff','#ffc21a'][n];og.fill(w)}og.strokeStyle=n<2?'#1a1108':'#0a62e0';og.lineWidth=2.800;og.stroke(w)});og.restore();if(zoom()>10.5)schrift('Fähre',x,y+28,15,800)}
  SN=[];const wi=A.art==='cp'?A.i:listOffen()?OFFEN:-1;S.cps.forEach((c,i)=>{if(wi!==i)marke(c,i,g.cp)});
  if(S.cps[wi]){const[x,y]=stelle(S.cps[wi].d);kreis(X(x),Y(y),g.cp+15,'rgb(255 122 0/.3)','#ff7a00',4);marke(S.cps[wi],wi,g.cp+4,'#fff')}
  if(A.art==='stelle'){const[x,y]=stelle(A.d);kreis(X(x),Y(y),g.cp+11,'rgb(255 122 0/.3)','#ff7a00',4);kreis(X(x),Y(y),9,'#fff','#1d1206',3)}
  maleFahrer();maleGriffe();if((A.art==='punkt'||A.art==='stopp')&&BILDER[A.p.k]){const x=X(A.p.x),y=Y(A.p.y);kreis(x,y,30,'rgb(255 122 0/.3)','#ff7a00',4);og.drawImage(BILDER[A.p.k],x-20,y-20,40,40)}
  if(ORT){const x=X(ORT.x),y=Y(ORT.y),r=Math.max(24,Math.min(400,ORT.genau*V.s/(40075016.7*Math.cos(ORT.la*rad))));kreis(x,y,r,'rgb(10 98 224/.18)');kreis(x,y,12.5,'#fff');kreis(x,y,9,'#0a62e0')}
}
// Mit Zeichen steht die Nummer als kleines Schild daneben. Was es nicht gibt, ist blasser und rot durchgestrichen
let SN=[];function marke(c,i,r,f='#ff7a00'){
  const vorbei=ORT?.nah&&c.d<ORT.m,[x,y]=stelle(c.d),a=X(x),b=Y(y),k=Core.art(c),z=Core.fehlt(c),hell=vorbei&&f!=='#fff';
  const weg=()=>{for(const[w,s]of[[6.5,'#fff'],[3.4,'#c81e1e']]){og.lineWidth=w;og.strokeStyle=s;og.lineCap='round';og.beginPath();og.moveTo(a-r,b+r);og.lineTo(a+r,b-r);og.stroke()}};
  if(!k||!BILDER[k]){kreis(a,b,r+1.5,'#fff');kreis(a,b,r-1,hell||z&&f!=='#fff'?'#d6d2ca':f,'#1d1206',2.2);if(z)weg();og.fillStyle='#000';og.textAlign='center';og.font=`800 ${i>8?r*1.02:r*1.18}px Sofia,Arial,sans-serif`;if(z){og.strokeStyle='#fff';og.lineWidth=3.5;og.strokeText(i+1,a,b+r*.4)}og.fillText(i+1,a,b+r*.4);return}
  const g=r+1.5;kreis(a,b,g+2,'#fff');og.globalAlpha=hell?.45:z?.75:1;og.drawImage(BILDER[k],a-g,b-g,2*g,2*g);og.globalAlpha=1;if(z)weg();
  const t=String(i+1),h=8.5,n=t.length>1?h+1.5+(t.length-2)*4:h,m=a+r*.85+n-h,o=b-r*.9;if(f!=='#fff'&&SN.some(q=>Math.abs(q[0]-m)<q[2]+n&&Math.abs(q[1]-o)<15))return;SN.push([m,o,n]);og.beginPath();og.roundRect(m-n,o-h,2*n,2*h,h);og.fillStyle=hell?'#d6d2ca':'#ff7a00';og.fill();og.lineWidth=1.5;og.strokeStyle='#1d1206';og.stroke();og.fillStyle='#000';og.textAlign='center';og.font='800 12.5px Sofia,Arial,sans-serif';og.fillText(t,m,o+4.4);
}

// ---------------------------------------------------------------- Zeichen so verteilen, dass sich nichts überdeckt
const RING=[];for(let x=-46;x<=46;x+=2)for(let y=-46;y<=46;y+=2){const d=Math.hypot(x,y);if(d<=46)RING.push([d,x,y])}RING.sort((a,b)=>a[0]-b[0]);
function maske(){const M=50,C=2,w=Math.ceil((B+2*M)/C),h=Math.ceil((H+2*M)/C),a=new Uint8Array(w*h),k=(v,m)=>Math.max(0,Math.min(m,v));
  return{kasten(x0,y0,x1,y1){const a0=k(Math.ceil((x0+M)/C),w),a1=k(Math.floor((x1+M)/C)+1,w),b0=k(Math.ceil((y0+M)/C),h),b1=k(Math.floor((y1+M)/C)+1,h);for(let y=b0;y<b1;y++)a.fill(1,y*w+a0,Math.max(y*w+a0,y*w+a1))},
    kreis(x,y,r){const cy=Math.round((y+M)/C),e=Math.floor(r/C);for(let j=-e;j<=e;j++){const y1=cy+j;if(y1<0||y1>=h)continue;const v=Math.sqrt(r*r-j*j*C*C),a0=k(Math.ceil((x-v+M)/C),w),a1=k(Math.floor((x+v+M)/C)+1,w);if(a1>a0)a.fill(1,y1*w+a0,y1*w+a1)}},frei(x,y){const i=Math.round((x+M)/C),j=Math.round((y+M)/C);return i>=0&&j>=0&&i<w&&j<h&&!a[j*w+i]}}}
// Pfeilspitzen alle 62 Bildpunkte, Richtung über 16 Bildpunkte gemittelt, damit Zacken nicht stören
function richtung(fest,ob,un){
  FR=[];let L=[];const lauf=()=>{const K=L;L=[];if(K.length<2)return;const s=[0];for(let i=1;i<K.length;i++)s.push(s[i-1]+Math.hypot(K[i][0]-K[i-1][0],K[i][1]-K[i-1][1]));const G=s[s.length-1];let j=1;
    const bei=(w,i)=>{while(i>1&&s[i-1]>w)i--;while(i<K.length-1&&s[i]<w)i++;const t=(w-s[i-1])/(s[i]-s[i-1]||1);return[K[i-1][0]+(K[i][0]-K[i-1][0])*t,K[i-1][1]+(K[i][1]-K[i-1][1])*t,i]};
    for(let w=24;w<G-8;){const m=bei(w,j);j=m[2];const[x,y]=m,a=bei(w-8,j),c=bei(w+8,j),dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy);
      if(d<12||x<8||x>B-8||y<ob+6||y>un-8||fest.some(f=>x+9>f[0]&&x-9<f[2]&&y+9>f[1]&&y-9<f[3])||FR.some(f=>Math.hypot(X(f.x)-x,Y(f.y)-y)<24)){w+=6;continue}
      FR.push({x:(x-B/2)/V.s+V.x,y:(y-H/2)/V.s+V.y,u:dx/d,v:dy/d});fest.push([x-8,y-8,x+8,y+8]);w+=62}};
  let vor=null;for(const o of S.welt){const x=X(o[0]),y=Y(o[1]);
    if(vor){const drin=Math.max(vor[0],x)>-20&&Math.min(vor[0],x)<B+20&&Math.max(vor[1],y)>-20&&Math.min(vor[1],y)<H+20;if(drin){if(!L.length)L.push(vor);const l=L[L.length-1];if(Math.hypot(x-l[0],y-l[1])>=1.5)L.push([x,y])}else if(L.length)lauf()}
    vor=[x,y]}lauf()}
function ordne(){
  PL=[];NA=[];if(!S||B<50||H<50)return;const g=zeichenG(),z=zoom(),fest=[],bei=[],ob=oben(),un=unten();
  let lx=1e9,ly=1e9;for(const o of S.welt){const x=X(o[0]),y=Y(o[1]);if(x<-80||x>B+80||y<-80||y>H+80){lx=1e9;continue}const d=Math.hypot(x-lx,y-ly);if(d<3)continue;if(d<400)for(let t=3;t<d;t+=3)bei.push([lx+(x-lx)*t/d,ly+(y-ly)*t/d]);bei.push([x,y]);lx=x;ly=y}
  const CP=S.cps.map(c=>{const[x,y]=stelle(c.d);return[X(x),Y(y),x,y]});for(const[x,y]of CP)fest.push([x-g.cp-3,y-g.cp-3,x+g.cp+3,y+g.cp+3]);
  for(const o of[S.welt[0],S.welt[S.welt.length-1]])fest.push([X(o[0])-14,Y(o[1])-14,X(o[0])+14,Y(o[1])+14]);
  if(ORT)fest.push([X(ORT.x)-16,Y(ORT.y)-16,X(ORT.x)+16,Y(ORT.y)+16]);if(A.art==='punkt'||A.art==='stopp')fest.push([X(A.p.x)-32,Y(A.p.y)-32,X(A.p.x)+32,Y(A.p.y)+32]);
  for(const o of AUFF){const[x,y]=stelle((o[0]+o[1])/2);fest.push([X(x)-20,Y(y)-19,X(x)+20,Y(y)+(z>10.5?33:16)])}
  for(const k of['ortung','rad','wetter','kwahl']){if($(k).hidden)continue;const o=$(k).getBoundingClientRect();fest.push([o.left-LX-4,o.top-4,o.right-LX+4,o.bottom+4])}
  if(A.art==='pruef'&&PR)for(const o of PR.B)fest.push([X(o.ort[0])-18,Y(o.ort[1])-18,X(o.ort[0])+18,Y(o.ort[1])+18]);
  legeFahrer(fest,bei,ob,un);legeSchilder(fest,bei,ob,un);
  WA=[];const wp=zeigt('w')?windPlan():null;if(wp){let weg=52,vx=null,vy=0;const ab=wp.d0;for(let i=0;i<S.welt.length;i++){const o=S.welt[i],x=X(o[0]),y=Y(o[1]);if(vx!=null&&Math.max(vx,x)>-60&&Math.min(vx,x)<B+60&&Math.max(vy,y)>-60&&Math.min(vy,y)<H+60){const l=Math.hypot(x-vx,y-vy);let s=0;while(l-s>=92-weg){s+=92-weg;weg=0;const t=s/l,px=vx+(x-vx)*t,py=vy+(y-vy)*t,d=S.points[i-1].d+(S.points[i].d-S.points[i-1].d)*t;
      if(d<ab||px<14||px>B-14||py<ob+8||py>un-14||fest.some(f=>px+16>f[0]&&px-16<f[2]&&py+16>f[1]&&py-16<f[3])){weg=70;continue}const w=wp.bei(d);if(!w)continue;let z=null;if(zeigt('v')){const q=(w.r+180)*Math.PI/180,u=Math.sin(q),v=-Math.cos(q);z=[[-u*26,-v*24],[v*25,-u*22],[-v*25,u*22]].find(([a,b])=>px+a>16&&px+a<B-16&&py+b>ob+12&&py+b<un-14&&!fest.some(f=>px+a+15>f[0]&&px+a-15<f[2]&&py+b+12>f[1]&&py+b-12<f[3]));if(!z){weg=70;continue}fest.push([px+z[0]-15,py+z[1]-12,px+z[0]+15,py+z[1]+12])}WA.push({z,x:o[0]+(S.welt[i-1][0]-o[0])*(1-t),y:o[1]+(S.welt[i-1][1]-o[1])*(1-t),d,...w});fest.push([px-16,py-16,px+16,py+16])}weg+=l-s}vx=x;vy=y}}
  richtung(fest,ob,un);
  // Namen: zuerst die Checkpoints, dann Orte
  const trifft=(b,L)=>L.some(c=>b[0]<c[2]&&c[0]<b[2]&&b[1]<c[3]&&c[1]<b[3]),aufWeg=b=>bei.reduce((n,p)=>n+(p[0]>b[0]-3&&p[0]<b[2]+3&&p[1]>b[1]-3&&p[1]<b[3]+3?1:0),0),gez=new Set();
  const setze=(t,wx,wy,gr,w,L,duldet,unter,f)=>{og.font=`${w} ${gr}px Sofia,Arial,sans-serif`;const br=og.measureText(t).width,x=X(wx),y=Y(wy);let best=null;
    for(const[dx0,dy,an]of L){let dx=dx0,x0=x+dx-(an==='center'?br/2:an==='end'?br:0);if(an==='center'){const v=Math.max(7,Math.min(B-7-br,x0))-x0;if(Math.abs(v)<=br/2){x0+=v;dx+=v}}const b=[x0-3,y+dy-gr*.85,x0+br+3,y+dy+4];if(b[0]<4||b[2]>B-4||b[1]<ob-2||b[3]>un-18||trifft(b,fest))continue;const v=aufWeg(b);if(!best||v<best.v){best={v,b,dx,dy,an};if(!v)break}}
    if(!best||best.v>duldet)return false;fest.push(best.b);NA.push({t,x:wx,y:wy,dx:best.dx,dy:best.dy,g:gr,w,an:best.an,unter,f});return true};
  const r=g.cp+3,rundum=[[0,-r-6,'center'],[0,r+13,'center'],[r+4,5,'start'],[-r-4,5,'end'],[r,-r,'start'],[-r,-r,'end'],[r,r+8,'start'],[-r,r+8,'end']],rundumZ=rundum.map(([x,y,a])=>[a==='start'?x+(y<0?14:3):x,y<0&&a!=='end'?y-6:y,a]);
  S.cps.forEach((c,i)=>{const[x,y,wx,wy]=CP[i];const z=Core.fehlt(c);if(!c.name&&!z||x<0||x>B||y<ob||y>un)return;if(setze(z?Core.kein(c):c.name,wx,wy,14,700,(Core.art(c)?rundumZ:rundum).map(q=>A.art==='cp'&&A.i===i||listOffen()&&OFFEN===i?[q[0]+(q[2]==='start'?16:q[2]==='end'?-16:0),q[1]+(q[2]==='center'?q[1]<0?-16:16:0),q[2]]:q),2,undefined,z?NACHT?'#ff8a80':'#a01414':undefined))gez.add(c.name.toLowerCase())});
  const RG={city:0,town:1,village:2,suburb:3,hamlet:4},ab={city:0,town:0,village:10.3,suburb:11.4,hamlet:11.6},gr={city:18,town:z<10.3?16:18,village:z<12?14:15,suburb:14,hamlet:13};
  const L=[...ORTE.values()].filter(o=>z>=ab[o.k]).map(o=>[o,X(o.x),Y(o.y)]).filter(([,x,y])=>x>0&&x<B&&y>ob&&y<un).sort((a,b)=>RG[a[0].k]-RG[b[0].k]||(a[0].r||0)-(b[0].r||0));let zahl=0;
  for(const[o]of L){const t=o.n.replace(/\s*\(.*\)$/,'');if(gez.has(t.toLowerCase())||[...gez].some(n=>n.includes(t.toLowerCase())))continue;if(++zahl>40)break;if(setze(t,o.x,o.y,gr[o.k],o.k==='town'||o.k==='city'?800:o.k==='village'?700:600,[[0,4,'center'],[0,-16,'center'],[0,24,'center'],[24,4,'start'],[-24,4,'end'],[0,-34,'center'],[0,42,'center']],0,true))gez.add(t.toLowerCase())}
  // Zeichen: erst Shelter, dann je Gegend von jeder Art eines, dann der Rest
  const legeAn=(L,gz,nah,weit)=>{const m=maske();for(const b of fest)m.kasten(b[0]-gz/2,b[1]-gz/2,b[2]+gz/2,b[3]+gz/2);for(const p of bei)m.kreis(p[0],p[1],nah);
    for(const p of L){const x=X(p.x),y=Y(p.y);if(x<-gz||x>B+gz||y<ob-30||y>un+30)continue;for(const[d,dx,dy]of RING){if(d>weit)break;const u=x+dx,v=y+dy;if(u<gz/2+2||u>B-gz/2-2||!m.frei(u,v))continue;PL.push({p,dx,dy,g:gz});m.kasten(u-gz-.8,v-gz-.8,u+gz+.8,v+gz+.8);fest.push([u-gz/2,v-gz/2,u+gz/2,v+gz/2]);break}}};
  const sicht=p=>!AUS.has(p.k)&&!(A.art==='punkt'&&A.p===p)&&!S.cps.some(c=>c.id===p.id);
  const nahe=z>=13.2;legeAn(PUNKTE.filter(p=>p.k==='s'&&sicht(p)).sort((a,b)=>a.ab-b.ab),g.s,nahe?g.s/2+4:g.s/2+3,nahe?16:34);
  const F='wtbclkedhavr',ges=new Map(),folge=[];for(const p of PUNKTE)if(p.k!=='s'&&p.k!=='m'&&sicht(p)){const x=X(p.x),y=Y(p.y);if(x<-20||x>B+20||y<ob-40||y>un+40)continue;folge.push(p)}
  folge.sort((a,b)=>a.ab-b.ab);const rang=folge.map(p=>{const k=p.k+Math.round(p.x*V.s/64)+'/'+Math.round(p.y*V.s/64),n=(ges.get(k)||0)+1;ges.set(k,n);return[n,F.indexOf(p.k),p]}).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2]);
  legeAn(rang,g.p,nahe?g.p/2+4:g.p/2+3.5,nahe?18:z<10.2?30:44);
  if(g.m&&!AUS.has('m'))legeAn(PUNKTE.filter(p=>p.k==='m'&&sicht(p)),g.m,g.m/2+4,16);
  if(z>=13)for(const e of PL){const n=e.p.n;if(!n||n.length>26||gez.has(n+e.p.ort))continue;const h=e.g/2;if(setze(n,e.p.x,e.p.y,13,600,[[e.dx+h+4,e.dy+4.5,'start'],[e.dx-h-4,e.dy+4.5,'end'],[e.dx,e.dy+h+13,'center'],[e.dx,e.dy-h-5,'center']],0))gez.add(n+e.p.ort)}
}

// ---------------------------------------------------------------- Blätter am unteren Rand
const nahListe=L=>L.length?`<div class="nah">${L.map(([k,t])=>`<div>${svg(k)}${t}</div>`).join('')}</div>`:'';
const durastr=(c,i)=>esc(Core.label(S.points,c,i,OPT.km));
function ketteHtml(){
  const k=[0,...S.cps.map(c=>c.d),T()],f=zeitPlan();
  return`<div class="kette" role="group" aria-label="Abstände in Kilometern und Fahrzeit in Stunden"><div class="links"><i><b>${FAHNE.replace(/16/g,'16')}</b></i><small>km<br>Std</small></div>${k.slice(1).map((d,i)=>{const n=Math.round(d/1000)-Math.round(k[i]/1000),m=Math.max(1,Math.round((f.zeit(d)-f.zeit(k[i]))/60));return`<div>${i<S.cps.length?`<button data-tu="cp" data-i="${i}" aria-label="Checkpoint ${i+1}, ${esc(S.cps[i].name||'ohne Namen')}"><b>${i+1}</b></button>`:`<i><b>${FAHNE}</b></i>`}<small>${n}<br>${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}</small></div>`}).join('')}</div>`;
}
const art=()=>{const t=S.type;return!t?'':TYP[t]||TYP[t.toLowerCase().replace(/\s+/g,'_')]||(/gravel/i.test(t)?'Gravel':/cycl|bike|rad/i.test(t)?'Fahrrad':t)};
const zuKnopf=`<button class="zu" data-tu="zu" aria-label="Schließen">${KREUZ()}</button>`,titel=(h,p='',v='')=>`<div class="titel">${v}<div><h1>${h}</h1>${p?`<p>${p}</p>`:''}</div>${zuKnopf}</div>`;
const mehrT=m=>m<0?`${strecke(-m)} kürzer`:`+ ${strecke(m)}`;
const zweiKnoepfe=()=>{const z=zeichenHtml();return z?`<div class="reihe"><button class="knopf hell" data-tu="liste">Checkpoints</button><button class="knopf hell" data-tu="zeiten">Zeiten</button>${z}</div><div class="reihe"><button class="knopf hell halb" data-tu="routeauf">Route ändern</button>${VKN}<button class="knopf halb" data-tu="senden">Senden</button></div>`:`<div class="reihe"><button class="knopf hell halb" data-tu="liste">${S.cps.length} Checkpoint${S.cps.length===1?'':'s'}</button><button class="knopf hell halb" data-tu="zeiten">Zeiten</button></div><div class="reihe"><button class="knopf hell halb" data-tu="routeauf">Route ändern</button>${VKN}<button class="knopf halb" data-tu="senden">Senden</button></div>`};
// Erst nach dem Start bewegt sich etwas, sonst flackert der erste Aufbau
setTimeout(()=>document.documentElement.classList.add('bereit'),350);
// ---- Bewegung. OBEN: wo die Oberkante des Blatts am Ende steht, solange es noch gleitet
const EASE='cubic-bezier(.22,.8,.28,1)',regt=()=>document.documentElement.classList.contains('bereit')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
let OBEN=null,BEW=[],BKEY='',KLAPPT=false,ZIEH=null;const listOffen=()=>!WEIT&&innerHeight>480&&!$('liste').hidden,blattOben=()=>listOffen()?Math.round(innerHeight/3):OBEN??$('blatt').offsetTop;let LV=null;
const inhalt=()=>[...$('blatt').children].filter(e=>!e.matches('.griff,.kk'));
function halt(){for(const x of BEW){x.onfinish=null;x.cancel()}BEW=[];OBEN=null;$('blatt').classList.remove('geht')}
const fertigBewegt=()=>{halt();platz();if(S){ordne();neuMalen()}};
// Neuer Inhalt: Das Blatt gleitet auf seine neue Höhe, der Inhalt blendet ein
// Im Browser steht die geteilte Tour in der Adresszeile: So nimmt auch „Teilen“ von Chrome oder Safari sie mit
const adresseZeigen=()=>{if(!window.ortZeig)return;const l=!S||!$('start').hidden?'':S.mit?meinTeil()?.link:eigenerTeil()?.link;window.ortZeig(String(l||'').split('#tour=').pop())};
function blatt(){adresseZeigen();wfGesehen();if(A.art==='tour'&&S&&!ORT)setTimeout(wfLade);
  if(ZIEH)return;const e=$('blatt');halt();const h=e.offsetHeight;blattNeu();if(KLAPPT)return;const key=S?A.art+S.id+(ORT?1:0):'',neu=key!==BKEY;BKEY=key;if(!S||WEIT||!regt())return;
  const d=e.offsetHeight-h;if(Math.abs(d)<4&&!neu)return;if(Math.abs(d)>=4)BEW.push(e.animate([{translate:`0 ${d}px`},{translate:'0 0'}],{duration:280,easing:EASE}));
  if(neu)for(const k of e.children)if(!k.matches('.griff'))BEW.push(k.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'}));if(BEW[0])BEW[0].onfinish=fertigBewegt;
}
function blattNeu(){
  const e=$('blatt');if(!S){e.innerHTML='';return}const tx=document.activeElement?.id==='cinf'&&e.contains(document.activeElement)&&!IFERTIG?document.activeElement:null;if((tx||RUHIG)&&A.art==='cp')return;e.classList.toggle('cpb',A.art==='cp');
  if(A.art==='details'&&(!ORT||ORT.fehlt)||A.art==='cp'&&!S.cps[A.i]||A.art==='pruef'&&!PR||A.art==='fahrer'&&!fahrer().some(f=>A.Q.includes(f.q)))A={art:'tour'};
  e.classList.toggle('det',A.art==='details');$('leiste').classList.toggle('weg',A.art==='details');if(A.art!=='details'&&DM>=0){DM=-1;DW.clear();BZ=null}
  if(A.art==='details')detailBau(e);else if(A.art==='tour')e.innerHTML=ORT?ortHtml():`<div class="kopf"><button class="ruck" data-tu="start" aria-label="Andere Route wählen">${PFEIL}</button><div>${S.mit&&meinTeil()?.von?`<p>Geteilt von ${esc(meinTeil().von)}</p>`:S.mitdir?'<p>Mit dir geteilt</p>':''}<h1>${esc(S.mit?cpName(S.name)[0]:S.name)}</h1><p>${km(T())} km${art()?', '+esc(art()):''}, ${kurz(zeitPlan().zeit(T()))}<span class="fz"> Fahrzeit</span></p></div></div>${ketteHtml()}${windZeile()}${faehrTour()}${teilHtml()}${S.mit?'':wfHtml(eigenerTeil())}${S.mit?mitHtml():S.mitdir?'<div class="reihe"><button class="knopf hell" data-tu="liste">Checkpoints</button><button class="knopf hell" data-tu="zeiten">Fahrzeiten</button>'+zeichenHtml()+'</div><div class="reihe"><button class="knopf" data-tu="senden">Tour übernehmen</button></div>':zweiKnoepfe()}`;
  if(A.art==='tour'){if(!ORT)e.querySelector('[data-tu=zeiten]')?.closest('.reihe')?.insertAdjacentHTML('afterend',bStreifen())}
  else if(A.art==='details');else if(A.art==='route')e.innerHTML=routeHtml();else if(A.art==='stopp')e.innerHTML=stoppHtml();else if(A.art==='pruef')e.innerHTML=pruefHtml();else if(A.art==='warn')e.innerHTML=warnHtml();else if(A.art==='fahrer')e.innerHTML=fahrerHtml();
  else if(A.art==='punkt'){
    const p=A.p,n=nameVon(p),um=A.um,i=S.cps.findIndex(c=>c.id===p.id),d=um?.an??p.m,j=i<0?S.cps.filter(c=>c.d<d).length:i,c=i<0?{name:n,d}:S.cps[i],nb={};
    for(const o of PUNKTE){if(o===p||!'wtblecs'.includes(o.k)||o.k===p.k)continue;const d=Core.hav({lat:o.la,lon:o.lo},{lat:p.la,lon:p.lo});if(d<(nb[o.k]??9000))nb[o.k]=d}
    const zusatz=p.k==='m'?'Haltestelle mit Dach, ':p.u==='cemetery'||p.u==='grave_yard'?'Friedhof, oft mit Wasserhahn, ':p.n&&UNTER[p.u]&&!n.includes(UNTER[p.u])?UNTER[p.u]+', ':'';
    let unten=`<p class="dura">Auf dem DURA steht ${i<0?'dann':''}<b>${durastr(c,j)}</b></p>${i<0&&um?.an!=null&&um.rest>60?`<p class="klein">Der Weg endet ${strecke(um.rest)} vor dem Punkt.</p>`:''}<div class="reihe">${i<0?'<button class="knopf" data-tu="nimm">Als Checkpoint hinzufügen</button>':`<button class="knopf" data-tu="weg" data-i="${i}">Checkpoint ${i+1} löschen</button>`}</div>`;
    if(i<0&&um&&um.an==null){
      const w=(k,t)=>um.laedt?`<button class="knopf zweier" disabled>${t}<small>wird gesucht …</small></button>`:!um[k]?'':um[k].aus?.length?`<button class="knopf zweier" data-tu="umweg" data-k="${k}">${t}<small>lässt Checkpoint ${um[k].aus.join(', ')} aus</small></button>`:`<button class="knopf zweier" data-tu="umweg" data-k="${k}">${t}<small>${mehrT(um[k].mehr)}${k==='durch'?', ersetzt '+strecke(um[k].ersetzt):''}${um[k].faehre?', mit Fähre':''}</small></button>`;
      unten=(um.fehlt?`<p class="klein">${umF(um)}</p>${um.fehlt==='weg'||um.fehlt==='fern'?'':'<div class="reihe"><button class="knopf" data-tu="nochmal">Noch einmal versuchen</button></div>'}`:
        `<div class="reihe">${w('hin','Hin und zurück')}${w('durch','Durchfahren')}</div>${um.hin?.faehre||um.durch?.faehre?warn('<b>Dorthin geht es mit einer Fähre</b>Prüfe vorher, ob sie dann fährt.'):''}${um.rest>60?`<p class="klein">Der Weg endet ${strecke(um.rest)} vor dem Punkt.</p>`:''}`)+`<div class="reihe"><button class="knopf breit" data-tu="nimm">Route nicht ändern<small>DURA zählt bis zum Abzweig</small></button></div>`;
    }
    e.innerHTML=titel(esc(p.n||n),`${zusatz}km ${km(p.m)}, ${p.ab<15?'direkt an':strecke(p.ab)+' neben'} der Strecke`,svg(p.k,46))+infoHtml(p)+nahListe('lkbeart'.includes(p.k)?[]:Object.entries(nb).sort((a,b)=>a[1]-b[1]).slice(0,5).map(([k,d])=>[k,strecke(d)]))+unten;
  }else if(A.art==='cp'&&!(A.ed??=!zeigbar(S.cps[A.i])))e.innerHTML=cpSeite(S.cps[A.i],A.i);
  else if(A.art==='cp'){const c=S.cps[A.i];e.innerHTML=`<div class="titel cpt">${cpBild(c,A.i)}<div><h1>Checkpoint ${A.i+1}</h1></div><button class="zwahl" data-tu="cpzw" aria-expanded="${!!A.zw}">Zeichen ${WINKEL(A.zw?'o':'u')}</button></div>${namensfeld(c,A.i)}${A.zw?zeichenWahl(c):gibtHtml(c)}<label class="inff"><span>Infos</span><textarea id="cinf" maxlength="500" placeholder="Zum Beispiel Öffnungszeiten">${esc(c.inf||'')}</textarea></label>${S.mit||eigenerTeil()?'<p class="klein infh">Infos sehen alle, die diese Tour haben.</p>':''}${c.u?umfeld(c,A.i):kmfeld(c,A.i)}<div class="reihe"><button class="knopf hell" data-tu="weg" data-i="${A.i}">Löschen</button><button class="knopf" data-tu="${A.ab?'cpab':'zu'}">Fertig</button></div>`}
  else if(A.art==='stelle'){const n=ortBei(A.d);e.innerHTML=titel(n?'Bei '+esc(n):'Auf der Strecke',`km ${km(A.d)}, noch ${km(T()-A.d)} km bis zum Ziel`)+windHier(A.d)+'<div class="reihe"><button class="knopf" data-tu="hier">Hier Checkpoint setzen</button></div>'}
  else if(A.art==='neu')e.innerHTML=titel('Neuer Checkpoint')+'<p class="klein" style="margin-top:4px">Tippe auf die Strecke oder auf einen Punkt der Karte. Für jede andere Stelle halte den Finger auf die Karte. Oder gib den Kilometer ein.</p><div class="reihe"><input id="nkm" inputmode="decimal" placeholder="Kilometer" aria-label="Kilometer" style="flex:1;height:54px"><button class="knopf" style="flex:1" data-tu="setze">Setzen</button></div>';
  else if(A.art==='senden'){
    if(A.stand==='ok')e.innerHTML=titel('An COROS gesendet')+`<p class="klein" style="margin-top:4px">„${esc(S.title)}“ steht in ein paar Minuten in der COROS-App. Schick sie dort an den DURA.</p><div class="reihe"><button class="knopf hell" data-tu="teilen">Auch teilen</button><button class="knopf" data-tu="zu">Fertig</button></div>`;
    else e.innerHTML=titel('Route senden')+`<label class="feld">Name der neuen Route<input id="titel" value="${esc(S.title)}" maxlength="90" autocomplete="off" enterkeyhint="done"></label>${still('f',faehrStand())?'':faehrHtml()}${A.fehler?`<p class="klein">${esc(A.fehler)}</p>`:''}<div class="reihe"><button class="knopf glk" data-tu="${S.mit&&meinTeil()?.link?'mitweiter':'dblink'}" ${DBL?'disabled':''}>${TLINK}<span>${S.mit&&meinTeil()?.link?'Link weitergeben':DBL===true?'Link entsteht …':'Link teilen'}<small>Für Mitfahrer, auch als QR-Code</small></span></button></div><div class="reihe sg"><button class="knopf hell halb" data-tu="${KST.an?'coros':'optionen'}" ${A.stand==='laeuft'?'disabled':''}>${A.stand==='laeuft'?'Wird gesendet …':KST.an?'An COROS senden':'Mit COROS verbinden'}</button><button class="knopf hell halb" data-tu="teilen" ${DBL?'disabled':''}>${DBL==='datei'?'Datei entsteht …':'GPX-Datei'}<small>Garmin, Wahoo, Komoot</small></button></div>${!S.mit&&(DB.an||eigenerTeil()?.vs)?schalt('dateimeld',OPT.dmeld!==false,'Datei meldet Änderungen<small>Der andere sieht, wenn du die Tour änderst.</small>'):''}<p class="fein">In COROS entsteht eine neue Route, deine alte bleibt. ${S.mit&&meinTeil()?.link?'Der Link führt zur Tour des Absenders. So entsteht kein zweiter Eintrag.':DB.an?(dateiMit()?'Wer den Link oder diese Datei hat, kann die Tour sehen, auch wenn du sie später änderst.':'Der Link öffnet die Tour im Browser, ohne Anmeldung. Jeder mit dem Link kann sie sehen.'):'Der Link öffnet die Tour im Browser, ohne Anmeldung. Jeder mit dem Link kann sie sehen.'}</p>`;
  }
  // Im breiten Fenster steht die Liste der Checkpoints immer unter der Tour
  if(WEIT&&$('liste').hidden){$('liste').hidden=false;liste()}
  klappe(e);knapp(e);platz();passNach();
}
// Wächst das Blatt nach dem Öffnen noch, passt sich die ganze Strecke wieder ein. Eine selbst gewählte Ansicht bleibt
let PASST=null;
function passNach(){
  if(!S||!PASST||KLAPPT||ORT||A.art!=='tour'||B<50||Math.abs(V.s/PASST.s-1)>1e-6||Math.hypot(V.x-PASST.x,V.y-PASST.y)*V.s>1)return;const z=passe(S.welt);
  if(z.s>0&&(Math.abs(z.s/V.s-1)>.005||Math.hypot(V.x-z.x,V.y-z.y)*z.s>2)){Object.assign(V,PASST=z);ruhe()}
}
// Die Karte behält mindestens ein Drittel der Höhe: Reicht der Platz nicht, rückt das Blatt zusammen. Reicht auch das nicht, lässt sich der mittlere Teil wischen
let ROLLT=0,ROLLK='';
function knapp(e){
  const k=e.classList;k.remove('knapp','rollt');if(!klappbar())return;const zu=k.contains('zuk'),max=Math.floor(innerHeight*2/3),key=S.id+(ORT?1:0);k.remove('zuk');
  if(e.offsetHeight>max){k.add('knapp');if(e.offsetHeight>max){
    const K=[...e.children],i=K.findIndex(x=>x.matches('.kk')),L=K.slice(i+1),u=L.length>1&&L[L.length-1].matches('.reihe')?L.pop():null;
    if(i>=0&&L.length){const m=document.createElement('div');m.className='rolle';L[0].before(m);m.append(...L);e.style.setProperty('--max',max+'px');k.add('rollt');if(ROLLK===key)m.scrollTop=ROLLT;else ROLLT=0;m.onscroll=()=>{ROLLT=m.scrollTop};const s=()=>m.classList.toggle('mehr',m.scrollTop+m.clientHeight<m.scrollHeight-4);m.addEventListener('scroll',s,{passive:true});s()}}}
  ROLLK=key;k.toggle('zuk',zu);
}
// ---- Orangener Bereich: In der Tour lässt er sich einklappen, dann bleibt nur der Kopf stehen. Alles, wo etwas zu entscheiden ist, bleibt offen
const klappbar=()=>!!S&&!WEIT&&A.art==='tour';
function klappe(e){
  const an=klappbar(),zu=an&&!!OPT.zuk;e.classList.toggle('kl',an);e.classList.toggle('zuk',zu);if(!an)return;const k=e.querySelector('.kopf,.titel,.zwei'),n=zu?teilOffenL().length+(e.querySelector('.warn')?1:0):0;
  k?.classList.add('kk');k?.insertAdjacentHTML('beforeend',`<button class="klp" data-tu="bereich" aria-expanded="${!zu}" aria-label="${zu?'Bereich ausklappen'+(n?', '+n+(n===1?' Hinweis':' Hinweise'):''):'Bereich einklappen, mehr Karte'}"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="${zu?'M5 15.500 12 8.500l7 7':'M5 8.500l7 7 7-7'}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>${n?`<i>${n}</i>`:''}</button>`);e.insertAdjacentHTML('afterbegin','<i class="griff" aria-hidden="true"></i>');
}
// Höhe offen und eingeklappt
function masse(){const e=$('blatt'),k=e.classList,z=k.contains('zuk'),g=k.contains('geht');k.remove('zuk');const auf=e.offsetHeight,top=e.offsetTop;k.add('zuk');k.remove('geht');const ab=e.offsetHeight;k.toggle('zuk',z);k.toggle('geht',g);return{D:auf-ab,top}}
// y0: Wo der Finger das Blatt losgelassen hat, von 0 (offen) bis D (eingeklappt)
function klapp(zu,y0=null){
  if(!klappbar()||y0==null&&!!OPT.zuk===zu)return;halt();const g=()=>passe(S.welt),v=g(),ganz=Math.abs(V.s/v.s-1)<.02&&Math.hypot(V.x-v.x,V.y-v.y)*V.s<30,um=!!OPT.zuk!==zu;
  if(um){OPT.zuk=zu;sichere()}KLAPPT=true;blatt();KLAPPT=false;const e=$('blatt');
  if(regt()){const{D,top}=masse(),von=y0??(zu?0:D),T1={duration:320,easing:EASE,fill:'both'},s=e.querySelector('.klp svg');if(zu){e.classList.add('geht');OBEN=top+D}
    BEW=[e.animate([{translate:`0 ${von}px`},{translate:`0 ${zu?D:0}px`}],T1),...inhalt().map(k=>k.animate([{opacity:1-von/D},{opacity:zu?0:1}],T1))];if(um&&s)BEW.push(s.animate([{rotate:'180deg'},{rotate:'0deg'}],T1));BEW[0].onfinish=fertigBewegt}
  platz();if(ganz&&um&&!FOLGT)fliege(PASST=g());else if(um){ordne();neuMalen()}if(y0==null)e.querySelector('.klp')?.focus({preventScroll:true});
}
// Das Blatt folgt dem Finger. Beim Loslassen entscheidet das Tempo, sonst die Mitte
{let t=null;const b=$('blatt'),frei=()=>{ZIEH=null;b.style.translate='';for(const k of inhalt())k.style.opacity='';document.body.classList.remove('zieht')};
  b.addEventListener('touchstart',e=>{const q=e.touches[0];t=!e.target.closest('.rolle')&&!ZIEH&&e.touches.length===1&&klappbar()?{x:q.clientX,y:q.clientY,ly:q.clientY,lt:e.timeStamp,v:0}:null},{passive:true});
  b.addEventListener('touchmove',e=>{if(!t)return;const q=e.touches[0],dx=q.clientX-t.x,dy=q.clientY-t.y;
    if(!ZIEH){if(Math.hypot(dx,dy)<8)return;if(Math.abs(dy)<1.200*Math.abs(dx)){t=null;return}halt();const m=masse();ZIEH={...m,y0:OPT.zuk?m.D:0,y:0};b.classList.add('geht');document.body.classList.add('zieht')}
    const dt=e.timeStamp-t.lt;if(dt>0){t.v=.6*(q.clientY-t.ly)/dt+.4*t.v;t.ly=q.clientY;t.lt=e.timeStamp}
    const y=ZIEH.y=Math.max(0,Math.min(ZIEH.D,ZIEH.y0+dy));b.style.translate=`0 ${y}px`;for(const k of inhalt())k.style.opacity=1-y/ZIEH.D;OBEN=ZIEH.top+y;platz()},{passive:true});
  const los=(e,ab)=>{const g=t,z=ZIEH;t=null;if(!z){if(!g||ab)return;const q=e.changedTouches[0],dx=q.clientX-g.x,dy=q.clientY-g.y;if(Math.abs(dy)>=36&&Math.abs(dy)>1.500*Math.abs(dx)){if(e.cancelable)e.preventDefault();klapp(dy>0)}return}
    if(e.cancelable)e.preventDefault();frei();const v=g&&e.timeStamp-g.lt<90?g.v:0;klapp(ab?!!OPT.zuk:Math.abs(v)>.35?v>0:z.y>z.D/2,z.y)};
  b.addEventListener('touchend',e=>los(e,false));b.addEventListener('touchcancel',e=>los(e,true));
  b.addEventListener('click',e=>{if(b.classList.contains('zuk')&&!e.target.closest('button'))klapp(false)})}
const tippt=()=>/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'');
const namensfeld=(c,i)=>`<input id="nam" value="${esc(c.name)}" placeholder="Name" aria-label="Name von Checkpoint ${i+1}" autocomplete="off" enterkeyhint="done" maxlength="40">`;
const breite=t=>`width:${(t.length*.56+.15).toFixed(2)}em`;
const kmfeld=(c,i)=>`<div class="schritt"><button data-schritt="-1" aria-label="100 Meter früher">−</button><label><input id="kmf" inputmode="decimal" enterkeyhint="done" style="${breite(km(c.d))}" value="${km(c.d)}" aria-label="Kilometer von Checkpoint ${i+1}">km</label><button data-schritt="1" aria-label="100 Meter später">+</button></div><p class="dura" id="dur">DURA: ${durastr(c,i)}</p>`;
const umfeld=(c,i)=>`<p class="dura">km ${km(c.d)}, ${S.umwege[c.u]?.art==='durch'?'Route führt hier durch':'hin und zurück'} (${mehrT(S.umwege[c.u]?.mehr||0)})<b>DURA: ${durastr(c,i)}</b></p>`;
const formular=(c,i)=>namensfeld(c,i)+(c.u?umfeld(c,i):kmfeld(c,i));
// ---- Checkpoint ansehen und bearbeiten: Zeichen, was es dort gibt, Infos
const DURCH='<svg class="durch" viewBox="0 0 34 34" aria-hidden="true"><path d="M4 30L30 4" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M4 30L30 4" stroke="#c81e1e" stroke-width="3.2" stroke-linecap="round"/></svg>';
const zBild=(k,g,da=true)=>`<span class="zb${da?'':' fehlt'}" style="width:${g}px;height:${g}px">${svg(k,g)}${da?'':DURCH}</span>`;
const cpBild=(c,i)=>{const k=Core.art(c),z=Core.fehlt(c);return k?`<i class="marke mz">${zBild(k,31,!z)}<b>${i+1}</b></i>`:`<i class="marke${z?' mw':''}">${z?DURCH+`<span>${i+1}</span>`:i+1}</i>`};
const GIBT=[['t','WC'],['w','Wasser'],['e','Essen'],['l','Laden'],['h','Schlafen']],gName=k=>GIBT.find(([a])=>a===k)?.[1]||WORT[k];
const zeigbar=c=>!!(c&&(c.inf||Core.art(c)||Core.fehlt(c)||Object.keys(c.g||{}).length));
const gWert=(c,k)=>c.g?.[k]??(Core.art(c)===k?Core.fehlt(c)?0:1:undefined);
const gibtHtml=c=>`<p class="gfr">Was gibt es dort?</p><div class="gibt">${GIBT.map(([k,t])=>{const v=gWert(c,k),w=v===1?'da':v===0?'fehlt':'offen';return`<button data-tu="cpg" data-k="${k}" class="${w}" aria-label="${t}: ${w}"><i>${zBild(k,28,v!==0)}</i>${t}<small>${w}</small></button>`}).join('')}</div>`;
const zeichenWahl=c=>`<p class="gfr">Zeichen auf der Karte</p><div class="gibt zw" role="radiogroup" aria-label="Zeichen">${[['','Nummer'],...['w','e','b','l','t','h','c','s','k','r','a','d','v'].map(k=>[k,k==='h'?'Schlafen':WORT[k]])].map(([k,t])=>`<button data-tu="cpk" data-k="${k}" role="radio" aria-checked="${Core.art(c)===k}"><i>${k?svg(k,28):'<b>1</b>'}</i>${t}</button>`).join('')}</div>`;
// Kleine Zeichen in den Listen: alles außer dem Zeichen des Checkpoints selbst
const gKlein=c=>{const L=Object.entries(zus(c).g||{}).filter(([k])=>k!=='z'&&k!==Core.art(c));return L.length?`<span class="gkl">${L.sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span role="img" aria-label="${v?'':'kein '}${gName(k)}">${zBild(k,20,!!v)}</span>`).join('')}</span>`:''};
// Zusätze unter dem Namen bei den Fahrzeiten
const zZusatz=c=>(Core.fehlt(c)?`<small>${Core.art(c)?'nicht vorhanden':'nicht nutzbar'}</small>`:'')+(c.inf?`<small class="inf1">${esc(c.inf)}</small>`:'')+gKlein(c);
const NAECHST={w:'Nächstes Wasser',t:'Nächstes WC',e:'Nächstes Essen',b:'Nächster Bäcker',l:'Nächster Laden',h:'Nächstes Hotel',k:'Nächste Tankstelle',s:'Nächster Shelter',c:'Nächster Campingplatz',r:'Nächster Radladen',a:'Nächste Apotheke',d:'Nächster Bahnhof'};
// Punkte der Karte, die ein Checkpoint als nicht vorhanden führt, zählen nicht
const fehltDort=(k,m)=>S.cps.some(c=>Math.abs(c.d-m)<150&&(c.g?.[k]===0||Core.art(c)===k&&Core.fehlt(c)));
function naechstesVon(k,d){let b=null;S.cps.forEach((c,i)=>{if(c.d>d+30&&Core.hat(c,k)&&(!b||c.d<b.d))b={d:c.d,t:`Checkpoint ${i+1}${c.name?', '+c.name:''}`}});for(const p of PUNKTE)if(p.k===k&&p.m>d+30&&p.ab<=400&&(!b||p.m<b.d-150)&&!fehltDort(k,p.m))b={d:p.m,t:nameVon(p)};return b}
function anZeit(c){const f=zeitPlan();if(ORT?.nah)return c.d>ORT.m+15?', an '+hhmm(ankunft(c.d,f))+' Uhr':'';const d0=AB?.m||0;if(c.d<=d0+15)return'';const t0=new Date(+beginn()),t=new Date(+t0+(f.zeit(c.d)-f.zeit(d0)+S.cps.filter(x=>x.d>d0+15&&x.d<c.d-1).length*OPT.pause*60)*1e3);return`, an ${isoTag(t)===isoTag(t0)?'':t.toLocaleDateString('de-DE',{weekday:'short'}).replace('.','')+' '}${hhmm(t)} Uhr`}
function cpSeite(c,i){
  const k=Core.art(c),z=Core.fehlt(c),G=Object.entries(zus(c).g||{}).filter(([a])=>a!=='z'&&a!==k).sort((a,b)=>b[1]-a[1]),n=z&&NAECHST[k]?naechstesVon(k,c.d):null;
  return`<div class="titel cpt">${cpBild(c,i)}<div><h1${z?' class="wegt"':''}>${esc(c.name)||'Checkpoint '+(i+1)}</h1><p>km ${km(c.d)}${z?k?', nicht vorhanden':', nicht nutzbar':anZeit(c)}</p></div><button class="dzu" data-tu="zu" aria-label="Schließen">${KREUZ(16)}</button></div>${n?`<div class="cinfo nw">${svg(k,28)}<span><b>${NAECHST[k]} in ${strecke(n.d-c.d)}</b>${esc(n.t)}, km ${km(n.d)}</span></div>`:''}${G.length||c.inf?`<div class="cinfo">${G.length?`<div class="gz2">${G.map(([a,v])=>`<span class="${v?'':'wegt'}">${zBild(a,26,!!v)}<b>${v?'':'<i class="nur">kein </i>'}${gName(a)}</b></span>`).join('')}</div>`:''}${c.inf?`<p>${esc(c.inf)}</p>`:''}</div>`:''}<div class="reihe"><button class="knopf hell halb" data-tu="cped">Bearbeiten</button><button class="knopf${z?'':' hell'} halb" data-tu="cpaus">${z?k?'Doch vorhanden':'Wieder nutzbar':k?'Nicht vorhanden':'Nicht nutzbar'}</button></div>`;
}
// Der Text wird übernommen, sobald das Feld verlassen wird oder die App in den Hintergrund geht
let IFERTIG=false,RUHIG=false;const cpNeu=()=>setTimeout(()=>{if(A.art==='cp'&&A.ed&&!tippt()){blatt();ordne();neuMalen()}});
function nimmInfo(f){const c=A.art==='cp'&&S?.cps[A.i];if(!c||f?.id!=='cinf')return;const t=infGut(f.value).trim();if(t===(c.inf||''))return;IFERTIG=true;aendere(t?'Infos gespeichert.':'Infos gelöscht.',()=>{const g=Core.ausText(t),n={...g,...c.g};c.inf=t;if(Object.keys(n).length)c.g=n});IFERTIG=false}
addEventListener('focusout',e=>{if(e.target.id==='cinf'&&e.target.isConnected){nimmInfo(e.target);cpNeu()}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&document.activeElement?.id==='cinf')nimmInfo(document.activeElement)});
function ortHtml(){
  if(ORT.fehlt)return`<div class="kopf"><h1>Position wird gesucht</h1></div><p class="klein">Das kann einen Moment dauern.</p>`;
  if(!ORT.nah)return`<div class="titel"><div><h1>${strecke(ORT.ab)} neben der Strecke</h1><p>Die Kilometer erscheinen, sobald du auf der Strecke bist.</p></div></div>${fahrerZeile()}${zweiKnoepfe()}`;
  const i=S.cps.findIndex(c=>c.d>ORT.m+15),c=S.cps[i],f=zeitPlan(),s=m=>f.zeit(ORT.m+m)-f.zeit(ORT.m),z=(m,t,n)=>`<div><strong>${km(m)}<small> km</small></strong><em>${kurz(s(m))}, an ${hhmm(ankunft(ORT.m+m,f))}</em><p>${t}<b>${esc(n)||'&nbsp;'}</b></p></div>`;
  return`${faehrHtml(Math.max(1,ORT.m))}<div class="zwei${T()-ORT.m>=99950?' lang':''}">${c?z(c.d-ORT.m,`bis Checkpoint ${i+1}`,Core.fehlt(c)&&Core.art(c)?Core.kein(c):c.name):''}${z(T()-ORT.m,'bis zum Ziel',S.finish==='Ziel'?'':S.finish)}</div>${ugHtml()}<div class="reihe ugk"><button class="knopf hell" data-tu="radw" aria-label="Rad: ${esc(meinRad().n)}. Ändern">${RADB}<span>${ARTEN.find(([a])=>a===meinRad().a)?.[1]||esc(meinRad().n)}</span>${WINKEL('u')}</button><button class="knopf hell" data-tu="details">Details</button></div>${fahrerZeile()}`;
}
// Schilder mit Abstand an der Strecke verteilen, neben der Linie und ohne etwas zu verdecken
function legeSchilder(fest,bei,ob,un){
  WE=[];const p=['r','s','t'].some(zeigt)?windPlan():null;if(!p)return;let weg=100,vx=null,vy=0;
  for(let i=0;i<S.welt.length;i++){const o=S.welt[i],x=X(o[0]),y=Y(o[1]);
    if(vx!=null&&Math.max(vx,x)>-60&&Math.min(vx,x)<B+60&&Math.max(vy,y)>-60&&Math.min(vy,y)<H+60){const l=Math.hypot(x-vx,y-vy);let s=0;
      while(l-s>=170-weg){s+=170-weg;weg=0;const t=s/l,px=vx+(x-vx)*t,py=vy+(y-vy)*t,d=S.points[i-1].d+(S.points[i].d-S.points[i-1].d)*t,w=d<p.d0?null:schild(p.wetter(d));let da=false;
        if(w){const[b,h]=schildMass(w),nx=-(y-vy)/l,ny=(x-vx)/l,a=Math.abs(nx)*b+Math.abs(ny)*h+12;
          for(const k of[a,-a,a+14,-a-14]){const cx=px+nx*k,cy=py+ny*k,R=[cx-b-3,cy-h-3,cx+b+3,cy+h+3];if(R[0]<4||R[2]>B-4||R[1]<ob+2||R[3]>un-8||fest.some(f=>R[2]>f[0]&&R[0]<f[2]&&R[3]>f[1]&&R[1]<f[3])||bei.some(q=>q[0]>R[0]-3&&q[0]<R[2]+3&&q[1]>R[1]-3&&q[1]<R[3]+3))continue;
            WE.push({...w,d,x:S.welt[i-1][0]+(o[0]-S.welt[i-1][0])*t,y:S.welt[i-1][1]+(o[1]-S.welt[i-1][1])*t,dx:cx-px,dy:cy-py});fest.push(R);da=true;break}}
        if(!da)weg=130}weg+=l-s}vx=x;vy=y}
}
function platz(){const u=WEIT?0:innerHeight-blattOben();$('liste').style.top=WEIT?$('blatt').getBoundingClientRect().bottom+'px':'';$('hier').style.bottom=u+30+'px';$('ortung').style.bottom=u+30+'px';ortPlatz();$('rad').style.bottom=u+86+'px';$('wetter').style.bottom=u+142+'px';$('wmenu').style.bottom=Math.max(8,Math.min(u+142,innerHeight-276))+'px';const hoch=innerHeight-u,neben=hoch<332; // wenig Platz: der Knopf für die Ansicht rückt neben das Wetter
  if($('wetter').hidden=hoch<276)$('wmenu').hidden=true;$('kwahl').style.bottom=u+(neben?142:198)+'px';$('kwahl').style.marginRight=neben?'56px':'';$('kmenu').style.bottom=Math.max(8,Math.min(u+90,innerHeight-172-88))+'px';if($('kwahl').hidden=hoch<276)$('kmenu').hidden=true;$('quelle').style.bottom=$('hlinie').style.bottom=u+6+'px';$('hlinie').style.left=LX+8+'px';$('meldung').style.bottom=($('liste').hidden||WEIT?u:innerHeight-$('liste').querySelector('footer').getBoundingClientRect().top)+12+'px'}
// Im breiten Fenster bleibt die Liste stehen: Ihre aufgeklappte Zeile schließt, sobald das Blatt etwas anderes zeigt
function zuklappen(){if(WEIT&&OFFEN>=0){OFFEN=-1;liste()}}
function waehle(a){A=a;zuklappen();blatt();ordne();neuMalen()}
const ortBei=d=>ortZu(Core.at(S.points,d));
function ortZu(p){let b='',v=1e9;const w={city:3,town:2.2,village:1.3,suburb:1.3,hamlet:1};for(const o of ORTE.values()){const e=Core.hav({lat:o.la??Karte.la(o.y),lon:o.lo??Karte.lo(o.x)},p);if(e<4500&&e/w[o.k]<v){v=e/w[o.k];b=o.n}}return b.replace(/\s*\(.*\)$/,'').replace(/^(Bad|Groß|Klein) (?=\p{Lu})/u,'')}

// ---------------------------------------------------------------- Liste
const bVor=(v,b)=>{const h=bAbschnitt(v,b);return h&&`<div class="bvor">${h}</div>`};
function liste(){
  const e=$('liste');if(e.hidden)return;const y=e.querySelector('main')?.scrollTop||0,O=POS(),m=O?.nah?O.m:0,n=m?geschafft(m):0,auf=GAUF||OFFEN>=0&&S.cps[OFFEN]?.d<=m+15;LM=O?.nah?O.m:-1;
  e.innerHTML=`<header><h1>${S.cps.length} Checkpoint${S.cps.length===1?'':'s'}</h1><button data-tu="karte">Karte</button></header><main>${n?geschaftKopf(m,n):''}${S.cps.map((c,i)=>c.d<=m+15&&!auf?'':(n&&c.d>m+15&&!(S.cps[i-1]?.d>m+15)?hierZeile(m):'')+bVor(Math.max(n&&c.d>m+15?m:0,i?S.cps[i-1].d:0),c.d)+(i===OFFEN?`<div class="auf"><div class="oben">${cpBild(c,i)}${namensfeld(c,i)}<button class="zu" data-tu="weg" data-i="${i}" aria-label="Checkpoint ${i+1} löschen">${KREUZ(18)}</button></div>${c.u?umfeld(c,i):kmfeld(c,i)}<button class="knopf cpi" data-tu="cpinfo" data-i="${i}">Zeichen und Infos</button></div>`:`<div class="zeile${n&&c.d<=m+15?' gz':''}"><button data-tu="auf" data-i="${i}" aria-label="Checkpoint ${i+1} bearbeiten">${cpBild(c,i)}<span><b class="${c.name?Core.fehlt(c)?'wegt':'':'leer'}">${esc(c.name)||'Name fehlt'}</b><small>km ${km(c.d)}, ${Core.fehlt(c)?Core.art(c)?'nicht vorhanden':'nicht nutzbar':`noch ${Math.round((T()-c.d)/1000)} km`}</small>${c.inf?`<small class="inf1">${esc(c.inf)}</small>`:''}${gKlein(c)}</span></button><em class="${c.neu?'neu':''}">${c.neu?'neu':'GPX'}</em><button class="zu" data-tu="weg" data-i="${i}" aria-label="Checkpoint ${i+1} löschen">${KREUZ(17)}</button></div>`)).join('')}${n&&n===S.cps.length?hierZeile(m):''}${bVor(Math.max(n?m:0,S.cps.length?S.cps[S.cps.length-1].d:0),T())}<div class="zeile ziel"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="#1b1f1a"/><path d="M11.500 22V9h8l-2 3 2 3h-8" fill="none" stroke="#fff" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round"/></svg><b>${esc(S.finish)}</b><span>${S.finish==='Ziel'?'':'Ziel, '}km ${km(T())}</span></div></main><footer><button class="knopf hell" data-tu="neu">+ Checkpoint</button><button class="knopf" data-tu="senden">Senden</button></footer>`;
  e.querySelector('main').scrollTop=y;platz();
}
const alles=()=>{blatt();liste();ordne();neuMalen()};

// ---------------------------------------------------------------- Ändern, immer mit Rückgängig
let uhr=0;
function melde(t,zurueck){const e=$('meldung');clearTimeout(uhr);if(!t){e.hidden=true;return}e.innerHTML=`<span>${esc(t)}</span>${zurueck?'<button>Rückgängig</button>':''}`;e.hidden=false;platz();if(zurueck)e.querySelector('button').onclick=()=>{e.hidden=true;zurueck()};uhr=setTimeout(()=>e.hidden=true,zurueck?7000:Math.max(4500,t.length*70))}
// Nach einem Umweg gilt eine neue Strecke: Lage, Abstände und Position neu bestimmen
function setzeStrecke(P){if(HOEHE.size)P=P.map(o=>o.u&&HOEHE.has(hk(o))&&HOEHE.get(hk(o))!==o.ele?{...o,ele:HOEHE.get(hk(o))}:o);S.points=P;S.welt=P.map(p=>[Karte.nx(p.lon),Karte.ny(p.lat)]);S.wegNeu=true;pruefeFaehren();if(PUNKTE.length)Karte.lote(P,PUNKTE);if(ORT&&!ORT.fehlt)window.ort(ORT.la,ORT.lo,ORT.genau)}
// ---- Protokoll: Jede Änderung an der Tour wird ein Eintrag, der sich zurücknehmen und wiederholen lässt. Es bleibt auf diesem Gerät
// PROT: e Einträge, pos wie viele davon gelten, fest bis wohin sie nur noch zum Lesen da sind, w Umwege einmalig abgelegt. LST: letzter bekannter Stand
let PROT=null,LST=null,ZUR=false;
addEventListener('visibilitychange',()=>{if(document.hidden)protAb()});addEventListener('pagehide',()=>protAb());
const lage=()=>({c:S.cps.map(c=>({...c})),f:S.finish,w:JSON.parse(JSON.stringify(S.umwege)),P:S.points}),lageKey=L=>JSON.stringify([L.c.map(c=>{const z=zusJ(c);return[c.name,Math.round(c.d/10),c.u||0,...(z?[z]:[])]}),L.f,Object.entries(L.w).map(([u,w])=>[u,w.art,w.alt.length]),L.P?.length??L.n]);
const protPacke=L=>({c:L.c,f:L.f,n:L.P.length,l:Math.round(Core.total(L.P)),w:Object.fromEntries(Object.entries(L.w).map(([u,w])=>{const j=JSON.stringify(w);let i=PROT.w.indexOf(j);if(i<0)i=PROT.w.push(j)-1;return[u,i]}))}),packe0=z=>({c:z.c.map(c=>({...c})),f:z.f,w:Object.fromEntries(Object.entries(z.w).map(([u,i])=>[u,JSON.parse(PROT.w[i])])),n:z.n});
const standVor=i=>PROT.e[i-1].s,gleichPkt=(p,q)=>p.lat===q.lat&&p.lon===q.lon&&p.u===q.u;
// Unterschied zweier Strecken: ab Punkt i kommt b anstelle von a
function wegDiff(P,N){if(P===N)return null;let i=0,k=0;const m=Math.min(P.length,N.length);while(i<m&&gleichPkt(P[i],N[i]))i++;while(k<m-i&&gleichPkt(P[P.length-1-k],N[N.length-1-k]))k++;const z=L=>L.map(o=>[+o.lat.toFixed(7),+o.lon.toFixed(7),Number.isFinite(o.ele)?+o.ele.toFixed(1):null,o.u||0]),x=P.slice(i,P.length-k),y=N.slice(i,N.length-k);return x.length||y.length?{i,a:z(x),b:z(y)}:null}
function protStart(j){
  const da=PROT?.id===S.id?PROT.e.slice(1):[],n=lage();if(j&&!da.length&&Array.isArray(j.e)&&j.e[0]?.s&&Array.isArray(j.w)){PROT={...j,id:S.id};const g=PROT.e[PROT.pos-1];if(!g||!g.s||lageKey(packe0(g.s))!==lageKey(n)){for(const e of PROT.e){delete e.s;delete e.d}PROT.w=[];PROT.e.splice(PROT.pos);PROT.e.push({t:Date.now(),x:'Neuer Stand geladen',k:`${n.c.length} Checkpoint${n.c.length===1?'':'s'}, ${km(T())} km`});PROT.e[PROT.e.length-1].s=protPacke(n);PROT.pos=PROT.e.length;PROT.fest=PROT.e.length}LST=n;return}
  if(da.length)return;PROT={id:S.id,e:[],pos:1,fest:1,w:[]};PROT.e.push({t:Date.now(),x:'Tour geöffnet',k:`${n.c.length} Checkpoint${n.c.length===1?'':'s'}, ${km(T())} km`,s:protPacke(n)});LST=n;
}
// Was hat sich geändert? Checkpoints werden an ihrer Lage oder Kennung wiedererkannt
function beschreibe(v,n){
  const ort=(L,c)=>Core.at(L.P,Math.min(c.d,Core.total(L.P))),offen=v.c.map((c,i)=>({c,i,p:ort(v,c)})),neu=[],um=[],zog=[],nimm=f=>{const k=offen.findIndex(f);return k<0?null:offen.splice(k,1)[0]},N=n.c.map((c,i)=>({c,i,p:ort(n,c)})),paar=new Map();
  for(const o of N){const g=nimm(q=>q.c.name===o.c.name&&Core.hav(q.p,o.p)<60);if(g)paar.set(o,g)}for(const o of N)if(!paar.has(o)){const g=nimm(q=>o.c.i&&q.c.i===o.c.i)||nimm(q=>Core.hav(q.p,o.p)<60)||nimm(q=>o.c.id&&q.c.id===o.c.id)||(N.length===v.c.length?nimm(q=>q.c.name===o.c.name):null);if(g)paar.set(o,g);else neu.push(o)}
  for(const[o,g]of paar){if(g.c.name!==o.c.name)um.push([o,g]);if(Core.hav(g.p,o.p)>=60&&!o.c.u)zog.push([o,g])}
  const cn=o=>`Checkpoint ${o.i+1}${o.c.name?` „${o.c.name}“`:''}`,q=s=>s?`„${s}“`:'ohne Namen',mehr=Core.total(n.P)-Core.total(v.P),weg=offen.length?'ohne '+offen.map(cn).join(' und '):'',ab=(L,u)=>{const p=L.P.filter(o=>o.u===+u);return p.length?kmVB(p[0].d,p[p.length-1].d):''},m=mehrT(mehr),z=(...L)=>L.filter(Boolean).join(', ');
  const plus=Object.keys(n.w).filter(u=>!v.w[u]||n.w[u].i!==v.w[u].i),ab0=Object.keys(v.w).filter(u=>!n.w[u]),A1=plus.filter(u=>n.w[u].i),U1=plus.filter(u=>!n.w[u].i),nc=neu.map(o=>'neu: '+cn(o)).join(', ');
  if(A1.length)return{x:'Route geändert: '+(ab(n,A1[0])||'neuer Weg'),k:z(n.w[A1[0]].name&&!neu.length?'über '+n.w[A1[0]].name:'',m,nc,weg)};
  if(U1.length){const c=neu.find(o=>o.c.u===+U1[0])||neu[0];return{x:`Umweg zu ${q(c?.c.name)}`,k:z(c?'Checkpoint '+(c.i+1):'',m,weg)}}
  if(ab0.length&&!offen.length)return{x:'Weg zurückgenommen: '+(ab(v,ab0[0])||'Abschnitt'),k:z(m,nc)};
  if(offen.length&&!neu.length)return offen.length===1?{x:cn(offen[0])+' gelöscht',k:z('km '+km(offen[0].c.d),ab0.length?'Umweg zurückgenommen, '+m:'')}:{x:offen.length+' Checkpoints gelöscht',k:offen.map(cn).join(', ')};
  if(neu.length)return neu.length===1?{x:`Neuer Checkpoint ${q(neu[0].c.name)}`,k:z(`Checkpoint ${neu[0].i+1}, km ${km(neu[0].c.d)}`,weg)}:{x:neu.length+' neue Checkpoints',k:neu.map(cn).join(', ')};
  if(zog.length)return{x:cn(zog[0][0])+' verschoben',k:`von km ${km(zog[0][1].c.d)} auf km ${km(zog[0][0].c.d)}`,...(zog.length===1&&!um.length?{m:[zog[0][0].i,km(zog[0][1].c.d)]}:{})};
  if(um.length)return um.length===1?{x:`Checkpoint ${um[0][0].i+1} heißt jetzt ${q(um[0][0].c.name)}`,k:'vorher '+q(um[0][1].c.name)}:{x:um.length+' Checkpoints umbenannt',k:um.slice(0,4).map(([o])=>q(o.c.name)).join(', ')+(um.length>4?' und weitere':'')};
  const inf=[...paar].filter(([o,g])=>zusJ(o.c)!==zusJ(g.c));if(inf.length)return inf.length===1?{x:cn(inf[0][0])+(Core.fehlt(inf[0][0].c)&&!Core.fehlt(inf[0][1].c)?' nicht vorhanden':': Infos geändert'),k:'km '+km(inf[0][0].c.d)}:{x:`Infos an ${inf.length} Checkpoints geändert`,k:inf.slice(0,4).map(([o])=>cn(o)).join(', ')};
  return{x:'Tour geändert',k:mehr?m:''};
}
// Die Tour geht vor: Das Protokoll folgt gesammelt, sobald kurz nichts mehr geändert wird, und beim Verlassen der App
let PNEU=false,puhr=0;const protMerke=()=>{PNEU=true;clearTimeout(puhr);puhr=setTimeout(()=>protAb(),600)},protAb=()=>{clearTimeout(puhr);if(!PNEU||!PROT)return;PNEU=false;const{id,...j}=PROT;post.push({art:'log',id,wert:j})};
// Ruft jede gespeicherte Änderung auf. von: Name dessen, der sie vorgeschlagen hat
function protokoll(von){
  if(!S||!PROT||PROT.id!==S.id||!LST)return;const v=LST,n=lage(),key=lageKey(n);if(lageKey(v)===key){LST=n;if(n.P!==v.P&&PROT.pos>1){const d=PROT.e[PROT.pos-1].d;if(d&&d.i+d.b.length<=n.P.length)d.b=d.b.map((o,i)=>{const e=n.P[d.i+i].ele;return Number.isFinite(e)?[o[0],o[1],+e.toFixed(1),o[3]]:o})}return}
  if(ZUR)for(let k=PROT.pos-1;k>=PROT.fest;k--)if(lageKey(packe0(standVor(k)))===key){PROT.pos=k;LST=n;protMerke();return}
  const b=beschreibe(v,n),t=Date.now(),l=PROT.e[PROT.pos-1];PROT.e.splice(PROT.pos);LST=n;
  // Mehrmals auf + oder − getippt ist eine einzige Verschiebung
  if(b.m&&l.m&&l.m[0]===b.m[0]&&t-l.t<30e3&&!von&&!l.von){l.t=t;l.s=protPacke(n);l.k=b.k.replace(/^von km \S+/,'von km '+l.m[1])}
  else{const d=wegDiff(v.P,n.P);PROT.e.push({t,...b,...(von?{von}:{}),...(d?{d}:{}),s:protPacke(n)});PROT.pos=PROT.e.length}
  protKurz();protMerke();
}
function protAbgelehnt(L,von){if(!PROT||PROT.id!==S.id||!L.length)return;PROT.e.splice(PROT.pos);const s=PROT.e[PROT.pos-1].s;for(const x of L)PROT.e.push({t:Date.now(),x,k:'abgelehnt',von,ab:true,s});PROT.pos=PROT.e.length;protKurz();protMerke()}
// Höchstens 50 Schritte und etwa 3 MB, dann fällt der älteste weg
function protKurz(){for(;PROT.e.length>51||PROT.e.length>2&&JSON.stringify(PROT.e).length+PROT.w.reduce((s,x)=>s+x.length,0)>3e6;){const[x,y]=PROT.e.splice(0,2);PROT.e.unshift({t:y.t,x:'Ältere Änderungen',k:'nicht mehr einzeln gespeichert',s:y.s});PROT.pos--;PROT.fest=Math.max(1,PROT.fest-1)}
  const da=new Map(),W=[];for(const e of PROT.e)if(e.s)for(const u in e.s.w){const i=e.s.w[u];if(!da.has(i))da.set(i,W.push(PROT.w[i])-1)}if(W.length<PROT.w.length){const fertig=new Set();for(const e of PROT.e)if(e.s&&!fertig.has(e.s)){fertig.add(e.s);for(const u in e.s.w)e.s.w[u]=da.get(e.s.w[u])}PROT.w=W}}
// Zu dem Stand gehen, in dem genau pos Einträge gelten
function protZu(pos){
  if(!PROT||pos<PROT.fest||pos>PROT.e.length||pos===PROT.pos)return false;let P=S.points,neu=false;const aus=L=>L.map(([lat,lon,ele,u])=>({lat,lon,ele:ele==null?NaN:ele,...(u?{u}:{})})),tausche=(i,x,y)=>{if(P.length<i+x.length||x.length&&(Core.hav(P[i],{lat:x[0][0],lon:x[0][1]})>2||Core.hav(P[i+x.length-1],{lat:x[x.length-1][0],lon:x[x.length-1][1]})>2))return false;P=[...P.slice(0,i),...aus(y),...P.slice(i+x.length)];neu=true;return true};
  for(let k=PROT.pos;k>pos;k--){const d=PROT.e[k-1].d;if(d&&!tausche(d.i,d.b,d.a))return false}for(let k=PROT.pos;k<pos;k++){const d=PROT.e[k].d;if(d&&!tausche(d.i,d.a,d.b))return false}
  const z=packe0(PROT.e[pos-1].s);if(P.length!==z.n)return false;S.cps=z.c;S.finish=z.f;S.umwege=z.w;if(neu)setzeStrecke(Core.measure(P));PROT.pos=pos;OFFEN=-1;RM.stapel=[];A={art:'tour'};LST=lage();protMerke();stand();alles();return true;
}
function verlauf(){
  const e=$('verlauf');if(e.hidden||!S||!PROT)return;const y=e.querySelector('main')?.scrollTop||0,tag=t=>{const d=new Date(t),g=new Date();if(isoTag(d)===isoTag(g))return'Heute';g.setDate(g.getDate()-1);return isoTag(d)===isoTag(g)?'Gestern':d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',...(d.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})};let alt='';
  e.innerHTML=`<header><h1>Änderungen</h1><button data-tu="verlaufzu">Fertig</button></header><main><p class="vh">${PROT.e.length>1?'Alles, was an dieser Tour geändert wurde. „Zurück“ nimmt den Schritt und alle neueren zurück.':'Hier steht bald alles, was du an dieser Tour änderst. Jeden Schritt kannst du dann zurücknehmen.'}</p>${PROT.e.map((o,i)=>({o,i})).reverse().map(({o,i})=>{const t=tag(o.t),kopf=t===alt?'':`<h2 class="vt">${alt=t}</h2>`,weg=i>=PROT.pos&&!o.ab,k=weg?(o.k?o.k+', ':'')+'zurückgenommen':o.k;
    return`${kopf}<div class="vz${weg?' weg':''}"><time>${hhmm(new Date(o.t)).padStart(5,'0')}</time><span><b>${esc(o.x)}</b>${o.von?`<em>Vorschlag von ${esc(o.von)}</em>`:''}${k?`<small>${esc(k)}</small>`:''}</span>${o.ab||i<PROT.fest?'':weg?`<button data-tu="vor" data-i="${i}" aria-label="Wiederholen: ${esc(o.x)}">Wiederholen</button>`:`<button data-tu="rueck" data-i="${i}" aria-label="Zurücknehmen: ${esc(o.x)}">Zurück</button>`}</div>`}).join('')}</main>`;e.querySelector('main').scrollTop=y;
}
const UHR='<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M5 5v7h7M5.500 12a9.500 9.500 0 1 1-1 5" fill="none" stroke="#1a1108" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 9.500v5l3.500 2" fill="none" stroke="#1a1108" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',VKN=`<button class="iz vkn" data-tu="verlauf" aria-label="Änderungen ansehen und zurücknehmen">${UHR}</button>`;
const stand=()=>{protokoll();sichereTour()};
const sichereTour=()=>{if(S.mit){mitGeaendert();return}const m={art:'stand',id:S.id,wert:{basis:S.basis,cps:S.cps,finish:S.finish,title:S.title,umwege:S.umwege}};
  if(S.wegNeu){S.wegNeu=false;m.strecke=S.points.some(o=>o.u)?S.points.map(o=>[o.lat,o.lon,Number.isFinite(o.ele)?o.ele:null,...(o.u?[o.u]:[])]):null}post.push(m);teilPlan()};
const foto=()=>({j:JSON.stringify([S.cps,S.finish,S.title,S.umwege]),P:S.points});
function zurueck(f){[S.cps,S.finish,S.title,S.umwege]=JSON.parse(f.j);if(S.points!==f.P)setzeStrecke(f.P);OFFEN=-1;if(A.art==='cp'||A.art==='punkt')A={art:'tour'};ZUR=true;stand();ZUR=false;alles()}
function aendere(t,f){
  const v=foto(),r=f();if(r===false)return false;S.cps=Core.tidy(S.cps,1);stand();alles();
  if(t)melde(typeof t==='function'?t():t,()=>zurueck(v));return true;
}
const geht=d=>d>=50&&d<=T()-50;
const artVon=p=>p.k!=='x'&&Object.hasOwn(WORT,p.k)&&Core.art({name:nameVon(p)})!==p.k?{k:p.k}:{};
function dazu(d,name,id,mehr){
  if(!geht(d)){melde(`Bitte einen Wert zwischen 0,1 und ${km(T()-100)} km.`);return false}
  if(S.cps.some(c=>Math.abs(c.d-d)<30)){melde('Dort steht schon ein Checkpoint.');return false}
  const n={name:name||'',d,neu:true,...(id?{id}:{}),...mehr};A={art:'tour'};aendere(`${n.name||'Checkpoint'} ist jetzt Checkpoint ${S.cps.filter(c=>c.d<d).length+1}.`,()=>{S.cps.push(n)});return true;
}
const zahl=s=>parseFloat(String(s).replace(',','.'));
// Bearbeitet wird entweder der Checkpoint im Blatt (A.i) oder die aufgeklappte Zeile der Liste (OFFEN)
const imBlatt=()=>$('liste').hidden||WEIT&&OFFEN<0;
function schiebeCp(i,d,still){const c=S.cps[i];if(!c||!geht(d))return i;const n={name:c.name,d,sym:c.sym,neu:c.neu,id:c.id,...(c.i?{i:c.i}:{}),...(c.k!=null?{k:c.k}:{}),...(c.g?{g:c.g}:{}),...(c.inf!=null?{inf:c.inf}:{})};S.cps[i]=n;S.cps.sort((a,b)=>a.d-b.d);const j=S.cps.indexOf(n);if(!still)stand();return j}
let haelt=0,vorher=null;
function schritt(r){const ib=imBlatt(),i=ib?A.i:OFFEN,c=S.cps[i];if(!c)return;const j=schiebeCp(i,Math.max(50,Math.min(T()-50,Math.round(c.d/100+r)*100)),true);if(ib)A.i=j;else OFFEN=j;const n=S.cps[j];if(j!==i){alles();return}$('kmf').value=km(n.d);$('kmf').style.cssText=breite(km(n.d));$('dur').innerHTML='DURA: '+durastr(n,j);if(ib||listOffen()){const[x,y]=stelle(n.d);if(X(x)<30||X(x)>B-30||Y(y)<oben()+20||Y(y)>unten()-20){Object.assign(V,mitte(x,y));ruhe()}else neuMalen()}}
addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-schritt]');if(!b)return;e.preventDefault();vorher=foto();const r=+b.dataset.schritt;let n=0;schritt(r);const w=()=>{n++;schritt(r*(n>25?10:n>10?5:1));haelt=setTimeout(w,90)};haelt=setTimeout(w,420)});
const los=()=>{clearTimeout(haelt);if(!vorher)return;const v=vorher;vorher=null;S.cps=Core.tidy(S.cps,1);stand();ordne();neuMalen();melde('Checkpoint verschoben.',()=>zurueck(v))};
addEventListener('pointerup',los);addEventListener('pointercancel',los);
addEventListener('change',e=>{
  if(!S)return;const leise=A.art==='cp'&&A.ed&&imBlatt()&&/^(nam|kmf)$/.test(e.target.id);RUHIG=leise;try{feldNeu(e)}finally{RUHIG=false}if(leise)cpNeu();
});
function feldNeu(e){
  const ib=imBlatt(),i=ib?A.i:OFFEN,c=S.cps[i];
  if(e.target.id==='titel'){S.title=e.target.value.trim()||neuerName(S.name);stand()}
  else if(e.target.id==='nam'&&c){const v=e.target.value.trim();if(v!==c.name)aendere('Name geändert.',()=>{c.name=v;c.leer=!v})}
  else if(e.target.id==='kmf'&&c){const d=zahl(e.target.value)*1000;if(!geht(d)){melde(`Bitte einen Wert zwischen 0,1 und ${km(T()-100)} km.`);alles();return}if(Math.abs(d-c.d)<51){alles();return}aendere('Checkpoint verschoben.',()=>{const j=schiebeCp(i,d,true);if(ib)A.i=j;else OFFEN=j})}
}
addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){if(e.target.id==='nkm')tu.setze();e.target.blur()}});
const tu={
  routeauf:()=>{RM={stapel:[],text:'',laeuft:false,zieh:null};melde('');waehle({art:'route'})},rmzurueck:()=>{const f=RM.stapel.pop();if(f){umLauf++;RM.text='';RM.laeuft=false;zurueck(f)}},abweg:u=>{RM.stapel.push(foto());RM.text='';ohneUmweg(u);S.cps=Core.tidy(S.cps,1);stand();alles()},
  stopp:(i,b)=>{const p=A.p,um=A.um,v=stoppWeg(),k=b.dataset.k;if(!v)return;const n=nameVon(p),f=()=>setzeAbschnitt(v,v===um.durch?'durch':'hin',n,k==='1'?{name:n,neu:true,id:p.id,...artVon(p)}:null,um.lokal,p);v.aus?.length?warne(v,f,A):f()},stoppart:()=>{A.durch=!A.durch;blatt();neuMalen()},warnja:()=>{const f=A.ok;A=A.von;f()},
  cp:i=>{const c=S.cps[i],[x,y]=stelle(c.d);A={art:'cp',i};FOLGT=false;zuklappen();blatt();const s=Math.max(V.s,512*2**11.3);fliege(mitte(x,y,s))},
  zu:()=>{if(A.art==='warn'){A=A.von;alles();return}umLauf++;RM.zieh=null;RM.laeuft=false;A={art:A.art==='stopp'?'route':'tour'};alles()},liste:()=>{OFFEN=-1;GAUF=false;$('liste').hidden=false;melde('');liste();woBinIch();if(listOffen()){LV={...V};A={art:'tour'};blatt();platz();fliege(passe(S.welt,26))}},karte:()=>{const v=!$('liste').hidden&&LV;LV=null;$('liste').hidden=$('optionen').hidden=$('start').hidden=true;OFFEN=-1;A={art:'tour'};alles();if(v)fliege(v)},
  auf:i=>{OFFEN=i;if(WEIT){A={art:'tour'};blatt();const[x,y]=stelle(S.cps[i].d);if(X(x)<30||X(x)>B-30||Y(y)<oben()+20||Y(y)>unten()-20)fliege(mitte(x,y))}else if(listOffen()){const[x,y]=stelle(S.cps[i].d);fliege(mitte(x,y,Math.max(V.s,512*2**10.5)))}liste();if(listOffen())$('liste').querySelector('.auf')?.scrollIntoView({block:'nearest'})},weg:i=>{const c=S.cps[i];OFFEN=-1;if(A.art==='cp'||A.art==='punkt')A={art:'tour'};aendere(`${c.name||'Checkpoint '+(i+1)} gelöscht${c.u?', der Umweg ist wieder raus':''}.`,()=>{S.cps.splice(i,1);if(c.u)ohneUmweg(c.u)})},
  cped:()=>{A.ed=true;A.ab=true;blatt();ordne();neuMalen()},cpab:()=>{A.ed=!zeigbar(S.cps[A.i]);A.ab=A.zw=false;if(A.ed){tu.zu();return}blatt();ordne();neuMalen()},cpzw:()=>{A.zw=!A.zw;blatt()},
  cpg:(i,b)=>{const c=S.cps[A.i],k=b.dataset.k,v=gWert(c,k),x=Core.art(c)===k?v===1?0:1:v===undefined?1:v===1?0:undefined;aendere('',()=>{const g={...c.g};if(x===undefined)delete g[k];else g[k]=x;if(Object.keys(g).length)c.g=g;else delete c.g})},
  cpk:(i,b)=>{const c=S.cps[A.i];A.zw=false;aendere('',()=>{c.k=b.dataset.k;if(Core.art({name:c.name})===c.k)delete c.k})},
  cpaus:()=>{const c=S.cps[A.i],k=Core.art(c)||'z',da=Core.fehlt(c);aendere(da?'':k==='z'?'Als nicht nutzbar markiert.':'Als nicht vorhanden markiert.',()=>{const g={...c.g};if(da){delete g.z;if(k!=='z'){delete g[k];const n=c.name.replace(/^kein(e|en)?\s+(?=\S)/i,'');if(n!==c.name)c.name=n[0].toUpperCase()+n.slice(1);if(Core.fehlt({...c,g}))g[k]=1}}else g[k]=0;if(Object.keys(g).length)c.g=g;else delete c.g})},
  cpinfo:i=>{OFFEN=-1;liste();$('liste').hidden=true;LV=null;tu.cp(i);A.ed=true;A.ab=false;blatt()},
  neu:()=>{$('liste').hidden=true;A={art:'neu'};alles()},setze:()=>{const d=zahl($('nkm').value)*1000;if(Number.isFinite(d))dazu(d,ortBei(d));else melde('Gib einen Kilometer ein, zum Beispiel 34,5.')},
  nimm:()=>{const p=A.p,d=A.um?.an??p.m;if(dazu(d,nameVon(p),p.id,artVon(p))&&p.k==='x')benenneEigenen(p.id)},umweg:(i,b)=>nimmUmweg(b.dataset.k),nochmal:()=>holeUmweg(A.p,A.art),hier:()=>dazu(A.d,ortBei(A.d)),
  senden:()=>{$('liste').hidden=true;OFFEN=-1;melde('');waehle({art:'senden'})},teilen,
  coros:()=>{A={art:'senden',stand:'laeuft'};blatt();post.push({art:'coros',tu:'sende',...paket()})},
  url:(i,b)=>{const u=b.dataset.url;if(/^tel:/.test(u))location.href=u;else open(u,'_blank','noopener')},
  abhier:(i,b)=>{HIERAB=b.dataset.k==='1';ZWAHL=1;GROLL=false;WF='';if(HIERAB&&!POS())ortung(true);zeiten()},wobin:(i,b)=>{const o=POS();if(o)o.m=+b.dataset.d;zeiten()},geschafft:()=>{GAUF=!GAUF;const e=$('zeiten').hidden?null:$('zeiten').querySelector('main'),y=e?.scrollTop;if(e){zeiten();$('zeiten').querySelector('main').scrollTop=y}else{if(!GAUF)OFFEN=-1;liste()}},
  wetter:()=>{const m=$('wmenu');m.hidden=!m.hidden;wetterMenue()},
  kwahl:()=>{const m=$('kmenu');m.hidden=!m.hidden;kartenMenue()},kz:(i,b)=>{OPT.ka=b.dataset.k;KHIN=null;$('kmenu').hidden=true;kartenMenue();sichere();darstellung();ruhe()},dar:(i,b)=>{OPT.dar=b.dataset.k;sichere();darNeu();optionen()},
  wz:(i,b)=>{const k=b.dataset.k;OPT.wz={w:zeigt('w'),v:zeigt('v'),r:zeigt('r'),s:zeigt('s'),t:zeigt('t'),[k]:!zeigt(k)};sichere();wetterMenue();WF='';alles()},
  windneu:()=>{WF='';holeWind()},wind:()=>{OPT.wind=!OPT.wind;WF='';dingNeu()},
  rnr:i=>{OPT.rnr=i;sichere();zeiten()},
  cwstd:()=>{const r=meinRad();r.cw={...r.cw};delete r.cw[meinGriff()[0]];dingNeu()},
  griff:(i,b)=>{meinRad().g=b.dataset.g;dingNeu()},
  ding:(i,b)=>{if(b.dataset.k==='gep')meinRad().gep[i].an=!meinRad().gep[i].an;else OPT.rnr=i;dingNeu()},
  dingweg:(i,b)=>{const k=b.dataset.k,v=JSON.stringify([OPT.raeder,OPT.rnr]),L=dingL(k),n=L[i].n;L.splice(i,1);if(k==='raeder')OAUF=new Set([...OAUF].filter(q=>q!=='rad'+i).map(q=>/^rad\d/.test(q)&&+q.slice(3)>i?'rad'+(+q.slice(3)-1):q));if(k==='raeder'&&(OPT.rnr>i||OPT.rnr>=OPT.raeder.length))OPT.rnr=Math.max(0,OPT.rnr-1);dingNeu();melde(n+' gelöscht.',()=>{[OPT.raeder,OPT.rnr]=JSON.parse(v);dingNeu()})},
  dingneu:(i,b)=>{const k=b.dataset.k;dingL(k).push(k==='gep'?{n:'Neues Gepäck',kg:1,an:true}:{n:'Neues Rad',kg:10,a:'rennrad',gep:meinRad().gep.map(g=>({...g}))});if(k==='raeder'){OPT.rnr=OPT.raeder.length-1;OAUF.add('rad'+OPT.rnr)}dingNeu();const f=[...document.querySelectorAll(`[data-ding=${k}][data-f=n]`)].pop();f?.focus();f?.select()},
  beschaff:()=>{tu.zeiten();GROLL=false;const m=$('zeiten').querySelector('main'),e=$('beschaff');if(e)m.scrollTop=e.offsetTop-m.offsetTop-4},bzaus:()=>{BZ=null;alles()},
  bzeig:(i,b)=>{BZ=b.dataset.k;$('zeiten').hidden=true;AB=null;ORT&&ortung(false);A={art:'tour'};alles();const L=belag().teile(0,T()).filter(t=>t[2]===BZ).flatMap(([v,e])=>[stelle(v),stelle((v+e)/2),stelle(e)]);if(L.length){const z=passe(L,60);z.s=Math.min(z.s,512*2**14);Object.assign(V,z);FOLGT=false;ruhe()}},
  hierladen:()=>ladeHier(),zeiten:()=>{WF='';HIERAB=!!ORT&&!ORT.fehlt&&ORT.nah;ZWAHL=0;GAUF=false;GROLL=true;melde('');$('zeiten').hidden=false;zeiten();woBinIch()},zeitzu:()=>{$('zeiten').hidden=true;AB=null;WF='';alles()},zeitopt:()=>{$('zeiten').hidden=true;zeigeOptionen('zeiten')},
  bereich:()=>klapp(!OPT.zuk),hblade:()=>hbLaden(),hbzeig:()=>{const u=hbLink();if(alsApp()&&/^(iPhone|iPad)$/.test(GERAET))location.href='x-safari-'+u;else window.open(u,'_blank','noopener')},
  verlauf:()=>{melde('');$('verlauf').hidden=false;verlauf();$('verlauf').querySelector('main').scrollTop=0},verlaufzu:()=>{$('verlauf').hidden=true;alles()},
  rueck:i=>{if(!protZu(i))melde('Dieser Schritt lässt sich nicht mehr zurücknehmen.');verlauf()},vor:i=>{if(!protZu(i+1))melde('Dieser Schritt lässt sich nicht wiederholen.');verlauf()},
  reiter:(i,b)=>{const x=REITER.findIndex(r=>r[0]===RT),y=REITER.findIndex(r=>r[0]===b.dataset.k);RT=b.dataset.k;OFRAGE='';optionen();$('optseite').scrollTop=0;if(x!==y&&regt())$('optseite').animate([{opacity:0,translate:(y>x?22:-22)+'px 0'},{opacity:1,translate:'0 0'}],{duration:240,easing:EASE});$('rt-'+RT).focus({preventScroll:true})},
  start:()=>{ABF='';zeigeStart()},optionen:()=>zeigeOptionen(),
  optzu:()=>{$('optionen').hidden=true;KST.fehler='';if(VON==='zeiten'&&S)tu.zeiten();else if(VON==='senden'&&S)waehle({art:'senden'});else if(VON==='start'||!S)zeigeStart();else alles()},
  verbinden:()=>{KST.fehler='';KST.wartet=true;optionen();post.push({art:'coros',tu:'verbinden',von:VON})},safari:()=>{KST.fehler='';KST.wartet=true;optionen();post.push({art:'coros',tu:'safari',von:VON})},
  pin:(i,b)=>{const{k,id}=b.dataset,ids=k==='teil'?(g=>g?[g.r,...g.U].map(r=>r.sid):[id])(teilG().find(g=>g.r.sid===id)):[id];
    if(!pinWeg(k,ids)){const r=k==='coros'?ROUTEN.find(r=>r.id===id):null;OPT.pin=[...PIN(),{k,id,...(r?{name:r.name,km:r.km,tag:r.tag,sport:r.sport}:{})}].slice(-50)}sichere();const y=$('start').querySelector('main').scrollTop;zeigeBereiche();$('start').querySelector('main').scrollTop=y;[...$('bereiche').querySelectorAll('.pin')].find(e=>e.dataset.k===k&&e.dataset.id===id)?.focus({preventScroll:true})},
  klapp:(i,b)=>{OPT.zu={...OPT.zu,[b.dataset.k]:!OPT.zu?.[b.dataset.k]};sichere();zeigeStart()},
  rweg:(i,b)=>frageWeg(b.dataset.k,b.dataset.id),fr:i=>FRAGE?.[i]?.[1](),
  still:(i,b)=>setzeStill(b.dataset.k,b.dataset.k==='f'?faehrStand():teilOffenL().map(o=>o.p.neu.t).join()),laut:(i,b)=>setzeStill(b.dataset.k,null),
  rwieder:()=>{OPT.weg=(OPT.weg||[]).filter(id=>!ROUTEN.some(r=>r.id===id));sichere();zeigeStart()},
  sort:(i,b)=>{const k=b.dataset.k,s=sortiert();OPT.sort={k,auf:s.k===k?!s.auf:k!=='datum'};sichere();zeigeStart()},
  mehr:()=>{KST.laedt=true;zeigeStart();post.push({art:'coros',tu:'liste',weiter:WEITER})},neuladen:()=>{ROUTEN=[];KST.fehler='';zeigeStart()},
  route:(i,b)=>{if(KST.holt)return;KST.holt=b.dataset.id;KST.fehler='';zeigeStart();post.push({art:'coros',tu:'hole',id:b.dataset.id})},
  ablage:()=>{ABF='';ABL='laedt';zeigeStart();post.push({art:'ablage'})},updsuche:()=>{UPD={stand:'sucht'};optionen();post.push({art:'update',tu:'suche'})},
  offline:()=>speichere(),offstopp:()=>{if(OL?.laeuft&&S)post.push({art:'offline',tu:'abbruch',id:S.id});OL=null;optionen()},
  offfrage:(i,b)=>{OFRAGE=b.dataset.id;optionen()},offweg:(i,b)=>{const id=b.dataset.id;OFRAGE='';post.push({art:'offline',tu:'weg',id});if(S?.id===id)Karte.OFF.clear();melde('Offline-Karte gelöscht. Deine Checkpoints bleiben.')},
  offalle:()=>{OFRAGE='*';melde('');optionen()},offdoch:()=>{OFRAGE='';optionen()},offalles:()=>{OFRAGE='';post.push({art:'offline',tu:'alles'});Karte.OFF.clear();melde('Alle Offline-Karten gelöscht. Deine Checkpoints bleiben.')},
  offauf:(i,b)=>{if(KST.holt)return;KST.holt=b.dataset.id;zeigeStart();post.push({art:'offline',tu:'oeffne',id:b.dataset.id})},
  w2fertig:()=>{const t=$('w2').value.trim();if(!t)return;KST.fehler='';KST.wartet=true;optionen();post.push({art:'coros',tu:'einfuegen',text:t,von:VON})},adresse:()=>post.push({art:'adresse'}),
  neustart:()=>location.reload(),tippzu:()=>{OPT.tipp=true;sichere();zeigeStart()},installiere:()=>{const i=INST;INST=null;if(i)i.prompt();else DESK=true;neuZeigen()},
  sisichern:()=>sichere2(),siteilen:()=>gibSicherung(),sizurueck:()=>spieleZurueck(),siab:()=>{SI=LEER();optionen()},sizeig:()=>{SI.zeig=!SI.zeig;optionen()},simit:()=>{SI.mit=!SI.mit;optionen()},
  trennen:()=>{KST={an:false};ROUTEN=[];WEITER=null;FA={L:FA.L.filter(r=>r.id[0]==='d')};FLAUF=false;if(!FA.L.length)OPT.eig=false;sichere();fSpeicher();post.push({art:'coros',tu:'trennen'});optionen()},
  km:()=>{OPT.km=!OPT.km;merkeOpt()},rad:(i,b)=>{OPT.rad=S?S.rad=b.dataset.k:b.dataset.k;merkeOpt()},
};
// Ein Tipp auf einen Knopf soll das Eingabefeld nicht vorher schließen, sonst baut sich das Blatt unter dem Finger neu auf
addEventListener('mousedown',e=>{if(tippt()&&e.target.closest?.('[data-tu]'))e.preventDefault()});
addEventListener('click',e=>{const b=e.target.closest?.('[data-tu]');if(b){if(b.disabled)return;let i=+b.dataset.i;
    // Offenes Eingabefeld zuerst übernehmen; dabei kann sich die Reihenfolge der Checkpoints ändern
    if(tippt()){const c=S&&b.dataset.i!=null&&!b.closest('#optionen,#zeiten')?S.cps[i]:null;document.activeElement.blur();if(c){const j=S.cps.findIndex(o=>o.name===c.name&&o.d===c.d);i=j>=0?j:imBlatt()?A.i:OFFEN}}
    tu[b.dataset.tu](i,b);return}
  const a=e.target.closest?.('[data-art]');if(a){const k=a.dataset.art;AUS.has(k)?AUS.delete(k):AUS.add(k);OPT.aus=[...AUS];sichere();document.querySelectorAll(`[data-art="${k}"]`).forEach(b=>b.setAttribute('aria-pressed',!AUS.has(k)));const z=$('optionen').querySelector('.f-poi .oz em');if(z)z.textContent=poiWert();if(S){ordne();neuMalen()}}});

// ---------------------------------------------------------------- Karte bewegen und antippen
const zx=e=>e.clientX-LX,feld=$('karte'),zeiger=new Map();let geste=null,lang=0,letzter={t:0,x:0,y:0};
const welt=(x,y)=>[(x-B/2)/V.s+V.x,(y-H/2)/V.s+V.y];
function zoomeAn(x,y,f){const[a,b]=welt(x,y);V.s=Math.max(512*2**6.5,Math.min(512*2**17,V.s*f));V.x=a-(x-B/2)/V.s;V.y=b-(y-H/2)/V.s}
feld.addEventListener('pointerdown',e=>{
  if(!S)return;angefasst=true;cancelAnimationFrame(flug);try{feld.setPointerCapture(e.pointerId)}catch(_){}zeiger.set(e.pointerId,[zx(e),e.clientY]);if(tippt())document.activeElement.blur();
  RM.zieh=RM.laeuft?RM.zieh:null;if(zeiger.size===1&&A.art==='route'&&!RM.laeuft){const d=naechste(zx(e),e.clientY,null,e.pointerType==='mouse'?16:26);if(d!=null){geste={art:'linie',d,x:zx(e),y:e.clientY,x0:zx(e),y0:e.clientY,t:performance.now(),weit:0,vx:0,vy:0};clearTimeout(lang);return}}
  if(zeiger.size===1){let zieh=false;if(A.art==='cp'&&S.cps[A.i]&&!S.cps[A.i].u){const[x,y]=stelle(S.cps[A.i].d);zieh=Math.hypot(X(x)-zx(e),Y(y)-e.clientY)<34}
    geste={art:zieh?'ziehen':'schieben',x:zx(e),y:e.clientY,x0:zx(e),y0:e.clientY,t:performance.now(),weit:0,vx:0,vy:0,alt:zieh?foto():null};clearTimeout(lang);if(!zieh)lang=setTimeout(()=>{if(geste&&geste.weit<7&&zeiger.size===1){geste.weit=99;eigen(geste.x0,geste.y0)}},520)}
  else if(zeiger.size===2){clearTimeout(lang);const[a,b]=[...zeiger.values()];geste={art:'zwei',d:Math.hypot(a[0]-b[0],a[1]-b[1]),mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2,weit:99}}
});
feld.addEventListener('pointermove',e=>{
  if(!zeiger.has(e.pointerId)||!geste)return;zeiger.set(e.pointerId,[zx(e),e.clientY]);
  if(geste.art==='zwei'&&zeiger.size>=2){const[a,b]=[...zeiger.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;V.x-=(mx-geste.mx)/V.s;V.y-=(my-geste.my)/V.s;if(geste.d>0&&d>0)zoomeAn(mx,my,d/geste.d);Object.assign(geste,{d,mx,my});FOLGT=false;bewegt=true;schiebe();return}
  const dx=zx(e)-geste.x,dy=e.clientY-geste.y;geste.weit=Math.max(geste.weit,Math.hypot(zx(e)-geste.x0,e.clientY-geste.y0));if(geste.weit<7)return;clearTimeout(lang);
  if(geste.art==='linie'){const[x,y]=welt(zx(e),e.clientY);RM.zieh={d:geste.d,x,y};neuMalen()}else if(geste.art==='ziehen'){const d=naechste(zx(e),e.clientY-6,S.cps[A.i].d);if(d!=null){A.i=schiebeCp(A.i,d,true);const c=S.cps[A.i];if($('kmf')){$('kmf').value=km(c.d);$('kmf').style.cssText=breite(km(c.d));$('dur').innerHTML='DURA: '+durastr(c,A.i)}neuMalen()}}
  else{const t=performance.now(),dt=Math.max(1,t-(geste.tm||t-16));geste.vx=.7*dx/dt+.3*geste.vx;geste.vy=.7*dy/dt+.3*geste.vy;geste.tm=t;V.x-=dx/V.s;V.y-=dy/V.s;FOLGT=false;bewegt=true;schiebe()}
  geste.x=zx(e);geste.y=e.clientY;
});
function ende(e){
  clearTimeout(lang);if(!zeiger.delete(e.pointerId)||!geste)return;
  if(geste.art==='zwei'){if(zeiger.size===1){const[p]=[...zeiger.values()];geste={art:'schieben',x:p[0],y:p[1],x0:p[0],y0:p[1],t:0,weit:99,vx:0,vy:0}}else{geste=null;ruhe()}return}
  const g=geste;geste=null;
  if(g.art==='linie'&&g.weit>=7){if(e.type==='pointerup'&&RM.zieh)ziehAb();else{RM.zieh=null;neuMalen()}return}
  if(g.art==='ziehen'&&g.weit>=7){S.cps=Core.tidy(S.cps,1);stand();alles();melde('Checkpoint verschoben.',()=>zurueck(g.alt));return}
  if(g.weit<7){if(e.type==='pointerup'&&performance.now()-g.t<600)tippe(zx(e),e.clientY);return}
  let{vx,vy}=g;if(performance.now()-(g.tm||0)>60)vx=vy=0;if(Math.hypot(vx,vy)<.25){ruhe();return}
  let t0=performance.now();const f=t=>{const dt=Math.min(40,t-t0);t0=t;V.x-=vx*dt/V.s;V.y-=vy*dt/V.s;vx*=.994**dt;vy*=.994**dt;schiebe();if(Math.hypot(vx,vy)>.02)flug=requestAnimationFrame(f);else ruhe()};flug=requestAnimationFrame(f);
}
feld.addEventListener('pointerup',ende);feld.addEventListener('pointercancel',ende);
let rad0=0;feld.addEventListener('wheel',e=>{if(!S)return;angefasst=true;e.preventDefault();bewegt=true;zoomeAn(zx(e),e.clientY,2**(-e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:e.ctrlKey?4:1)/320));schiebe();clearTimeout(rad0);rad0=setTimeout(ruhe,140)},{passive:false});
addEventListener('gesturestart',e=>e.preventDefault());
// Nächste Stelle der Strecke zum Finger; bei mehreren Vorbeifahrten die, die am nächsten an d0 liegt
function naechste(x,y,d0,max=1e9){let b=1e18,L=[];const W=S.welt,P=S.points;for(let i=1;i<W.length;i++){const ax=X(W[i-1][0])-x,ay=Y(W[i-1][1])-y,dx=(W[i][0]-W[i-1][0])*V.s,dy=(W[i][1]-W[i-1][1])*V.s,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l)):0,v=Math.hypot(ax+t*dx,ay+t*dy);if(v<b+8){L.push([v,P[i-1].d+t*(P[i].d-P[i-1].d)]);if(v<b)b=v}}if(b>max)return null;L=L.filter(o=>o[0]<=b+(d0==null?.01:8));L.sort((a,c)=>d0==null?a[0]-c[0]:Math.abs(a[1]-d0)-Math.abs(c[1]-d0));if(d0!=null){const k=L[0][1],n=L.filter(o=>Math.abs(o[1]-k)<1500).sort((a,c)=>a[0]-c[0]);return n[0][1]}return L[0][1]}
function tippe(x,y){
  const t=performance.now();if(t-letzter.t<320&&Math.hypot(x-letzter.x,y-letzter.y)<34){letzter.t=0;const[a,b]=welt(x,y);const s=Math.min(512*2**17,V.s*2);fliege({s,x:a-(x-B/2)/s,y:b-(y-H/2)/s},260);return}letzter={t,x,y};
  if(A.art==='route'||A.art==='stopp')return tippeStopp(x,y);if(A.art==='warn')return;if(A.art==='pruef'){const o=PR.B.map((o,k)=>[Math.hypot(X(o.ort[0])+(o.neu?0:17)-x,Y(o.ort[1])-(o.neu?0:17)-y),o,k]).sort((p,q)=>p[0]-q[0])[0];if(o&&o[0]<26){$('blatt').querySelectorAll('.ab')[o[2]]?.scrollIntoView({block:'start'});zeigGross(o[1])}return}
  const fg=fahrerBei(x,y);if(fg)return fahrerZeig(fg);
  let best=null,v=1e9;S.cps.forEach((c,i)=>{const[a,b]=stelle(c.d),d=Math.hypot(X(a)-x,Y(b)-y)-6;if(d<22&&d<v){v=d;best={art:'cp',i}}});
  for(const e of PL){const d=Math.hypot(X(e.p.x)+e.dx-x,Y(e.p.y)+e.dy-y);if(d<Math.max(20,e.g*.75)&&d<v){v=d;best={art:'punkt',p:e.p}}}
  for(const w of WE){const[b,h]=schildMass(w),d=Math.abs(X(w.x)+w.dx-x)<b+3&&Math.abs(Y(w.y)+w.dy-y)<h+3?1:99;if(d<v&&geht(w.d)){v=d;best={art:'stelle',d:w.d}}}
  for(const w of WA){const d=Math.hypot(X(w.x)-x,Y(w.y)-y);if(d<18&&d<v&&geht(w.d)){v=d;best={art:'stelle',d:w.d}}}
  if(!best){const d=naechste(x,y,null,20);if(d!=null&&geht(d))best={art:'stelle',d}}
  if(listOffen()){if(best?.art==='cp'){melde('');tu.auf(best.i);return}OFFEN=-1;liste();$('liste').hidden=true;LV=null;blatt();platz()}
  if(best?.art==='punkt')waehlePunkt(best.p);else if(best)melde(''),waehle(best);else if(best||A.art!=='details')waehle(best||{art:'tour'});
  if(best){let a,b;if(best.art==='punkt'){a=best.p.x;b=best.p.y}else[a,b]=stelle(best.art==='cp'?S.cps[best.i].d:best.d);if(Y(b)>unten()-36||Y(b)<oben()+30||X(a)<24||X(a)>B-24){FOLGT=false;fliege(mitte(a,b))}}
}

// ---------------------------------------------------------------- Meine Position
let wache=0;
function ortung(an){
  WF='';if(an){BZ=null;ORT={fehlt:true,x:-9,y:-9,la:0,genau:0};FOLGT=true;if(navigator.geolocation)wache=navigator.geolocation.watchPosition(p=>window.ort(p.coords.latitude,p.coords.longitude,p.coords.accuracy),e=>{if(e.code===1||ORT?.fehlt)window.ortFehler()},{enableHighAccuracy:true,maximumAge:2000,timeout:30000});else window.ortFehler()}
  else{ORT=EINM=null;FOLGT=false;if(wache)navigator.geolocation.clearWatch(wache);wache=0}
  $('ortung').setAttribute('aria-pressed',!!an);alles();
}
// Pfeil: bei geteilten Touren ein kleines Menü, sonst gleich der eigene Standort. Ist die Karte verschoben, führt er erst zurück
$('ortung').onclick=()=>{if(!S)return;if(ORT&&!ORT.fehlt&&!FOLGT){ortMenue(false);FOLGT=true;zuMir();return}if(OKANN&&wfDa(wfTour())&&!zuNur(wfTour()))ortMenue($('omenu').hidden);else ortung(!ORT)};
const OBILD={da:'<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#0a62e0" opacity=".25"/><circle cx="13" cy="13" r="6.500" fill="#0a62e0" stroke="#fff" stroke-width="2.500"/></svg>',teil:'<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.200" aria-hidden="true"><circle cx="6.500" cy="13" r="3"/><circle cx="19" cy="6.500" r="3"/><circle cx="19" cy="19.500" r="3"/><path d="M9.200 11.600l7-3.700M9.200 14.400l7 3.700"/></svg>'};
// Quer gehalten ist über dem Blatt zu wenig Platz, dann rückt das Menü nach unten
const ortPlatz=()=>{const m=$('omenu');if(!m.hidden)m.style.bottom=Math.max(8,Math.min(parseFloat($('ortung').style.bottom)||8,innerHeight-m.offsetHeight-8))+'px'};
function ortMenue(auf){
  const m=$('omenu');m.hidden=!auf;$('ortung').setAttribute('aria-expanded',!!auf);if(!auf)return;const r=wfTour(),an=aktiv(r),p=eigenP(r),z=(k,b,t,u,c)=>`<button data-tu="${k}" ${c===undefined?'role="menuitem"':`role="menuitemcheckbox" aria-checked="${c}"`}><span>${b}</span><b>${t}${u?`<small>${u}</small>`:''}</b>${c?'<svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true"><path d="M2 8l6 6L18 2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</button>`;
  m.innerHTML=z('ozeig',OBILD.da,'Standort anzeigen','Nur für dich',!!ORT)+z('oteil',OBILD.teil,an?'Wird geteilt':'Standort teilen',an?bisZ(r.so.bis):p?'Zuletzt '+umZ(p.z):'Mit allen dieser Tour',an)+(an||p?z('oende',`<i>${KREUZ(20)}</i>`,an?'Nicht mehr teilen':'Meinen Punkt löschen'):'');
  ortPlatz();
}
addEventListener('pointerdown',e=>{if(!$('omenu').hidden&&!e.target.closest?.('#omenu,#ortung'))ortMenue(false)},true);
function zuMir(){fliege(mitte(ORT.x,ORT.y,Math.max(V.s,512*2**11.6)))}
// Unterwegs: Beim Öffnen von „Checkpoints“ und „Fahrzeiten“ einmal still nachsehen, wo man ist. Gefragt wird nie von selbst, nur wenn der Standort schon einmal erlaubt war
let EINM=null,GAUF=false,GROLL=false,LM=-1;const POS=()=>ORT&&!ORT.fehlt?ORT:EINM,geschafft=m=>S.cps.filter(c=>c.d<=m+15).length;
const aufStrecke=(la,lo,genau,alt)=>{const{list,best}=Core.passes(S.points,{lat:la,lon:lo},Math.max(150,Math.min(400,(genau||0)*2)));return{la,lo,genau:genau||0,m:list.length?(alt==null?list[0]:list.reduce((a,b)=>Math.abs(b.d-alt)<Math.abs(a.d-alt)?b:a)).d:best.d,ab:best.off,nah:list.length>0}};
async function woBinIch(){
  if(ORT||!navigator.geolocation||!S)return;let ok=!!OPT.ortda;try{const r=await navigator.permissions.query({name:'geolocation'});ok=r.state==='granted'||ok&&r.state==='prompt'}catch(e){}if(!ok||ORT||!S)return;const id=S.id;
  navigator.geolocation.getCurrentPosition(p=>{
    if(ORT||S?.id!==id)return;const o=aufStrecke(p.coords.latitude,p.coords.longitude,p.coords.accuracy,EINM?.m);EINM=o.nah?o:null;if(!$('liste').hidden&&OFFEN<0)liste();
    // Nur wer schon unterwegs ist, sieht von selbst den Rest: ab dem ersten Checkpoint und nicht, wenn ein anderer Tag geplant wird
    if(!$('zeiten').hidden&&!HIERAB&&ZWAHL===0&&EINM&&geschafft(EINM.m)&&(!DATUM||DATUM===isoTag(new Date()))){HIERAB=true;WF='';zeiten()}
  },()=>{},{enableHighAccuracy:true,maximumAge:5000,timeout:15000});
}
let ZWAHL=0;
const geschaftKopf=(m,n)=>{const l=S.cps.filter(c=>c.d<=m+15).pop();return`<button class="gkopf" data-tu="geschafft" aria-expanded="${GAUF}"><i>${HAKEN}</i><span><b>${n===1?'1 Checkpoint':n+' Checkpoints'} geschafft</b><small>bis km ${km(l.d)}</small></span>${WINKEL(GAUF?'o':'u')}</button>`},
  hierZeile=m=>`<div class="ghier"><i></i>Du bist hier, km ${km(m)}</div>`,HAKEN='<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.500L7.500 14L15 4.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
window.ort=(la,lo,genau)=>{
  if(!ORT||!S)return;const erst=ORT.fehlt,alt=ORT.m,p={lat:la,lon:lo},{list,best}=Core.passes(S.points,p,Math.max(150,Math.min(400,genau*2)));
  const m=list.length?(alt==null?list[0]:list.reduce((a,b)=>Math.abs(b.d-alt)<Math.abs(a.d-alt)?b:a)).d:best.d;
  ORT={la,lo,genau:genau||0,x:Karte.nx(lo),y:Karte.ny(la),m,ab:best.off,nah:list.length>0,z:Date.now()};EINM=null;if(erst&&!OPT.ortda){OPT.ortda=true;sichere()}
  if(!$('liste').hidden&&OFFEN<0&&Math.abs(LM-m)>200)liste();
  if(A.art==='tour')blatt();else if(A.art==='details')detailOrt();if(FOLGT&&!geste){if(erst)zuMir();else if(Math.hypot(X(ORT.x)-B/2,Y(ORT.y)-(oben()+unten())/2)>40)fliege(mitte(ORT.x,ORT.y),300);else{ordne();neuMalen()}}else neuMalen();
  if(HIERAB&&!$('zeiten').hidden&&!WL&&(!ZA||Math.abs(ZA.m-m)>200||Date.now()-ZA.t>6e4))zeiten();
};
window.ortFehler=()=>{if(!ORT)return;ortung(false);HIERAB=false;if(!$('zeiten').hidden)zeiten();melde(`Die Position ist nicht verfügbar. Erlaube GPX-Finish den Standort in den Einstellungen und schalte die Ortung am ${GERAET} ein.`)};

// ---------------------------------------------------------------- Weg zu Punkten neben der Strecke
const PLANER='https://brouter.de/brouter',PROFIL={rennrad:'fastbike',gravel:'gravel',mtb:'gravel'},NEBEN=60;
const ausTyp=t=>/race|road/i.test(t)?'rennrad':/mtb(?!_easy)|mountain/i.test(t)?'mtb':/gravel|mtb_easy|touring/i.test(t)?'gravel':'';
let umLauf=0,INFO={},HOEHE=new Map();
function waehlePunkt(p){melde('');holeInfo(p);A={art:'punkt',p};if(p.ab>NEBEN&&!S.cps.some(c=>c.id===p.id))holeUmweg(p);else{umLauf++;waehle(A)}}
function eigen(x,y){
  if(A.art==='route'||A.art==='stopp')return tippeStopp(x,y);if(A.art==='pruef'||A.art==='warn')return;
  const[a,b]=welt(x,y),lo=Karte.lo(a),la=Karte.la(b),n=Core.nahe(S.points,{lat:la,lon:lo});if(n.off>5000){melde('Diese Stelle liegt mehr als 5 km neben der Strecke.');return}
  waehlePunkt({k:'x',u:'',n:'',la,lo,x:a,y:b,ab:n.off,m:n.d,ort:ortZu({lat:la,lon:lo}),id:'x'+la.toFixed(5)+lo.toFixed(5)});
}
function benenneEigenen(id){const i=S.cps.findIndex(c=>c.id===id);if(i>=0)waehle({art:'cp',i})}
async function holeUmweg(p,art='punkt'){
  const n=++umLauf,P=S.points,a0=A={art,p,um:{laedt:true}};waehle(A);const um=await rechneUmweg(p,()=>n===umLauf&&A===a0&&S.points===P);if(!um)return;
  a0.um=um;waehle(a0);if(um.linie)zeigeWeg([...um.linie,[p.x,p.y]]);
}
async function rechneUmweg(p,gilt){
  const P=S.points,w0=Math.max(1200,p.ab*2.5);let w=w0,durchsucht=false;
  const a=Core.at(P,Math.max(0,p.m-w)),b=Core.at(P,Math.min(T(),p.m+w)),z=[[a.lon,a.lat],[p.lo,p.la],[b.lon,b.lat]].map(o=>o.map(v=>v.toFixed(6)).join()).join('|');let um={fehlt:'dienst'};
  // Zuerst auf dem iPhone suchen, mit den Straßen der Kartendaten. Nur wenn das nicht geht, hilft der Planer im Netz
  // Liegt ein Fluss oder eine Bahn dazwischen, sucht der zweite Anlauf weiträumiger nach einer Brücke
  let da=false;if(OFFP)await OFFP;if(!gilt())return;const lokal=async W=>{for(const weit of W){if(da||!gilt())break;try{
    const Q=P.filter(o=>o.d>=p.m-weit&&o.d<=p.m+weit).concat([{lat:p.la,lon:p.lo}]),R=weit===w0?.0035:.009;let u;
    const L=await Promise.race([Karte.netz(Math.min(...Q.map(o=>o.lat))-R,Math.min(...Q.map(o=>o.lon))-R*1.6,Math.max(...Q.map(o=>o.lat))+R,Math.max(...Q.map(o=>o.lon))+R*1.6),new Promise((_,s)=>{u=setTimeout(()=>s(Error('Zeit')),12000)})]).finally(()=>clearTimeout(u));
    if(!gilt())return;const e=Wege.suche(L,P,{lat:p.la,lon:p.lo},p.m,weit,S.rad),r=e&&Core.ausNetz(P,e,{lat:p.la,lon:p.lo},p.m,weit,p.zug);durchsucht=!L.lueckig;
    if(r){um=r;um.lokal=da=true;if(e.faehre){if(r.hin)r.hin.faehre=e.faehre[0];if(r.durch)r.durch.faehre=e.faehre[1]}}
  }catch(e){}}};
  if(!window.__nurPlaner&&p.ab<=2500){await lokal([w0,Math.max(5000,w0*2)]);if(!gilt())return}
  for(let i=0;!da&&i<2&&gilt();i++){
    const c=new AbortController(),uhr=setTimeout(()=>c.abort(),8000);
    try{
      const r=await fetch(`${PLANER}?lonlats=${encodeURIComponent(z)}&profile=${PROFIL[S.rad]}&alternativeidx=0&format=geojson`,{signal:c.signal}),x=await r.text();
      if(r.ok&&x[0]==='{'){um=Core.umweg(P,JSON.parse(x).features[0].geometry.coordinates.map(([lon,lat,ele])=>({lat,lon,ele:ele??NaN})),{lat:p.la,lon:p.lo},p.m,w,false,p.zug)||{fehlt:'weg'};break}
      if(/island|not mapped|no track/i.test(x)){um={fehlt:'weg'};break}
      await new Promise(g=>setTimeout(g,900*(i+1))); // Der Planer ist ausgelastet und bricht dann ab
    }catch(e){um={fehlt:'netz'};if(i)break}finally{clearTimeout(uhr)}
  }
  if(!da&&um.fehlt&&um.fehlt!=='weg'&&p.ab>2500&&Karte.OFF.size&&!window.__nurPlaner&&gilt())await lokal([w0]);
  if(!gilt())return;if(!da&&durchsucht&&um.fehlt)um.fehlt='fern';
  if(um.durch){um.durch.aus=auslass(um.durch.von,um.durch.bis,um.durch.L)}
  const L=um.durch?um.durch.L:um.hin?um.hin.L.slice(0,um.hin.k+1):null;if(L)um.linie=L.map(o=>[Karte.nx(o.lon),Karte.ny(o.lat)]);
  return um;
}
// Ausschnitt nur dann bewegen, wenn der Weg nicht ganz zu sehen ist
function zeigeWeg(L){
  const o=oben()+24,u=unten()-24;if(L.every(([x,y])=>X(x)>24&&X(x)<B-24&&Y(y)>o&&Y(y)<u))return;
  zeigAlle(L,V.s);
}
// Setzt den Umweg v in die Strecke und den Checkpoint cp an sein Ziel. Die anderen Checkpoints rücken mit
// Checkpoints, an denen der Weg L zwischen Meter a und b nicht mehr vorbeiführt, als Nummern
const auslass=(a,b,L)=>{let N=null;return S.cps.flatMap((c,i)=>c.d>a+30&&c.d<b-30&&Core.nahe(N=N||Core.measure(L.map(o=>({...o}))),Core.at(S.points,c.d)).off>75?[i+1]:[])};
const cpNamen=N=>N.map(n=>{const c=S.cps[n-1];return`Checkpoint ${n} ${c?.name?`„${esc(c.name)}“`:`bei km ${km(c?.d||0)}`}`}).join(' und ');
// Vor dem Auslassen immer fragen. ok läuft erst nach „Trotzdem ändern“, von ist das Blatt davor
function warne(v,ok,von){const P=S.points;umLauf++;A={art:'warn',v,von,ok:()=>{if(S.points===P)ok()},linie:v.L.map(o=>[Karte.nx(o.lon),Karte.ny(o.lat)])};melde('');alles();zeigeWeg([...A.linie,...v.aus.map(n=>stelle(S.cps[n-1].d))])}
function warnHtml(){const v=A.v,n=v.aus.length;return titel(n===1?'Checkpoint wird ausgelassen':n+' Checkpoints werden ausgelassen')+warn(`<b>${cpNamen(v.aus)}</b>Der neue Weg führt dort nicht mehr vorbei. ${n===1?'Der Checkpoint wird':'Die Checkpoints werden'} aus der Tour gelöscht.`,WARN)+`<p class="klein">${kmVB(v.von,v.bis)}, ${mehrT(v.mehr)}${v.faehre?', mit Fähre':''}</p><div class="reihe"><button class="knopf hell halb" data-tu="zu">Abbrechen</button><button class="knopf halb" data-tu="warnja">Trotzdem ändern</button></div>`}
// Ausgelassene Checkpoints zurückholen, wenn die Strecke P wieder an ihnen vorbeiführt
function holeWeg(L,P,a,b,u){for(const{la,lo,...c}of L||[]){const s=Core.nahe(P,{lat:la,lon:lo},a,b);if(s.off<=75&&!S.cps.some(x=>c.i&&x.i===c.i||Math.abs(x.d-s.d)<30))S.cps.push({...c,d:s.d,u:c.u&&u?.has(c.u)&&S.umwege[c.u]?c.u:undefined})}}
// Ohne cp ist es ein geänderter Abschnitt mit eigener Kennung i, name ist der Zwischenstopp
function setzeUmweg(v,art,cp,i,name,ziele){
  const alt=S.points,u=Math.max(0,...Object.keys(S.umwege).map(Number))+1,e=Core.einbau(alt,v,u),plus=Core.total(e.p)-Core.total(alt),raus=S.cps.filter((c,i)=>v.aus?.includes(i+1)).map(c=>{const q=Core.at(alt,c.d);return{...c,la:q.lat,lo:q.lon}});
  S.cps=S.cps.filter((c,i)=>!v.aus?.includes(i+1)).map(c=>c.d<=v.von+.5?c:c.d>=v.bis-.5?{...c,d:c.d+plus}:{...c,d:Core.nahe(e.p,Core.at(alt,c.d),v.von-1,v.bis+plus+1).d});
  S.umwege={...S.umwege,[u]:{art,mehr:plus,...(raus.length?{weg:raus}:{}),...(cp?{}:{i:i||zufallsId(),name:name||'',...(ziele?{ziele}:{})}),alt:e.alt.map(([a,b,h,w])=>[a,b,Number.isFinite(h)?h:null,w])}};setzeStrecke(e.p);
  if(cp)S.cps.push({...cp,d:Core.nahe(e.p,v.L[v.k],v.von-1,v.von+v.zu+5).d,u});return u;
}
// ---- Route ändern: Linie ziehen oder einen Ort als Zwischenstopp antippen. RM.stapel: Stände für „Rückgängig“
let RM={stapel:[],text:'',laeuft:false,zieh:null},PR=null;
const abschnitte=()=>Object.entries(S.umwege).filter(([,w])=>w.i).map(([u,w])=>{const L=S.points.filter(o=>o.u===+u);return L.length?{u:+u,a:L[0].d,b:L[L.length-1].d,...w}:null}).filter(Boolean).sort((x,y)=>x.a-y.a);
const kmVB=(a,b)=>`km ${km(a)} bis ${km(b)}`,zeitP=s=>`${s<0?'−':'+'} ${Math.max(1,Math.round(Math.abs(s)/60))} Min. Fahrzeit`,umF=um=>um.fehlt==='weg'?'Dorthin führt kein passender Weg für dein Rad.':um.fehlt==='fern'?'In der Nähe führt kein Weg dorthin, wahrscheinlich liegt ein Fluss oder eine Bahnlinie dazwischen.':um.fehlt==='netz'?`Der Weg ließ sich nicht laden. Dafür braucht das ${GERAET} Internet.`:'Der Wegeplaner antwortet gerade nicht. Versuche es gleich noch einmal.';
// Berührt der neue Abschnitt u frühere, wird daraus einer. Sonst ließen sie sich nicht einzeln bestätigen
function verschmelze(u){
  const P=S.points,W=S.umwege,M=new Set([u]);let i0,i1,n;do{n=M.size;i0=1e9;i1=-1;P.forEach((o,i)=>{if(M.has(o.u)){i0=Math.min(i0,i);i1=i}});for(let i=i0;i<=i1;i++)if(P[i].u)M.add(P[i].u);for(const k of[...M])for(const x of W[k]?.alt||[])if(x[3])M.add(x[3])}while(M.size>n);
  if(M.size<2)return;let N=P;for(const k of[...M].sort((x,y)=>y-x))if(W[k])N=Core.ausbau(N,k,W[k].alt);
  const alt=N.slice(i0,N.length-(P.length-1-i1)).map(o=>[o.lat,o.lon,Number.isFinite(o.ele)?o.ele:null,o.u||0]),L=P.slice(i0,i1+1),ziele=[...M].sort((x,y)=>x-y).flatMap(k=>W[k]?.ziele||[]).filter(z=>Core.nahe(L,{lat:z.la,lon:z.lo}).off<120),weg=[...M].flatMap(k=>W[k]?.weg||[]),da=z=>Core.nahe(Core.measure(L),{lat:z.la,lon:z.lo}).off<=30,neu={};
  for(const k in W)if(!M.has(+k))neu[k]=W[k];neu[u]={art:'durch',...(weg.some(z=>!da(z))?{weg:weg.filter(z=>!da(z))}:{}),mehr:Core.total(P)-Core.total(N),i:W[u].i,name:kurzT(ziele.map(z=>z.n).join(' und '),60),...(ziele.length?{ziele}:{}),alt};S.umwege=neu;
  S.cps=S.cps.map(c=>M.has(c.u)?{...c,u:undefined}:c);setzeStrecke(P.map((o,i)=>i>=i0&&i<=i1?{...o,u}:o));holeWeg(weg.filter(da),S.points,P[i0].d-1,P[i1].d+1);
}
function setzeAbschnitt(v,art,name,cp,lokal,p){
  RM.eins=!abschnitte().length;const f=foto(),z=zeitPlan().zeit(T()),t=T(),u=setzeUmweg(v,art,cp,'',name,p&&!cp?[{n:name,la:p.la,lo:p.lo}]:null);if(!cp)verschmelze(u);S.cps=Core.tidy(S.cps,1);RM.stapel.push(f);RM.stapel=RM.stapel.slice(-30);const L=S.points.filter(o=>o.u===u);
  RM.text=`<b>${name&&!cp?'Über '+esc(name):'Neuer Abschnitt'}: ${kmVB(L[0].d,L[L.length-1].d)}</b><br>${mehrT(T()-t)}, ${zeitP(zeitPlan().zeit(T())-z)}${v.faehre?'<br>Führt über eine Fähre. Prüfe vorher, ob sie fährt.':''}`;A={art:'route'};stand();alles();if(lokal)holeHoehen(u);
}
async function ziehAb(){
  const z=RM.zieh,P=S.points,la=Karte.la(z.y),lo=Karte.lo(z.x),ab=Core.hav(Core.at(P,z.d),{lat:la,lon:lo}),n=++umLauf,aus=t=>{RM.laeuft=false;RM.zieh=null;RM.text=t;blatt();ordne();neuMalen()};
  if(Core.nahe(P,{lat:la,lon:lo}).off<25)return aus('Hier führt die Route schon entlang.');if(ab>20000)return aus('So weit lässt sich die Linie nicht auf einmal ziehen. Höchstens 20 km.');
  RM.laeuft=true;RM.text='';blatt();const um=await rechneUmweg({k:'x',la,lo,x:z.x,y:z.y,ab,m:z.d,zug:true},()=>n===umLauf&&A.art==='route'&&S.points===P);if(!um){if(n===umLauf){RM.laeuft=false;RM.zieh=null}return}
  if(um.an!=null)return aus('Hier führt die Route schon entlang.');if(um.fehlt)return aus(umF(um));if(!um.durch)return aus('Dorthin führt nur ein Weg hin und wieder zurück. Tippe die Stelle an, wenn du dort einen Stopp willst.');
  RM.laeuft=false;RM.zieh=null;if(um.durch.aus?.length)return warne(um.durch,()=>setzeAbschnitt(um.durch,'durch','',null,um.lokal),{art:'route'});setzeAbschnitt(um.durch,'durch','',null,um.lokal);
}
// Tipp auf die Karte: Punkt, Ortsname oder freie Stelle
function tippeStopp(x,y){
  if(RM.laeuft)return;let p=null,v=1e9;for(const e of PL){const d=Math.hypot(X(e.p.x)+e.dx-x,Y(e.p.y)+e.dy-y);if(d<Math.max(20,e.g*.75)&&d<v){v=d;p=e.p}}
  if(!p){const n=NA.find(n=>{const b=n.t.length*n.g*.27,mx=X(n.x)+n.dx+(n.an==='start'?b:n.an==='end'?-b:0);return Math.abs(mx-x)<b+8&&Math.abs(Y(n.y)+n.dy-5-y)<16}),[a,b]=n?[n.x,n.y]:welt(x,y),la=Karte.la(b),lo=Karte.lo(a),m=Core.nahe(S.points,{lat:la,lon:lo});p={k:'x',u:'',n:'',la,lo,x:a,y:b,ab:m.off,m:m.d,ort:n?n.t:ortZu({lat:la,lon:lo}),id:'x'+la.toFixed(5)+lo.toFixed(5)}}
  if(p.ab<=NEBEN){RM.text=p.k==='x'?'':`${esc(nameVon(p))} liegt schon an der Route.`;A={art:'route'};alles();return}if(p.ab>20000){RM.text='Diese Stelle liegt mehr als 20 km neben der Route.';A={art:'route'};alles();return}
  holeUmweg(p,'stopp');
}
function routeHtml(){
  const L=abschnitte();return titel('Route ändern','Zieh die Linie auf einen anderen Weg. Oder tippe auf einen Ort als Zwischenstopp.')+(RM.laeuft?'<p class="klein" role="status">Weg wird gesucht …</p>':RM.text?`<p class="klein" role="status">${RM.text}</p>`:'')+(L.length&&!(L.length===1&&RM.text&&RM.eins)?`<div class="abl">${L.map(o=>`<div class="abz"><span><b>${kmVB(o.a,o.b)}</b> ${mehrT(o.mehr)}${o.name?', über '+esc(o.name):''}</span><button class="zu" data-tu="abweg" data-i="${o.u}" aria-label="Abschnitt ${kmVB(o.a,o.b)} zurücknehmen">${KREUZ(17)}</button></div>`).join('')}</div>`:'')+`<div class="reihe">${RM.stapel.length?'<button class="knopf hell halb" data-tu="rmzurueck">Rückgängig</button>':''}<button class="knopf halb" data-tu="zu">Fertig</button></div>`;
}
const stoppWeg=()=>{const um=A.um||{};return um.durch&&(!um.durch.aus?.length||A.durch||!um.hin)?um.durch:um.hin};
function stoppHtml(){
  const p=A.p,um=A.um||{},v=stoppWeg(),n=nameVon(p),kopf=titel(esc(n),strecke(p.ab)+' neben der Route');
  if(um.laedt)return kopf+'<p class="klein" role="status">Weg wird gesucht …</p>';if(!v)return kopf+`<p class="klein">${um.an!=null?'Die Route führt schon in der Nähe vorbei.':umF(um)}</p><div class="reihe">${um.fehlt&&um.fehlt!=='weg'&&um.fehlt!=='fern'?'<button class="knopf hell halb" data-tu="nochmal">Noch einmal versuchen</button>':''}<button class="knopf halb" data-tu="zu">Zurück</button></div>`;
  return kopf+`<p class="klein">${v===um.durch?'Die Route führt dann hier durch.':`Es geht hin und auf demselben Weg zurück.`}<br>${mehrT(v.mehr)}${v.faehre?', mit Fähre':''}</p>${um.durch?.aus?.length&&um.hin?`<p class="klein">${v===um.durch?`Lässt ${cpNamen(v.aus)} aus.`:`Durchfahren lässt ${cpNamen(um.durch.aus)} aus.`} <button class="plus" data-tu="stoppart">${v===um.durch?'Lieber hin und zurück':'Trotzdem durchfahren'}</button></p>`:''}${um.rest>60?`<p class="klein">Der Weg endet ${strecke(um.rest)} vor dem Punkt.</p>`:''}<div class="reihe"><button class="knopf hell halb" data-tu="stopp" data-k="0">Ohne Checkpoint</button><button class="knopf hell halb" data-tu="stopp" data-k="1">Mit Checkpoint</button></div><div class="reihe"><button class="knopf breit" data-tu="zu">Nicht ändern</button></div>`;
}
// Blaue Linie: neu. Grau gestrichelt: was sie ersetzt
function maleAbschnitte(b){
  const pfad=L=>{const p=new Path2D();L.forEach(([x,y],i)=>i?p.lineTo(X(x),Y(y)):p.moveTo(X(x),Y(y)));return p},alt=L=>{const p=pfad(L);og.lineCap='butt';og.strokeStyle='#fff';og.lineWidth=b+5.500;og.stroke(p);og.setLineDash([8,6]);og.strokeStyle='#6b655d';og.lineWidth=Math.max(3.500,b-1);og.stroke(p);og.setLineDash([]);og.lineCap='round'};
  const w=o=>[Karte.nx(o.lon??o[1]),Karte.ny(o.lat??o[0])];
  if(A.art==='pruef'&&PR)for(const o of PR.B)if(o.neu){if(PR.W[o.i]!=='nein')alt(o.alt);strich(pfad(o.neu),b,PR.W[o.i]==='nein'?'#b9b3a8':'#2f7df6')}
  if(A.art==='route'||A.art==='stopp')for(const o of abschnitte()){alt(o.alt.map(w));strich(pfad(S.points.filter(q=>q.u===o.u).map(w)),b,'#2f7df6')}
  if(A.art==='warn')strich(pfad(A.linie),b,'#2f7df6');
  if(RM.zieh&&A.art==='route'){const z=RM.zieh,w0=Math.max(600,Math.min(6000,Core.hav(Core.at(S.points,z.d),{lat:Karte.la(z.y),lon:Karte.lo(z.x)}))),p=pfad([stelle(Math.max(0,z.d-w0)),[z.x,z.y],stelle(Math.min(T(),z.d+w0))]);og.setLineDash([10,8]);og.strokeStyle='#fff';og.lineWidth=b+4;og.stroke(p);og.strokeStyle='#0a62e0';og.lineWidth=b;og.stroke(p);og.setLineDash([])}
}
function maleGriffe(){
  if(A.art==='warn')for(const n of A.v.aus){const c=S.cps[n-1];if(!c)continue;const[a,d]=stelle(c.d);kreis(X(a),Y(d),25,'','#fff',9);kreis(X(a),Y(d),25,'','#c81e1e',5)}
  if(RM.zieh&&A.art==='route'){const x=X(RM.zieh.x),y=Y(RM.zieh.y);kreis(x,y,16,'#fff','#1a1108',3);og.strokeStyle='#1a1108';og.lineWidth=3;og.beginPath();og.moveTo(x-7,y);og.lineTo(x+7,y);og.moveTo(x,y-7);og.lineTo(x,y+7);og.stroke()}
  if(A.art==='pruef'&&PR)PR.B.forEach((o,k)=>{const x=X(o.ort[0])+(o.neu?0:17),y=Y(o.ort[1])-(o.neu?0:17);kreis(x,y,14,PR.W[o.i]==='nein'?'#6b655d':'#0a62e0','#fff',3);og.fillStyle='#fff';og.textAlign='center';og.font='800 16px Sofia,Arial,sans-serif';og.fillText(BST(k),x,y+5.500)});
}
const BST=k=>k<26?String.fromCharCode(65+k):String(k+1);
function nimmUmweg(k,sicher){
  const p=A.p,v=A.um?.[k],lokal=A.um?.lokal;if(!v)return;if(v.aus?.length&&!sicher){warne(v,()=>nimmUmweg(k,true),A);return}
  const u=Math.max(0,...Object.keys(S.umwege).map(Number))+1,name=nameVon(p),alt=S.points,e=Core.einbau(alt,v,u),plus=Core.total(e.p)-Core.total(alt);A={art:'tour'};
  aendere(()=>`${name} ist jetzt Checkpoint ${S.cps.findIndex(c=>c.id===p.id)+1}, die Route ist ${strecke(Math.abs(plus))} ${plus<0?'kürzer':'länger'}.`,()=>{
    setzeUmweg(v,k,{name,neu:true,id:p.id,...artVon(p)});
  });
  if(p.k==='x')benenneEigenen(p.id);if(v.lokal!==false&&lokal)holeHoehen(u);
}
const hk=o=>o.lat+'/'+o.lon;
// Höhen für einen selbst gesuchten Umweg im Hintergrund nachholen; bis dahin gelten die Höhen der Strecke
async function holeHoehen(u){
  const id=S.id,P=S.points,L=P.filter(o=>o.u===u),i=P.findIndex(o=>o.u===u);if(L.length<3||!L.every(o=>Number.isFinite(o.ele)))return;
  const k=S.umwege[u]?.art==='hin'?L.length>>1:0,W=k?L.slice(0,k+1):L,g=[0];for(let j=1;j<W.length;j++)g.push(g[j-1]+Core.hav(W[j-1],W[j]));
  const n=Math.min(8,Math.max(2,Math.ceil(g[g.length-1]/250)+1)),z=Array.from({length:n},(_,j)=>{const s=g[g.length-1]*j/(n-1);return W[g.findIndex(v=>v>=s-.01)]});
  for(let j=0;j<3;j++)try{
    const c=new AbortController(),uhr=setTimeout(()=>c.abort(),20000),r=await fetch(`${PLANER}?lonlats=${encodeURIComponent(z.map(o=>o.lon.toFixed(6)+','+o.lat.toFixed(6)).join('|'))}&profile=trekking&alternativeidx=0&format=geojson`,{signal:c.signal}),x=await r.text();clearTimeout(uhr);if(!r.ok||x[0]!=='{')throw Error('Planer');
    const F=JSON.parse(x).features[0].geometry.coordinates.filter(q=>Number.isFinite(q[2])).map(([lon,lat,ele])=>({lat,lon,ele})),nah=o=>{let v=60,e=null;for(const q of F){const d=Core.hav(o,q);if(d<v){v=d;e=q.ele}}return e},H=W.map(nah);
    if(H[0]==null)return;const a=W[0].ele-H[0],zu=H[H.length-1],b=k||zu==null?a:W[W.length-1].ele-zu,G=g[g.length-1]||1;
    const E=H.map((h,j)=>h==null?null:h+a+(b-a)*g[j]/G);if(E[E.length-1]==null)return;
    for(let j=1;j<E.length;j++)if(E[j]==null){let q=j;while(E[q]==null)q++;const v=E[j-1],s=g[j-1];for(let t=j;t<q;t++)E[t]=v+(E[q]-v)*(g[t]-s)/((g[q]-s)||1)}
    W.forEach((o,j)=>HOEHE.set(hk(o),+E[j].toFixed(1)));if(S?.id===id&&S.points.some(o=>o.u===u)){setzeStrecke(S.points);stand();neuMalen()}return;
  }catch(e){await new Promise(g=>setTimeout(g,4000*(j+1)));if(S?.id!==id)return}
}
// Angaben aus OpenStreetMap zu Punkten, Kennung: OSM-Nummer mal 10, plus 1 Knoten, 2 Weg, 3 Relation.
// Ein angetippter Punkt über Nominatim, das erlaubt einzelne Abfragen durch Nutzer. Viele auf einmal über Overpass bei private.coffee, frei für alle Projekte. Beide springen füreinander ein
const OSMA=[,'node','way','relation'];
async function holeJson(u,ms,o={}){const c=new AbortController(),uhr=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{...o,signal:c.signal});if(!r.ok)throw Error('OSM '+r.status);return await r.json()}finally{clearTimeout(uhr)}}
const nominatim=async I=>(await holeJson('https://nominatim.openstreetmap.org/lookup?format=jsonv2&addressdetails=0&extratags=1&osm_ids='+I.map(v=>'_NWR'[v%10]+Math.floor(v/10)).join(),9000)).map(e=>[e.osm_id*10+OSMA.indexOf(e.osm_type),e.extratags||{}]);
const overpass=async I=>(await holeJson('https://overpass.private.coffee/api/interpreter',30000,{method:'POST',body:new URLSearchParams({data:`[out:json][timeout:25];(${[1,2,3].map(a=>[a,I.filter(v=>v%10===a).map(v=>Math.floor(v/10))]).filter(([,L])=>L.length).map(([a,L])=>`${OSMA[a]}(id:${L.join()});`).join('')});out tags;`})})).elements.map(e=>[e.id*10+OSMA.indexOf(e.type),e.tags||{}]);
// Ein Punkt. Kennt Nominatim ihn nicht, weiß Overpass vielleicht mehr
async function angaben(i){
  let da=false;for(const f of[nominatim,overpass])try{const e=(await f([i])).find(e=>e[0]===i);da=true;if(e)return e[1]}catch(e){}
  if(!da)throw Error('OSM');return{};
}
// Öffnungszeiten, Telefon und Webseite eines Punkts, 30 Tage gemerkt
const MITINFO='lkbeartchv';
const infoAus=g=>{const s=(...n)=>{for(const x of n)if(g[x])return String(g[x]).slice(0,200);return''};return{t:Date.now(),oh:s('opening_hours'),tel:s('phone','contact:phone','contact:mobile').split(/[;,]/)[0],web:s('website','contact:website','url'),pr:s('check_date:opening_hours','check_date')}};
const merkeInfo=id=>post.push({art:'info',id,wert:Object.fromEntries(Object.entries(INFO).filter(([,v])=>v.t))});
async function holeInfo(p){
  if(!p.i||!MITINFO.includes(p.k)||/cemetery|grave/.test(p.u))return;const k=INFO[p.i];if(k&&!k.fehlt&&Date.now()-k.t<30*864e5)return;
  const id=S.id;if(!OSMA[p.i%10])return;INFO[p.i]={laedt:true};
  try{const g=await angaben(p.i);if(S?.id!==id)return;INFO[p.i]=infoAus(g);merkeInfo(id);
  }catch(e){if(S?.id!==id)return;INFO[p.i]=k&&k.t?k:{fehlt:true}}
  if(A.art==='punkt'&&A.p===p){blatt();ordne();neuMalen()}
}
function infoHtml(p){
  const i=INFO[p.i];if(!i)return'';if(i.laedt)return'<div class="info"><p>Öffnungszeiten werden geladen …</p></div>';if(i.fehlt)return'<div class="info"><p>Öffnungszeiten ließen sich nicht laden.</p></div>';
  const z=i.oh&&Zeiten.text(i.oh),pr=/^\d{4}-\d\d/.test(i.pr)?` (geprüft ${i.pr.slice(5,7)}/${i.pr.slice(0,4)})`:'',tel=i.tel.replace(/[^\d+]/g,''),web=/^https?:\/\//i.test(i.web)?i.web:i.web&&/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(i.web)?'https://'+i.web:'';
  if(!i.oh&&'tcv'.includes(p.k)&&!tel&&!web)return'';
  return`<div class="info">${z?`<p><b>${z.heute}</b>${z.status?`, ${z.status}`:''}</p>${z.woche?`<small>${esc(z.woche)}${pr}</small>`:''}`:i.oh?`<p><b>Öffnungszeiten</b></p><small>${esc(i.oh)}${pr}</small>`:'<p>Öffnungszeiten unbekannt</p>'}${tel||web?`<div>${tel?`<button data-tu="url" data-url="tel:${esc(tel)}">Anrufen</button>`:''}${web?`<button data-tu="url" data-url="${esc(web)}">Webseite</button>`:''}</div>`:''}</div>`;
}
// Umweg wieder herausnehmen: die alte Strecke kehrt zurück, Checkpoints rücken mit
function ohneUmweg(u){
  for(const k of Object.keys(S.umwege).map(Number))if(k!==u&&S.umwege[k]?.alt.some(a=>a[3]===u)){S.cps=S.cps.map(c=>c.u===k?{...c,u:undefined}:c);ohneUmweg(k)}
  const w=S.umwege[u],P=S.points,L=P.filter(o=>o.u===u);if(!w)return;delete S.umwege[u];if(!L.length)return;
  const a=L[0].d,z=L[L.length-1].d,N=Core.ausbau(P,u,w.alt),plus=Core.total(N)-Core.total(P),da=new Set(N.map(o=>o.u));for(const k in S.umwege)if(!da.has(+k))delete S.umwege[k];
  S.cps=S.cps.map(c=>{const n=c.u&&!da.has(c.u)?{...c,u:undefined}:c;return n.d<a-.5?n:n.d>z+.5?{...n,d:n.d+plus}:{...n,d:Core.nahe(N,n.lat!=null?n:Core.at(P,n.d),a-60,z+plus+60).d}});setzeStrecke(N);holeWeg(w.weg,N,a-60,z+plus+60,da);
}

// ---------------------------------------------------------------- Öffnen, Punkte sammeln, abgeben
const kennung=P=>[P.length,Math.round(Core.total(P)),P[0].lat.toFixed(4),P[0].lon.toFixed(4),P[P.length>>1].lat.toFixed(4)].join('_').replace(/[^\d_-]/g,'');
// „CP“ steht vorn, damit es auch in einer kurzen Liste auf dem Gerät zu sehen ist. Beim nächsten Mal CP2, CP3. Bis 0.1.6 stand es hinten
const cpName=n=>{let m=n.match(/^CP(\d*) (.+)$/);if(m)return[m[2],+m[1]||1];m=n.match(/^(.+?) CP(?: (\d+))?$/);return m?[m[1],+m[2]||1]:[n,0]},neuerName=n=>{const[k,z]=cpName(n);return`CP${z?z+1:''} ${k}`.slice(0,90)},altName=n=>{const m=n.match(/^(.*?) CP(?: (\d+))?$/);return m?`${m[1]} CP ${(+m[2]||1)+1}`:n.slice(0,86)+' CP'};
const ausSport=s=>!s?'':/gravel/i.test(s)?'gravel_cycling':/mountain|mtb/i.test(s)?'mountain_biking':/cycl|bike|road/i.test(s)?'cycling':/hik/i.test(s)?'hiking':/walk/i.test(s)?'walking':/run/i.test(s)?'running':'';
function oeffne(text,datei,o={}){
  try{
    protAb();PROT=null;ABL='';const meta=o.sid&&TEILE[o.sid]?.art==='mit'?metaAus(text):null,eig=o.eigen&&TEILE[o.eigen]?.art==='von'?metaAus(text):null,r=Core.parse(text),name=o.name||r.name||datei.replace(/\.gpx$/i,''),sp=ausSport(o.sport),typ=r.type&&(ausTyp(r.type)||!sp||sp==='cycling')?r.type:sp||r.type,cps=r.cps.map(c=>{const g=c.inf?Core.ausText(c.inf):{};return{name:langName(c.name),d:c.d,lat:c.lat,lon:c.lon,sym:c.sym,...(c.inf?{inf:c.inf}:{}),...(Object.keys(g).length?{g}:{})}});
    S={name,title:neuerName(name),src:r.src,type:typ,typNeu:typ!==r.type,fuss:/run|jog|hik|walk/i.test(typ),rad:ausTyp(typ)||OPT.rad||'rennrad',points:r.points,basisP:r.points,cps,umwege:{},finish:Core.short(r.finish)||'Ziel',id:kennung(r.points),mitdir:!!o.mitdir,basis:JSON.stringify(r.cps.map(c=>[Core.short(c.roh||''),Math.round(c.d)])),alt:Object.fromEntries(r.cps.map((c,i)=>[Core.short(c.roh||''),cps[i].name]).filter(([v,n],i,L)=>v&&v!==n&&L.every(([a,b])=>a!==v||b===n))),welt:r.points.map(p=>[Karte.nx(p.lon),Karte.ny(p.lat)])};
    if(o.cid&&OPT.rid?.[o.cid]!==S.id){OPT.rid={...OPT.rid,[o.cid]:S.id};sichere()}PASST=null;BEL=GR=null;BZ=null;EINM=null;GAUF=false;BLAUF++;Karte.OFF.clear();OFFP=null;OL=null;FLINIEN=[];AUFF=[];PUNKTE=[];WIND=null;MEHR=[];GEL=new Set(Karte.entlang(S.points,1250).map(k=>k.join('/')));INFO={};HOEHE=new Map();ORTE=new Map();A={art:'tour'};OFFEN=-1;HIERAB=false;AB=null;if(ORT)ortung(false);for(const k of['start','liste','optionen','zeiten','verlauf'])$(k).hidden=true;angefasst=false;leiste();blatt();groesse();if(B>50&&H>50)Object.assign(V,PASST=passe(S.welt));ruhe();if(meta){ladeMit(o.sid,meta);alles()}else if(eig){ladeEigen(o.eigen,eig);alles()}
    const n=[];if(!S.cps.length)n.push('In dieser Route stehen noch keine Checkpoints. Tippe auf die Strecke oder auf einen Punkt.');if(r.far.length)n.push(`Zu weit neben der Strecke und deshalb ausgelassen: ${r.far.slice(0,3).join(', ')}.`);if(r.cues)n.push(`${r.cues} Abbiegehinweise habe ich nicht als Checkpoints übernommen.`);melde(n.join(' '));
    KST.holt=null;protStart(null);post.push({art:'hole',id:S.id});
  }catch(e){KST.holt=null;if(o.ablage)ABF=e.message;else KST.fehler=e.message;zeigeStart()}
}
// Fähren: Linien aus der Karte, an denen die Strecke wirklich entlangführt. AUFF: Anfang und Ende in Metern
let FLINIEN=[],AUFF=[];
function pruefeFaehren(){
  const L=[],P=S.points;for(const F of FLINIEN){
    const ky=111195,kx=ky*Math.cos(F[0][0]*rad),Q=F.map(([la,lo])=>[lo*kx,la*ky]),s=[0];for(let i=1;i<Q.length;i++)s.push(s[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const l=s[s.length-1];if(l<15)continue;
    const xs=Q.map(q=>q[0]),ys=Q.map(q=>q[1]),x0=Math.min(...xs)-35,x1=Math.max(...xs)+35,y0=Math.min(...ys)-35,y1=Math.max(...ys)+35;let cur=null;
    // Stelle auf der Fährlinie, solange die Strecke höchstens 35 m daneben liegt
    const auf=(x,y)=>{let b=35,w=null;for(let i=1;i<Q.length;i++){const dx=Q[i][0]-Q[i-1][0],dy=Q[i][1]-Q[i-1][1],t=Math.max(0,Math.min(1,((x-Q[i-1][0])*dx+(y-Q[i-1][1])*dy)/(dx*dx+dy*dy||1))),v=Math.hypot(Q[i-1][0]+t*dx-x,Q[i-1][1]+t*dy-y);if(v<=b){b=v;w=s[i-1]+t*(s[i]-s[i-1])}}return w},
      ende=()=>{if(cur&&cur.b-cur.a>=l*.7)L.push([cur.d0,cur.d1]);cur=null};
    for(let i=1;i<P.length;i++){const ax=P[i-1].lon*kx,ay=P[i-1].lat*ky,bx=P[i].lon*kx,by=P[i].lat*ky;if(Math.max(ax,bx)<x0||Math.min(ax,bx)>x1||Math.max(ay,by)<y0||Math.min(ay,by)>y1){ende();continue}
      const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/15));for(let k=1;k<=n;k++){const w=auf(ax+(bx-ax)*k/n,ay+(by-ay)*k/n),d=P[i-1].d+(P[i].d-P[i-1].d)*k/n;if(w==null){ende();continue}if(!cur)cur={a:w,b:w,d0:d,d1:d};cur.a=Math.min(cur.a,w);cur.b=Math.max(cur.b,w);cur.d1=d}}
    ende()}
  L.sort((a,b)=>a[0]-b[0]);AUFF=[];for(const o of L){const v=AUFF[AUFF.length-1];if(v&&o[0]-v[1]<30)v[1]=Math.max(v[1],o[1]);else AUFF.push([...o])}
}
const WARN='<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3 24 22.500H2Z" fill="#ffd21f" stroke="#1a1108" stroke-width="2" stroke-linejoin="round"/><path d="M13 10v6M13 19.300h.01" stroke="#1a1108" stroke-width="2.600" stroke-linecap="round"/></svg>',warn=(t,z=SCHIFF)=>`<div class="warn" role="status">${z}<p>${t}</p></div>`;
const SCHIFFP=['M10 14V8h14v6M15 8V4h5v4','M3 14h28l-4.500 10h-19z','M2 29c2.500 0 2.500-2 5-2s2.500 2 5 2 2.500-2 5-2 2.500 2 5 2 2.500-2 5-2 2.500 2 5 2'];
const SCHIFF=`<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="${SCHIFFP[0]}" fill="#fff" stroke="#1a1108" stroke-width="2.400" stroke-linejoin="round"/><path d="${SCHIFFP[1]}" fill="#ffc21a" stroke="#1a1108" stroke-width="2.400" stroke-linejoin="round"/><path d="${SCHIFFP[2]}" fill="none" stroke="#0a62e0" stroke-width="2.600" stroke-linecap="round"/></svg>`;
const STIFT='<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><path d="M6 28l1.500-7L22.500 6l5.500 5.500L13 26.500z" fill="#ff7a00" stroke="#1a1108" stroke-width="2.400" stroke-linejoin="round"/><path d="M19 9.500l5.500 5.500M7.500 21l5.500 5.500" stroke="#1a1108" stroke-width="2.200"/></svg>';
// Hinweise im Tourblatt lassen sich wegklicken, dann bleibt ein Zeichen neben „Zeiten“. Gemerkt je Tour und Inhalt: Neues erscheint wieder
const still=(k,wert)=>OPT.still?.[S.id]?.[k]===wert,setzeStill=(k,wert)=>{const m={...OPT.still?.[S.id],[k]:wert};if(wert==null)delete m[k];const L={...OPT.still};delete L[S.id];if(Object.keys(m).length)L[S.id]=m;OPT.still=Object.fromEntries(Object.entries(L).slice(-100));sichere();blatt()};
const faehrStand=()=>AUFF.length?AUFF.length+'/'+Math.round(AUFF[0][0]/1e3):'';
const zuX=(k,was)=>`<button class="zu" data-tu="still" data-k="${k}" aria-label="${was} ausblenden">${KREUZ(17)}</button>`;
const faehrTour=()=>{const h=faehrHtml();return!h||still('f',faehrStand())?'':h.replace('class="warn"','class="warn mitx"').replace('</p></div>','</p>'+zuX('f','Hinweis zu den Fähren')+'</div>')};
const zeichenHtml=()=>{const n=teilOffenL(),k=n.map(o=>o.p.neu.t).join();return(AUFF.length&&still('f',faehrStand())?`<button class="iz" data-tu="laut" data-k="f" aria-label="Hinweis zu ${AUFF.length} Fähren zeigen">${SCHIFF}<i>${AUFF.length}</i></button>`:'')+(n.length&&still('p',k)?`<button class="iz" data-tu="laut" data-k="p" aria-label="Änderungen zeigen">${STIFT}<i>${n.reduce((s,o)=>s+o.n,0)}</i></button>`:'')};
function faehrHtml(ab=0){const L=AUFF.filter(o=>o[1]>ab);if(!L.length)return'';if(ab)return warn(`<b>${L[0][0]>ab+20?`Fähre in ${strecke(L[0][0]-ab)}`:'Du bist an der Fähre'}</b>Prüfe, ob sie gerade fährt.`);return warn(`<b>${L.length===1?`Fähre bei km ${km(L[0][0])}`:`${L.length} Fähren auf der Strecke`}</b>${L.length>1?`Bei km ${L.slice(0,6).map(o=>km(o[0])).join(' und ')}${L.length>6?' und weitere':''}. `:''}Prüfe vorher, ob ${L.length===1?'sie fährt':'sie fahren'}.`)}
const nimmPunkte=(L,O,F)=>{if(F){FLINIEN=F;pruefeFaehren()}PUNKTE=L.map(p=>({...p,id:p.k+p.la+p.lo,x:Karte.nx(p.lo),y:Karte.ny(p.la)}));if(PUNKTE.length)Karte.lote(S.points,PUNKTE);for(const o of O)ORTE.set(o.n+Math.round(Karte.nx(o.lo)*4000),{...o,x:Karte.nx(o.lo),y:Karte.ny(o.la)});benenne();leiste();alles()};
// Antwort aus dem Speicher: gemerkte Änderungen und Punkte dieser Strecke
window.gemerkt=j=>{
  if(OFFP){const v=OFFP;v.then(()=>{if(OFFP===v)OFFP=null;Karte.frisch();if(S)ruhe();window.gemerkt(j)});return}
  if(!S||j.id!==S.id)return;const w=j.stand,wie=o=>JSON.stringify([o.cps,o.title,o.umwege||{}]);
  // Früher übernommene Namen mit doppelter Kilometerangabe berichtigen, selbst geschriebene bleiben
  if(w&&w.basis===S.basis)for(const c of w.cps||[])if(Object.hasOwn(S.alt,c.name))c.name=S.alt[c.name];
  // Infos aus der Datei ergänzen, wenn die Tour vor 0.1.20 schon einmal geöffnet war
  if(w&&w.basis===S.basis)for(const c of w.cps||[])if(c.inf==null){const n=S.cps.find(x=>x.inf&&Math.abs(x.d-c.d)<30);if(n){c.inf=n.inf;if(n.g&&!c.g)c.g=n.g}}
  if(w&&!S.mit&&w.basis===S.basis&&wie(w)!==wie(S)){const v=foto(),mit=Array.isArray(j.strecke);
    if(mit||!Object.keys(w.umwege||{}).length){[S.cps,S.finish,S.title,S.umwege]=[w.cps,w.finish,w.title===altName(S.name)?neuerName(S.name):w.title,w.umwege||{}];if(mit){setzeStrecke(Core.measure(Core.aus(j.strecke)));S.wegNeu=false}alles();melde('Deine letzten Änderungen sind geladen.',()=>zurueck(v))}}
  protStart(j.log);teilNach();setzeBelag(j.belag);INFO=j.info||{};WIND=j.wind||null;if(!j.alt)for(const k of MEHR=j.mehr||[])GEL.add(k.join('/'));if(j.punkte?.length){nimmPunkte(j.punkte,j.orte||[],j.faehren||[]);if(!j.alt&&j.faehren&&j.punkte.some(p=>p.i)){if(grobB())holeBelag();return}}sammle();
};
let lauf=0;
async function sammle(){
  const n=++lauf,id=S.id;balken(.02);
  const r=await Karte.punkte(S.points,1250,a=>{if(n===lauf)balken(Math.max(.02,a))},()=>n!==lauf);if(n!==lauf||!r||S?.id!==id)return;balken(1);
  if(r.fehler>=r.kacheln){if(!PUNKTE.length)melde('Kein Internet: Karte und Punkte fehlen. Strecke und Checkpoints kannst du trotzdem bearbeiten.');return}
  if(r.fehler&&PUNKTE.length)return; // unvollständig: vorhandene Punkte behalten
  nimmPunkte(r.punkte,r.orte,r.faehren);if(!r.fehler)post.push({art:'lege',id,punkte:r.punkte,orte:r.orte,faehren:r.faehren});else melde('Ein Teil der Karte ließ sich nicht laden. Es können Punkte fehlen.');
  holeBelag();
}
addEventListener('online',()=>{Karte.frisch();if(S&&!PUNKTE.length)sammle();if(S)ruhe()});

// ---------------------------------------------------------------- Offline: Karte, Straßen, Punkte und Öffnungszeiten einer Strecke auf dem Gerät
let OFFP=null,OL=null,OLISTE=[],OGR=0,OFRAGE='';
const strom=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer()),mb=n=>n<1e6?Math.max(1,Math.round(n/1e3))+' KB':nf.format(n/1e6)+' MB';
// Jede Kachel einzeln gepackt, damit sich Routen dieselbe Datei teilen können; ein einzelnes Nullbyte steht für leer
const einpacken=async b=>!b.length?new Uint8Array(1):typeof CompressionStream==='undefined'?b:strom(b,new CompressionStream('gzip')),auspacken=async b=>b.length===1&&!b[0]?new Uint8Array(0):b[0]===31&&b[1]===139?strom(b,new DecompressionStream('gzip')):b;

window.offKacheln=(id,L)=>{const v=OFFP||Promise.resolve();OFFP=v.then(()=>Promise.all(L.map(async([k,t])=>[k,await auspacken(t)]))).then(L=>{if(S?.id===id)for(const[k,d]of L)Karte.OFF.set(k,d)}).catch(()=>{})};
let vorhanden=null;window.offVorhanden=(id,L)=>vorhanden?.(id,L);
window.offFehler=t=>{OL={fehler:t};if(!$('optionen').hidden)optionen();else melde(t)};
window.offListe=(L,g)=>{OLISTE=L;OGR=g;if(!$('optionen').hidden)optionen();if(!$('start').hidden)OLISTE.length||ROUTEN.length?zeigeBereiche():zeigeStart()};
const offWeite=()=>Math.max(1,Math.min(10,Math.round(OPT.weite)||2)),offKacheln=P=>[8,9,10,11,12,13,14].flatMap(z=>Karte.entlang(P,offWeite()*1000,z).flatMap(([x,y])=>z<13?[[z,x,y],[100+z,x,y]]:[[z,x,y]]));
// Größe je Kachel und Stufe in KB, an der Weserrunde gemessen; dazu Punkte und Öffnungszeiten
const KB={108:75,109:75,110:75,111:70,112:65,8:160,9:170,10:86,11:42,12:22,13:14,14:12},offMB=()=>{const n=offKacheln(S.points).reduce((s,[z])=>s+KB[z],0)/1e3+T()*4e-6;return Math.max(1,Math.round(n))},offKnopf=()=>`${OLISTE.some(o=>o.id===S.id)?'Neu speichern':'Diese Route speichern'}, ${OLISTE.some(o=>o.id!==S.id)?'bis':'etwa'} ${offMB()} MB`;
window.offDa=()=>{const v=OFFP||Promise.resolve();v.then(()=>{if(OFFP===v)OFFP=null;Karte.frisch();if(S){ruhe();if(grobB())holeBelag()}})};
addEventListener('input',e=>{if(e.target.id!=='offweite')return;OPT.weite=+e.target.value;$('offkm').textContent=offWeite()+' km';const k=document.querySelector('.off [data-tu=offline]');if(k&&S)k.textContent=offKnopf()});
addEventListener('change',e=>{if(e.target.id==='offweite')post.push({art:'optionen',wert:{...OPT}})});
async function speichere(){
  if(!S||OL?.laeuft)return;const s=S,id=S.id,o=OL={laeuft:true,a:0},gilt=()=>OL===o&&S===s,wt=offWeite(),L=offKacheln(S.points),ruh=ms=>new Promise(g=>setTimeout(g,ms));let teil=[],gr=0,fertig=0,neu=0,i=0,kette=Promise.resolve(),netz=false;
  const zeig=()=>{const e=$('offan');if(e)e.textContent=`Wird gespeichert … ${Math.round(o.a*100)} %`};optionen();
  const raus=()=>{const T=teil;teil=[];gr=0;if(!T.length)return;kette=kette.then(async()=>{while(gilt()&&post.length>3)await ruh(100);if(gilt())post.push({art:'offline',tu:'teil',id,L:T})})};
  try{
    // Was schon für eine andere Route auf dem iPhone liegt, nicht noch einmal laden. Beim erneuten Speichern alles auffrischen
    const da=await new Promise(g=>{const u=setTimeout(()=>g([]),20000);vorhanden=(i,L)=>{if(i===id){clearTimeout(u);g(L)}};post.push({art:'offline',tu:'anfang',id})}),hat=new Set(da),OH=new Set();let hAus=false;vorhanden=null;if(!gilt())return;
    await Promise.all(Array.from({length:6},async()=>{while(i<L.length&&gilt()){const[z,x,y]=L[i++],k=z+'_'+x+'_'+y;let b=null;if(hat.has(k)){fertig++;continue}if(z>=100&&hAus){OH.add(k);fertig++;continue}
      for(let v=0;b==null;v++)try{b=await Promise.race([Karte.roh(z,x,y),ruh(20000).then(()=>{throw Error('Zeit')})])}catch(e){if(!gilt())return;if(v>1){if(z<100)throw e;hAus=true;OH.add(k);fertig++;break}await ruh(700*(v+1))}
      if(!gilt())return;if(b==null)continue;b=await einpacken(z<100?Karte.schlank(b):b);neu++;teil.push([k,b]);gr+=b.length;if(gr>5e5)raus();if(++fertig%10===0){o.a=fertig/L.length*.92;zeig()}}}));
    raus();await kette;if(!gilt())return;
    // Punkte müssen vollständig da sein, dann die Öffnungszeiten in Gruppen. Fällt Overpass aus, holt Nominatim nur die nächsten 150, höchstens eine Abfrage je Sekunde
    if(!PUNKTE.length){await sammle();if(!gilt())return}
    const alt=p=>!INFO[p.i]?.t||Date.now()-INFO[p.i].t>30*864e5,I=[...new Set(PUNKTE.filter(p=>p.i&&OSMA[p.i%10]&&MITINFO.includes(p.k)&&!/cemetery|grave/.test(p.u)&&alt(p)).sort((a,b)=>a.ab-b.ab).map(p=>p.i))],nimm=(T,E)=>{const M=new Map(E);for(const v of T)INFO[v]=infoAus(M.get(v)||{})};
    for(let j=0;j<I.length&&gilt();j+=400){const T=I.slice(j,j+400);
      try{const E=await overpass(T);if(!gilt())return;nimm(T,E)}catch(e){netz=T.length>150||j>0;
        for(let k=0;j===0&&k<Math.min(150,T.length)&&gilt();k+=50){const U=T.slice(k,k+50);if(k)await ruh(1100);try{const E=await nominatim(U);if(!gilt())return;nimm(U,E)}catch(e){netz=true;break}}break}}
    if(!gilt())return;merkeInfo(id);const plus=JSON.stringify([PUNKTE.map(({x,y,id,...p})=>p),[...ORTE.values()].map(o=>o.n),INFO]).length;
    post.push({art:'offline',tu:'fertig',id,K:L.map(k=>k.join('_')).filter(k=>!OH.has(k)),info:{weite:wt,name:S.name,km:T()/1e3,plus,t:Date.now()}});OL=null;melde('Offline gespeichert.'+(OH.size?' Die Höhen fehlen, der Dienst antwortet gerade nicht.':'')+(netz?' Einige Öffnungszeiten fehlen.':'')+(neu<L.length-OH.size?` ${Math.floor((1-neu/(L.length-OH.size))*100)} % der Karte lagen schon auf dem ${GERAET}.`:''));
  }catch(e){if(gilt()){post.push({art:'offline',tu:'abbruch',id});OL={fehler:`Das Speichern hat nicht geklappt. Dafür braucht das ${GERAET} Internet.`}}}
  if(!$('optionen').hidden)optionen();
}
function offlineHtml(){
  const da=S&&OLISTE.find(o=>o.id===S.id),zeile=o=>`<div class="zeile"><span><b>${esc(o.name)}</b><small>${nf.format(o.km)} km, ${o.weite||2} km breit je Seite<br>${mb(o.groesse)}, ${new Date(o.t).toLocaleDateString('de-DE',{day:'numeric',month:'short'})}</small></span>${OFRAGE===o.id?`<button class="ja" data-tu="offweg" data-id="${esc(o.id)}">Löschen?</button>`:`<button class="zu" data-tu="offfrage" data-id="${esc(o.id)}" aria-label="${esc(o.name)} offline löschen">${KREUZ(17)}</button>`}</div>`;
  return`<div class="block off"><h2>Offline nutzen</h2><p>Speichert Karte, Höhen, Straßen, Punkte und Öffnungszeiten rechts und links der Route. Dann gehen Karte und Umwege ohne Internet. Satellit, Wind und COROS brauchen weiter Internet.</p>${OL?.fehler?`<p class="fehler" role="alert">${esc(OL.fehler)}</p>`:''}${OL?.laeuft?`<p id="offan">Wird gespeichert … ${Math.round(OL.a*100)} %</p><button class="knopf rand" data-tu="offstopp">Abbrechen</button>`:S?`<label class="weite"><span>Breite je Seite<strong id="offkm">${offWeite()} km</strong></span><input id="offweite" type="range" min="1" max="10" step="1" value="${offWeite()}"><span class="enden"><small>1 km</small><small>10 km</small></span></label><button class="knopf ${da?'rand':''}" data-tu="offline">${offKnopf()}</button>`:''}<h3 class="belegt">Belegter Speicher<strong>${OLISTE.length?mb(OGR):'0 MB'}</strong></h3>${OLISTE.map(zeile).join('')}${!OLISTE.length||OL?.laeuft?'':OFRAGE==='*'?`<p class="sicher">Alle Offline-Karten löschen? Deine Checkpoints bleiben.</p><div class="reihe"><button class="knopf rand" data-tu="offdoch">Behalten</button><button class="knopf rot" data-tu="offalles">Alle löschen</button></div>`:'<button class="knopf rand" data-tu="offalle">Alle Offline-Karten löschen</button>'}</div>`;
}
// Checkpoints ohne Namen bekommen den nächsten Ort
function benenne(){const L=S.cps.filter(c=>!c.name&&!c.leer);if(!L.length)return;const v=foto();let n=0;for(const c of L){const o=ortBei(c.d);if(o){c.name=o;n++}}if(!n)return;stand();melde(n===1?'Ein Checkpoint ohne Namen heißt jetzt nach dem nächsten Ort.':`${n} Checkpoints ohne Namen heißen jetzt nach dem nächsten Ort.`,()=>{zurueck(v);for(const c of S.cps)if(!c.name)c.leer=true;stand()})}
function balken(a){const e=$('balken');e.style.width=a*100+'%';e.style.opacity=1;if(a>=1)setTimeout(()=>{if(e.style.width==='100%'){e.style.width=0;e.style.opacity=0}},500)}
function leiste(){ausLesen();const z={};for(const p of PUNKTE)z[p.k]=(z[p.k]||0)+1;$('arten').innerHTML=Object.keys(WORT).filter(k=>!PUNKTE.length||z[k]).map(k=>`<button data-art="${k}" aria-pressed="${!AUS.has(k)}" aria-label="${WORT[k]}, ${z[k]||0} Punkte"><b>${svg(k,25)}${PUNKTE.length?z[k]||0:''}</b><span>${WORT[k]}</span></button>`).join('')}
// ---------------------------------------------------------------- Startseite: Routen aus COROS oder eine Datei
let KST={an:false},ROUTEN=[],WEITER=null,SUCHE='',VON='karte';
const REGLER='<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M4 8h9M19 8h3M4 18h3M13 18h9" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><circle cx="16" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2.600"/><circle cx="10" cy="18" r="3" fill="none" stroke="currentColor" stroke-width="2.600"/></svg>';
const datum=t=>new Date(t+'T12:00').toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'});
const sportW=s=>{for(const[r,w]of[[/gravel/i,'Gravel'],[/mountain|mtb/i,'MTB'],[/e-?bike/i,'E-Bike'],[/hik/i,'Wandern'],[/walk/i,'Gehen'],[/run/i,'Laufen'],[/cycl|bike|road/i,'']])if(r.test(s))return w;return s||''};
// Suche nach Name, Datum oder Kilometern. tag: JJJJ-MM-TT
const MONATE=['januar','februar','märz','april','mai','juni','juli','august','september','oktober','november','dezember'],monat=w=>{w=w.replace(/^mrz/,'mär').replace(/^mae/,'mä');return w.length<3?0:MONATE.findIndex(m=>m.startsWith(w))+1};
function sucheNach(text){
  const q=text.trim().toLowerCase().normalize('NFC').replace(/\s+/g,' '),z=t=>parseFloat(t.replace(',','.')),J=t=>t&&(t.length===2?2000+ +t:+t);if(!q)return()=>true;
  const T=[r=>r.name.toLowerCase().normalize('NFC').includes(q)],tag=(t,m,j)=>T.push(r=>{const[a,b,c]=r.tag.split('-').map(Number);return(!t||c===+t)&&(!m||b===+m)&&(!j||a===+j)}),km=(a,b)=>T.push(r=>r.km>=a&&r.km<=b);let m;
  if(m=q.match(/^((?:19|20)\d\d)$/))tag(0,0,m[1]);
  else if((m=q.match(/^((?:19|20)\d\d)-(\d\d?)(?:-(\d\d?))?$/))&&+m[2]<=12){tag(m[3],m[2],m[1]);return r=>T.some(f=>f(r))}
  else if((m=q.match(/^(\d\d?)[.\/] ?((?:19|20)\d\d)$/))&&+m[1]>=1&&+m[1]<=12)tag(0,m[1],m[2]);
  else if((m=q.match(/^(\d\d?)\. ?(\d\d?)(?:\.|\. ?(\d\d|\d{4}))?$/))&&+m[1]>=1&&+m[1]<=31&&+m[2]>=1&&+m[2]<=12)tag(m[1],m[2],J(m[3]));
  else if((m=q.match(/^(?:(\d\d?)\.? ?)?([a-zäöü]+)\.?(?: (\d{4}))?$/))&&monat(m[2]))tag(m[1],monat(m[2]),m[3]);
  if(m=q.match(/^(\d+(?:[.,]\d+)?) ?(?:km)? ?(?:-|–|bis) ?(\d+(?:[.,]\d+)?) ?(?:km)?$/))km(Math.min(z(m[1]),z(m[2])),Math.max(z(m[1]),z(m[2]))+.05);
  else if((m=q.match(/^(\d+(?:[.,]\d+)?) ?(km)?$/))&&(m[2]||!/^(19|20)\d\d$/.test(m[1]))){const v=z(m[1]),t=/[.,]/.test(m[1])?.5:Math.max(1,v*.1);km(v-t,v+t)}
  return r=>T.some(f=>f(r));
}
const SORTEN={datum:['Datum',(a,b)=>a.tag<b.tag?-1:a.tag>b.tag?1:0],name:['Name',(a,b)=>a.name.localeCompare(b.name,'de',{numeric:true,sensitivity:'base'})],km:['Kilometer',(a,b)=>a.km-b.km]},sortiert=()=>SORTEN[OPT.sort?.k]?OPT.sort:{k:'datum',auf:false};
const auswahl=L=>{const s=sortiert(),f=SORTEN[s.k][1];return L.filter(sucheNach(SUCHE)).sort((a,b)=>s.auf?f(a,b):f(b,a))};
const offRouten=()=>OLISTE.map(o=>({...o,tag:isoTag(new Date(o.t||0))}));
const wegX=(k,r)=>`<button class="zu" data-tu="rweg" data-k="${k}" data-id="${esc(r.id)}" aria-label="${esc(r.name)} löschen">${KREUZ(17)}</button>`,routen=()=>ROUTEN.filter(r=>!OPT.weg?.includes(r.id));
const ohnePin=()=>routen().filter(r=>!pinDa('coros',r.id)),zeilen=()=>{const L=auswahl(ohnePin()),v=ROUTEN.length-routen().length;
  return L.map(corosZeile).join('')+
    (KST.laedt?'<p class="leise">Routen werden geladen …</p>':KST.fehler?'<button class="knopf hell mitte" data-tu="neuladen">Noch einmal laden</button>':!L.length&&(SUCHE.trim()||!routen().length)?'<p class="leise">Keine Route gefunden.</p>':WEITER?'<button class="knopf hell mitte" data-tu="mehr">Ältere Routen laden</button>':'')+(v?`<button class="knopf hell mitte" data-tu="rwieder">Gelöschte wieder zeigen (${v})</button>`:'')};
// ---- Anpinnen: OPT.pin merkt sich Art und Kennung. Von COROS-Routen auch Name, Länge und Tag, weil COROS die Liste in Teilen schickt
const PIN=()=>Array.isArray(OPT.pin)?OPT.pin:[],pinDa=(k,id)=>PIN().some(p=>p.k===k&&p.id===id),pinWeg=(k,L)=>{if(L.some(id=>pinDa(k,id))){OPT.pin=PIN().filter(p=>p.k!==k||!L.includes(p.id));return true}return false},
  pinX=(k,id,name,an=pinDa(k,id))=>{return`<button class="pin" data-tu="pin" data-k="${k}" data-id="${esc(id)}" aria-pressed="${an}" aria-label="${esc(name)} ${an?'nicht mehr anpinnen':'anpinnen'}"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l-1 7 3.500 3.500v1.500H5.500V13.500L9 10Z" fill="${an?'#ff7a00':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 15v6.500" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg></button>`};
// Unter jeder geteilten Route: Link, Zu- und Absagen und neue Vorschläge. Gehört eine Route aus COROS oder offline zu einer geteilten Tour, steht es auch dort
const TLINK='<svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.200"><circle cx="5" cy="10" r="2.600"/><circle cx="15" cy="4.500" r="2.600"/><circle cx="15" cy="15.500" r="2.600"/><path d="M7.300 8.800L12.700 5.700M7.300 11.200L12.700 14.300"/></svg>';
const teilZu=id=>id?Object.values(TEILE).find(r=>r.art==='von'?r.id===id:id.endsWith('_'+r.sid)):null;
const linkDaZu=r=>!!r.link&&!(r.vs&&r.bis&&r.bis<Date.now()),antW=r=>(r.w||[]).filter(x=>!x.ich&&x.a!==3).map(x=>`${x.q||x.n}|${x.a}|${x.z}`),antNeu=r=>Array.isArray(r.wg)&&antW(r).some(x=>!r.wg.includes(x)),teilNeu=r=>teilNeues(r).length>0||antNeu(r);
const wfGesehen=()=>{const r=wfTour();if(!r||!$('start').hidden)return;const L=antW(r);if(JSON.stringify(L)!==JSON.stringify(r.wg)){r.wg=L;merkeTeile()}};
function rueckZeile(r,tun,id){
  const L=wfListe(r).filter(x=>x.a!==3||!x.ich),vor=r.art==='von'?(r.partner||[]).filter(p=>p.neu&&p.neu.t>(p.t||0)).reduce((n,p)=>n+p.neu.ops.length,0):0,ant=L.some(x=>!x.ich)||r.art==='mit'&&L.length,still=r.art==='von'&&!ant&&!vor&&!(r.partner||[]).some(p=>p.t||p.neu),
    z=(ant?[1,0,2,3].map(a=>[a,L.filter(x=>x.a===a).length]).filter(([,n])=>n).map(([a,n])=>`<span><i class="ze z${a}" aria-hidden="true">${a===1?wfHaken(13):a===0?KREUZ(11):a===3?AUGE(14):'?'}</i>${n}</span>`).join(''):'')+(vor?`<em class="vof">${vor===1?'1 Vorschlag':vor+' Vorschläge'}</em>`:'')+(still?'<small>noch keine Rückmeldung</small>':''),k=linkDaZu(r);
  return z||k?`<div class="rm">${k?`<button class="lk" data-tu="teillink" data-id="${r.sid}" aria-label="Link zu ${esc(cpName(r.name||'')[0])}"><span>${TLINK}Link</span></button>`:''}${z?`<button class="rz" data-tu="${tun}" data-id="${esc(id)}" aria-label="${[ant?wfZaehl(L):'',vor?(vor===1?'1 Vorschlag':vor+' Vorschläge'):'',still?'noch keine Rückmeldung':''].filter(Boolean).join(', ')}">${z}</button>`:''}</div>`:'';
}
const corosZeile=(r,_,__,t=teilZu(OPT.rid?.[r.id]))=>`<div class="zeile cz"><button data-tu="route" data-id="${esc(r.id)}"><span><b>${esc(r.name)}</b><small>${KST.holt===r.id?'wird geladen …':`${nf.format(r.km)} km, ${datum(r.tag)}${t?', geteilt':''}`}</small></span></button>${t&&teilNeu(t)?'<em class="neu">neu</em>':''}${sportW(r.sport)?`<em>${esc(sportW(r.sport))}</em>`:''}${pinX('coros',r.id,r.name)}${wegX('coros',r)}${t?rueckZeile(t,'route',r.id):''}</div>`,
  offZeile=(o,_,__,t=teilZu(o.id))=>`<div class="zeile offz"><button data-tu="offauf" data-id="${esc(o.id)}"><span><b>${esc(o.name)}</b><small>${KST.holt===o.id?'wird geladen …':`${nf.format(o.km)} km, gespeichert ${datum(o.tag)}${t?', geteilt':''}`}</small></span></button>${t&&teilNeu(t)?'<em class="neu">neu</em>':''}${pinX('off',o.id,o.name)}${wegX('off',o)}${t?rueckZeile(t,'offauf',o.id):''}</div>`;
// Steht die Route nicht in dem Teil der Liste, den COROS schon geschickt hat, gilt das Gemerkte. Ist die Liste vollständig, gibt es sie nicht mehr
const pinCoros=()=>PIN().filter(p=>p.k==='coros'&&!OPT.weg?.includes(p.id)).map(p=>ROUTEN.find(r=>r.id===p.id)||(WEITER||KST.laedt||KST.fehler||!ROUTEN.length?{id:p.id,name:p.name||'Route',km:+p.km||0,tag:/^\d{4}-\d\d-\d\d$/.test(p.tag)?p.tag:isoTag(new Date()),sport:p.sport||''}:null)).filter(Boolean);
function pinListe(T){
  const L=[...T.filter(g=>g.an).map(g=>({name:cpName(g.r.name||'')[0],km:g.r.km,tag:g.r.tag,h:()=>teilGruppe(g)})),...(KST.an?pinCoros():[]).map(r=>({...r,h:()=>corosZeile(r)})),...offRouten().filter(o=>pinDa('off',o.id)).map(o=>({...o,h:()=>offZeile(o)}))],Z=auswahl(L);
  return Z.length?`<h2 class="klapp pinne">Angepinnt <em>${Z.length}</em></h2><div id="pinl">${Z.map(z=>z.h()).join('')}</div>`:'';
}
// Rückfrage über der Seite. Knöpfe: [Text, Aktion]
let FRAGE=null,FRV=null;
function frage(titel,html,knoepfe){FRV=document.activeElement;FRAGE=knoepfe;const e=$('frage');e.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="frt"><h2 id="frt">${titel}</h2>${html}${knoepfe.map(([t,,rand],i)=>`<button class="knopf${i||rand?' rand':''}" data-tu="fr" data-i="${i}">${t}</button>`).join('')}</div>`;e.hidden=false;e.querySelector('.knopf:last-child').focus({preventScroll:true})}
function frageZu(){$('frage').hidden=true;FRAGE=null;NSCH=null;if(FRV?.isConnected)FRV.focus();FRV=null}
$('frage').addEventListener('click',e=>{if(e.target===$('frage'))frageZu()});
addEventListener('keydown',e=>{if(!FRAGE)return;if(e.key==='Escape')frageZu();else if(e.key==='Tab'){const K=[...$('frage').querySelectorAll('button,a,input')],i=K.indexOf(document.activeElement);e.preventDefault();K[(i+(e.shiftKey?-1:1)+K.length)%K.length].focus()}});
// Löschen aus der App. COROS bietet dafür keinen Weg an, dort wird die Route nur hier ausgeblendet. OPT.rid: welche COROS-Route zu welcher Strecke gehört
function frageWeg(k,id){
  const cid=k==='coros'?id:Object.keys(OPT.rid||{}).find(c=>OPT.rid[c]===id),sid=k==='off'?id:OPT.rid?.[id],off=OLISTE.find(o=>o.id===sid),r=k==='off'?off:ROUTEN.find(o=>o.id===id)||pinCoros().find(o=>o.id===id);if(!r)return;
  const was=[sid?'deinen Checkpoints':'',off?'der Offline-Karte':''].filter(Boolean).join(' und ');
  frage(`„${esc(r.name)}“ löschen?`,`<p>Entfernt die Route aus dieser App${was?', mit '+was:''}.</p>${k==='coros'||cid?'<p><b>In COROS bleibt sie stehen.</b> Dort löschst du sie in der COROS-App: Entdecken, oben rechts Routenbibliothek, Route nach links wischen.</p><button class="plus" data-tu="url" data-url="https://support.coros.com/hc/en-us/articles/26912023890324">Anleitung von COROS öffnen</button>':''}`,[
    ['Aus der App löschen',()=>{frageZu();if(sid)pinWeg('off',[sid]);if(cid)pinWeg('coros',[cid]);if(cid){OPT.weg=[...new Set([...(OPT.weg||[]),cid])];if(OPT.rid){OPT.rid={...OPT.rid};delete OPT.rid[cid]}sichere()}
      if(sid){if(S?.id===sid){if(OL?.laeuft)post.push({art:'offline',tu:'abbruch',id:sid});OL=null;S=null;Karte.OFF.clear()}if(off)post.push({art:'offline',tu:'weg',id:sid});post.push({art:'vergiss',id:sid})}
      zeigeStart();melde(`„${r.name}“ ist aus der App gelöscht.`)}],
    ...(off?[['Nur die Offline-Karte löschen',()=>{frageZu();tu.offweg(0,{dataset:{id:sid}})}]]:[]),['Behalten',frageZu]]);
}
// Beide Bereiche der Startseite, jeder lässt sich zuklappen
function bereiche(){
  const T=teilG(),O=auswahl(offRouten().filter(o=>!pinDa('off',o.id))),kopf=(k,t,n)=>`<button class="klapp" data-tu="klapp" data-k="${k}" aria-expanded="${!OPT.zu?.[k]}">${t} <em>${n}</em>${WINKEL(OPT.zu?.[k]?'r':'u')}</button>`,f=KST.fehler?`<p class="fehler" role="alert">${esc(KST.fehler)}</p>`:'';
  return pinListe(T)+teilListe(T.filter(g=>!g.an))+(OLISTE.some(o=>!pinDa('off',o.id))?kopf('off','Offline gespeichert',O.length)+(OPT.zu?.off?'':`<div id="offl">${O.map(offZeile).join('')||'<p class="leise">Keine Route gefunden.</p>'}</div>`):'')+
    (KST.an?kopf('coros','Aus COROS',ROUTEN.length?auswahl(ohnePin()).length+(WEITER?'+':''):'')+f+(OPT.zu?.coros?'':`<div id="routen">${zeilen()}</div>`):
    `<div class="leer"><h2>Deine Routen aus COROS</h2><p>Verbinde COROS einmal in den Optionen. Dann stehen hier alle deine Routen, auch die von Komoot.</p>${f}<button class="knopf" data-tu="optionen">Zu den Optionen</button></div>`);
}
const sucheHtml=()=>{if(!(OLISTE.length||ROUTEN.length))return'';const s=sortiert();return`<div class="kopfz"><input id="suche" type="search" placeholder="Name, Datum oder Kilometer suchen" aria-label="Name, Datum oder Kilometer suchen" autocomplete="off" autocorrect="off" enterkeyhint="search" value="${esc(SUCHE)}"><div class="sort" role="group" aria-label="Sortieren nach">${Object.entries(SORTEN).map(([k,[t]])=>`<button data-tu="sort" data-k="${k}" aria-pressed="${k===s.k}" ${k===s.k?`aria-label="${t}, ${s.auf?'aufsteigend':'absteigend'}"`:''}>${t}${k===s.k?`<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="${s.auf?'M6 11V1M2 5L6 1L10 5':'M6 1V11M2 7L6 11L10 7'}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`:''}</button>`).join('')}</div></div>`};
// COROS schickt die Liste in Teilen, neueste zuerst: zum Suchen und Sortieren den Rest nachladen
function ladeRest(){const s=sortiert();if(!KST.an||!WEITER||KST.laedt||KST.fehler||(!SUCHE.trim()&&s.k==='datum'&&!s.auf))return;KST.laedt=true;post.push({art:'coros',tu:'liste',weiter:WEITER})}
const zeigeBereiche=()=>{ladeRest();$('bereiche').innerHTML=bereiche()};
// Route aus der Zwischenablage: GPX-Text oder ein Link auf eine GPX-Datei
let ABL='',ABF='';
window.ablage=o=>{ABL=o.laedt?'laedt':'';ABF=o.fehler||'';if(!$('start').hidden){zeigeStart();if(ABF)$('start').querySelector('main').scrollTop=0}};
function zeigeStart(){setTimeout(()=>wfLade(false,true));
  setTimeout(adresseZeigen);
  fenster();
  VON='start';const e=$('start'),y=e.querySelector('main')?.scrollTop||0;$('liste').hidden=$('optionen').hidden=true;const da=!e.hidden;e.hidden=false;melde('');
  if(KST.an&&!ROUTEN.length&&!KST.laedt&&!KST.fehler){KST.laedt=true;post.push({art:'coros',tu:'liste'})}
  // Während du suchst, bleibt das Feld stehen und nur die Listen ändern sich
  if(da&&!ABF&&document.activeElement?.id==='suche'&&$('bereiche')){zeigeBereiche();return}
  ladeRest();teilPruefe();
  e.innerHTML=`<header><h1 class="mitlogo">${LOGO}<span>${NAME}<small>Route wählen</small></span></h1><div class="rechts"><button class="rund" data-tu="scan" aria-label="QR-Code scannen">${KAMERA}</button><button class="rund" data-tu="optionen" aria-label="Optionen">${REGLER}</button>${S?`<button data-tu="karte">${WEIT?'Zurück':'Karte'}</button>`:''}</div></header><main>${tippHtml()}${ABF?`<p class="fehler ablf" role="alert">${esc(ABF)}</p>`:''}${sucheHtml()}<div id="bereiche">${bereiche()}</div></main><footer><label class="knopf" for="datei">GPX-Datei</label><button class="knopf" data-tu="ablage" ${ABL?'disabled':''}>${ABL?'Wird geladen …':'Zwischenablage'}</button></footer>`;
  e.querySelector('main').scrollTop=y;
}
addEventListener('input',e=>{if(e.target.id==='suche'){SUCHE=e.target.value;zeigeBereiche()}});
// ---- QR-Code einer geteilten Tour scannen. Das Kamerabild wird nur hier ausgewertet, jsQR steckt in der Web-App. SCAN: {s: Kamerabild, n: Nummer des Anlaufs, z: bis dahin bleibt ein Hinweis stehen}
const KAMERA='<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linejoin="round" stroke-linecap="round"><path d="M3 8.500h4.500l2-3h7l2 3H23v12.500H3z"/><circle cx="13" cy="14.300" r="4"/></svg>',SCT='Halte die Kamera auf den QR-Code einer geteilten Tour';let SCAN=null,SCL=null;
const scanSag=(t,aus)=>{const p=$('sct2');if(p&&p.textContent!==t)p.textContent=t;$('scan').classList.toggle('aus',!!aus)};
function scanAuf(){
  if(SCAN)return;if(FRAGE)frageZu();const e=$('scan');e.innerHTML=`<header><h1 id="sct">QR-Code scannen</h1><button data-tu="scanzu">Schließen</button></header><div class="sv"><video playsinline muted aria-hidden="true"></video><div class="sr" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p id="sct2" role="status"></p></div><footer><label class="knopf rand" for="scdatei" role="button" tabindex="0">Bild mit QR-Code wählen</label></footer>`;
  SCAN={s:null,n:0,z:0};e.hidden=false;e.querySelector('button').focus({preventScroll:true});scanAn();
}
function scanStopp(){if(!SCAN)return;SCAN.n++;clearTimeout(SCAN.uhr);SCAN.s?.getTracks().forEach(t=>t.stop());SCAN.s=null;const v=$('scan').querySelector('video');if(v)v.srcObject=null}
function scanZu(){if(!SCAN)return;scanStopp();SCAN=null;const e=$('scan');e.hidden=true;e.innerHTML='';$('start').querySelector('[data-tu=scan]')?.focus({preventScroll:true})}
async function scanAn(){
  scanStopp();const n=SCAN.n,v=$('scan').querySelector('video'),gilt=()=>SCAN&&SCAN.n===n;scanSag('Kamera startet …',true);
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw{name:'NotFoundError'};
    const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:1280}}});if(!gilt()){s.getTracks().forEach(t=>t.stop());return}
    SCAN.s=s;v.srcObject=s;await v.play();if(gilt()){scanSag(SCT);scanLies(v,n,0)}
  }catch(e){if(!gilt())return;scanStopp();scanSag(/NotAllowed|Security/.test(e.name)?`Erlaube GPX-Finish die Kamera in den Einstellungen am ${GERAET}. Oder wähle unten ein Bild mit dem QR-Code.`:/NotFound|Overconstrained/.test(e.name)?'Hier ist keine Kamera. Wähle unten ein Bild mit dem QR-Code.':'Die Kamera lässt sich gerade nicht öffnen. Schließe die Seite und versuch es noch einmal.',true)}
}
// Ausschnitt b × h ab x, y auf gr Punkte bringen und lesen. Kleiner glättet Rauschen, größer hilft bei dichten Codes
function scanSuch(q,x,y,b,h,gr,um){const f=Math.min(2,gr/Math.max(b,h)),w=Math.max(1,Math.round(b*f)),k=Math.max(1,Math.round(h*f));SCL=SCL||document.createElement('canvas');SCL.width=w;SCL.height=k;const c=SCL.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,w,k);c.drawImage(q,x,y,b,h,0,0,w,k);return window.jsQR(c.getImageData(0,0,w,k).data,w,k,{inversionAttempts:um?'attemptBoth':'dontInvert'})?.data||''}
// Abwechselnd das ganze sichtbare Quadrat und enger der Rahmen, so gehen kleine und dichte Codes
function scanLies(v,n,i){
  if(!SCAN||SCAN.n!==n)return;let t='';const W=v.videoWidth,H=v.videoHeight;
  if(W&&H){const m=Math.min(W,H),b=i%2?m*.66:m;/* Mitte des Rahmens im Kamerabild */const r=v.getBoundingClientRect(),k=$('scan').querySelector('.sr').getBoundingClientRect(),f=Math.max(r.width/W,r.height/H)||1,rand=(a,g)=>Math.max(0,Math.min(g-b,a-b/2));try{t=scanSuch(v,rand(W/2+(k.left+k.width/2-r.left-r.width/2)/f,W),rand(H/2+(k.top+k.height/2-r.top-r.height/2)/f,H),b,b,[720,960,480,620][i%4],i%8===7)}catch(e){}}
  if(t&&scanText(t))return;if(SCAN.z&&Date.now()>SCAN.z){SCAN.z=0;scanSag(SCT)}
  SCAN.uhr=setTimeout(()=>scanLies(v,n,i+1),110);
}
function scanText(t){
  let u=null;try{u=new URL(t.trim())}catch(e){}const ort=x=>x.origin+x.pathname.replace(/[^/]*$/,'');
  if(!u||ort(u)!==ort(location)||!/^#(tour|zurueck)=[^\s"'<>]+$/.test(u.hash)){SCAN.z=Date.now()+4000;scanSag(u&&ort(u)===ort(location)?'In diesem QR-Code steckt keine Tour.':'Dieser QR-Code ist nicht von GPX-Finish.',$('scan').classList.contains('aus'));return false}
  navigator.vibrate?.(40);scanZu();window.ablage({laedt:true});post.push({art:'scan',h:u.hash});return true;
}
$('scdatei').addEventListener('change',e=>{
  const d=e.target.files[0];e.target.value='';if(!d||!SCAN)return;const s=SCAN,b=new Image(),url=URL.createObjectURL(d),fertig=t=>{URL.revokeObjectURL(url);if(SCAN!==s)return;SCAN.z=Date.now()+5000;if(t)scanSag(t,!SCAN.s)};
  b.onload=()=>{const W=b.naturalWidth,H=b.naturalHeight;let t='';for(const g of[1000,1600,600,2400]){if(g>1000&&g>2*Math.max(W,H))continue;try{t=scanSuch(b,0,0,W,H,g,true)}catch(x){}if(t)break}if(SCAN!==s)return fertig('');if(!t)fertig('In diesem Bild ist kein QR-Code zu erkennen.');else if(!scanText(t))fertig('');else fertig('')};b.onerror=()=>fertig('Dieses Bild lässt sich nicht öffnen.');b.src=url;
});
// Im Hintergrund ist die Kamera aus
document.addEventListener('visibilitychange',()=>{if(!SCAN)return;if(document.hidden)scanStopp();else if(!SCAN.s)scanAn()});
addEventListener('keydown',e=>{if(!SCAN)return;if(e.key==='Escape')scanZu();else if(e.key==='Tab'){const K=[...$('scan').querySelectorAll('button,label')],i=K.indexOf(document.activeElement);e.preventDefault();K[(i+(e.shiftKey?-1:1)+K.length)%K.length].focus()}else if(/^(Enter| )$/.test(e.key)&&document.activeElement?.htmlFor==='scdatei'){e.preventDefault();$('scdatei').click()}});
Object.assign(tu,{scan:()=>scanAuf(),scanzu:()=>scanZu()});
// Meldungen von web.js
// Logo: Rennrad mit Taschen, gezeichnet als Strecke auf der Karte, auf der Ziellinie. Daneben der Schriftzug, der Bindestrich ist eine kleine Ziellinie
const LOGO=`<svg class="logo" viewBox="0 0 1024 1024" aria-hidden="true"><rect width="1024" height="1024" fill="#f4f0e4"/><path d="M0 0H300C286 92 214 146 128 176 66 198 22 244 0 300Z" fill="#cde2b6"/><path d="M1024 540V1024H800C900 780 986 660 1024 540Z" fill="#cde2b6"/><path d="M0 610C40 706 130 800 240 1024H0Z" fill="#cde2b6"/><path d="M1044 214C962 214 926 128 836 122 742 116 690 72 650 -24" fill="none" stroke="#a9d9ef" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M472 -20C476 60 480 110 508 172S560 300 548 420 520 640 536 780 540 900 536 1044M508 172C420 150 350 96 322 -20M508 172C610 176 700 190 800 224S960 300 1044 300M800 224C846 150 880 80 900 -20" fill="none" stroke="#d9d1c0" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/><path d="M472 -20C476 60 480 110 508 172S560 300 548 420 520 640 536 780 540 900 536 1044M508 172C420 150 350 96 322 -20M508 172C610 176 700 190 800 224S960 300 1044 300M800 224C846 150 880 80 900 -20" fill="none" stroke="#ffffff" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/><path d="M80 601.5a176 176 0 1 1 352 0a176 176 0 1 1 -352 0zM592 601.5a176 176 0 1 1 352 0a176 176 0 1 1 -352 0z" fill="none" stroke="#ffffff" stroke-width="67" stroke-linecap="round" stroke-linejoin="round"/><path d="M256 601.5L465.2 637.7L385.8 369.7L256 601.5M385.8 369.7L664.4 336.5M465.2 637.7L685.3 404.8M658.1 315.7L685.3 404.8L768 601.5M385.8 369.7L363.7 295.3" fill="none" stroke="#ffffff" stroke-width="72" stroke-linecap="round" stroke-linejoin="round"/><path d="M658.1 315.7L707.9 299.2M707.9 299.2h29c36.2 0 50.7 40.4 30 62.1c-8.3 8.8 -16.6 11.4 -28 11.4" fill="none" stroke="#ffffff" stroke-width="68" stroke-linecap="round" stroke-linejoin="round"/><path d="M301.2 265.7L413 275" fill="none" stroke="#ffffff" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="M341 328.8L200.2 298.8" fill="none" stroke="#ffffff" stroke-width="114" stroke-linecap="round" stroke-linejoin="round"/><path d="M80 601.5a176 176 0 1 1 352 0a176 176 0 1 1 -352 0zM592 601.5a176 176 0 1 1 352 0a176 176 0 1 1 -352 0z" fill="none" stroke="#1a1108" stroke-width="45" stroke-linecap="round" stroke-linejoin="round"/><path d="M256 601.5L465.2 637.7L385.8 369.7L256 601.5M385.8 369.7L664.4 336.5M465.2 637.7L685.3 404.8M658.1 315.7L685.3 404.8L768 601.5M385.8 369.7L363.7 295.3" fill="none" stroke="#1a1108" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/><path d="M658.1 315.7L707.9 299.2M707.9 299.2h29c36.2 0 50.7 40.4 30 62.1c-8.3 8.8 -16.6 11.4 -28 11.4" fill="none" stroke="#1a1108" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/><path d="M301.2 265.7L413 275" fill="none" stroke="#1a1108" stroke-width="48" stroke-linecap="round" stroke-linejoin="round"/><path d="M341 328.8L200.2 298.8" fill="none" stroke="#1a1108" stroke-width="92" stroke-linecap="round" stroke-linejoin="round"/><path d="M306.5 283.6L291.1 356" fill="none" stroke="#ff7a00" stroke-width="10" stroke-linecap="butt" stroke-linejoin="round"/><path d="M247.4 271L231.9 343.4" fill="none" stroke="#ff7a00" stroke-width="10" stroke-linecap="butt" stroke-linejoin="round"/><circle cx="379.8" cy="443.7" r="13" fill="#1a1108"/><path d="M80 601.5a176 176 0 1 1 352 0a176 176 0 1 1 -352 0zM592 601.5a176 176 0 1 1 352 0a176 176 0 1 1 -352 0z" fill="none" stroke="#ff7a00" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/><path d="M256 601.5L465.2 637.7L385.8 369.7L256 601.5M385.8 369.7L664.4 336.5M465.2 637.7L685.3 404.8M658.1 315.7L685.3 404.8L768 601.5M385.8 369.7L363.7 295.3" fill="none" stroke="#ff7a00" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="M658.1 315.7L707.9 299.2M707.9 299.2h29c36.2 0 50.7 40.4 30 62.1c-8.3 8.8 -16.6 11.4 -28 11.4" fill="none" stroke="#ff7a00" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="M301.2 265.7L413 275" fill="none" stroke="#ff7a00" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/><circle cx="681.3" cy="433.8" r="12" fill="#ff7a00"/><path d="M435 402.1L637.4 378L642.5 394.7L482.9 563.7z" fill="#1a1108" stroke="#1a1108" stroke-width="10" stroke-linejoin="round"/><path d="M470.9 428L600.5 412.6" fill="none" stroke="#ff7a00" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="256" cy="601.5" r="36" fill="#1a1108"/><circle cx="256" cy="601.5" r="22" fill="#ffffff"/><circle cx="768" cy="601.5" r="36" fill="#1a1108"/><circle cx="768" cy="601.5" r="22" fill="#ffffff"/><circle cx="465.2" cy="637.7" r="36" fill="#1a1108"/><circle cx="465.2" cy="637.7" r="22" fill="#ffffff"/><rect y="800" width="1024" height="100" fill="#1a1108"/><path fill="#ffffff" d="M40 810h40v40h-40zM120 810h40v40h-40zM200 810h40v40h-40zM280 810h40v40h-40zM360 810h40v40h-40zM440 810h40v40h-40zM520 810h40v40h-40zM600 810h40v40h-40zM680 810h40v40h-40zM760 810h40v40h-40zM840 810h40v40h-40zM920 810h40v40h-40zM1000 810h40v40h-40zM0 850h40v40h-40zM80 850h40v40h-40zM160 850h40v40h-40zM240 850h40v40h-40zM320 850h40v40h-40zM400 850h40v40h-40zM480 850h40v40h-40zM560 850h40v40h-40zM640 850h40v40h-40zM720 850h40v40h-40zM800 850h40v40h-40zM880 850h40v40h-40zM960 850h40v40h-40z"/><rect y="900" width="1024" height="124" fill="#ff7a00"/></svg>`,NAME=`<svg class="name" viewBox="0 0 754.4 106" role="img" aria-label="GPX-Finish"><path d="M39.3 104.8Q27.9 104.8 19.3 100.5Q10.7 96.1 5.8 87.5Q1 78.9 1 66V40Q1 20.8 12.1 11Q23.3 1.2 42.8 1.2Q57 1.2 66.5 5.6Q76.1 10 80.4 17.7Q84.8 25.3 83.5 35Q83.3 36.9 81.5 36.9L63.6 36.8Q61.7 36.8 61.8 34.8Q62 30.2 60.1 26.9Q58.1 23.6 54 21.8Q49.8 20 43.2 20Q33.1 20 27.9 25Q22.7 30 22.7 40.8V65.2Q22.7 76 28 81Q33.2 86 43.4 86Q53 86 58 81.8Q62.9 77.6 62.9 69.5V65.2H44.3Q42.3 65.2 42.3 63.3V51.9Q42.3 49.9 44.3 49.9H81.9Q83.8 49.9 83.8 51.9V78.7Q83.8 84 84 90Q84.2 96 85.1 100.9Q85.3 101.8 84.8 102.4Q84.2 103 83.3 103H69Q68.2 103 67.7 102.6Q67.2 102.1 66.9 101.3Q66.5 99.4 66.4 96.8Q66.2 94.1 65.9 91.8H65.7Q63.3 95.7 59.7 98.6Q56 101.6 51 103.2Q46 104.8 39.3 104.8ZM106.2 103Q104.2 103 104.2 101V5Q104.2 3 106.2 3H136.3Q157.1 3 166.6 11.6Q176.1 20.1 176.1 36.6Q176.1 52.5 166.2 61.2Q156.4 69.8 136.5 69.8H125.9V101Q125.9 103 124 103ZM125.9 51.3H136.2Q145.2 51.3 149.8 47.9Q154.3 44.5 154.3 36.7Q154.3 28.6 149.8 25.1Q145.4 21.6 136.2 21.6H125.9ZM182.6 103Q181.5 103 181.1 102.3Q180.7 101.7 181.4 100.6L213.4 51.7L183.3 5.4Q182.8 4.3 183.1 3.7Q183.3 3 184.5 3H205.7Q207.2 3 207.9 4.3L219.8 23.7Q221.5 26.6 223.2 29.7Q224.8 32.9 226.2 35.8H226.6Q228 32.8 229.9 29.3Q231.8 25.8 233.3 23.2L244.8 4.3Q245.6 3 247.1 3H267.6Q268.8 3 269.1 3.7Q269.5 4.3 268.8 5.4L239 51.8L270.6 100.6Q271.2 101.6 270.8 102.3Q270.5 103 269.3 103H248.1Q246.6 103 245.7 101.7L233 81Q231.5 78.4 229.6 74.8Q227.7 71.3 226 67.9H225.7Q224 71.1 222.2 74.6Q220.3 78.1 218.8 80.6L205.8 101.7Q205.1 103 203.5 103Z" fill="#1a1108"/><rect x="284" y="36.2" width="71.1" height="33.5" rx="3" fill="#1a1108"/><path fill="#ffffff" d="M286.60 38.88h9.41v9.41h-9.41zM305.42 38.88h9.41v9.41h-9.41zM324.24 38.88h9.41v9.41h-9.41zM343.07 38.88h9.41v9.41h-9.41zM296.01 48.29h9.41v9.41h-9.41zM314.83 48.29h9.41v9.41h-9.41zM333.65 48.29h9.41v9.41h-9.41zM286.60 57.71h9.41v9.41h-9.41zM305.42 57.71h9.41v9.41h-9.41zM324.24 57.71h9.41v9.41h-9.41zM343.07 57.71h9.41v9.41h-9.41z"/><path d="M374.1 103Q372.1 103 372.1 101V5Q372.1 3 374.1 3H435Q436.9 3 436.9 5V20.1Q436.9 22 435 22H393.9V45H429.2Q431.1 45 431.1 47V61.5Q431.1 63.4 429.2 63.4H393.9V101Q393.9 103 392 103ZM452.4 103Q450.4 103 450.4 101V29.4Q450.4 27.5 452.4 27.5H469.7Q471.7 27.5 471.7 29.4V101Q471.7 103 469.7 103ZM461.1 17.7Q455.4 17.7 452.4 14.8Q449.3 11.9 449.3 7.1V4.3Q449.3 -0.6 452.4 -3.5Q455.4 -6.3 461.1 -6.3Q466.9 -6.3 469.9 -3.5Q472.9 -0.6 472.9 4.3V7.1Q472.9 11.9 469.9 14.8Q466.9 17.7 461.1 17.7ZM537.8 103Q535.8 103 535.8 101V54.9Q535.8 49.3 533.6 46.6Q531.4 43.9 526.5 43.9Q521.7 43.9 517 46.8Q512.4 49.7 507.1 55L505.9 40.8Q510 36.5 514.3 33.1Q518.7 29.7 523.8 27.7Q528.9 25.6 535.1 25.6Q546 25.6 551.5 31.7Q557.1 37.8 557.1 50.7V101Q557.1 103 555.1 103ZM490.7 103Q488.8 103 488.8 101V46.9Q488.8 42.3 488.5 37.7Q488.2 33.1 487.9 29.7Q487.6 27.5 489.7 27.5H504.9Q506.6 27.5 507 29.2Q507.4 30.6 507.7 32.8Q508 35 508.2 37.4Q508.5 39.7 508.5 41.8L510 49.3V101Q510 103 508 103ZM576.2 103Q574.2 103 574.2 101V29.4Q574.2 27.5 576.2 27.5H593.5Q595.5 27.5 595.5 29.4V101Q595.5 103 593.5 103ZM584.9 17.7Q579.2 17.7 576.2 14.8Q573.1 11.9 573.1 7.1V4.3Q573.1 -0.6 576.2 -3.5Q579.2 -6.3 584.9 -6.3Q590.7 -6.3 593.7 -3.5Q596.7 -0.6 596.7 4.3V7.1Q596.7 11.9 593.7 14.8Q590.7 17.7 584.9 17.7ZM640 104.8Q624 104.8 616.7 98.9Q609.5 92.9 610.3 80.3Q610.4 78.4 612.3 78.4H628.4Q630.2 78.4 630.2 80.3Q630.2 85 632.6 87.3Q635 89.6 640.1 89.6Q645.4 89.6 647.9 87.9Q650.5 86.2 650.5 82.6Q650.5 79.9 648.7 78.1Q646.9 76.4 642.6 74.6L625 67.1Q617.4 63.9 614 59.2Q610.7 54.6 610.7 47.1Q610.7 36.3 617.8 31Q624.8 25.6 639.9 25.6Q655.3 25.6 662.7 31.2Q670.1 36.7 670.1 47.8Q670.1 49.7 668.1 49.7H652Q650.1 49.7 650.1 47.2Q650.1 44.1 647.7 42.5Q645.3 40.8 640.8 40.8Q636.3 40.8 634.1 42.3Q631.9 43.9 631.9 47.1Q631.9 49.4 633.4 50.8Q634.9 52.2 639.2 54.1L656.7 61.3Q664.6 64.6 668.2 69.3Q671.7 74 671.7 81.8Q671.7 93.2 663.7 99Q655.7 104.8 640 104.8ZM734.1 103Q732.2 103 732.2 101V54.9Q732.2 49.4 730 46.6Q727.8 43.9 722.9 43.9Q718.1 43.9 713.2 46.9Q708.3 49.9 703.7 54.9L702.4 40.7Q706.4 36.5 710.8 33.1Q715.1 29.7 720.2 27.7Q725.3 25.6 731.5 25.6Q742.4 25.6 747.9 31.7Q753.4 37.8 753.4 50.7V101Q753.4 103 751.4 103ZM687 103Q685.1 103 685.1 101V0.7Q685.1 -1.3 687 -1.3H704.3Q706.3 -1.3 706.3 0.7V101Q706.3 103 704.3 103Z" fill="#1a1108"/></svg>`;
// Updates von GitHub: den Stand meldet web.js
let VER='',UPD={stand:''};
window.update=o=>{UPD=o;if(!$('optionen').hidden){const m=$('optionen').querySelector('main'),y=m.scrollTop;if(document.activeElement?.tagName!=='INPUT')optionen();$('optionen').querySelector('main').scrollTop=y}else if(o.frisch&&$('meldung').hidden)melde(`Version ${o.version} ist geladen und gilt ab dem nächsten Start.`)};
function versionHtml(){
  if(!VER)return'';const t={laedt:UPD.version?`Version ${UPD.version} wird geladen …`:'Eine neue Version wird geladen …',geladen:`<b>Version ${UPD.version} ist geladen.</b>`,aktuell:'Du hast die neueste Version.',fehler:`Die Suche nach Updates hat nicht geklappt. Dafür braucht das ${GERAET} Internet.`,sucht:'Suche nach Updates …'}[UPD.stand]||'';
  return`<div class="block ver">${t?`<p role="status">${t}${UPD.neu&&UPD.stand==='geladen'?' Neu: '+esc(UPD.neu):''}</p>`:''}${UPD.stand==='geladen'?'<button class="knopf" data-tu="neustart">Jetzt neu starten</button>':/laedt|sucht/.test(UPD.stand)?'':'<button class="knopf rand" data-tu="updsuche">Nach Updates suchen</button>'}${nrV(NEUES.v)<=nrV(VER)?'<button class="knopf rand" data-tu="neues">Was ist neu?</button>':''}${UPD.stand==='geladen'?'':'<p class="fein">Neue Versionen lädt die App beim Start von selbst.</p>'}</div>`;
}
// Web-App als Symbol ablegen. INST: Installation, die der Browser von sich aus anbietet (Android, PC)
let INST=null;
const alsApp=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,neuZeigen=()=>{if(!$('optionen').hidden)optRuhig();else if(!$('start').hidden)zeigeStart()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;neuZeigen()});addEventListener('appinstalled',()=>{INST=null;neuZeigen()});
const TEILZ='<svg width="19" height="23" viewBox="0 0 19 23" role="img" aria-label="Teilen"><path d="M6 8H3v13h13V8h-3M9.500 15V2M5.500 5.500l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let DESK=false;
const ablegen=()=>{const pc=GERAET==='Gerät',ua=navigator.userAgent;
  if(INST||pc&&!DESK)return`<button class="knopf ${pc?'':'rand'}" data-tu="installiere">${pc?'Desktop-App erstellen':'Installieren'}</button>`;
  if(/^iP/.test(GERAET))return`<p>Tippe im Browser auf ${TEILZ} und dann auf „Zum Home-Bildschirm“.</p>`;
  if(GERAET==='Handy')return'<p>Öffne das Menü des Browsers und tippe auf „App installieren“ oder „Zum Startbildschirm hinzufügen“.</p>';
  if(/Edg\//.test(ua))return'<p role="status">So geht es in Edge: Menü mit den drei Punkten, „Apps“, dann „Diese Website als App installieren“.</p>';
  if(/Chrome\//.test(ua))return'<p role="status">So geht es in Chrome: Klicke auf das Symbol zum Installieren rechts im Adressfeld. Oder im Menü mit den drei Punkten auf „Streamen, speichern und teilen“ und „Seite als App installieren“. Ist die App schon installiert, steht dort „In GPX-Finish öffnen“.</p>';
  if(/Macintosh/.test(ua)&&/Safari\//.test(ua))return'<p role="status">So geht es in Safari: Menü „Ablage“, dann „Zum Dock hinzufügen“.</p>';
  return'<p role="status">Dieser Browser kann keine Desktop-App erstellen. Öffne diese Seite in Chrome oder Edge.</p>'};
const tippHtml=()=>alsApp()||GERAET==='Gerät'||OPT.tipp||KST.an?'':`<div class="tipp"><button class="zu" data-tu="tippzu" aria-label="Hinweis schließen">${KREUZ(17)}</button><h2>Leg die App zuerst als Symbol ab</h2>${ablegen()}<p>Das Symbol hat einen eigenen Speicher. Verbinde COROS deshalb erst dort.</p></div>`;
// Symbol auf dem Home-Bildschirm
const optRuhig=doch=>{const o=$('optionen');if(o.hidden||doch!==true&&tippt())return;const y=o.querySelector('main').scrollTop;optionen();o.querySelector('main').scrollTop=y};
const symbolHtml=()=>alsApp()?'':`<div class="block sym"><h2>${GERAET==='Gerät'?'Desktop-App</h2><p>Eigenes Symbol und eigenes Fenster. Startet auch ohne Internet.</p>':'Als App ablegen</h2>'}${ablegen()}</div>`;
// ---------------------------------------------------------------- Sicherung: eine Datei mit allem, verschlüsselt mit einem Kennwort (PBKDF2 und AES-GCM). Das Kennwort wird nirgends gespeichert
const LEER=()=>({pw:'',zeig:false,mit:true,datei:null,laeuft:false,fehler:'',fertig:null});let SI=LEER(),SIG=null;const SART='GPX-Finish Sicherung',RUNDEN=600000;
window.sicherung=j=>SIG?.(j);
const b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)},ub64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function schluessel(pw,salz,n){if(!globalThis.crypto?.subtle)throw Error('Hier ist keine Verschlüsselung möglich.');const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:salz,iterations:n},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const neuerSchluessel=async pw=>{const salz=crypto.getRandomValues(new Uint8Array(16));return{key:await schluessel(pw,salz,RUNDEN),salz,runden:RUNDEN}};
async function packe(daten,{key:k,salz,runden}){const iv=crypto.getRandomValues(new Uint8Array(12)),zeit=Date.now();
  return JSON.stringify({art:SART,v:1,zeit,ohneCoros:!('konto'in daten),runden,salz:b64(salz),iv:b64(iv),daten:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(String(zeit))},k,new TextEncoder().encode(JSON.stringify(daten)))))})}
async function entpackeS(d,pw){const salz=ub64(d.salz),k=await schluessel(pw,salz,d.runden);let t;try{t=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(d.iv),additionalData:new TextEncoder().encode(String(d.zeit))},k,ub64(d.daten))}catch(e){throw Error('Das Kennwort passt nicht zu dieser Datei.')}return[JSON.parse(new TextDecoder().decode(t)),{key:k,salz,runden:d.runden}]}
const SGUT=d=>d&&d.art===SART&&d.v===1&&d.runden>=1e5&&d.runden<=5e6&&d.salz&&d.iv&&d.daten;window.packeSicherung=packe;
// Eine Sicherung aus der Dropbox mit Kennwort: weiter wie mit einer Datei
window.sicherungZu=d=>{if(!SGUT(d))return false;SI={...LEER(),datei:d};optionen();$('sich')?.scrollIntoView({block:'center'});$('sipw')?.focus();return true};
let DKETTE=Promise.resolve();const alleDaten=()=>DKETTE=DKETTE.catch(()=>{}).then(()=>new Promise((g,s)=>{const u=setTimeout(()=>s(Error('Die Daten ließen sich nicht lesen.')),20000);SIG=v=>{clearTimeout(u);g(v)};post.push({art:'sichern'})}));
async function sichere2(){
  if(SI.laeuft)return;if(SI.pw.length<8){SI.fehler='Das Kennwort braucht mindestens 8 Zeichen.';optionen();return}
  SI.laeuft=true;SI.fehler='';optionen();
  try{const j=await alleDaten();if(!SI.mit){delete j.konto;delete j.dropbox}const t=await packe(j,await neuerSchluessel(SI.pw));SI.fertig=new File([t],`${SART} ${isoTag(new Date())}.json`,{type:'application/json'})}catch(e){SI.fehler=e.message}
  SI.laeuft=false;if(SI.fertig)await gibSicherung();else optionen();
}
async function gibSicherung(){
  const f=SI.fertig,fertig=()=>{SI=LEER();optionen()};if(!f)return;
  if(GERAET!=='Gerät'&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});fertig();return}catch(e){if(e.name==='AbortError'||e.name==='NotAllowedError'){optionen();return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);fertig();melde('Die Sicherung liegt jetzt bei deinen Downloads.');
}
async function waehleSicherung(f){
  try{const d=JSON.parse(await f.text());if(!SGUT(d))throw 0;SI={...LEER(),datei:d}}catch(e){SI={...LEER(),fehler:'Das ist keine Sicherung von GPX-Finish.'}}
  optionen();$('sich')?.scrollIntoView({block:'nearest'});
}
async function spieleZurueck(){
  if(SI.laeuft||!SI.datei)return;SI.laeuft=true;SI.fehler='';optionen();
  try{const[j,k]=await entpackeS(SI.datei,SI.pw);SI=LEER();post.push({art:'zurueckspielen',daten:j,schluessel:k})}catch(e){SI.laeuft=false;SI.fehler=e.message}optionen();
}
window.sichFertig=n=>melde(n<0?'Das Wiederherstellen hat nicht geklappt. Ist noch Platz frei?':`Wiederhergestellt: Optionen und ${n} Strecke${n===1?'':'n'} mit deinen Checkpoints.`);
const zugKasten=(k,an)=>`<button class="ae zug" data-tu="${k}" role="checkbox" aria-checked="${an}"><i></i><span><b>Zugänge mitsichern</b><small>COROS und Dropbox. Dann musst du dich nicht neu anmelden.</small></span></button>`;
const sichHtml=()=>{const f=SI.fehler?`<p class="fehler" role="alert">${esc(SI.fehler)}</p>`:'',pw=t=>`<label class="pw" for="sipw">${t}</label><div class="pwz"><input id="sipw" type="${SI.zeig?'text':'password'}" value="${esc(SI.pw)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button data-tu="sizeig">${SI.zeig?'Verbergen':'Zeigen'}</button></div>`;
  if(SI.datei)return`<div class="block" id="sich"><h2>Wiederherstellen</h2><div class="sdatei"><b>${SART}</b><small>vom ${new Date(SI.datei.zeit).toLocaleString('de-DE',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})} Uhr</small></div>${f}${pw('Kennwort')}<p class="hin">Ersetzt ${SI.datei.ohneCoros?'die Optionen auf diesem Gerät, dein COROS-Zugang bleibt':'Optionen und COROS-Zugang auf diesem Gerät'}.${!DB.an?' Ist der Zugang zu Dropbox dabei, wird sie wieder verbunden.':''} Checkpoints kommen dazu, bei gleichen Strecken gilt die Sicherung.</p><button class="knopf" data-tu="sizurueck" ${SI.laeuft?'disabled':''}>${SI.laeuft?'Wird geöffnet …':'Jetzt wiederherstellen'}</button><button class="knopf rand" data-tu="siab">Abbrechen</button></div>`;
  return`<div class="block" id="sich"><h2>Datensicherung</h2><p>Speichert alles in einer Datei: Optionen, Räder, Gepäck, deine Checkpoints mit Infos, geteilte Touren und dein Tempo.</p>${f}${SI.fertig?'<button class="knopf" data-tu="siteilen">Fertige Sicherung weitergeben</button><button class="knopf rand" data-tu="siab">Verwerfen</button>':`${pw('Kennwort für die Datei')}<p class="hin">Damit ist die Datei verschlüsselt. Merk es dir gut, ohne Kennwort lässt sie sich nicht öffnen.</p>${zugKasten('simit',SI.mit)}<button class="knopf" data-tu="sisichern" ${SI.laeuft?'disabled':''}>${SI.laeuft?'Wird verschlüsselt …':'Sicherung speichern'}</button><label class="knopf rand" for="sidatei">Sicherung wiederherstellen</label>`}<p class="hin">Offline-Karten sind nicht dabei. Die lädst du auf dem neuen Gerät neu.</p></div>`};
addEventListener('input',e=>{if(e.target.id==='sipw')SI.pw=e.target.value;if(e.target.id==='dkpw'){DK.pw=e.target.value;DK.fehler='';const r=$('dkregel');if(r)r.innerHTML=dkRegeln()}});
// ---------------------------------------------------------------- Dropbox, nur in der Web-App: sichert von selbst und teilt Touren als Link. Den Zugriff erledigt web.js
let DB={an:false,auto:true,zeit:0,laeuft:false,fehler:'',geteilt:null,wartet:false},DBU=0,DBL=false;
const dbPost=(tu,o={})=>post.push({art:'dropbox',tu,...o}),dbTag=t=>`${isoTag(new Date(t))===isoTag(new Date())?'heute':new Date(t).toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'})}, ${hhmm(new Date(t))} Uhr`;
window.dbx=o=>{const an=DB.an;Object.assign(DB,o);if(an&&!DB.an)DB.geteilt=null;if(!$('optionen').hidden)optRuhig()};
// Nach jeder Änderung, wenn vier Sekunden Ruhe ist
window.geaendert=()=>{if(!DB.an)return;dbPost('offen');if(DB.auto===false)return;clearTimeout(DBU);DBU=setTimeout(()=>dbPost('sichern'),4000)};
window.dbxEnde=pfad=>{for(const r of Object.values(TEILE))if(r.art==='von'&&r.pfad===pfad){if(r.os)wfRaus('e'+r.sid,{os:r.os});teilRaus(r.sid)}if(!$('start').hidden)zeigeStart()};
window.dbxZurueck=von=>{if(!S)zeigeStart();if(von==='zurueck'&&S?.mit){if(DB.an)gibZurueck(true);else frageZurueck();if(DB.fehler)melde(DB.fehler);return}if(von==='senden'&&S){A={art:'senden'};if(DB.an){$('start').hidden=true;alles();return}}zeigeOptionen(von);RT='allg';OAUF.add('dropbox');optionen();$('dropbox')?.scrollIntoView()};
// Der Link ist fertig: Teilen und Kopieren brauchen einen eigenen Tipp, sonst erlaubt der Browser es nicht
// ---- Kennwort für die Sicherung in der Dropbox. Aus ihm entsteht ein Schlüssel, der nur auf diesem Gerät liegt
const DKL=()=>({auf:false,pw:'',zeig:false,mit:true,laeuft:false,fehler:''}),dkPruef=t=>[['Mindestens 6 Zeichen',[...t].length>=6],['Groß- und Kleinbuchstaben',/\p{Lu}/u.test(t)&&/\p{Ll}/u.test(t)],['Zahlen',/\d/.test(t)]],dkRegeln=()=>[...dkPruef(DK.pw),['Besser: 10 Zeichen oder mehr',[...DK.pw].length>=10]].map(([t,j])=>`<li${j?' class="rok"':''}>${t}</li>`).join('');let DK=DKL();
const dkHtml=()=>`<div class="schutz"><div class="schloss"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2.500"/></svg><span>${DK.auf?'<b>Kennwort für die Sicherung</b><small>Merk es dir gut. Ohne Kennwort lässt sich die Sicherung nicht öffnen.</small>':DB.kw?'<b>Mit Kennwort geschützt</b><small>Auf einem neuen Gerät fragt die App danach.</small>':'<b>Kennwort für die Sicherung</b><small>Verschlüsselt die Datei in der Dropbox. Dann können auch deine Zugänge dabei sein.</small>'}</span></div>${DK.auf?`${DK.fehler?`<p class="fehler" role="alert">${esc(DK.fehler)}</p>`:''}<div class="pwz"><input id="dkpw" type="${DK.zeig?'text':'password'}" value="${esc(DK.pw)}" aria-label="Kennwort für die Sicherung" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button data-tu="dkzeig">${DK.zeig?'Verbergen':'Zeigen'}</button></div><ul class="regel" id="dkregel">${dkRegeln()}</ul>${zugKasten('dkmit',DK.mit)}<button class="knopf" data-tu="dkspeichern" ${DK.laeuft?'disabled':''}>${DK.laeuft?'Wird eingerichtet …':'Kennwort speichern'}</button><button class="knopf rand" data-tu="dkzu">Abbrechen</button>${DB.kw?'<button class="plus" data-tu="dkweg">Kennwort entfernen</button>':''}`:`${DB.kw?zugKasten('dkmit',DB.mit):''}<button class="knopf rand" data-tu="dkauf">${DB.kw?'Kennwort ändern':'Kennwort festlegen'}</button>`}</div>`;
Object.assign(tu,{dkauf:()=>{DK={...DKL(),auf:true,mit:!DB.kw||DB.mit!==false};optionen();$('dkpw')?.focus()},dkzu:()=>{DK=DKL();optionen()},dkzeig:()=>{DK.zeig=!DK.zeig;optionen()},
  dkmit:()=>{if(DK.auf){DK.mit=!DK.mit;optionen();return}DB.mit=!DB.mit;dbPost('mit',{wert:DB.mit});optionen()},
  dkspeichern:async()=>{if(DK.laeuft)return;const f=dkPruef(DK.pw).filter(x=>!x[1]);if(f.length){DK.fehler='Dem Kennwort fehlt noch: '+f.map(x=>x[0]).join(', ')+'.';optionen();return}
    DK.laeuft=true;DK.fehler='';optionen();try{const k=await neuerSchluessel(DK.pw);dbPost('schutz',{schluessel:k,mit:DK.mit});DB.kw=true;DB.mit=DK.mit;DK=DKL();melde('Die Sicherung ist jetzt mit deinem Kennwort geschützt.')}catch(e){DK.laeuft=false;DK.fehler=e.message}optionen()},
  dkweg:()=>frage('Kennwort entfernen?','<p>Die Sicherung in der Dropbox ist dann nicht mehr verschlüsselt. Deine Zugänge sind nicht mehr dabei.</p>',[['Entfernen',()=>{frageZu();DK=DKL();DB.kw=false;dbPost('schutz',{schluessel:null});optionen()}],['Behalten',frageZu]])});
// Touren ohne Dropbox liegen beim Vermittler: r.vs ist das Geheimnis des Absenders, r.bis der Tag, bis zu dem der Link gilt
const WKM=350,teilGeht=r=>DB.an&&!r?.vs||!!r?.vs;window.teilVs=pfad=>Object.values(TEILE).find(r=>r.vs&&r.pfad===pfad)?.vs||'';window.teilBis=(sid,bis)=>{if(TEILE[sid]&&bis){TEILE[sid].bis=bis;merkeTeile()}};
let WREST=null;window.wolkeRest=n=>{WREST=n;const e=$('wrest');if(e)e.innerHTML=wrestText()};const wrestText=()=>`Bis ${WKM} km und 5 neue Touren am Tag.${WREST===null?'':WREST?` Heute noch&nbsp;${WREST}.`:' Für heute sind sie aufgebraucht.'}`;
const zuDropbox=()=>{frageZu();VON='senden';tu.dbverbinden()};
function ohneDropbox(tun,knopf){
  if(T()>WKM*1000){frage('Zu lang ohne Dropbox',`<p style="margin-top:10px">Ohne Dropbox gehen Touren bis ${WKM} km. Diese hat <b>${nf0.format(T()/1000)} km</b>.</p><p style="margin-top:10px">Mit Dropbox kannst du sie teilen, dort gibt es diese Grenze nicht.</p>`,[['Mit Dropbox verbinden',zuDropbox],['Als Datei verschicken',()=>{frageZu();gibDatei(paket())}],['Abbrechen',frageZu]]);return}
  WREST=null;post.push({art:'wolke',tu:'rest'});
  frage('Ohne Dropbox teilen?',`<p style="margin-top:10px">Die Tour liegt dann verschlüsselt bei Cloudflare. <b>Nach 365 Tagen wird sie gelöscht</b>, jede Änderung verlängert die Zeit wieder.</p><p style="margin-top:10px">Mit Dropbox bleibt sie, bis du das Teilen beendest.</p><p class="hin" id="wrest">${wrestText()}</p>`,[[knopf,()=>{frageZu();mitNamen(tun,knopf)}],['Mit Dropbox verbinden',zuDropbox],['Abbrechen',frageZu]]);
}
const linkText=n=>`Er öffnet „${esc(n)}“ im Browser, ohne Anmeldung. Jeder mit dem Link kann die Tour sehen und dir Änderungen vorschlagen.`;
window.dbxLink=o=>{const datei=DBL==='datei';DBL=false;if(o.sid&&!o.fehler&&S){TEILE[o.sid]={...NEUT[o.sid],art:'von',sid:o.sid,id:S.id,name:S.name,km:Math.round(T()/100)/10,t:Date.now(),link:o.link,url:o.url,pfad:o.pfad,sig:o.sig,rev:o.rev||0,stand:cpStand(),partner:[],wg:[],...(o.vs?{vs:o.vs,bis:o.bis}:{})};merkeTeile()}
  if(A.art==='senden')blatt();if(datei&&S&&!S.mit){if(o.fehler)frage('Ohne Meldung teilen?',`<p>${esc(o.fehler)} Die Datei geht auch so hinaus, meldet dann aber keine Änderungen.</p>`,[['So teilen',()=>{frageZu();gibDatei(paket())}],['Abbrechen',frageZu]]);else dateiFertig();return}if(o.fehler){melde(o.fehler);return}
  linkFenster(o.alt?'Link zur Tour':'Der Link ist fertig',linkText(o.name),o.link,o.name,true)};
window.dbxSicherungen=L=>{if(!L.length){melde('In deiner Dropbox liegt noch keine Sicherung.');return}
  frage('Welche Sicherung laden?','<p>Ersetzt die Optionen auf diesem Gerät. Checkpoints kommen dazu, bei gleichen Strecken gilt die Sicherung. COROS bleibt verbunden.</p>',[...L.slice(0,5).map(s=>[`${esc(s.geraet)}, ${dbTag(s.t)}`,()=>{frageZu();dbPost('lade',{pfad:s.pfad})}]),['Abbrechen',frageZu]])};
Object.assign(tu,{dbverbinden:()=>{DB.wartet=true;DB.fehler='';optRuhig();dbPost('verbinden',{von:VON})},dbauto:()=>{DB.auto=DB.auto===false;dbPost('auto',{wert:DB.auto});if(DB.auto)dbPost('sichern');optRuhig()},dbsichern:()=>dbPost('sichern'),dbladen:()=>dbPost('sicherungen'),
  dbtrennen:()=>frage('Dropbox trennen?','<p>Die App sichert dann nicht mehr. Deine Sicherungen und geteilte Links bleiben in der Dropbox.'+(DB.kw?' Hast du mit der Sicherung ein weiteres Gerät eingerichtet, kann es dort auch getrennt sein.':'')+'</p>',[['Trennen',()=>{frageZu();DB={an:false,auto:true,zeit:0,fehler:'',geteilt:null};dbPost('trennen');optionen()}],['Behalten',frageZu]]),
  dblink:()=>{const eig=eigenerTeil();if(!teilGeht(eig)){if(DBL)return;if(eig||!window.__bote){VON='senden';zeigeOptionen('senden');$('dropbox')?.scrollIntoView();return}
    ohneDropbox(()=>{DBL=true;post.push({art:'wolke',tu:'teile',...neuTeil()})},'Link erstellen');return}if(DBL)return;mitNamen(()=>{const da=eigenerTeil();if(da){veroeffentliche();dbxLink({name:da.name,link:da.link,alt:true});return}DBL=true;dbPost('teile',neuTeil())},'Link erstellen')},
  dbzeig:i=>{const g=DB.geteilt?.[i];if(g)dbxLink({name:g.name,link:g.link,alt:true})},
  dbende:i=>{const g=DB.geteilt?.[i];if(g)frage(`„${esc(g.name)}“ nicht mehr teilen?`,'<p>Der Link öffnet dann nichts mehr, und verschickte Dateien melden keine Änderungen mehr. Alle Antworten und Standorte werden gelöscht. Wer die Tour schon übernommen hat, behält sie.</p>',[['Teilen beenden',()=>{frageZu();dbPost('ende',{url:g.url,pfad:g.pfad})}],['Weiter teilen',frageZu]])}});
// ---------------------------------------------------------------- Gemeinsam an einer Tour: nur in der Web-App
// Wer teilt, hat die Tour in seiner Dropbox (art 'von'). Wer den Link öffnet (art 'mit'), sieht den neuesten Stand und dazu seine eigenen Änderungen (ops).
// Die gibt er als Link zurück oder legt sie in seine eigene Dropbox (kanal). Übernommen wird nur, was der Besitzer anhakt.
// Die geteilte Datei bleibt eine normale GPX, am Ende steht ein Kommentar mit Kennungen und Lage der Checkpoints
let TEILE={},TEILU=0,TEILT=0,FERTIGR=null;
const zufallsId=(n=8)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b&31]).join(''),istId=s=>typeof s==='string'&&/^[a-z0-9]{4,12}$/.test(s),kurzT=(s,n=60)=>typeof s==='string'?s.slice(0,n):'',zahlOk=(...L)=>L.every(v=>typeof v==='number'&&Number.isFinite(v));
const merkeTeile=()=>{post.push({art:'teile',wert:JSON.parse(JSON.stringify(TEILE))});zeigeZahl();abgleichPlan()},eigenerTeil=()=>S&&!S.mit?Object.values(TEILE).find(r=>r.art==='von'&&r.id===S.id):null,meinTeil=()=>S?.mit?TEILE[S.mit.sid]:null;
const meta64=o=>b64(new TextEncoder().encode(JSON.stringify(o))),lies64=t=>JSON.parse(new TextDecoder().decode(ub64(t)));
const kennzeichne=()=>{let n=0;const da=new Set();for(const c of S.cps){if(!istId(c.i)||da.has(c.i)){c.i=zufallsId();n++}da.add(c.i)}return n};
// Zeichen, Vorhandenes und Infos eines Checkpoints, geprüft und ohne Leeres
const infGut=(t,n=500)=>typeof t==='string'?t.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f]/g,' ').slice(0,n):'';
const zus=c=>{const o={},g={};if(c&&(c.k===''||Object.hasOwn(WORT,c.k??'-')))o.k=c.k;for(const a of'abcdehklmrstvwz')if(c?.g?.[a]===0||c?.g?.[a]===1)g[a]=c.g[a];if(Object.keys(g).length)o.g=g;const t=infGut(c?.inf).trim();if(t)o.inf=t;return o},zusJ=c=>{const o=zus(c);return Object.keys(o).length?JSON.stringify(o):''};
const cpKurz=c=>{const p=Core.at(S.points,c.d);return{i:c.i,name:c.name||'',d:Math.round(c.d*10)/10,lat:+p.lat.toFixed(6),lon:+p.lon.toFixed(6),...(c.sym?{sym:c.sym}:{}),...zus(c)}};
const cpGut=c=>c&&istId(c.i)&&zahlOk(c.d,c.lat,c.lon)&&Math.abs(c.lat)<=90&&Math.abs(c.lon)<=180?{i:c.i,name:kurzT(c.name),d:c.d,lat:c.lat,lon:c.lon,...(c.sym?{sym:kurzT(c.sym,40)}:{}),...zus(c)}:null;
function metaAus(text){
  const m=text.match(/<!--gpx-finish:([A-Za-z0-9+/=]+)-->\s*$/);if(!m)return null;
  try{const j=lies64(m[1]);if(j.v!==1||!istId(j.sid)||!Array.isArray(j.cps))return null;return{sid:j.sid,name:kurzT(j.name,90)||'Tour',rev:+j.rev||0,cps:j.cps.slice(0,500).map(cpGut).filter(Boolean),bekannt:Array.isArray(j.bekannt)?j.bekannt.filter(istId):[],melde:adrGut(j.melde),von:kurzT(j.von,30).trim(),wf:typeof j.wf==='string'&&/^[\w-]{22}$/.test(j.wf)?j.wf:'',fertig:Object.fromEntries(Object.entries(j.fertig||{}).filter(([k,v])=>istId(k)&&zahlOk(v)))}}catch(e){return null}
}
// Absender und Schlüssel für „Wer fährt mit?“. OPT.vn: 1 mit Namen, 0 ohne, sonst noch nicht gefragt
const vonName=()=>OPT.vn===1?kurzT(OPT.name,30).trim():'';let NEUG=null;const NEUT={},gehHol=()=>window.geheimPaar?.().then(p=>{NEUG=p}).catch(()=>{}),mitWf=r=>{if(!r.wf&&NEUG&&window.__bote){Object.assign(r,NEUG);NEUG=null;gehHol()}return r};
function mitNamen(tun,knopf){
  if(OPT.vn===1||OPT.vn===0)return tun();
  frage('Von wem kommt die Tour?',`${NAMFELD()}<p style="margin-top:12px">Alle, die die Tour öffnen, sehen ihn. Die App fragt nur dieses Mal, ändern kannst du ihn in den Optionen.</p>`,[[knopf,()=>{const v=kurzT($('frn').value.trim(),30);if(!v){$('frn').focus();return}OPT.name=v;OPT.vn=1;sichere();frageZu();tun()}],['Ohne Namen teilen',()=>{OPT.vn=0;sichere();frageZu();tun()}],['Abbrechen',frageZu]]);if(!OPT.name)$('frn').focus();
}
// Was der Besitzer veröffentlicht. sig sagt, ob sich seit dem letzten Mal etwas geändert hat
function teilPaket(r){
  if(kennzeichne())stand();const rev=Date.now(),cps=S.cps.map(cpKurz),fertig=Object.fromEntries((r.partner||[]).filter(p=>p.t).map(p=>[p.pid,p.t])),bekannt=(r.partner||[]).filter(p=>p.kanal).map(p=>p.pid),q=paket();
  return{sig:JSON.stringify([cps,Math.round(T()),S.finish,fertig,bekannt,OPT.km,...(r.wf?[r.wf,vonName()]:[])]),gpx:q.gpx.trimEnd()+`\n<!--gpx-finish:${meta64({v:1,sid:r.sid,name:S.name,rev,cps,fertig,bekannt,...(MELD.L.length?{melde:MELD.L}:{}),...(vonName()?{von:vonName()}:{}),...(r.wf?{wf:r.wf}:{})})}-->\n`,name:q.name,rev}
}
const teilPlan=()=>{if(!S)return;clearTimeout(TEILU);if(S.mit?meinTeil()?.kanal&&!vorGeht(meinTeil()):eigenerTeil())TEILU=setTimeout(()=>{if(S?.mit)gibZurueck(false);else veroeffentliche()},4000)};
function veroeffentliche(){const r=eigenerTeil();if(!r||!teilGeht(r)||r.fremd)return;mitWf(r);const p=teilPaket(r);if(p.sig!==r.sig)dbPost('aktual',{sid:r.sid,pfad:r.pfad,gpx:p.gpx,sig:p.sig,rev:p.rev,basis:r.rev||0,cps:cpStand()})}
window.teilAktuell=(sid,sig,rev,cps)=>{const r=TEILE[sid];if(!r)return;r.sig=sig;r.rev=rev;r.fremd=false;merkeTeile();meldeStand(r,cps)};
// Auf einem anderen eigenen Gerät wurde weitergearbeitet: nichts überschreiben, sondern den neuen Stand anbieten
window.teilFremd=sid=>{const r=TEILE[sid];if(!r||r.fremd)return;r.fremd=true;merkeTeile();if(S&&S.id===r.id&&A.art==='tour')blatt()};
window.teilStand=()=>{if(S?.mit)melde('Der Absender hat die Tour inzwischen geändert. Das ist sein neuester Stand.')};
window.teilRev=(sid,rev)=>{const r=TEILE[sid];if(r&&!r.rev)r.rev=rev;return r?.rev||0};

// ---- Benachrichtigungen, nur in der Web-App. Jedes Gerät hat eine Adresse beim Push-Dienst seines Herstellers (adr).
// Die des Besitzers steht in der geteilten Datei, die der anderen kommt mit ihren Änderungen zurück. Verschlüsselt und verschickt wird in web.js
let MELD={an:false,L:[],laeuft:false,fehler:''},MUHR=0,LINKW=null,EWART=[],MAUF='',AUHR=0;
const meldeKann=()=>!window.__bote?'':'Notification'in window&&'PushManager'in window&&'serviceWorker'in navigator?'ja':/^iP/.test(GERAET)&&!alsApp()?'home':'nein';
const adrGut=L=>(Array.isArray(L)?L:[]).filter(a=>a&&typeof a.e==='string'&&a.e.length<1200&&/^https:\/\/([\w-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|services\.mozilla\.com|notify\.windows\.com)\//.test(a.e)&&/^[\w-]{80,90}$/.test(a.p)&&/^[\w-]{20,24}$/.test(a.a)&&/^[\w-]{40,44}$/.test(a.k)&&/^[\w-]{80,90}$/.test(a.v)).slice(0,4).map(({e,p,a,k,v})=>({e,p,a,k,v}));
const cpStand=()=>[...S.cps.map(cpKurz).map(c=>{const{i,name,lat,lon}=c,z=zusJ(c);return{i,name,lat,lon,...(z?{z}:{})}}),{i:'route',l:Math.round(T())+'/'+S.points.length}];
const unterschied=(A,B)=>[...B.flatMap(c=>{const a=A.find(x=>x.i===c.i);if(c.i==='route')return a&&a.l!==c.l?[{t:'str'}]:[];return!a?[{t:'neu',name:c.name}]:a.name!==c.name?[{t:'mod',name:c.name}]:Core.hav(a,c)>30?[{t:'mod',ort:true,name:c.name}]:(a.z||'')!==(c.z||'')?[{t:'mod',info:true,name:c.name}]:[]}),...A.filter(a=>a.i!=='route'&&!B.some(c=>c.i===a.i)).map(a=>({t:'weg',name:a.name}))];
const kurzOps=L=>L.slice(0,3).map(o=>o.t==='str'?`${o.um?`Strecke km ${Math.round(o.um.von/1e3)} bis ${Math.round(o.um.bis/1e3)}`:'Strecke'} geändert`:`${kurzT(o.name,40)||'Checkpoint'} ${o.t==='neu'?'neu':o.t==='weg'?'gelöscht':o.ort?'verschoben':o.info?'mit neuen Infos':'umbenannt'}`).join(', ')+(L.length>3?` und ${L.length-3} weitere`:'');
const meldeAn=r=>r.art==='von'?[...new Map((r.partner||[]).flatMap(p=>p.melde||[]).map(a=>[a.e,a])).values()]:r.melde||[],meldeGeht=r=>!!window.__bote&&meldeAn(r).length>0;
// Mehrere Änderungen kommen gesammelt: nach zwei Minuten Ruhe oder beim Verlassen der App
function meldePlan(r,was,gleich){r.melden=was;merkeTeile();if(gleich)return meldeRaus(r.sid);post.push({art:'melden',tu:'bereit',sid:r.sid,an:meldeAn(r),was});clearTimeout(MUHR);MUHR=setTimeout(()=>meldeRaus(),120000)}
function meldeRaus(nur){for(const r of Object.values(TEILE))if(r.melden&&(!nur||r.sid===nur)){if(meldeGeht(r))post.push({art:'melden',tu:'sende',sid:r.sid,an:meldeAn(r),was:r.melden});else{if(r.melden.art==='dabei')delete r.dabei;delete r.melden}}}
// Wer eine geteilte Tour hat, meldet sich von selbst beim Absender an, je Gerät einmal. dabei: die Adresse, die er zuletzt bekommen hat, stumm: hier ausgeschaltet
const VERS=new Set(),adrKurz=()=>eigAdr()?.e.slice(-24)||'';
function meldeAb(r,art){OPT.pid=istId(OPT.pid)?OPT.pid:zufallsId();sichere();const name=kurzT(OPT.name,30)||'Jemand';r.dabei=art==='raus'?'':adrKurz();
  meldePlan(r,{v:1,art,sid:r.sid,pid:OPT.pid,name,tour:kurzT(r.name,60),n:0,kurz:'',t:Date.now(),paket:{v:1,sid:r.sid,pid:OPT.pid,name,t:0,ops:[],...(art==='raus'?{raus:true}:{melde:[eigAdr()]})}},true)}
function meldeAuto(){if(!eigAdr()||!window.__bote)return;let n=0;for(const r of Object.values(TEILE)){if(r.art!=='mit'||r.stumm||r.melden||!r.melde?.length||r.dabei===adrKurz()||VERS.has(r.sid))continue;if(++n>8)break;VERS.add(r.sid);meldeAb(r,'dabei')}}
const GLOCKE='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15Z"/><path d="M10 21.500h4"/></svg>',schalt=(tu,an,text,bild='')=>`<button class="schalt" data-tu="${tu}" role="switch" aria-checked="${!!an}">${bild}<span>${text}</span><i></i></button>`;
function meldeRueck(r,p,hand,gleich){if(hand)LINKW={sid:r.sid,p};if(MELD.an&&!r.stumm)r.dabei=adrKurz();meldePlan(r,{v:1,art:'rueck',sid:r.sid,pid:p.pid,name:p.name,tour:kurzT(r.name,60),n:p.ops.length,kurz:kurzOps(p.ops),t:p.t,paket:p},hand||gleich)}
function meldeStand(r,cps){if(!Array.isArray(cps))return;const alt=r.stand;if(!alt){r.stand=cps;merkeTeile();return}const L=unterschied(alt,cps);if(!L.length){if(r.melden){delete r.melden;post.push({art:'melden',tu:'doch nicht',sid:r.sid});merkeTeile()}return}
  if(!meldeGeht(r)){r.stand=cps;merkeTeile();return}r.standNeu=cps;meldePlan(r,{v:1,art:'neu',sid:r.sid,tour:kurzT(r.name,60),n:L.length,kurz:kurzOps(L),t:Date.now()})}
window.gemeldet=o=>{
  const r=TEILE[o.sid],w=LINKW?.sid===o.sid&&(!o.t||LINKW.p.t===o.t)?LINKW:null;if(w)LINKW=null;if(!r)return;const was=r.melden?.art,mein=!o.t||r.melden?.t===o.t;const gut=o.codes?.some(c=>c>=200&&c<300),tot=new Set((o.e||[]).filter((e,i)=>o.codes?.[i]===404||o.codes?.[i]===410));
  if(tot.size){const raus=L=>(L||[]).filter(a=>!tot.has(a.e));if(r.art==='von')for(const p of r.partner||[])p.melde=raus(p.melde);else r.melde=raus(r.melde)}
  if(!mein){merkeTeile();return}if(!gut&&o.codes&&!o.netz&&was==='dabei')delete r.dabei;
  if(gut||o.codes&&!o.netz){delete r.melden;if(r.standNeu){r.stand=r.standNeu;delete r.standNeu}if(gut&&r.art==='mit'&&was==='rueck')r.gemeldet=true}merkeTeile();
  if(w){if(gut&&o.paket)melde('Zurückgegeben. Der Absender bekommt eine Meldung.');else if(r.bekannt&&r.kanal)melde('Zurückgegeben.');else zeigeRueckLink(w.p,w.p.kanal||'')}if(S&&A.art==='tour'&&document.activeElement?.tagName!=='INPUT')blatt()};
window.meldung=o=>{const auf=o.dann;delete o.dann;Object.assign(MELD,{laeuft:false,fehler:''},o);MELD.L=adrGut(MELD.L);if(!$('optionen').hidden)optRuhig();if(o.text)melde(o.text);else if(o.fehler&&$('optionen').hidden)melde(o.fehler);if(o.an)VERS.clear();if(auf==='bescheid'&&MELD.an)melde(BESCHEID);meldeAuto();if(S?.mit&&A.art==='tour'&&('an'in o||o.fehler)&&document.activeElement?.tagName!=='INPUT')blatt()};
// Von selbst an: Der Browser verlangt einen Tipp und fragt dann einmal um Erlaubnis. Gefragt wird in der abgelegten App oder sobald es geteilte Touren gibt. Wer ausschaltet, wird nicht wieder gefragt
addEventListener('click',e=>{if(MELD.an||MELD.aus||MELD.laeuft||MELD.gefragt||meldeKann()!=='ja'||Notification.permission==='denied'||!alsApp()&&!Object.keys(TEILE).length||e.target.closest?.('#frage,label,[data-tu=melden],[data-tu=meldeprobe],[data-tu=mitbescheid],[data-tu=mitglocke],[data-tu=teilen],[data-tu=ablage],[data-tu=installiere],[data-tu=dbverbinden],[data-tu=verbinden],[data-tu=optionen]'))return;MELD.gefragt=true;post.push({art:'melden',tu:'an',still:true})},true);
// Was der Dienst im Hintergrund empfangen hat
window.eingang=L=>{for(const j of L){const r=TEILE[j.sid];if(!r){if(!EWART.includes(j))EWART.push(j);continue}if(r.art==='von'&&j.paket)nimmRueck(r,j.paket,j.t);else if(r.art==='mit'&&j.art==='neu'&&j.t>(S?.mit?.sid===r.sid?S.mit.rev:0))r.neuerStand=true}
  EWART=EWART.slice(-20);if(EWART.length&&DB.an)dbPost('abgleich');merkeTeile();if(S&&A.art==='tour'&&document.activeElement?.tagName!=='INPUT')blatt();if(!$('start').hidden&&$('bereiche'))zeigeBereiche();teilPruefe(true)};
window.meldungAuf=sid=>{
  const r=TEILE[sid];if(!r){if(DB.an&&istId(sid)){MAUF=sid;dbPost('abgleich')}else melde('Diese Tour liegt nicht auf diesem Gerät. Verbinde hier deine Dropbox, dann erscheint sie.');return}
  const i=(r.partner||[]).findIndex(p=>p.neu&&p.neu.t>Math.max(p.t||0,p.gesehen||0)&&p.neu.ops.length);
  if(S&&(r.art==='von'?S.id===r.id&&!r.fremd:S.mit?.sid===sid&&!r.neuerStand)){for(const k of['start','liste','optionen','zeiten','verlauf'])$(k).hidden=true;A={art:'tour'};alles();if(i>=0)zeigeRueck(i);return}
  if(i>=0){r.zeig=r.partner[i].pid;merkeTeile()}KST.holt=sid;post.push({art:'teil',tu:'oeffne',sid,link:r.art==='mit'?r.link:''})};
// Zahl am Symbol: Touren mit etwas Neuem, das noch nicht angesehen ist
let NEUE=new Set();const neuesIn=r=>r.art==='mit'?!!r.neuerStand:(r.partner||[]).some(p=>p.neu&&p.neu.t>Math.max(p.t||0,p.gesehen||0)&&p.neu.ops.length);
const zeigeZahl=()=>{const n=Object.values(TEILE).filter(neuesIn).length;try{(n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.())?.catch?.(()=>{})}catch(e){}const N=new Set(Object.values(TEILE).filter(neuesIn).map(r=>r.sid));for(const sid of NEUE)if(!N.has(sid))post.push({art:'melden',tu:'gesehen',sid});NEUE=N};
// ---- Eigene Geräte: Geteilte Touren, Partner und Adressen liegen in einer Datei der eigenen Dropbox (Teilen.json) und gelten für alle Geräte
const partnerGut=p=>p&&istId(p.pid)?{pid:p.pid,name:kurzT(p.name,30)||'Jemand',t:+p.t||0,...(p.gesehen?{gesehen:+p.gesehen||0}:{}),...(Array.isArray(p.abgelehnt)&&p.abgelehnt.length?{abgelehnt:p.abgelehnt.filter(s=>typeof s==='string').slice(-200)}:{}),...(typeof p.kanal==='string'&&p.kanal.length<400?{kanal:p.kanal}:{}),...(adrGut(p.melde).length?{melde:adrGut(p.melde)}:{}),...(p.raus?{raus:+p.raus||0}:{}),...(p.neu?{neu:{t:+p.neu.t||0,ops:opsGut(p.neu.ops)}}:{})}:null;
let ABALT='';const abInhalt=()=>JSON.stringify([Object.values(TEILE).map(r=>r.art==='von'?[r.sid,r.pfad,(r.partner||[]).map(partnerGut),r.os]:[r.sid,r.link,r.ws]),OPT.tweg]);
const abgleichPlan=()=>{if(!DB.an||abInhalt()===ABALT)return;clearTimeout(AUHR);AUHR=setTimeout(()=>dbPost('abgleich'),5000)};
window.teilMisch=(j,geraete)=>{
  const W={...Object(j.weg),...OPT.tweg};let neu=false;for(const sid in W)if(TEILE[sid]?.art==='mit'&&TEILE[sid].wieder>=W[sid])delete W[sid]; // hier wieder geöffnet
  for(const sid in W)if(TEILE[sid]?.art==='von'){delete TEILE[sid];neu=true}
  for(const[sid,b]of Object.entries(Object(j.von))){if(!istId(sid)||W[sid]||!b||typeof b.pfad!=='string')continue;const P=(Array.isArray(b.partner)?b.partner:[]).slice(0,30).map(partnerGut).filter(Boolean),r=TEILE[sid];
    if(!r){TEILE[sid]={art:'von',sid,name:kurzT(b.name,90)||'Tour',km:+b.km||0,t:+b.t||0,link:b.link,url:b.url,pfad:b.pfad,...(typeof b.vs==='string'&&/^[\w-]{22}$/.test(b.vs)?{vs:b.vs,bis:+b.bis||0}:{}),partner:P};neu=true;continue}if(r.art!=='von')continue;r.partner=r.partner||[];
    for(const q of P){const p=r.partner.find(x=>x.pid===q.pid);if(!p){r.partner.push(q);neu=true;continue}if((q.raus||0)>Math.max(p.raus||0,p.mt||0)){p.raus=q.raus;p.melde=q.melde||[];neu=true}if((q.raus||0)<(p.raus||0))delete q.melde;if(q.t>(p.t||0)||(q.gesehen||0)>(p.gesehen||0)||(q.neu?.t||0)>(p.neu?.t||0)||q.kanal&&!p.kanal||q.melde&&!p.melde?.length){neu=true;p.t=Math.max(p.t||0,q.t);p.gesehen=Math.max(p.gesehen||0,q.gesehen||0);if((q.neu?.t||0)>(p.neu?.t||0))p.neu=q.neu;p.kanal=p.kanal||q.kanal;if(!p.melde?.length)p.melde=q.melde}}}
  for(const[sid,b]of Object.entries(Object(j.mit)))if(istId(sid)&&!TEILE[sid]&&!W[sid]&&typeof b?.link==='string'){TEILE[sid]={art:'mit',sid,name:kurzT(b.name,90)||'Tour',km:+b.km||0,t:+b.t||0,link:b.link,ops:[]};neu=true}
  for(const[sid,b]of Object.entries({...Object(j.von),...Object(j.mit)})){const r=TEILE[sid],k=r?.art==='von'?['os','wf','ws']:['ws'];if(r&&b&&!r[k[0]]&&k.every(x=>typeof b[x]==='string'&&/^[\w-]{22}$/.test(b[x]))){for(const x of k)r[x]=b[x];neu=true}}
  ABALT=abInhalt();if(neu){merkeTeile();if($('optionen').hidden&&!$('start').hidden)zeigeStart()}const R=Object.values(TEILE);
  if(EWART.length){const L=EWART;EWART=[];const da=L.filter(o=>TEILE[o.sid]);if(da.length)window.eingang(da)}if(MAUF){const sid=MAUF;MAUF='';if(TEILE[sid])setTimeout(()=>window.meldungAuf(sid));else melde('Diese Tour gibt es nicht mehr.')}
  return{v:1,geraete,weg:W,von:Object.fromEntries(R.filter(r=>r.art==='von').map(r=>[r.sid,{name:r.name,km:r.km,t:r.t,link:r.link,url:r.url,pfad:r.pfad,...(r.os?{os:r.os,wf:r.wf,ws:r.ws}:{}),...(r.vs?{vs:r.vs,bis:r.bis}:{}),partner:(r.partner||[]).map(partnerGut).filter(Boolean)}])),mit:Object.fromEntries(R.filter(r=>r.art==='mit').map(r=>[r.sid,{name:r.name,km:r.km,t:r.t,link:r.link,...(r.ws?{ws:r.ws}:{})}]))}};
// Neue Adressen in eine schon geteilte Datei schreiben, ohne dass sie als neuer Stand gilt
window.teilAdressen=(text,L)=>{const m=text.match(/<!--gpx-finish:([A-Za-z0-9+/=]+)-->\s*$/);if(!m)return'';try{const j=lies64(m[1]);if(L.length)j.melde=L;else delete j.melde;return text.slice(0,m.index)+`<!--gpx-finish:${meta64(j)}-->\n`}catch(e){return''}};
window.teilPfad=sid=>TEILE[sid]?.art==='von'?TEILE[sid].pfad:'';window.meldeNach=()=>{meldeRaus();meldeAuto()};
window.teilMetaRev=text=>metaAus(text)?.rev||0;
window.teilEigen=j=>(!j.pid||j.pid===OPT.pid)&&!TEILE[j.sid]?.stumm;const BESCHEID='Du bekommst Bescheid, wenn sich die Tour ändert.';
Object.assign(tu,{
  melden:()=>{if(MELD.laeuft)return;MELD.laeuft=true;MELD.fehler='';post.push({art:'melden',tu:MELD.an?'aus':'an'});optRuhig()},
  fdat:()=>$('fdatei').click(),fweg:()=>frage('Geladene Fahrten löschen?','<p>Das gilt nur für die Fahrten aus Dateien. Die Dateien selbst bleiben.</p>',[['Löschen',()=>{frageZu();FA.L=FA.L.filter(r=>r.id[0]!=='d');if(!KST.an)OPT.eig=false;sichere();fSpeicher();optRuhig();fNeu()}],['Behalten',frageZu]]),
  recht:()=>zeigeRecht(),rechtzu:()=>{$('recht').hidden=true},
  eig:()=>{OPT.eig=!OPT.eig;sichere();FNR++;FZAHL=0;if(OPT.eig)fahrtenLos(!FA.stand);optRuhig();fNeu()},kgc:()=>{OPT.kgc=OPT.kgc===false;sichere();FNR++;optRuhig();fNeu()},fmon:(i,b)=>{OPT.fmon=+b.dataset.k;sichere();FNR++;optRuhig();fNeu();fahrtenLos()},
  dateimeld:()=>{OPT.dmeld=OPT.dmeld===false;sichere();blatt()},
  meldeprobe:()=>post.push({art:'melden',tu:'probe'}),
  eigneu:()=>{const r=eigenerTeil();if(r)post.push({art:'teil',tu:'oeffne',sid:r.sid,link:''})},
  mitglocke:()=>tu.mitbescheid(),mitbescheid:()=>{const r=meinTeil();if(!r||MELD.laeuft)return;if(!MELD.an){r.stumm=false;merkeTeile();MELD.laeuft=MELD.gefragt=true;post.push({art:'melden',tu:'an',dann:'bescheid'});return}
    r.stumm=!r.stumm;if(r.stumm){const war=r.dabei;r.dabei='';if(r.melden?.art==='rueck'){delete r.melden.paket.melde;r.melden.paket.raus=true}else if(war)meldeAb(r,'raus');else delete r.melden}else{r.dabei='';VERS.delete(r.sid);if(r.melden?.art==='raus')delete r.melden;meldeAuto()}
    merkeTeile();melde(r.stumm?'Zu dieser Tour kommt kein Bescheid mehr.':BESCHEID);blatt()}});
function meldeHtml(){
  const k=meldeKann();if(!k)return'';const f=MELD.fehler?`<p class="fehler" role="alert">${esc(MELD.fehler)}</p>`:'';
  if(k!=='ja')return fach('melden','Benachrichtigungen','nicht möglich',`<div class="block" id="melden"><p>${k==='home'?`Auf dem ${GERAET} geht das nur in der App auf dem Home-Bildschirm. Leg GPX-Finish dort ab und öffne es von da.`:'Dieser Browser kann keine Meldungen empfangen.'}</p></div>`);
  return`<button class="opt" data-tu="melden" role="switch" aria-checked="${MELD.an}" ${MELD.laeuft?'disabled':''}><span><b>Benachrichtigungen</b></span><i></i></button>${f&&`<div class="fb">${f}</div>`}${MELD.an?'<button class="fl" data-tu="meldeprobe">Probemeldung schicken</button>':''}`;
}

// ---- Änderungen beschreiben. Meter gelten auf der geteilten Strecke, ohne eigene Umwege
function basisMeter(d,P=S.points){
  const B=S.basisP;if(P===B)return d;let j=0,m=0;for(const p of P){if(p.d>d+.05)break;if(p.u)continue;for(let k=j;k<B.length;k++)if(B[k].lat===p.lat&&B[k].lon===p.lon){j=k;m=B[k].d+(d-p.d);break}}
  const n=P.find(p=>p.d>d);if(n?.u||P.some(p=>p.u&&Math.abs(p.d-d)<.05))m=B[j].d;return Math.max(0,Math.min(Core.total(B),m));
}
function umwegPaket(u){
  // Umwege zu Checkpoints gehen eigens zurück, ein geänderter Abschnitt also ohne sie
  let P=S.points;if(S.umwege[u]?.i)for(const k of Object.keys(S.umwege).map(Number).sort((x,y)=>y-x))if(k!==u&&!S.umwege[k].i)P=Core.ausbau(P,k,S.umwege[k].alt);
  const a=P.findIndex(p=>p.u===u);let z=a;if(a<0)return null;for(let i=a;i<P.length;i++)if(P[i].u===u)z=i;
  // Ein geänderter Abschnitt beginnt und endet genau dort, wo er die Route verlässt
  if(S.umwege[u]?.i&&z-a>1){const n=P[Math.min(P.length-1,z+1)];return{art:S.umwege[u].art==='durch'?'durch':'hin',von:Math.round(basisMeter(P[a].d,P)),bis:Math.round(basisMeter(n.d,P)-(n.d-P[z].d)),L:P.slice(a,z+1).map(o=>[+o.lat.toFixed(6),+o.lon.toFixed(6),Number.isFinite(o.ele)?Math.round(o.ele*10)/10:null])}}
  return{art:S.umwege[u]?.art==='durch'?'durch':'hin',von:Math.round(basisMeter(P[Math.max(0,a-1)].d,P)),bis:Math.round(basisMeter(P[Math.min(P.length-1,z+1)].d,P)),L:P.slice(Math.max(0,a-1),z+2).map(o=>[+o.lat.toFixed(6),+o.lon.toFixed(6),Number.isFinite(o.ele)?Math.round(o.ele*10)/10:null])};
}
function aenderungen(){
  kennzeichne();const B=S.mit.basis,L=[],AB1=abschnitte();
  for(const c of S.cps){const k=cpKurz(c),b=B.find(o=>o.i===c.i),d=b&&!c.u&&Core.hav(k,b)<=80&&AB1.some(o=>c.d>=o.a-1&&c.d<=o.b+1)?Math.round(b.d):Math.round(basisMeter(c.d));
    if(!b)L.push({t:'neu',...k,d,...(c.u&&S.umwege[c.u]?{um:umwegPaket(c.u)}:{})});else{const w=Math.abs(d-b.d)>30;const info=zusJ(k)!==zusJ(b);if(w||info||k.name!==b.name)L.push({t:'mod',...k,d,alt:b.name,ort:w,...(info?{info}:{}),da:Math.round(b.d)})}}
  for(const o of AB1){const um=umwegPaket(o.u);if(um)L.push({t:'str',i:o.i,name:o.name||'',d:um.von,mehr:Math.round(o.mehr),um})}
  for(const b of B)if(!S.cps.some(c=>c.i===b.i))L.push({t:'weg',i:b.i,name:b.name,d:Math.round(b.d)});return L;
}
const umGut=u=>u&&zahlOk(u.von,u.bis)&&Array.isArray(u.L)&&u.L.length>2&&u.L.length<20000&&u.L.every(q=>Array.isArray(q)&&zahlOk(q[0],q[1]))?{art:u.art==='durch'?'durch':'hin',von:u.von,bis:u.bis,L:u.L.map(q=>[q[0],q[1],zahlOk(q[2])?q[2]:null])}:null;
// Führt die Route schon über diesen Abschnitt?
let SDA={P:null,m:null};const strDa=o=>{if(SDA.P!==S.points)SDA={P:S.points,m:new Map()};if(!SDA.m.has(o.um)){const L=o.um.L,n=Math.max(1,Math.floor(L.length/40));SDA.m.set(o.um,L.every((q,i)=>i%n||Core.nahe(S.points,{lat:q[0],lon:q[1]}).off<=25))}return SDA.m.get(o.um)};
const opsGut=L=>(Array.isArray(L)?L:[]).slice(0,300).map(o=>{
  if(!o||!istId(o.i))return null;if(o.t==='weg')return{t:'weg',i:o.i,name:kurzT(o.name),d:+o.d||0};if(o.t==='str'){const um=umGut(o.um);return um?{t:'str',i:o.i,name:kurzT(o.name),d:um.von,mehr:+o.mehr||0,um}:null}const c=cpGut(o);if(!c)return null;if(o.t==='mod')return{...c,t:'mod',alt:kurzT(o.alt),ort:!!o.ort,...(o.info?{info:true}:{}),da:+o.da||0};if(o.t!=='neu')return null;
  const u=o.um,gut=u&&zahlOk(u.von,u.bis)&&Array.isArray(u.L)&&u.L.length>2&&u.L.length<20000&&u.L.every(q=>Array.isArray(q)&&zahlOk(q[0],q[1]));return{...c,t:'neu',...(gut?{um:{art:u.art==='durch'?'durch':'hin',von:u.von,bis:u.bis,L:u.L.map(q=>[q[0],q[1],zahlOk(q[2])?q[2]:null])}}:{})}}).filter(Boolean);
// Stelle auf der jetzigen Strecke: erst in der Nähe der alten Kilometer suchen, dann überall
const wo=(q,d,w=3000)=>{const n=Core.nahe(S.points,q,d-w,d+w);return n.off<=100?n:(g=>g.off<n.off-30?g:n)(Core.nahe(S.points,q))};
const neuFuerMich=L=>L.filter(o=>{if(o.t==='str')return!strDa(o);const c=S.cps.find(x=>x.i===o.i);if(o.t==='weg')return!!c;if(!c)return true;return(c.name||'')!==o.name||o.info&&zusJ(o)!==zusJ(c)||(o.t==='neu'||o.ort)&&Math.abs(c.d-wo(o,c.d).d)>30});
// Was sich an Zeichen, Vorhandenem und Infos ändert, in Worten und schon für die Seite gesichert
const infWorte=(o,c)=>{const L=[];for(const a of new Set([...Object.keys(o.g||{}),...Object.keys(c.g||{})]))if(o.g?.[a]!==c.g?.[a])L.push((a==='z'?'Ort':a==='h'?'Schlafen':WORT[a])+' '+(o.g?.[a]===1?'da':o.g?.[a]===0?a==='z'?'nicht nutzbar':'fehlt':'offen'));if((o.k??'-')!==(c.k??'-'))L.push('anderes Zeichen');const a=(o.inf||'').trim();if(a!==(c.inf||'').trim())L.push(a?'Infos: '+esc(a.length>140?a.slice(0,140)+' …':a):'Infos gelöscht');return L.join(', ')};
function wendeAn(L){
  let ohneWeg=0;for(const o of[...L].sort((a,b)=>(b.t==='str')-(a.t==='str'))){if(o.t==='str'){if(!setzeFremdenUmweg(o,null))ohneWeg++;continue}const k=S.cps.findIndex(c=>c.i===o.i),c=S.cps[k];
    if(o.t==='weg'){if(c){S.cps.splice(k,1);if(c.u)ohneUmweg(c.u)}continue}
    if(c){const n={...c,name:o.name};if(o.info){delete n.k;delete n.g;delete n.inf;Object.assign(n,zus(o))}if(o.t==='neu'||o.ort){const s=wo(o,o.d);if(geht(s.d)&&Math.abs(s.d-c.d)>30){n.d=s.d;delete n.u;delete n.lat;delete n.lon}}S.cps[k]=n;continue}
    const cp={name:o.name,i:o.i,neu:true,...(o.sym?{sym:o.sym}:{}),...zus(o)};if(o.um&&setzeFremdenUmweg(o,cp))continue;if(o.um)ohneWeg++;const s=wo(o,o.d);if(geht(s.d)&&!S.cps.some(x=>Math.abs(x.d-s.d)<30))S.cps.push({...cp,d:s.d})}
  S.cps=Core.tidy(S.cps,1);return ohneWeg;
}
function setzeFremdenUmweg(o,cp){
  const L=o.um.L.map(([lat,lon,ele])=>({lat,lon,ele:ele==null?NaN:ele})),a=wo(L[0],o.um.von),b=Core.nahe(S.points,L[L.length-1],a.d-1,a.d+(o.um.bis-o.um.von)+300);if(a.off>40||b.off>40||b.d<a.d-1)return false;const raus=auslass(a.d,b.d,L);
  if(!cp){setzeUmweg({von:a.d,bis:Math.max(a.d,b.d),L,aus:raus},o.um.art,null,o.i,o.name);return true}
  let k=0,v=1e12,zu=0;L.forEach((q,i)=>{const e=Core.hav(q,o);if(e<v){v=e;k=i}});for(let i=1;i<=k;i++)zu+=Core.hav(L[i-1],L[i]);setzeUmweg({von:a.d,bis:Math.max(a.d,b.d),zu,k,L,aus:raus},o.um.art,cp);return true;
}

addEventListener('change',e=>{if(e.target.id!=='optname')return;const v=kurzT(e.target.value.trim(),30);if(v===(OPT.name||''))return;OPT.name=v;OPT.vn=v?1:0;sichere();if(v)for(const r of Object.values(TEILE))if(r.wf&&r.ws&&r.wa!==undefined){r.wo=1;wfSende(r)}merkeTeile();teilPlan()});
// ---- „Wer fährt mit?“ r.w: Antworten aller, r.wa: eigene Antwort (1 ja, 0 nein, 2 offen, 3 Zuschauer: hat die Tour gespeichert und nicht geantwortet), r.za: Zuschauer ohne Namen, r.zf: schon als Zuschauer eingetragen oder gefragt, r.wz: ihre Zeit, r.wo: noch nicht abgeschickt
const WT=new Map();let WFAUS=false;
// Nach „Teilen beenden“ (os) und nach dem Entfernen einer geteilten Tour (wf, ws) wird beim Vermittler gelöscht. Es bleibt vorgemerkt, bis es geklappt hat
const wfRausLos=()=>{if(window.__bote&&navigator.onLine!==false)for(const[k,o]of Object.entries(OPT.wraus||{}))post.push({art:'antwort',tu:'raus',k,...o})},wfRaus=(k,o)=>{OPT.wraus=Object.fromEntries([...Object.entries(OPT.wraus||{}),[k,o]].slice(-60));sichere();wfRausLos()};
const wfTour=()=>S?S.mit?meinTeil():eigenerTeil():null,wfDa=r=>!!r?.wf&&!!window.__bote&&!WFAUS;
const undListe=L=>L.length<4?L.join(', ').replace(/, ([^,]*)$/,' und $1'):`${L.slice(0,2).join(', ')} und ${L.length-2} weiteren`;
const wfMit=r=>{const L=[...new Set([...(r.partner||[]).filter(p=>!p.raus&&p.name!=='Jemand').map(p=>p.name),...(r.w||[]).filter(x=>!x.ich&&x.a!==3).map(x=>x.n)])];return L.length?' mit '+esc(undListe(L)):''};
function wfLade(gleich,alle){
  if(WFAUS||navigator.onLine===false||document.hidden)return;const jetzt=Date.now(),R=(alle?Object.values(TEILE):[wfTour()]).filter(r=>wfDa(r)&&jetzt-(WT.get(r.sid)||0)>(gleich?3000:45000)).slice(0,40);if(!R.length)return;
  for(const r of R){WT.set(r.sid,jetzt);
    // Hat sich die Adresse für Meldungen geändert, geht die Antwort mit der neuen noch einmal hinaus
    if(r.ws&&r.wa!==undefined&&(r.wm||'')!==wmSoll(r))r.wo=1;
    if(r.wo)wfSende(r);if(r.ow)ortWeg(r)}post.push({art:'antwort',tu:'lies',T:R.map(({sid,wf,ws})=>({sid,wf,ws}))});
}
const wmSoll=r=>!OKANN||r.stumm||r.wa===3?'':MELD.L.slice(0,3).map(a=>a.e.slice(-10)).sort().join(' ');
const wfSende=r=>post.push({art:'antwort',tu:'setz',sid:r.sid,wf:r.wf,ws:r.ws,was:{n:r.wa===3&&r.za?'':kurzT(OPT.name,30),a:r.wa,z:r.wz,...(r.art==='von'?{o:1}:{}),...(wmSoll(r)?{m:MELD.L.slice(0,3).filter((_,i,L)=>!i||JSON.stringify(L.slice(0,i+1)).length<2300)}:{})},adr:wmSoll(r)});
function wfSetze(r,a){if(!r)return;if(!kurzT(OPT.name,30).trim()||!OPT.wn)return wfName(r,a);r.ws=r.ws||zufallsId(22);r.wa=a;r.wz=Date.now();r.wo=1;delete r.za;OPT.gz={...OPT.gz,[a]:true};sichere();if(!a&&(r.so||eigenP(r)))soEnde(r,true);merkeTeile();wfSende(r);wfNeu()}
function wfName(r,a){frage('Deine Antwort',`${NAMFELD()}<p style="margin-top:12px">Alle, die diese Tour haben, sehen deinen Namen und deine Antwort. Beides wird verschlüsselt bei Cloudflare gespeichert und 365 Tage nach der letzten Antwort gelöscht. Du kannst sie jederzeit ändern oder löschen.${OKANN&&MELD.an?' Die anderen können dich dann auch fragen, wo du bist.':''}</p>`,[['Antwort geben',()=>{const v=kurzT($('frn').value.trim(),30);if(!v){$('frn').focus();return}OPT.name=v;OPT.wn=1;sichere();frageZu();wfSetze(r,a)}],['Abbrechen',frageZu]]);if(!OPT.name)$('frn').focus()}
// ---- Zuschauer: Wer eine geteilte Tour öffnet, speichert sie und steht damit beim Ersteller in der Liste, mit Namen oder nur als Zahl. Die anderen sehen Zuschauer nicht
const ZGEFRAGT=new Set(),zuNur=r=>r?.art==='mit'&&r.wa===3&&!aktiv(r)&&!eigenP(r),zuWer=r=>r.von?esc(r.von):'Wer die Tour geteilt hat';
function zuSetze(r,ohne){r.ws=r.ws||zufallsId(22);r.wa=3;r.wz=Date.now();r.wo=1;r.zf=1;if(ohne)r.za=1;else delete r.za;merkeTeile();wfSende(r);wfNeu()}
function zuFrage(r){
  ZGEFRAGT.add(r.sid);const neu=r.wa!==3;
  frage(neu?'Tour speichern':'Dein Name',`${NAMFELD()}<p style="margin-top:12px">${zuWer(r)} sieht dann, dass du die Tour gespeichert hast. Die anderen sehen das nicht. Ohne Namen wirst du nur mitgezählt. Gespeichert wird es verschlüsselt bei Cloudflare, du kannst es jederzeit löschen.</p>`,[['Speichern',()=>{const v=kurzT($('frn').value.trim(),30);if(!v){$('frn').focus();return}OPT.name=v;sichere();frageZu();zuSetze(r)}],['Ohne Namen speichern',()=>{frageZu();zuSetze(r,true)}]]);if(!OPT.name)$('frn').focus();
}
// Erst wenn die Liste da ist: Vielleicht hat ein anderes eigenes Gerät schon geantwortet. Bei 60 Einträgen ist Schluss, ein paar Plätze bleiben für Antworten frei
function zuschau(r,viele){
  if(r?.art!=='mit'||r!==wfTour()||!wfDa(r)||r.wa!==undefined||r.zf||viele>45||ZGEFRAGT.has(r.sid))return;
  if(kurzT(OPT.name,30).trim()){zuSetze(r);melde(`Tour gespeichert. ${r.von?esc(r.von):'Der Ersteller'} sieht dich als Zuschauer.`)}else if($('frage').hidden&&$('start').hidden)zuFrage(r);
}
const RANG=[2,0,1,3],wfListe=r=>{const L=(r.w||[]).filter(x=>(!x.ich||!r.wo)&&(x.a!==3||x.ich||r.art==='von')).map(x=>({...x}));if(r.wo)L.push({n:OPT.name,a:r.wa,z:r.wz,ich:true,o:r.art==='von'});return L.sort((a,b)=>(b.o?1:0)-(a.o?1:0)||RANG[a.a]-RANG[b.a]||a.z-b.z)};
const wfZaehl=L=>[[1,'dabei'],[0,'nicht'],[2,'offen'],[3,'Zuschauer']].map(([a,t])=>[L.filter(x=>x.a===a&&(a!==3||!x.ich)).length,t]).filter(([n])=>n).map(([n,t])=>n+' '+t).join(', ');
const AUGE=(g=20)=>`<svg width="${g}" height="${g}" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12C5 6.500 8.500 4.500 12 4.500S19 6.500 22 12C19 17.500 15.500 19.500 12 19.500S5 17.500 2 12Z" fill="none" stroke="currentColor" stroke-width="2.400"/><circle cx="12" cy="12" r="3.500" fill="currentColor"/></svg>`;
const wfHaken=(g=18)=>`<svg width="${g}" height="${g}" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.500L8.500 15L16 5.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,WFW=['fährt nicht mit','fährt mit','weiß es noch nicht','Zuschauer'],wfZei=a=>`<i class="ze z${a}" role="img" aria-label="${WFW[a]}">${a===1?wfHaken():a===0?KREUZ(16):a===3?AUGE(20):'?'}</i>`;
function wfHtml(r,glocke){
  if(!wfDa(r))return'';const L=wfListe(r),ich=L.find(x=>x.ich&&x.a!==3),z=wfZaehl(L);
  return`<div class="wf">${ich?'':`<div class="mf"><span>Fährst du mit?</span><button data-tu="wfja">${wfHaken(20)}Ja</button><button data-tu="wfnein">${KREUZ(18)}Nein</button></div>`}${L.length?`<div class="mzr"><button class="mz" data-tu="wfauf"><span><b>${ich?['Du fährst nicht mit','Du fährst mit','Du weißt es noch nicht'][ich.a]:z?'Wer fährt mit?':'Du bist Zuschauer'}</b> ${z}</span>${WINKEL('r')}</button>${glocke?`<button class="gl" data-tu="mitglocke" role="switch" aria-checked="${glocke.an}" aria-label="Bescheid bei Änderungen">${GLOCKE}</button>`:''}</div>`:''}${aktiv(r)?`<div class="mso"><i class="pkt"></i><span>${soText(r)}<small>noch bis ${hhmm(new Date(r.so.bis))} Uhr${r.so.art==='own'&&!soDa(r)?' <button data-tu="sohilfe">Anleitung</button>':''}</small></span><button class="klein2" data-tu="soende">Beenden</button></div>`:''}</div>`;
}
// Die Liste in vier Gruppen. Offen sind zuerst „Dabei“ und die eigene, danach gilt, was zuletzt gewählt war. Zuschauer sind jedes Mal zu
let ZAUF=false;const GRUP=[[1,'Dabei'],[2,'Offen'],[0,'Nicht dabei'],[3,'Zuschauer']],grAuf=(a,L)=>a===3?ZAUF:OPT.gz?.[a]??(a===1||L.some(x=>x.ich));
const wfTafel=r=>{const L=wfListe(r),ich=L.find(x=>x.ich),zu=ich?.a===3,F=r===wfTour()?fahrer():[],ep=eigenP(r),an=aktiv(r);
  const zeile=x=>{const f=F.find(f=>x.ich?f.ich:f.q===x.q),
    t=x.ich&&r.wo?'wird noch gesendet':f||x.ich&&an?[f?`${f.nah?'km '+Math.round(f.m/1000):strecke(f.ab)+' neben der Strecke'}, ${uhrZ(f.z)} Uhr`:'',x.ich&&an?r.so.art==='app'?'sendest alle 5 Minuten':soDa(r)?'sendest mit OwnTracks':'OwnTracks hat noch nicht gesendet':''].filter(Boolean).join(', '):(x.o?'hat die Tour geteilt, ':x.a===3?'gespeichert ':'')+dbTag(x.z),n=`${esc(x.n)}${x.ich?' (du)':''}<small>${t}</small>`;
    return`<tr><td>${f?`<button data-tu="fzeig" data-k="${f.q}" aria-label="${esc(x.n)} auf der Karte zeigen">${n}</button>`:n}</td></tr>`};
  return`<div id="wftab">${GRUP.map(([a,t])=>{const G=L.filter(x=>x.a===a&&(a!==3||!x.ich));if(!G.length)return'';const auf=grAuf(a,G),ohne=G.filter(x=>!x.n).length;
    return`<button class="wgr" data-tu="wfgr" data-k="${a}" aria-expanded="${!!auf}">${wfZei(a)}<b>${t} <span>${G.length}</span></b>${WINKEL(auf?'o':'u')}</button>${auf?`<table class="mt">${G.filter(x=>x.n).map(zeile).join('')}${ohne?`<tr><td class="ohne">${ohne} ohne Namen</td></tr>`:''}</table>`:''}`}).join('')}${zu?`<p class="zuh">${AUGE(22)}<span>${r.wo?'Dass du die Tour gespeichert hast, wird noch gesendet.':`${zuWer(r)} sieht ${r.za?'nur, dass jemand die Tour gespeichert hat.':`dich als Zuschauer „${esc(kurzT(OPT.name,30))}“.`} Die anderen sehen das nicht.`}</span></p>`:''}${OKANN&&(!zuNur(r)||L.some(x=>!x.ich&&x.a%3))?`<div class="zk">${zuNur(r)?'':`<button class="knopf ${an?'rand':'blau'}" data-tu="${an?'soende':'soauf'}">${an?'Nicht mehr senden':'Bin hier'}</button>`}${L.some(x=>!x.ich&&x.a%3)?'<button class="knopf rand" data-tu="wofrag">Wo seid ihr?</button>':''}</div>`:''}<div class="mu">${[[1,'wfja',wfHaken(20)+'Ja'],[0,'wfnein',KREUZ(18)+'Nein'],[2,'wfoffen','? Offen']].map(([a,t,h])=>`<button data-tu="${t}" aria-pressed="${ich?.a===a}" class="z${a}">${h}</button>`).join('')}</div>${ich||ep?`<div class="mw">${ich?`<button data-tu="wfnamen">${zu&&r.za?'Namen angeben':'Name ändern'}</button>`:''}${ep&&!an?'<button data-tu="soloesch">Standort löschen</button>':''}${ich?`<button data-tu="wfweg">${zu?'Als Zuschauer löschen':'Antwort löschen'}</button>`:''}</div>`:''}</div>`};
const wfAuf=()=>{const r=wfTour();if(!wfDa(r))return;ZAUF=false;frage('Wer fährt mit?',wfTafel(r),[['Fertig',frageZu]]);wfLade(true)};
const wfNeu=()=>{const r=wfTour(),t=$('wftab');if(t&&r){const o=document.activeElement,k=t.contains(o)?`#wftab [data-tu=${o.dataset.tu}]${o.dataset.k?`[data-k="${o.dataset.k}"]`:''}`:'',y=t.parentElement.scrollTop;t.outerHTML=wfTafel(r);$('wftab').parentElement.scrollTop=y;if(k)document.querySelector(k)?.focus({preventScroll:true})}if(S&&(A.art==='tour'||A.art==='fahrer')&&document.activeElement?.tagName!=='INPUT')blatt();if(!$('start').hidden&&$('bereiche'))zeigeBereiche()};
Object.assign(tu,{wfja:()=>wfSetze(wfTour(),1),wfnein:()=>wfSetze(wfTour(),0),wfoffen:()=>wfSetze(wfTour(),2),wfauf:wfAuf,wfgr:(i,b)=>{const a=+b.dataset.k,auf=b.getAttribute('aria-expanded')!=='true';if(a===3)ZAUF=auf;else{OPT.gz={...OPT.gz,[a]:auf};sichere()}wfNeu()},wfnamen:()=>{const r=wfTour();if(r)r.wa===3?zuFrage(r):wfName(r,r.wa)},
  wfweg:()=>{const r=wfTour();if(!r?.ws)return;if(r.so||eigenP(r))soEnde(r,true);post.push({art:'antwort',tu:'loesch',sid:r.sid,wf:r.wf,ws:r.ws});r.w=(r.w||[]).filter(x=>!x.ich);delete r.wa;delete r.wz;delete r.wo;delete r.za;r.zf=1;merkeTeile();wfNeu()}});
window.antwortDa=o=>{
  if(o.tu==='raus'){if(!o.fehler&&OPT.wraus?.[o.k]){const{[o.k]:weg,...rest}=OPT.wraus;OPT.wraus=rest;sichere()}return}
  if(o.aus){WFAUS=true;wfNeu();return}if(/^ort/.test(o.tu))return ortDa(o);if(o.tu==='lies'){if(!o.L)return;let neu=false,wo=false;OKANN=!!o.O;if([12,24].includes(o.h))OWNH=o.h;for(const[sid,R]of Object.entries(o.L)){const r=TEILE[sid];if(!r)continue;const w=R.filter(x=>(x.a===3?x.ich||r.art==='von':kurzT(x.n,30).trim()&&[0,1,2].includes(x.a))&&zahlOk(x.z)).slice(0,60).map(x=>({n:kurzT(x.n,30).trim(),a:x.a,z:x.z,...(x.o?{o:1}:{}),...(x.ich?{ich:1}:{}),...(typeof x.q==='string'&&/^[\w-]{22}$/.test(x.q)?{q:x.q}:{}),...(!x.ich&&adrGut(x.m).length?{m:adrGut(x.m).slice(0,3)}:{})})),ich=w.find(x=>x.ich);if(o.O&&ortNimm(sid,(o.O[sid]||[]).filter(p=>!p.ich||!r.ow))&&r===wfTour())wo=true;
      if(JSON.stringify(w)!==JSON.stringify(r.w||[])){r.w=w;neu=true}if(!r.wo&&r.wa!==ich?.a){if(ich){r.wa=ich.a;r.wz=ich.z;if(ich.a===3){r.zf=1;if(!ich.n)r.za=1}}else{delete r.wa;delete r.wz}neu=true}}
    if(neu)merkeTeile();if(wo)ortNeu();else if(neu)wfNeu();const t=wfTour();if(t&&o.L[t.sid])zuschau(t,o.L[t.sid].zahl||0);return}
  const r=TEILE[o.sid];if(!r)return;if(r.wa===3&&o.tu==='setz'){if(o.fehler)return;if(o.voll||o.weg){delete r.wo;delete r.wa;merkeTeile();wfNeu();return}}if(o.fehler){melde(o.tu==='loesch'?'Das Löschen hat nicht geklappt. Versuch es noch einmal, wenn Internet da ist.':'Deine Antwort geht hinaus, sobald Internet da ist.');return}
  if(o.voll||o.weg){delete r.wo;delete r.wa;merkeTeile();melde(o.weg?'Diese Tour wird nicht mehr geteilt.':'Zu dieser Tour gibt es schon 60 Antworten, mehr gehen nicht.');wfNeu();return}
  if(o.tu==='setz'&&r.wz===o.z){delete r.wo;r.wm=o.adr||''}merkeTeile();WT.delete(r.sid);wfLade(true);
};
addEventListener('online',()=>{wfRausLos();wfLade(true,true)});
// ---------------------------------------------------------------- Standorte der Mitfahrer. Beim Vermittler liegt je Person ein verschlüsselter Punkt, hier stehen alle nur im Arbeitsspeicher
// OM: Punkte je Tour, OKANN: der Vermittler kennt Standorte, r.so: dieses Gerät sendet {art: app alle 5 Minuten oder own über OwnTracks, bis, seit},
// r.ow: eigener Punkt ist noch zu löschen (bei OwnTracks das Ende, bis zu dem es abgewiesen wird)
let OM={},OKANN=false,FP=[],FMEMO=[],FTAKT=Date.now(),SO=null,WACH=null,SHAND='';const ZALT=9e5,ORTZ=1728e5,SZT=new Map(),SKAM=new Map(),WOT=new Map();
const heut=z=>isoTag(new Date(z))===isoTag(new Date()),tagZ=z=>{const g=new Date();g.setDate(g.getDate()-1);return heut(z)?'':isoTag(new Date(z))===isoTag(g)?'gestern ':'vorgestern '},uhrZ=z=>tagZ(z)+hhmm(new Date(z)),umZ=z=>tagZ(z)+'um '+hhmm(new Date(z)),wannZ=z=>{const m=Math.round((Date.now()-z)/6e4);return m<1?'gerade eben':m===1?'vor 1 Minute':m<60?`vor ${m} Minuten`:m<120?'vor 1 Stunde':`vor ${Math.floor(m/60)} Stunden`};
const aktiv=r=>!!r?.so&&r.so.bis>Date.now(),eigenP=r=>(OM[r?.sid]||[]).find(p=>p.ich),soDa=r=>!!r.so?.da;
function ortNimm(sid,P){
  const alt=OM[sid]||[],j=Date.now(),neu=P.filter(p=>/^[\w-]{22}$/.test(p.q)).slice(0,60).map(p=>{const v=alt.find(a=>a.q===p.q&&a.z>j-ORTZ);if(!zahlOk(p.la,p.lo,p.z)||Math.abs(p.la)>90||Math.abs(p.lo)>180||v&&v.z>p.z)return v;return p.z>j-ORTZ&&p.z<j+6e5?{q:p.q,la:p.la,lo:p.lo,z:Math.min(p.z,j),g:zahlOk(p.g)&&p.g>0?Math.min(p.g,5000):0,...(p.own?{own:1}:{}),...(p.ich?{ich:1}:{})}:null}).filter(Boolean);
  if(JSON.stringify(neu)===JSON.stringify(alt))return false;OM[sid]=neu;const r=TEILE[sid],p=eigenP(r);if(r?.so?.art==='own'&&!r.so.da&&p?.own&&p.z>r.so.seit-6e4){r.so.da=1;merkeTeile()}return true;
}
// Mitfahrer der offenen Tour mit Namen und Kilometer. Kommt die Strecke zweimal vorbei, geht es in der bisherigen Richtung weiter
function fahrer(){
  const r=wfTour(),L=wfDa(r)?OM[r.sid]:null;if(!S||!L?.length)return[];if(FMEMO[0]===L&&FMEMO[1]===S.points&&FMEMO[2]===r.w)return FMEMO[3];
  const vor=FMEMO[4]===r.sid?FMEMO[3]:[],R=L.map(p=>{const w=(r.w||[]).find(x=>x.q===p.q);if(!p.ich&&!w)return null;
    const{list,best}=Core.passes(S.points,{lat:p.la,lon:p.lo},Math.max(150,Math.min(2000,p.g*1.5))),alt=vor.find(a=>a.q===p.q)?.m,o=!list.length?best:alt==null?list[0]:list.find(b=>b.d>=alt-500)||list[list.length-1];
    return{...p,n:p.ich?'Du':w.n,adr:w?.m||[],m:o.d,ab:o.off,nah:list.length>0,x:Karte.nx(p.lo),y:Karte.ny(p.la)}}).filter(Boolean).sort((a,b)=>b.m-a.m);
  FMEMO=[L,S.points,r.w,R,r.sid];return R;
}
// Schilder auf der Karte: blau ist frisch, weiß älter als eine Viertelstunde. Wer nah beieinander ist, teilt sich eines
function legeFahrer(fest,bei,ob,un){
  FP=[];const G=[],j=Date.now();for(const f of fahrer()){if(f.ich&&ORT)continue;const x=X(f.x),y=Y(f.y),alt=j-f.z>=ZALT;if(x<6||x>B-6||y<ob||y>un-6)continue;const g=G.find(g=>g.alt===alt&&Math.hypot(g.px-x,g.py-y)<32);if(g)g.L.push(f);else G.push({px:x,py:y,x:f.x,y:f.y,alt,L:[f]})}
  const punkt=G.map(g=>[g.px-11,g.py-11,g.px+11,g.py+11]);fest.push(...punkt);
  G.forEach((g,i)=>{const kn=n=>n.length>18?n.slice(0,16).trim()+'…':n,zwei=g.L.map(f=>kn(f.n)).join(', ');g.t=g.L.length<2||g.L.length===2&&zwei.length<=24?zwei:kn(g.L[0].n)+' +'+(g.L.length-1);const z=Math.max(...g.L.map(f=>f.z));g.u=z-Math.min(...g.L.map(f=>f.z))>3e5?'':heut(z)?hhmm(new Date(z)):tagZ(z).trim(); // verschiedene Zeiten: nur die Namen
    og.font='800 16px Sofia,Arial,sans-serif';g.w1=og.measureText(g.t).width;og.font='600 15px Sofia,Arial,sans-serif';const b=g.b=g.w1+(g.u?7+og.measureText(g.u).width:0)+22,h=30;let best=null;
    for(const[dx,dy]of[[0,-34],[0,34],[b/2+18,0],[-b/2-18,0],[b/2+4,-30],[-b/2-4,-30],[b/2+4,30],[-b/2-4,30],[0,-48],[0,48]]){const cx=Math.max(6+b/2,Math.min(B-6-b/2,g.px+dx)),cy=g.py+dy,R=[cx-b/2-3,cy-h/2-3,cx+b/2+3,cy+h/2+3];
      if(R[1]<ob+2||R[3]>un-8||Math.abs(cy-g.py)<h/2+6&&Math.abs(cx-g.px)<b/2+12||fest.some(f=>f!==punkt[i]&&R[2]>f[0]&&R[0]<f[2]&&R[3]>f[1]&&R[1]<f[3]))continue;const v=bei.reduce((n,q)=>n+(q[0]>R[0]&&q[0]<R[2]&&q[1]>R[1]&&q[1]<R[3]?1:0),0);if(!best||v<best.v)best={v,cx,cy,R};if(!v)break}
    // Ist nirgends Platz, steht wenigstens der Punkt da
    if(best){g.cx=best.cx-g.px;g.cy=best.cy-g.py;fest.push(best.R)}FP.push(g)});
}
function maleFahrer(){
  for(const g of FP){const x=X(g.x),y=Y(g.y),h=30,r=g.alt?'#6b665f':'#fff';og.save();og.lineJoin='round';if(A.art==='fahrer'&&g.L.some(f=>A.Q.includes(f.q)))kreis(x,y,16,'#fff','#0a62e0',3.5);
    if(g.cx!=null){const cx=x+g.cx,cy=y+g.cy,dx=x-cx,dy=y-cy;og.beginPath();
      if(Math.abs(dy)<h/2+4){const e=Math.sign(dx);og.moveTo(cx+e*(g.b/2-6),cy-7);og.lineTo(x-e*9,y-Math.sign(dy)*4);og.lineTo(cx+e*(g.b/2-6),cy+7)}else{const e=Math.sign(dy),m=Math.max(cx-g.b/2+16,Math.min(cx+g.b/2-16,x));og.moveTo(m-7,cy+e*(h/2-4));og.lineTo(x,y-e*9);og.lineTo(m+7,cy+e*(h/2-4))}og.closePath();
      const P=new Path2D();P.roundRect(cx-g.b/2,cy-h/2,g.b,h,h/2);og.strokeStyle=r;og.lineWidth=g.alt?4:5;og.stroke();og.stroke(P);og.fillStyle=g.alt?NACHT?'#2c2c2e':'#fff':'#0a62e0';og.fill();og.fill(P);
      og.textBaseline='middle';og.textAlign='left';og.fillStyle=g.alt&&!NACHT?'#4a453f':'#fff';og.font='800 16px Sofia,Arial,sans-serif';og.fillText(g.t,cx-g.b/2+11,cy+1);og.font='600 15px Sofia,Arial,sans-serif';og.fillText(g.u,cx-g.b/2+18+g.w1,cy+1)}
    kreis(x,y,9.5,'#fff');kreis(x,y,6.5,g.alt?'#6b665f':'#0a62e0');og.restore()}
}
const fahrerBei=(x,y)=>FP.find(g=>{const u=X(g.x),v=Y(g.y);return Math.hypot(u-x,v-y)<16||g.cx!=null&&Math.abs(u+g.cx-x)<g.b/2+4&&Math.abs(v+g.cy-y)<20})?.L.map(f=>f.q);
function fahrerZeig(Q){
  const f=fahrer().find(f=>Q.includes(f.q));if(!f)return;melde('');frageZu();for(const k of['start','optionen','zeiten','verlauf'])$(k).hidden=true;if(!WEIT)$('liste').hidden=true;waehle({art:'fahrer',Q});
  if(Y(f.y)>unten()-60||Y(f.y)<oben()+50||X(f.x)<40||X(f.x)>B-40){FOLGT=false;fliege(mitte(f.x,f.y))}
}
const abDir=f=>!f.nah?strecke(f.ab)+' neben der Strecke':!ORT?.nah?'bei km '+Math.round(f.m/1000):Math.abs(f.m-ORT.m)<100?'bei dir':`${strecke(Math.abs(f.m-ORT.m))} ${f.m>ORT.m?'vor':'hinter'} dir`,fNamen=L=>L.length>3?`${L.slice(0,2).join(', ')} +${L.length-2}`:L.join(', ');

function soText(r){
  const p=eigenP(r),j=Date.now();if(!aktiv(r))return p?`Du hast ${umZ(p.z)} gesendet`:'Du sendest deinen Standort nicht';
  if(r.so.art==='app'){const z=SKAM.get(r.sid);return'Du sendest alle 5 Minuten'+(j-(z||r.so.seit)>(z?66e4:18e4)?z?`, zuletzt ${umZ(z)}`:', noch ist nichts angekommen':'')}
  return soDa(r)?'OwnTracks sendet deinen Standort'+(p&&j-p.z>ZALT?`, zuletzt ${umZ(p.z)}`:''):'OwnTracks hat noch nicht gesendet';
}
// Fahransicht: wer vor oder hinter dir ist. Höchstens drei Zeilen, die Nächsten zuerst ausgewählt, dann von vorn nach hinten
function fahrerZeile(){
  const r=wfTour();if(!wfDa(r)||!OKANN)return'';const j=Date.now(),F=fahrer().filter(f=>!f.ich);if(!F.length&&!aktiv(r)&&r.wa!==1&&!(r.w||[]).some(x=>!x.ich&&x.a%3))return'';
  const G=[],weit=f=>ORT?.nah&&f.nah?Math.abs(f.m-ORT.m):1e9,jung=F.filter(f=>j-f.z<ZALT);
  for(const f of jung.filter(f=>f.nah).sort((a,b)=>b.m-a.m)){const g=G[G.length-1];if(g&&g.L[g.L.length-1].m-f.m<300)g.L.push(f);else G.push({L:[f]})}
  for(const g of G){const f=g.L.reduce((a,b)=>weit(b)<weit(a)?b:a);g.v=weit(f);g.r=-f.m;g.t=abDir(f)}
  for(const f of jung.filter(f=>!f.nah))G.push({L:[f],v:1e9,r:1,t:abDir(f)});
  for(const f of F.filter(f=>!jung.includes(f)).sort((a,b)=>b.z-a.z))G.push({L:[f],v:2e9+j-f.z,r:j-f.z,t:`${umZ(f.z)} ${f.nah?'bei km '+Math.round(f.m/1000):'neben der Strecke'}`});
  const Z=[...G].sort((a,b)=>a.v-b.v).slice(0,3),rest=G.filter(g=>!Z.includes(g)).reduce((n,g)=>n+g.L.length,0);Z.sort((a,b)=>a.r-b.r);
  return`<button class="mfz" data-tu="wfauf"><i class="pkt"></i><span>${Z.map(g=>`<b>${esc(fNamen(g.L.map(f=>f.n)))}</b> ${g.t}`).join('<br>')||'Noch kein Standort von den anderen'}${rest?`<br>und ${rest} weitere`:''}<small>${soText(r)}</small></span>${WINKEL('r')}</button>`;
}
function fahrerHtml(){
  const F=fahrer().filter(f=>A.Q.includes(f.q)),r=wfTour();
  if(F.length>1)return titel(esc(fNamen(F.map(f=>f.n))))+`<div class="abl">${F.map(f=>`<button class="mfl" data-tu="fzeig" data-k="${f.q}"><span><b>${esc(f.n)}</b><small>${abDir(f)}, ${uhrZ(f.z)} Uhr</small></span>${WINKEL('r')}</button>`).join('')}</div>`;
  const f=F[0],i=S.cps.findIndex(c=>c.d>f.m+15),c=S.cps[i],rest=(c?c.d:T())-f.m,nm=f.n.length<=12?esc(f.n):'',feld=(m,t,n)=>`<div><strong>${km(m)}<small> km</small></strong><p>${t}<b>${esc(n)||'&nbsp;'}</b></p></div>`;
  return titel(esc(f.n),`${uhrZ(f.z)} Uhr, ${wannZ(f.z)}${ORT?.nah&&f.nah&&!f.ich?'<br>'+abDir(f):''}`)+(f.nah?`<div class="zwei fz${f.m>=99950?' lang':''}">${feld(f.m,'ab Start','')}${feld(Math.max(0,rest),c?`bis Checkpoint ${i+1}`:'bis zum Ziel',c?c.name:S.finish==='Ziel'?'':S.finish)}</div>`:`<p class="klein">${strecke(f.ab)} neben der Strecke, auf Höhe von km ${km(f.m)}</p>`)+
    (f.ich?`<div class="reihe"><button class="knopf" data-tu="${aktiv(r)?'soende':'soloesch'}">${aktiv(r)?'Nicht mehr senden':'Standort löschen'}</button></div>`:(f.adr.length&&Date.now()-f.z>3e5?`<div class="reihe"><button class="knopf" data-tu="wofrag" data-k="${f.q}">${nm?nm+' nach':'Nach'} dem Standort fragen</button></div>`:''));
}
const ortNeu=()=>{if(S&&!geste)ordne();if(S)neuMalen();wfNeu()};
// ---- Eigenen Standort senden
const ownApp=()=>GERAET==='Gerät'?'':/^iP/.test(GERAET)?'https://apps.apple.com/app/id692424691':'https://play.google.com/store/apps/details?id=org.owntracks.android';let zuOwn=u=>{location.href=u};
const SOW=()=>[...(ownApp()?[['own','Mit gesperrtem Handy','Etwa alle 5 Minuten, ca. 1 % Akku je Std']]:[]),['app','Solange die App offen ist','Alle 5 Minuten, der Bildschirm bleibt an'],['ein','Nur einmal','Dein Punkt von jetzt']];
function soHtml(){
  const r=TEILE[SO.sid];SO.std=dauL()[dauI()];
  return`<div id="sof">${r===wfTour()?'':`<p>Für die Tour „${esc(r.name)}“</p>`}<div role="radiogroup" aria-label="Wie senden?">${SOW().map(([k,t,s])=>`<button class="wah" data-tu="sowahl" data-k="${k}" role="radio" aria-checked="${SO.art===k}"><i></i><span><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>${/own|app/.test(SO.art)?`<label class="weite dauer" for="sodau"><span>Wie lange<strong id="sodt">${dauT(SO.std)}</strong></span><input id="sodau" type="range" min="0" max="${dauL().length-1}" step="1" value="${dauI()}" aria-valuetext="${dauT(SO.std)}"><span class="enden"><small>15 Min.</small><small id="sobis">${bisZ(Date.now()+SO.std*36e5)}</small><small>${dauL().at(-1)} Std</small></span></label>`:''}${SO.feld?`<label for="son">Dein Name</label><input id="son" value="${esc(SO.n)}" maxlength="30" autocomplete="off" enterkeyhint="done">`:''}<p class="hin">Alle, die diese Tour haben, sehen deinen Namen, den Ort und die Uhrzeit. Gespeichert wird nur dein letzter Punkt, verschlüsselt. Nach 48 Stunden verschwindet er.</p><button class="knopf" data-tu="sostart">${SO.art==='ein'?'Senden':'Starten'}</button></div>`;
}
// Wie lange gesendet wird, in Stunden. Mit OwnTracks so weit, wie der Vermittler es zulässt (bis Version 6 sind es 12)
const DAU=[.25,.5,.75,1,1.5,2,3,4,5,6,8,10,12,16,20,24];let OWNH=12;
const dauL=()=>SO.art==='own'?DAU.filter(h=>h<=OWNH):DAU,dauI=()=>{const L=dauL();return Math.max(0,L.reduce((b,h,i)=>h<=SO.std?i:b,0))},dauT=h=>h<1?h*60+' Minuten':h===1?'1 Stunde':String(h).replace('1.5','1½')+' Stunden',
  bisZ=z=>`bis ${heut(z)?'':'morgen, '}${hhmm(new Date(z))} Uhr`;
addEventListener('input',e=>{if(e.target.id!=='sodau'||!SO)return;SO.std=dauL()[+e.target.value];e.target.setAttribute('aria-valuetext',dauT(SO.std));$('sodt').textContent=dauT(SO.std);$('sobis').textContent=bisZ(Date.now()+SO.std*36e5);soLink()});
const soLies=()=>{if($('son'))SO.n=$('son').value},soZeig=()=>{const e=$('sof');if(!e||!SO)return;const y=e.parentElement.scrollTop;e.outerHTML=soHtml();$('sof').parentElement.scrollTop=y;soLink()};
function soAuf(r=wfTour(),art=''){
  if(!wfDa(r))return;const o=OPT.so||{},alt=SOW().some(([k])=>k===o.art)?o.art:SOW()[0][0];
  SO={sid:r.sid,art:art||alt,std:DAU.includes(o.std)?o.std:4,n:OPT.name||'',feld:!kurzT(OPT.name,30).trim(),link:''};frage('Standort senden',soHtml(),[['Abbrechen',frageZu,1]]);soLink();
}
// Der Link für OwnTracks muss beim Antippen schon fertig sein, sonst öffnet das Handy die App nicht
async function soLink(){const s=SO,r=TEILE[s?.sid];if(s?.art!=='own'||!r)return;r.ws=r.ws||zufallsId(22);const bis=Date.now()+s.std*36e5,k=s.std;s.link='';try{const l=await window.ownLink({wf:r.wf,ws:r.ws,bis,kurz:kurzT(s.n,2),ip:/^iP/.test(GERAET)});if(k===s.std){s.link=l;s.bis=bis}}catch(e){}}
function soHilfe(){
  const r=wfTour();if(!SO||SO.art!=='own'){if(!r)return;SO={sid:r.sid,art:'own',std:Math.min(OWNH,DAU.includes(OPT.so?.std)?OPT.so.std:4),n:OPT.name||'',link:''}}
  frage('Mit gesperrtem Handy senden',`<p>Dafür brauchst du einmal die kostenlose App OwnTracks.</p>${[['OwnTracks laden','Erlaube den Standort „Immer“.',`<a class="knopf" href="${ownApp()}" target="_blank" rel="noopener noreferrer">${/^iP/.test(GERAET)?'Zum App Store':'Zu Google Play'}</a>`],['Einrichten erlauben',/^iP/.test(GERAET)?'Öffne OwnTracks und tippe oben links auf „i“, dann auf „Einstellungen“. Ganz unten steht „Remote Control“. Schalte dort „Allow external configuration“ ein und tippe auf „Weiter“.':'Schalte in den Einstellungen von OwnTracks „Allow external configuration“ ein.',''],['Verbinden','OwnTracks öffnet sich. Bestätige dort die Änderungen. Kommt „configuration not allowed“, fehlt noch Schritt 2. Nutzt du OwnTracks schon, ersetzt das deine Einstellungen.','<button class="knopf" data-tu="sover">Verbinden</button>']].map(([t,p,k],i)=>`<div class="sch"><i>${i+1}</i><div><b>${t}</b><p>${p}</p>${k}</div></div>`).join('')}`,[['Schließen',frageZu,1]]);soLink();
}
function soStart(){
  soLies();const r=TEILE[SO?.sid];if(!r)return frageZu();const n=kurzT(SO.n.trim(),30);if(!n){$('son')?.focus();return}
  OPT.name=n;OPT.wn=1;OPT.so={art:SO.art,std:SO.std};sichere();if(SO.art==='own'&&!OPT.ot)soHilfe();else soLos(r);
}
// Name und Uhrzeit hängen an der Antwort. Wer länger sendet, fährt mit
const soDabei=(r,fest)=>{r.ws=r.ws||zufallsId(22);if(r.wa===undefined||r.wa===3||fest&&r.wa!==1){r.wa=1;r.wz=Date.now();r.wo=1}};
function soLos(r){
  const{art,std,link,bis}=SO,j=Date.now();if(art==='own'&&!link){soLink();melde('Einen Moment, dann tippe noch einmal.');return}
  if(art!=='ein'){for(const x of Object.values(TEILE))if(x!==r&&x.so)soEnde(x,true);if(art==='app'&&r.so?.art==='own'&&aktiv(r))r.ow=r.so.bis;r.so={art,bis:art==='own'?bis:j+std*36e5,seit:j};SKAM.delete(r.sid)}
  if(r.ow)ortWeg(r);soDabei(r,art!=='ein');merkeTeile();frageZu();if(r.wo)wfSende(r);wach();if(art==='own'){OPT.ot=1;sichere();if(ORT&&!ORT.fehlt&&j-ORT.z<6e4)sende(r);zuOwn(link)}else sende(r,true);wfNeu();
}
function sende(r,hand){
  if(hand)SHAND=r.sid;SZT.set(r.sid,Date.now());const los=(la,lo,g)=>post.push({art:'antwort',tu:'ort',sid:r.sid,wf:r.wf,ws:r.ws,was:{la:+la.toFixed(5),lo:+lo.toFixed(5),z:Date.now(),g:Math.round(g||0)}});
  if(ORT&&!ORT.fehlt&&Date.now()-ORT.z<6e4)return los(ORT.la,ORT.lo,ORT.genau);
  // Ohne Erlaubnis hört das Senden auf, ein kurzer Aussetzer schadet nicht
  const nein=e=>{const zu=!e||e.code===1;if(zu&&r.so?.art==='app'){delete r.so;merkeTeile();wach();wfNeu()}if(hand)SHAND='';if(hand||zu)melde(zu?`Erlaube GPX-Finish den Standort in den Einstellungen und schalte die Ortung am ${GERAET} ein.`:'Dein Standort ließ sich gerade nicht finden. Versuch es draußen noch einmal.')};
  if(!navigator.geolocation)return nein();navigator.geolocation.getCurrentPosition(p=>los(p.coords.latitude,p.coords.longitude,p.coords.accuracy),nein,{enableHighAccuracy:true,maximumAge:2e4,timeout:3e4});
}
const ortEnde=r=>r.so?.art==='own'&&aktiv(r)?r.so.bis:1,ortWeg=r=>post.push({art:'antwort',tu:'ortweg',sid:r.sid,wf:r.wf,ws:r.ws,e:r.ow>1?r.ow:0});
function soEnde(r,still){
  const own=r.so?.art==='own',an=aktiv(r);r.ow=ortEnde(r);delete r.so;if(OM[r.sid])OM[r.sid]=OM[r.sid].filter(p=>!p.ich);merkeTeile();ortWeg(r);wach();if(still)return;
  melde(own?'Beendet. OwnTracks schaltet sich beim nächsten Mal selbst ab.':an?'Du sendest nicht mehr, dein Punkt ist weg.':'Dein Standort ist gelöscht.');ortNeu();
}
function ortDa(o){
  const r=TEILE[o.sid];if(!r)return;if(o.tu==='ortweg'){if(!o.fehler&&(r.ow>1?r.ow:0)===(o.e||0)){delete r.ow;merkeTeile()}return}
  const hand=SHAND===o.sid;if(hand)SHAND='';if(o.fehler){if(hand)melde(r.so?'Gerade kein Internet. Dein Standort geht hinaus, sobald es wieder da ist.':'Das hat nicht geklappt. Versuch es noch einmal, wenn Internet da ist.');return}
  if(o.weg||o.voll){delete r.so;merkeTeile();wach();melde(o.weg?'Diese Tour wird nicht mehr geteilt.':'Zu dieser Tour senden schon 60 Personen, mehr gehen nicht.');wfNeu();return}
  if(o.pause){if(hand)melde('Heute senden sehr viele. Standorte pausieren bis in die Nacht, alles andere geht weiter.');return}
  SKAM.set(r.sid,o.z);ortNimm(r.sid,[...(OM[r.sid]||[]).filter(p=>!p.ich),{q:o.q,...o.was,ich:true}]);if(hand)melde('Die anderen sehen jetzt deinen Standort.');ortNeu();
}
// Solange die App sendet, bleibt der Bildschirm an
async function wach(){
  if(document.hidden||!Object.values(TEILE).some(r=>r.so?.art==='app'&&aktiv(r))){const w=WACH;WACH=null;try{await w?.release()}catch(e){}return}
  if(WACH&&!WACH.released||!navigator.wakeLock)return;try{WACH=await navigator.wakeLock.request('screen')}catch(e){WACH=null}
}
function takt(){
  const j=Date.now();if(document.hidden)return;
  for(const r of Object.values(TEILE))if(r.so){if(!aktiv(r)){delete r.so;merkeTeile();wach();melde('Die Zeit ist um. Dein Standort wird nicht mehr gesendet.');wfNeu()}else if(r.so.art==='app'&&navigator.onLine!==false&&j-(SZT.get(r.sid)||0)>=298e3)sende(r)}
  const r=wfTour();if(wfDa(r)&&OKANN&&$('start').hidden&&j-(WT.get(r.sid)||0)>=3e5)wfLade(true);
  if(j-FTAKT>=6e4){FTAKT=j;if(S&&!geste&&fahrer().length){ordne();neuMalen();if(A.art==='fahrer')blatt()}}
}
setInterval(takt,5000);document.addEventListener('visibilitychange',()=>{wach();if(!document.hidden){takt();wfLade(true)}});addEventListener('click',()=>{if(!WACH)wach()},true);
// ---- Die anderen fragen, wo sie sind. Das geht bei allen, die Benachrichtigungen an haben
const viele=(L,e,m)=>`${undListe(L).replace(/weiteren$/,'weitere')} ${L.length>1?m:e}`;
function woFrag(q){
  const r=wfTour(),j=Date.now();if(!wfDa(r))return;const mein=new Set(MELD.L.map(a=>a.e)),P=fahrer(),L=(r.w||[]).filter(x=>!x.ich&&(q?x.q===q:x.a%3)),jung=q?[]:L.filter(x=>P.some(p=>p.q===x.q&&j-p.z<6e5)),W=L.filter(x=>!jung.includes(x)).map(x=>({n:x.n,an:(x.m||[]).filter(a=>!mein.has(a.e))})),da=W.filter(w=>w.an.length),J=jung.map(x=>x.n),N=W.filter(w=>!w.an.length).map(w=>w.n);
  if(!da.length)return melde([J.length?viele(J,'hat','haben')+' gerade erst gesendet.':'',N.length?viele(N,'hat','haben')+' keine Benachrichtigungen an.':''].filter(Boolean).join(' '));
  const k=r.sid+(q||'');if(j-(WOT.get(k)||0)<12e4)return melde('Du hast gerade erst gefragt.');WOT.set(k,j);
  post.push({art:'melden',tu:'wo',sid:r.sid,k,J,N,W:da.map(w=>[w.n,w.an.length]),an:da.flatMap(w=>w.an),was:{v:1,art:'wo',sid:r.sid,name:kurzT(OPT.name,30).trim()||'Jemand',tour:kurzT(r.name,60)}});
}
window.woRaus=({k,codes,W,J,N})=>{
  if(!codes.length){WOT.delete(k);melde('Die Frage ging nicht hinaus. Prüfe das Internet.');return}let i=0;const gut=[],nicht=[...N];for(const[n,z]of W){(codes.slice(i,i+z).some(c=>c>=200&&c<300)?gut:nicht).push(n);i+=z}
  melde([gut.length?viele(gut,'bekommt','bekommen')+' eine Meldung.':'',nicht.length?viele(nicht,'bekommt','bekommen')+(gut.length?' keine.':' keine Meldung.'):'',J.length?viele(J,'hat','haben')+' gerade erst gesendet.':''].filter(Boolean).join(' '));
};
// Auf die Meldung „Wo bist du?“ getippt: Tour öffnen und einmal senden. Beim ersten Mal kommt vorher das Fenster
window.woAuf=sid=>{
  const r=TEILE[sid];window.meldungAuf(sid);if(!r)return;if(!r.wf)return;if(!OPT.wn||!OPT.so||!kurzT(OPT.name,30).trim()){OKANN=true;return soAuf(r,'ein')}
  SO={...SO,sid,art:'ein'};soLos(r);
};
Object.assign(tu,{soauf:()=>soAuf(),ozeig:()=>{ortMenue(false);ortung(!ORT)},oteil:()=>{ortMenue(false);soAuf()},oende:()=>{ortMenue(false);const r=wfTour();if(r)soEnde(r)},sostart:soStart,sover:()=>{const r=TEILE[SO?.sid];if(r)soLos(r)},sohilfe:()=>{SO=null;soHilfe()},sowahl:(i,b)=>{soLies();SO.art=b.dataset.k;soZeig();$('sof')?.querySelector('.wah[aria-checked=true]')?.focus({preventScroll:true})},
  soende:()=>{const r=wfTour();if(r)soEnde(r)},soloesch:()=>{const r=wfTour();if(r)soEnde(r)},wofrag:(i,b)=>woFrag(b.dataset.k),fzeig:(i,b)=>fahrerZeig([b.dataset.k])});
// ---- Beim anderen: mit dir geteilt
const wfAus=m=>({von:m.von,...(m.wf?{wf:m.wf}:{})});
window.teilOffen=(text,link)=>{const m=metaAus(text);if(!m)return'';const r=TEILE[m.sid];if(r?.art==='von')return'von';TEILE[m.sid]={ops:[],wg:[],...r,art:'mit',sid:m.sid,name:m.name,link,t:Date.now(),...wfAus(m)};if(OPT.tweg?.[m.sid]){const{[m.sid]:weg,...rest}=OPT.tweg;OPT.tweg=rest;TEILE[m.sid].wieder=Date.now();sichere()}merkeTeile();return m.sid};
function ladeMit(sid,m){
  const r=TEILE[sid];S.mit={sid,basis:m.cps,rev:m.rev};S.id+='_'+sid;S.name=m.name;S.title=neuerName(m.name);S.cps=m.cps.map(c=>({...c}));r.km=Math.round(T()/100)/10;r.bekannt=m.bekannt.includes(OPT.pid);r.grev=m.rev;r.neuerStand=false;r.melde=m.melde;Object.assign(r,wfAus(m));meldeAuto();
  // Hat der Besitzer entschieden, fällt weg, was er schon gesehen hat
  let L=opsGut(r.ops);r.ab=neuFuerMich(opsGut(r.ab));if(r.gesendet&&(m.fertig[OPT.pid]||0)>=r.gesendet.t){const G=r.gesendet.ops,nein=neuFuerMich(L.filter(o=>schonDabei(G,o)));r.ab=[...r.ab.filter(o=>!nein.some(q=>q.i===o.i)),...nein].slice(-50);L=L.filter(o=>!schonDabei(G,o));r.gesendet=null}
  if(L.length)wendeAn(neuFuerMich(L));S.wegNeu=false;r.ops=aenderungen();merkeTeile();
}
function mitGeaendert(){const r=meinTeil();if(!r)return;S.wegNeu=false;r.ops=aenderungen();merkeTeile();teilPlan()}
const schonDabei=(G,o)=>G.some(g=>g.t===o.t&&g.i===o.i&&g.name===o.name&&Math.abs(g.d-o.d)<30),offenMit=r=>{const g=r.gesendet?.ops||[];return r.ops.filter(o=>!schonDabei(g,o)).length||(r.gesendet&&r.ops.length!==g.length?1:0)};
function gibPaket(r){OPT.pid=istId(OPT.pid)?OPT.pid:zufallsId();sichere();return{v:1,sid:r.sid,pid:OPT.pid,name:kurzT(OPT.name,30)||'Jemand',t:Date.now(),ops:r.ops,...(r.stumm?{raus:true}:eigAdr()?{melde:[eigAdr()]}:{})}}
const gesendet=(r,p)=>{r.gesendet={t:p.t,ops:p.ops.map(({t,i,name,d})=>({t,i,name,d}))};merkeTeile();if(S&&A.art==='tour')blatt()};
// hand: der andere hat selbst auf Zurückgeben getippt
function gibZurueck(hand){const r=meinTeil();if(!r||!hand&&(vorGeht(r)||!r.kanal||!DB.an||!offenMit(r)))return;if(vorGeht(r))return vorSende(r);FERTIGR=gibPaket(r);dbPost('zurueck',{sid:r.sid,pid:FERTIGR.pid,paket:FERTIGR,kanal:r.kanal||'',pfad:r.zpfad||'',hand})}
// Der übliche Weg, r.vg: der Absender hat den Vorschlag oder weiß, wo er liegt. Nur bei Touren ohne r.wf, die vor 0.1.13 geteilt wurden, geht es noch über Link oder Dropbox von Hand
const vorGeht=r=>!!r.wf&&!!window.__bote,vonKurz=r=>r.von&&r.von.length<=14?esc(r.von):'';
// Gesendet wird nur auf Antippen, alles zusammen
function vorSende(r){const p=FERTIGR=gibPaket(r);r.ws=r.ws||zufallsId(22);merkeTeile();melde('Wird gesendet …');post.push({art:'vorschlag',tu:'setz',sid:r.sid,pid:p.pid,wf:r.wf,ws:r.ws,paket:p,dropbox:DB.an,kanal:r.kanal||'',pfad:r.zpfad||'',bekannt:!!(r.bekannt&&r.kanal)})}
window.vorschlagDa=o=>{
  const r=TEILE[o.sid],p=FERTIGR;if(!r)return;if(o.kanal)r.kanal=o.kanal;if(o.pfad)r.zpfad=o.pfad;if(!p||p.sid!==o.sid||p.t!==o.t){merkeTeile();return}
  if(!o.fehler){r.vg=true;gesendet(r,p);if(meldeGeht(r))meldeRueck(r,{...p,...(r.kanal&&o.pfad?{kanal:r.kanal}:{})},false,true);melde(p.ops.length?`Gesendet. ${r.von||'Der Absender'} entscheidet, was übernommen wird.`:'Deine Vorschläge sind zurückgezogen.');return}
  if(o.fehler==='weg')return melde('Diese Tour wird nicht mehr geteilt.');if(o.fehler==='netz')return melde('Kein Internet. Versuch es später noch einmal.');
  // Der Vermittler ist nicht da: als Meldung oder als Link von Hand
  delete r.vg;melde('');gesendet(r,p);if(meldeGeht(r))meldeRueck(r,p,true);else zeigeRueckLink(p,'')};
window.teilZurueck=o=>{const r=TEILE[o.sid],p=FERTIGR;if(o.fehler){if(o.hand)melde(o.fehler);return}if(!r||!p)return;r.kanal=o.kanal;if(o.pfad)r.zpfad=o.pfad;gesendet(r,p);if(!meldeGeht(r)){if(!r.bekannt)zeigeRueckLink(p,o.kanal);else if(o.hand)melde('Zurückgegeben.');return}meldeRueck(r,{...p,kanal:o.kanal},o.hand)};
async function zeigeRueckLink(p,kanal){
  let t;try{const b=await einpacken(new TextEncoder().encode(JSON.stringify(kanal?{...p,kanal}:p)));t=b64(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}catch(e){melde('Der Link ließ sich nicht erstellen.');return}
  if(t.length>900&&kanal){const q=await einpacken(new TextEncoder().encode(JSON.stringify({...p,ops:[],kanal})));t=b64(q).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  if(t.length>15000){melde('Das sind zu viele Änderungen für einen Link. Verbinde deine Dropbox, dann geht es.');return}
  linkFenster('Schick diesen Link zurück',kanal?'Nur dieses eine Mal. Danach gehen deine Änderungen von selbst an den Absender.':'Der Absender sieht damit deine Änderungen und entscheidet, was er übernimmt.',location.origin+location.pathname+'#zurueck='+t,S?.name||'Tour','rueck');
}
function frageZurueck(){
  const r=meinTeil();if(!r)return;const name=()=>{OPT.name=kurzT($('frage').querySelector('input').value.trim(),30);sichere();if(OPT.name)return true;$('frage').querySelector('input').focus();return false};
  if(vorGeht(r)){if(kurzT(OPT.name,30).trim())return vorSende(r);const w=vonKurz(r);
    frage('Änderungen senden',`${NAMFELD()}<p style="margin-top:12px">${zuWer(r)} sieht damit deine Änderungen und entscheidet, was übernommen wird. ${DB.an?'Gespeichert werden sie verschlüsselt in deiner Dropbox.':'Gespeichert werden sie verschlüsselt bei Cloudflare.'}</p>`,[[w?`An ${w} senden`:'Senden',()=>{if(!name())return;frageZu();vorSende(r)}],['Abbrechen',frageZu]]);$('frn').focus();return}
  if(r.kanal&&DB.an&&r.bekannt){gibZurueck(true);return}
  frage('Änderungen zurückgeben',`${NAMFELD()}<p style="margin-top:12px">${DB.an?'Über deine Dropbox gleicht die App diese Tour danach von selbst ab.':'Verbinde einmal deine Dropbox. Danach gleicht die App diese Tour von selbst ab.'}</p>`,[[DB.an?'Über Dropbox zurückgeben':'Mit Dropbox verbinden',()=>{if(!name())return;frageZu();if(DB.an)gibZurueck(true);else dbPost('verbinden',{von:'zurueck'})}],['Ohne Dropbox als Link schicken',()=>{if(!name())return;frageZu();const p=gibPaket(r);gesendet(r,p);if(meldeGeht(r))meldeRueck(r,p,true);else zeigeRueckLink(p,'')}],['Abbrechen',frageZu]]);if(!OPT.name)$('frn').focus();
}
// Deine Vorschläge in einer Tour, die jemand mit dir geteilt hat
const vorText=o=>{const n=esc(o.name||'Checkpoint');return o.t==='str'?[kmVB(o.um.von,o.um.bis),`${mehrT(o.mehr)}${o.name?', über '+n:', neuer Weg'}`]:[`${o.t==='neu'?'Neu':o.t==='weg'?'Gelöscht':o.ort?'Verschoben':'Neuer Name'}: ${n}`,`Checkpoint bei km ${km(o.d)}`]};
const abOffen=r=>opsGut(r.ab).filter(o=>!r.ops.some(q=>q.i===o.i)&&neuFuerMich([o]).length);
function vorHtml(r){
  const G=r.gesendet?.ops||[],A2=abOffen(r);if(!r.ops.length&&!A2.length)return'';const z=(o,k,t,x='')=>{const[b,s]=vorText(o);return`<div class="vor"><p><b>${b}</b><small>${s}</small></p><em class="${k}">${t}</em></div>${x}`};
  const zu=!!OPT.vzu,of=r.ops.length;return`<div class="vors"><button class="vkopf" data-tu="vorzu" aria-expanded="${!zu}"><b>Deine Vorschläge</b>${zu?`${of?`<em class="vof">${of} offen</em>`:''}${A2.length?`<em class="vab">${A2.length} abgelehnt</em>`:''}`:''}${WINKEL(zu?'r':'u')}</button>${zu?'':`<div>${r.ops.map(o=>schonDabei(G,o)?z(o,'vof','offen'):z(o,'','noch nicht geschickt')).join('')}${A2.map(o=>z(o,'vab','abgelehnt',`<div class="vkn2"><button data-tu="vorweg" data-k="${o.i}">Entfernen</button><button data-tu="vorneu" data-k="${o.i}">Noch einmal vorschlagen</button></div>`)).join('')}</div>`}</div>`;
}
Object.assign(tu,{
  vorzu:()=>{OPT.vzu=!OPT.vzu;sichere();blatt()},
  vorweg:(i,b)=>{const r=meinTeil();if(!r)return;r.ab=opsGut(r.ab).filter(o=>o.i!==b.dataset.k);merkeTeile();blatt()},
  vorneu:(i,b)=>{const r=meinTeil(),o=opsGut(r?.ab).find(q=>q.i===b.dataset.k);if(!o)return;let ohne=0;aendere(()=>ohne?'Der Weg passt nicht mehr zu dieser Route.':'Wieder in deinen Vorschlägen.',()=>{ohne=wendeAn([o])})},
  mitweiter:()=>{const r=meinTeil();if(r?.link)linkFenster('Link zur Tour','Er öffnet die Tour des Absenders. Deine Vorschläge sind erst dabei, wenn er sie angenommen hat.',location.origin+location.pathname+'#tour='+r.link,cpName(r.name)[0],true)}});
function mitHtml(){
  const r=meinTeil();if(!r)return zweiKnoepfe();const gl=meldeKann()==='ja'&&r.melde?.length&&!offenMit(r)?{an:!!(MELD.an&&!r.stumm)}:null,n=r.ops.length,o=offenMit(r),z=zeichenHtml(),drei=`<div class="reihe${o&&z?' eng':''}"><button class="knopf hell${z?'':' halb'}" data-tu="liste">Checkpoints</button><button class="knopf hell${z?'':' halb'}" data-tu="zeiten">${o?'Zeiten':'Fahrzeiten'}</button>${z}</div>`,ra='<button class="knopf hell halb" data-tu="routeauf">Route ändern</button>'+VKN;
  return`${r.neuerStand?'<div class="neuz"><button data-tu="mitneu">'+STIFT+'<span><b>Neuer Stand vom Absender</b><small>Antippen zum Laden, deine Änderungen bleiben.</small></span></button></div>':''}${r.gesendet&&!o&&(r.ops.length||!r.vg)?`<p class="klein">${r.vg?`Gesendet. ${zuWer(r)==='Wer die Tour geteilt hat'?'Der Absender':zuWer(r)} entscheidet, was übernommen wird.`:r.kanal&&r.bekannt||r.gemeldet?'Deine Änderungen sind beim Absender.':'Zurückgegeben. Der Absender entscheidet, was er übernimmt.'}${r.vg||r.bekannt||r.gemeldet?'':' <button class="plus" data-tu="mitlink">Link noch einmal zeigen</button>'}</p>`:''}${gl?schalt('mitbescheid',gl.an,'Bescheid bei Änderungen',GLOCKE):''}${vorHtml(r)}${wfHtml(r,gl)}${drei}${o?`<div class="reihe">${ra}<button class="knopf hell halb" data-tu="senden">Senden</button></div>`:''}<div class="reihe">${o?`<button class="knopf breit" data-tu="mitgib">${n===1?'1 Änderung':!n&&vorGeht(r)?'Vorschläge zurückziehen':n+' Änderungen'} ${!n&&vorGeht(r)?'':vorGeht(r)?`${vonKurz(r)?'an '+vonKurz(r)+' ':''}senden`:'zurückgeben'}</button>`:ra+'<button class="knopf halb" data-tu="senden">Senden</button>'}</div>`;
}

// ---- Beim Besitzer: Änderungen ansehen und übernehmen
const opKey=o=>[o.t,o.i,o.name,Math.round(o.d)].join('|'),partnerNeu=(r,p)=>p.neu&&p.neu.t>(p.t||0)?neuFuerMich(p.neu.ops).filter(o=>!p.abgelehnt?.includes(opKey(o))):[];
function ladeEigen(sid,m){const r=TEILE[sid];S.id+='_'+sid;S.name=m.name;S.title=neuerName(m.name);S.cps=m.cps.map(c=>({...c}));r.id=S.id;r.km=Math.round(T()/100)/10;r.rev=m.rev;r.fremd=false;r.stand=cpStand();for(const p of r.partner||[])p.t=Math.max(p.t||0,m.fertig[p.pid]||0);r.sig=teilPaket(r).sig;merkeTeile()}
const teilOffenL=()=>{const r=eigenerTeil();return(r?.partner||[]).map((p,i)=>({p,i,n:partnerNeu(r,p).length})).filter(o=>o.n)};
function teilHtml(){const L=teilOffenL();if(eigenerTeil()?.fremd)return'<div class="neuz"><button data-tu="eigneu">'+STIFT+'<span><b>Neuer Stand von deinem anderen Gerät</b><small>Antippen zum Laden. Was du hier zuletzt geändert hast, fällt dann weg.</small></span></button></div>';if(!L.length||still('p',L.map(o=>o.p.neu.t).join()))return'';return L.map(({p,i,n},k)=>`<div class="neuz"><button data-tu="teilzeig" data-i="${i}">${STIFT}<span><b>${esc(p.name)} hat etwas geändert</b><small>${n===1?'1 Änderung':n+' Änderungen'}, ${dbTag(p.neu.t)}</small></span></button>${k?'':zuX('p','Hinweis auf Änderungen')}</div>`).join('')}
function nimmRueck(r,j,mt){
  if(!j||j.v!==1||j.sid!==r.sid||!istId(j.pid)||!zahlOk(j.t))return false;r.partner=r.partner||[];let p=r.partner.find(x=>x.pid===j.pid);if(!p){if(r.partner.length>=30)return false;r.partner.push(p={pid:j.pid,t:0})}p.name=kurzT(j.name,30)||'Jemand';const ml=adrGut(j.melde),z=zahlOk(mt)?Math.min(mt,Date.now()+6e4):j.t;
  // Abgemeldet: Ältere Pakete, die noch in der Dropbox liegen, melden niemanden wieder an
  if(j.raus===true){if(z>Math.max(p.raus||0,p.mt||0)){p.raus=z;p.melde=[]}}else if(ml.length&&z>(p.raus||0)){p.melde=ml;p.mt=Math.max(p.mt||0,z)}const k=j.kanal;if(k&&typeof k==='string'&&k.length<400)p.kanal=k;
  // Große Änderungen passen in keine Meldung und keinen Link: Dann kommt nur der Verweis, und die Datei wird gleich nachgeladen
  if(k&&Array.isArray(j.ops)&&!j.ops.length)return p;if(j.t>(p.neu?.t||0)&&j.t<Date.now()+864e5)p.neu={t:j.t,ops:opsGut(j.ops)};return p;
}
// Kam ein Link mit Änderungen zurück: '' heißt, die Tour wurde nicht von hier geteilt
window.teilRueck=j=>{const r=TEILE[j?.sid];if(r?.art!=='von')return'';const p=nimmRueck(r,j);if(!p)return'';r.zeig=p.pid;merkeTeile();return r.sid};
function zeigeRueck(i){
  const r=eigenerTeil(),p=r?.partner?.[i];if(!p?.neu)return;p.gesehen=p.neu.t;merkeTeile();const L=partnerNeu(r,p),erledigt=()=>{p.t=p.neu.t;p.neu=null;vorFertig(r,p);merkeTeile();teilPlan()};if(!L.length){erledigt();blatt();melde(`${p.name} ist jetzt dabei. Neue Änderungen gibt es nicht.`);return}
  const km1=d=>km(d),zeile=o=>{const c=S.cps.find(x=>x.i===o.i),n=esc(o.name||'Checkpoint');if(o.t==='weg')return[`Gelöscht: ${n}`,`Checkpoint bei km ${km1(c.d)}`];const s=wo(o,o.d);if(!c)return[`Neu: ${n}`,`Checkpoint bei km ${km1(s.d)}${o.um?', mit Umweg':''}`];const um=(c.name||'')!==o.name,ort=Math.abs(s.d-c.d)>30&&(o.t==='neu'||o.ort);const inf=o.info&&zusJ(o)!==zusJ(c);return[`${ort?'Verschoben':um?'Neuer Name':'Neue Infos'}: ${n}`,[inf?infWorte(o,c):'',ort?`von km ${km1(c.d)} auf km ${km1(s.d)}`:'',um?`bisher ${esc(c.name||'ohne Namen')}`:''].filter(Boolean).join(', ')]};
  const w=o=>[Karte.nx(o.lon??o[1]),Karte.ny(o.lat??o[0])],B2=L.map(o=>{
    if(o.um){const X1=o.um.L,a=wo({lat:X1[0][0],lon:X1[0][1]},o.um.von),b=Core.nahe(S.points,{lat:X1[X1.length-1][0],lon:X1[X1.length-1][1]},a.d-1,a.d+(o.um.bis-o.um.von)+300),neu=X1.map(w);
      return{i:o.i,o,neu,alt:[stelle(a.d),...S.points.filter(q=>q.d>a.d&&q.d<b.d).map(w),stelle(Math.max(a.d,b.d))],ort:neu[neu.length>>1],a:a.d,b:Math.max(a.d,b.d),enden:[[a.off,X1[0]],[b.off,X1[X1.length-1]]],aus:auslass(a.d,b.d,X1.map(([lat,lon])=>({lat,lon,ele:NaN}))),passt:true,text:o.t==='str'?[kmVB(a.d,b.d)+', '+mehrT(o.mehr),o.name?'über '+esc(o.name):'Neuer Weg']:[zeile(o)[0],zeile(o)[1]]}}
    const c=S.cps.find(x=>x.i===o.i);return{i:o.i,o,ort:o.lat!=null?w(o):stelle(c.d),passt:true,text:zeile(o)}}).sort((x,y)=>(x.a??x.o.d)-(y.a??y.o.d));
  // Was ein neuer Weg auslässt, gehört zu ihm und steht nicht noch einmal einzeln da
  for(const o of B2){o.mit=[];for(const n of o.aus||[]){const k=B2.findIndex(x=>x.o.t==='weg'&&x.i===S.cps[n-1].i);if(k>=0)o.mit.push(...B2.splice(k,1).map(x=>x.o))}}
  // Beginnt ein Umweg auf einem neuen Abschnitt, geht er nur mit diesem zusammen
  for(const o of B2){o.braucht=[];for(const[off,q]of o.enden||[])if(off>40){const v=B2.find(x=>x!==o&&x.o.t==='str'&&Core.nahe(Core.measure(x.o.um.L.map(([lat,lon])=>({lat,lon,ele:NaN}))),{lat:q[0],lon:q[1]}).off<=40);if(!v)o.passt=false;else if(!o.braucht.includes(v))o.braucht.push(v)}}
  for(const k of['start','liste','optionen','zeiten','verlauf'])$(k).hidden=true;PR={r,p,B:B2,W:{}};melde('');A={art:'pruef'};alles();zeigeWeg(B2.flatMap(o=>o.neu||[o.ort]));
}
// Zwei Abschnitte für dasselbe Stück: Nur einer kann gelten
const ueberlappt=o=>o.a==null?null:PR.B.find(q=>q!==o&&q.a!=null&&!o.braucht.includes(q)&&!q.braucht.includes(o)&&PR.W[q.i]==='ja'&&Math.min(q.b,o.b)-Math.max(q.a,o.a)>20);
// Fliegt so, dass alle Punkte zu sehen sind, höchstens bis zur Stufe s
function zeigAlle(L,s){const xs=L.map(q=>q[0]),ys=L.map(q=>q[1]);FOLGT=false;fliege(mitte((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2,Math.min(passe(L,40).s,s)))}
const zeigGross=o=>zeigAlle(o.neu?[...o.neu,...o.alt]:[o.ort],512*2**14);
function pruefHtml(){
  const n=Object.values(PR.W).filter(s=>s!=='warn').length,mitL=PR.B.some(o=>o.neu);return titel('Änderungen von '+esc(PR.p.name),mitL?'Blau ist neu, grau gestrichelt ist deine Route.':'Entscheide bei jeder Änderung einzeln.')+`<div class="abl gross">${PR.B.map((o,k)=>{const s=PR.W[o.i],u=s?null:ueberlappt(o),f=o.braucht.filter(q=>PR.W[q.i]!=='ja');return`<div class="ab"><button class="abk" data-tu="pzeig" data-i="${k}" aria-label="${BST(k)} auf der Karte zeigen: ${o.text[0]}"><i>${BST(k)}</i><span>${o.text[0]}</span></button><p>${o.text[1]}</p>${s==='warn'?warn(`<b>${cpNamen(o.aus)}</b>${o.aus.length===1?'Dieser Checkpoint wird':'Diese Checkpoints werden'} dann aus deiner Tour gelöscht.`,WARN)+`<div class="reihe"><button class="knopf hell halb" data-tu="pwahl" data-i="${k}" data-k="">Abbrechen</button><button class="knopf halb" data-tu="pwahl" data-i="${k}" data-k="ja">Ja, annehmen</button></div>`:s?`<div class="abs"><strong>${s==='ja'?'Angenommen':'Abgelehnt'}</strong><button class="plus" data-tu="pwahl" data-i="${k}" data-k="">Ändern</button></div>`:`${!o.passt?'<p>Passt nicht mehr zu deiner Route.</p>':u?`<p>Überschneidet sich mit ${BST(PR.B.indexOf(u))}. Nur eins von beiden geht.</p>`:f.length?`<p>Geht nur zusammen mit ${f.map(q=>BST(PR.B.indexOf(q))).join(' und ')}.</p>`:o.aus?.length?`<p>Lässt ${cpNamen(o.aus)} aus.</p>`:''}<div class="reihe"><button class="knopf hell halb" data-tu="pwahl" data-i="${k}" data-k="nein">Ablehnen</button><button class="knopf halb" data-tu="pwahl" data-i="${k}" data-k="ja" ${!o.passt||u||f.length?'disabled':''}>Annehmen</button></div>`}</div>`}).join('')}</div><div class="reihe"><button class="knopf hell halb" data-tu="zu">Später</button><button class="knopf halb" data-tu="pfertig" ${n?'':'disabled'}>Übernehmen</button></div>`;
}
Object.assign(tu,{
  pwahl:(i,b)=>{const o=PR.B[i],k=b.dataset.k,y=$('blatt').querySelector('.abl').scrollTop;if(k==='ja'&&o.aus?.length&&PR.W[o.i]!=='warn')PR.W[o.i]='warn';else if(k)PR.W[o.i]=k;else delete PR.W[o.i];if(k!=='ja')for(const q of PR.B)if(q.braucht.includes(o)&&PR.W[q.i]==='ja')delete PR.W[q.i];blatt();$('blatt').querySelector('.abl').scrollTop=y;neuMalen()},pzeig:i=>zeigGross(PR.B[i]),
  pfertig:()=>{const{r,p,B:L,W}=PR,J=L.filter(o=>W[o.i]==='ja'),X2=L.filter(o=>W[o.i]==='nein'),ja=J.flatMap(o=>[o.o,...o.mit]),nein=X2.flatMap(o=>[o.o,...o.mit]),offen=L.length-J.length-X2.length;PR=null;A={art:'tour'};protAbgelehnt(X2.map(({o})=>o.t==='str'?`Route ändern: ${kmVB(o.um.von,o.um.bis)}`:o.t==='neu'?`Neuer Checkpoint „${o.name||'ohne Namen'}“`:o.t==='weg'?`Checkpoint „${o.name||'ohne Namen'}“ löschen`:`Checkpoint „${o.name||'ohne Namen'}“ ändern`),p.name);
    // Offenes bleibt stehen. Erst wenn alles entschieden ist, gilt das Paket als erledigt
    if(offen)p.abgelehnt=[...(p.abgelehnt||[]),...nein.map(opKey)];else{p.t=p.neu.t;p.neu=null;delete p.abgelehnt;vorFertig(r,p)}merkeTeile();teilPlan();const rest=offen?` ${offen===1?'1 Änderung ist':offen+' Änderungen sind'} noch offen.`:'';
    if(!ja.length){alles();melde('Nichts übernommen.'+rest);return}let ohne=0;aendere(()=>`${J.length===1?'1 Änderung':J.length+' Änderungen'} von ${p.name} übernommen.${rest}${ohne?' Ein Weg passte nicht mehr zu deiner Route.':''}`,()=>{for(const o of[...J].sort((x,y)=>(y.o.t==='str')-(x.o.t==='str'))){ohne+=wendeAn([o.o,...o.mit]);S.cps=Core.tidy(S.cps,1);protokoll(p.name)}})}});
// Nach Neuem sehen, auch ohne Benachrichtigungen: beim Öffnen und bei der Rückkehr alle geteilten Touren, solange die App vorn ist alle anderthalb Minuten die offene und Vorschläge zu den eigenen
let TEILA=0;
function teilPruefe(gleich,alle){
  if(navigator.onLine===false||document.hidden)return;const jetzt=Date.now();alle=(alle||!TEILA)&&jetzt-TEILA>=30000;if(!alle&&!gleich&&jetzt-TEILT<30000)return;TEILT=jetzt;if(alle)TEILA=jetzt;wfLade(true,alle);const L=[],offen=S?.mit?.sid;
  for(const r of Object.values(TEILE)){if(r.art==='von')for(const p of r.partner||[])if(p.kanal)L.push({sid:r.sid,pid:p.pid,ort:p.kanal,wf:r.wf});if(r.art==='mit'&&r.link&&(r.sid===offen||alle))L.push({sid:r.sid,ort:r.link})}
  const V=vorFrag();if(V.length)post.push({art:'vorschlag',tu:'lies',T:V});
  if(L.length)post.push({art:'teil',tu:'pruefe',L:L.sort((a,b)=>(b.sid===offen)-(a.sid===offen)).slice(0,alle?60:30)});
}
// Vorschläge, die über den Vermittler kommen. r.vab: bis hierhin schon geholt, p.vp und p.vz: was dort zu löschen ist, sobald alles entschieden ist
const vorFrag=()=>window.__bote?Object.values(TEILE).filter(r=>r.art==='von'&&r.os&&r.wf).sort((a,b)=>(b===eigenerTeil())-(a===eigenerTeil())).slice(0,40).map(r=>({sid:r.sid,os:r.os,wf:r.wf,ab:r.vab||0})):[];
window.vorschlaege=R=>{let neu=false;const K=[];for(const{sid,p:vp,z,j}of R){const r=TEILE[sid];if(r?.art!=='von')continue;r.vab=Math.max(r.vab||0,z);if(!j)continue;const alt=r.partner?.find(p=>p.pid===j.pid),v=alt?.neu?.t,p=nimmRueck(r,j,z);if(!p)continue;
    if(j.kanal&&!j.ops?.length)K.push({sid,pid:p.pid,ort:p.kanal,wf:r.wf});else{p.vp=vp;p.vz=z}if(p.neu?.t!==v||!alt)neu=true}
  merkeTeile();if(K.length)post.push({art:'teil',tu:'pruefe',L:K});if(neu)teilZeig()};
const vorFertig=(r,p)=>{if(p.vp&&r.os)post.push({art:'vorschlag',tu:'weg',os:r.os,p:p.vp,z:p.vz});delete p.vp;delete p.vz},teilZeig=()=>{if(S&&A.art==='tour'&&document.activeElement?.tagName!=='INPUT')blatt();if(!$('start').hidden&&$('bereiche'))zeigeBereiche()};
window.teilNeu=o=>{const r=TEILE[o.sid];if(!r)return;let neu=false;if(o.pid){let j;try{j=JSON.parse(o.text)}catch(e){return}if(j.pid!==o.pid)return;const v=r.partner?.find(p=>p.pid===o.pid)?.neu?.t;delete j.kanal;const p=nimmRueck(r,j);neu=p&&p.neu?.t!==v}else if(S?.mit?.sid===o.sid){const m=metaAus(o.text);if(m)r.melde=m.melde;if(m&&m.rev>S.mit.rev){r.neuerStand=true;neu=true}}else if(r.art==='mit'){const m=metaAus(o.text);if(m){r.melde=m.melde;Object.assign(r,wfAus(m));if(!r.grev)r.grev=m.rev;else if(m.rev>r.grev&&!r.neuerStand){r.neuerStand=true;neu=true}}}
  meldeAuto();if(!neu)return;merkeTeile();teilZeig()};
// ---- Aktualisieren: auf jeder Seite nach unten ziehen, in der Tour an der Leiste mit den Punkten. Ein Kreis kommt mit dem Finger, dreht sich beim Nachsehen und verschwindet wieder
// Sieht nach zurückgegebenen Änderungen, neuen Ständen geteilter Touren, eigenen Geräten, Routen in COROS, Updates und Wetter
let FRISCH=null;
function frische(){
  if(FRISCH)return FRISCH;const L=[];TEILT=Date.now();for(const r of Object.values(TEILE)){if(r.art==='von')for(const p of r.partner||[])if(p.kanal)L.push({sid:r.sid,pid:p.pid,ort:p.kanal,wf:r.wf});if(r.art==='mit'&&r.link)L.push({sid:r.sid,ort:r.link})}
  const W=[];wfLade(true);if(navigator.onLine!==false)W.push(new Promise(ok=>{window.frisch=ok;post.push({art:'frisch',L:L.slice(0,60),T:vorFrag(),coros:KST.an&&!KST.laedt})}));
  if(S&&brauchtWetter()&&!WL&&navigator.onLine!==false&&(!WIND||Date.now()-WIND.t>6e5)){WF='';W.push(Promise.resolve(holeWind()).catch(()=>{}))}
  return FRISCH=Promise.all([new Promise(ok=>setTimeout(ok,800)),Promise.race([Promise.all(W),new Promise(ok=>setTimeout(ok,12000))])]).finally(()=>{FRISCH=null});
}
{const z=$('zieher'),bogen=z.querySelector('path'),SOLL=58;let t=null,seite=null;
  const lage2=(y,dreh)=>{z.style.translate=`-50% ${y}px`;z.style.rotate=dreh+'deg';z.style.opacity=Math.min(1,y/26);bogen.style.strokeDashoffset=60*(1-.82*Math.min(1,y/SOLL))},weich=an=>{z.classList.toggle('weich',an);seite?.classList.toggle('weich',an)},schiebe=y=>{if(seite)seite.style.translate=y?`0 ${y}px`:''};
  const zurueck2=()=>{weich(true);z.style.translate='-50% 0px';z.style.opacity=0;schiebe(0);const s=seite;setTimeout(()=>{if(t?.an||FRISCH)return;z.hidden=true;z.classList.remove('weich','dreht','da');s?.classList.remove('weich')},280)};
  document.addEventListener('touchstart',e=>{t=null;if(e.touches.length!==1||FRISCH||!z.hidden||!$('frage').hidden)return;const x=e.target,p=x.closest?.('.seite'),m=p?.querySelector('main');if(p?!m||m.scrollTop>0||x.closest('.schritt,.profil,input,select'):!x.closest?.('#leiste')||!S)return;const q=e.touches[0];t={x:q.clientX,y:q.clientY,an:false,m:p?m:null,oben:(p?p.querySelector('header'):$('leiste')).getBoundingClientRect()}},{passive:true});
  document.addEventListener('touchmove',e=>{if(!t)return;const q=e.touches[0],dx=q.clientX-t.x,dy=q.clientY-t.y;if(e.touches.length>1&&!t.an){t=null;return}
    if(!t.an){if(dy<=0||Math.abs(dx)>dy||t.m&&t.m.scrollTop>0){if(Math.hypot(dx,dy)>5)t=null;return}if(e.cancelable)e.preventDefault();if(dy<8)return;t.an=true;seite=t.m;z.hidden=false;z.classList.remove('dreht','da');weich(false);z.style.left=t.oben.left+t.oben.width/2+'px';z.style.top=t.oben.bottom-44+'px';z.style.clipPath=''}
    if(e.cancelable)e.preventDefault();const y=t.zug=Math.max(0,(dy-8)*.52),g=y<SOLL?y:SOLL+(y-SOLL)*.25;lage2(g,g*3.200);schiebe(g*.9);const reif=y>=SOLL;if(reif!==z.classList.contains('reif'))z.classList.toggle('reif',reif)},{passive:false});
  const los=ab=>{const g=t;t=null;if(!g?.an)return;const reif=z.classList.contains('reif');z.classList.remove('reif');if(ab||!reif){zurueck2();return}
    weich(true);z.style.translate=`-50% ${SOLL-4}px`;schiebe(SOLL-6);z.classList.add('dreht');frische().catch(()=>{}).then(()=>{z.classList.remove('dreht');z.classList.add('da');seite=document.contains(seite)?seite:null;setTimeout(zurueck2,420)})};
  document.addEventListener('touchend',()=>los(false));document.addEventListener('touchcancel',()=>los(true));
}
setInterval(()=>teilPruefe(),90000);document.addEventListener('visibilitychange',()=>teilPruefe(false,true));
const teilNach=()=>{if(!S)return;const r=eigenerTeil();if(r){if(teilGeht(r)&&r.pfad)dbPost('stimmt',{sid:r.sid,pfad:r.pfad});teilPlan();if(r.zeig){const i=(r.partner||[]).findIndex(p=>p.pid===r.zeig);r.zeig='';merkeTeile();if(i>=0)zeigeRueck(i)}}teilPruefe(true);if(A.art==='tour'&&(r||S.mit))blatt()};
// Gleiche Tour: gleicher Name, CP zählt nicht mit, und fast gleich lang. Vorn steht die mit dir geteilte, sonst die neueste. Deine eigenen Links dazu stehen darunter
const TAUF=new Set(),teilNeues=r=>r.art==='von'?(r.partner||[]).filter(p=>p.neu&&p.neu.t>(p.t||0)&&p.neu.ops.length).map(p=>p.name):r.neuerStand?['']:[];
function teilGruppen(L){
  const G=[],key=r=>cpName(r.name||'')[0].trim().toLowerCase().replace(/\s+/g,' '),passt=(a,b)=>key(a)===key(b)&&(!a.km||!b.km||Math.abs(a.km-b.km)<=Math.max(2,a.km*.03));
  for(const r of L)if(r.art==='mit')G.push({r,U:[]});
  for(const r of L.filter(r=>r.art==='von').sort((a,b)=>(b.t||0)-(a.t||0))){const g=G.find(g=>passt(g.r,r));if(g)g.U.push(r);else G.push({r,U:[]})}
  const wo2=r=>L.indexOf(r);return G.sort((a,b)=>Math.min(...[a.r,...a.U].map(wo2))-Math.min(...[b.r,...b.U].map(wo2)));
}
const teilZeile=(r,unter,an)=>{const n=teilNeues(r),name=cpName(r.name||'')[0],o=r.art==='mit'?(r.ops||[]).length:0,a=r.art==='mit'?(r.ab||[]).length:0;return`<div class="zeile offz${unter?' unter':''}"><button data-tu="teilauf" data-id="${r.sid}"><span><b>${esc(name)}</b><small>${KST.holt===r.sid?'wird geladen …':n.length&&r.art==='von'?`Neues von ${esc(n.join(', '))}`:n.length?'neuer Stand vom Absender':`${nf.format(r.km)} km, ${unter?'geteilt '+datum(r.tag):r.art==='von'?'von dir geteilt'+wfMit(r):r.von?'geteilt von '+esc(r.von):'mit dir geteilt'}`}${r.vs&&r.bis?`<br>${r.bis>Date.now()?'Link gilt bis '+new Date(r.bis).toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'}):'Link ist abgelaufen'}`:''}</small>${o||a||aktiv(r)?`<span class="vst">${aktiv(r)?'<em class="vof">sendet deinen Standort</em>':''}${o?`<em class="vof">${o===1?'1 Vorschlag':o+' Vorschläge'} offen</em>`:''}${a?`<em class="vab">${a} abgelehnt</em>`:''}</span>`:''}</span></button>${n.length||antNeu(r)?'<em class="neu">neu</em>':''}${unter?'':pinX('teil',r.sid,name,!!an)}<button class="zu" data-tu="teilweg" data-id="${r.sid}" aria-label="${esc(name)}${unter?', deinen Link vom '+datum(r.tag):''} entfernen">${KREUZ(17)}</button>${rueckZeile(r,'teilauf',r.sid)}</div>`};
// Gibt es bei einem eigenen Link etwas Neues, steht er offen da
const teilGruppe=({r,U,an})=>{const neu=U.some(teilNeu),auf=neu||TAUF.has(r.sid)||U.some(u=>u.sid===KST.holt),n=U.length;return teilZeile(r,false,an)+(n?`<button class="ugr" data-tu="teilgr" data-id="${r.sid}" aria-expanded="${auf}">${WINKEL(auf?'u':'r')}${r.art==='mit'?`Von dir geteilt: ${n===1?'1 Link':n+' Links'}`:n===1?'1 älterer Link von dir':n+' ältere Links von dir'}</button>${auf?U.map(u=>teilZeile(u,true)).join(''):''}`:'')};
// Eine Gruppe ist angepinnt, wenn eine ihrer Touren es ist. an: steht oben, sids: alle Touren darin
const teilG=()=>{const alle=Object.values(TEILE).map(r=>({...r,km:r.km||0,tag:isoTag(new Date(r.t||0))}));return teilGruppen(auswahl(alle)).map(g=>({...g,an:[g.r,...g.U].some(r=>pinDa('teil',r.sid))}))};
function teilListe(L){
  if(!Object.keys(TEILE).length||!L.length&&!SUCHE.trim())return'';const zu=OPT.zu?.teil;
  return`<button class="klapp" data-tu="klapp" data-k="teil" aria-expanded="${!zu}">Geteilte Touren <em>${L.length}</em>${WINKEL(zu?'r':'u')}</button>${zu?'':`<div id="teill">${L.map(teilGruppe).join('')||'<p class="leise">Keine Route gefunden.</p>'}</div>`}`;
}
window.teilFehler=t=>{KST.holt=null;if(!$('start').hidden)zeigeStart();melde(t)};
const teilRaus=sid=>{{const r=TEILE[sid];if(r?.art==='mit'&&r.wf&&r.ws)wfRaus('m'+sid,{wf:r.wf,ws:r.ws,e:r.so?ortEnde(r):r.ow})}pinWeg('teil',[sid]);OPT.tweg=Object.fromEntries([...Object.entries(OPT.tweg||{}),[sid,Date.now()]].slice(-100));sichere();delete TEILE[sid];merkeTeile();post.push({art:'teil',tu:'weg',sid});if(S?.mit?.sid===sid)S=null};
// ---- QR-Code, auf dem Gerät erzeugt: Bytes, Fehlerstufe M, Größe 1 bis 25 (bis 997 Zeichen). Gibt die Zeilen als Listen aus 0 und 1 zurück, null wenn der Text zu lang ist
const QRK=[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28],QRB=[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21];
function qrCode(text){
  const D=new TextEncoder().encode(text),raw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=(v/7|0)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r},platz=v=>(raw(v)>>3)-QRK[v-1]*QRB[v-1];let v=1;while(v<=25&&platz(v)*8<4+(v<10?8:16)+D.length*8)v++;if(v>25)return null;
  const B=[],bits=(w,n)=>{for(let i=n-1;i>=0;i--)B.push(w>>i&1)};bits(4,4);bits(D.length,v<10?8:16);for(const d of D)bits(d,8);const soll=platz(v)*8;bits(0,Math.min(4,soll-B.length));while(B.length%8)B.push(0);for(let p=0xec;B.length<soll;p^=0xec^0x11)bits(p,8);
  const C=[];for(let i=0;i<B.length;i+=8)C.push(parseInt(B.slice(i,i+8).join(''),2));
  // Reed-Solomon im Körper mit 256 Elementen
  const mal=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*0x11d;z^=(y>>>i&1)*x}return z},nk=QRK[v-1],nb=QRB[v-1],G=Array(nk).fill(0);G[nk-1]=1;for(let i=0,w=1;i<nk;i++){for(let j=0;j<nk;j++){G[j]=mal(G[j],w);if(j+1<nk)G[j]^=G[j+1]}w=mal(w,2)}
  const ges=raw(v)>>3,kurz=nb-ges%nb,lk=(ges/nb|0)-nk,DB=[],KB=[];for(let i=0,k=0;i<nb;i++){const d=C.slice(k,k+=lk+(i<kurz?0:1)),r=Array(nk).fill(0);for(const x of d){const f=x^r.shift();r.push(0);G.forEach((g,j)=>r[j]^=mal(g,f))}DB.push(d);KB.push(r)}
  const E=[];for(let i=0;i<=lk;i++)for(const d of DB)if(i<d.length)E.push(d[i]);for(let i=0;i<nk;i++)for(const k of KB)E.push(k[i]);
  const n=v*4+17,M=Array.from({length:n},()=>Array(n).fill(0)),X=Array.from({length:n},()=>Array(n).fill(false)),f=(x,y,w)=>{M[y][x]=w?1:0;X[y][x]=true};
  for(let i=0;i<n;i++){f(6,i,i%2===0);f(i,6,i%2===0)}for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const a=cx+x,b=cy+y,d=Math.max(Math.abs(x),Math.abs(y));if(a>=0&&a<n&&b>=0&&b<n)f(a,b,d!==2&&d!==4)}
  if(v>1){const na=(v/7|0)+2,st=Math.ceil((v*4+4)/(na*2-2))*2,L=[6];for(let p=n-7;L.length<na;p-=st)L.splice(1,0,p);L.forEach((cx,i)=>L.forEach((cy,j)=>{if(!i&&!j||!i&&j===na-1||i===na-1&&!j)return;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)f(cx+x,cy+y,Math.max(Math.abs(x),Math.abs(y))!==1)}))}
  if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*0x1f25;const b=v<<12|r;for(let i=0;i<18;i++){const w=b>>>i&1,x=n-11+i%3,y=i/3|0;f(x,y,w);f(y,x,w)}}
  const form=m=>{let r=m;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*0x537;const b=(m<<10|r)^0x5412,g=i=>b>>>i&1;for(let i=0;i<6;i++)f(8,i,g(i));f(8,7,g(6));f(8,8,g(7));f(7,8,g(8));for(let i=9;i<15;i++)f(14-i,8,g(i));for(let i=0;i<8;i++)f(n-1-i,8,g(i));for(let i=8;i<15;i++)f(8,n-15+i,g(i));f(8,n-8,1)};form(0);
  let k=0;for(let r=n-1;r>=1;r-=2){if(r===6)r=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=r-j,y=(r+1&2)?q:n-1-q;if(!X[y][x]&&k<E.length*8){M[y][x]=E[k>>3]>>>7-(k&7)&1;k++}}}
  const MA=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2],maske=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!X[y][x]&&!MA[m](x,y))M[y][x]^=1};
  // Von acht Mustern das, das sich am besten lesen lässt
  const note=()=>{let s=0,du=0;for(const q of[0,1])for(let a=0;a<n;a++){let l=1,z='';for(let b=0;b<n;b++){const w=q?M[b][a]:M[a][b];z+=w;if(b){if(w===+z[b-1])l++;else l=1;if(l===5)s+=3;else if(l>5)s++}if(!q)du+=w}for(const t of['10111010000','00001011101'])for(let i=z.indexOf(t);i>=0;i=z.indexOf(t,i+1))s+=40}for(let y=1;y<n;y++)for(let x=1;x<n;x++)if(M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])s+=3;return s+Math.floor(Math.abs(du*20-n*n*10)/(n*n))*10};
  let best=0,min=1/0;for(let m=0;m<8;m++){maske(m);form(m);const s=note();if(s<min){min=s;best=m}maske(m)}maske(best);form(best);return M;
}
const qrBild=M=>{const n=M.length+8;return`<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR-Code" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${M.map((z,y)=>z.map((w,x)=>w?`M${x+4} ${y+4}h1v1h-1z`:'').join('')).join('')}" fill="#000"/></svg>`};
function qrFenster(M,name,rueck){frage(rueck?'Änderungen scannen':name?`„${esc(name)}“ scannen`:'Tour scannen',`<p>${rueck?'Der Absender tippt in GPX-Finish oben auf die Kamera und scannt den Code. Dann sieht er deine Änderungen.':'Der andere tippt in GPX-Finish oben auf die Kamera und scannt den Code. Mit der normalen Kamera geht es auch.'}</p>${qrBild(M)}`,[['Fertig',frageZu]])}
function linkFenster(titel,text,link,name,mitQr){
  const QR=mitQr?qrCode(link):null;
  const kann=!!navigator.share&&GERAET!=='Gerät',kop=()=>navigator.clipboard.writeText(link).then(()=>{frageZu();melde('Der Link ist kopiert.')},()=>{$('frage').querySelector('input').select();melde('Kopiere den Link aus dem Feld.')});
  frage(titel,`<p>${text}${mitQr==='rueck'&&!QR?' Für einen QR-Code sind es zu viele Änderungen, mit Dropbox geht es.':''}</p><input readonly value="${esc(link)}" aria-label="Link">`,[...(kann?[['Link teilen',()=>navigator.share({title:name,url:link}).then(frageZu,()=>{})]]:[]),...(QR&&kann?[['QR-Code zeigen',()=>qrFenster(QR,name,mitQr==='rueck')]]:[]),['Link kopieren',kop],...(QR&&!kann?[['QR-Code zeigen',()=>qrFenster(QR,name,mitQr==='rueck')]]:[]),['Fertig',frageZu]]);
}
Object.assign(tu,{teillink:(i,b)=>{const r=TEILE[b.dataset.id];if(r?.link)linkFenster('Link zur Tour',r.art==='von'?linkText(r.name):'Er öffnet die Tour des Absenders. Deine Vorschläge sind erst dabei, wenn er sie angenommen hat.',r.art==='von'?r.link:location.origin+location.pathname+'#tour='+r.link,cpName(r.name||'')[0],true)},mitgib:()=>frageZurueck(),mitlink:()=>{const r=meinTeil();if(r)zeigeRueckLink({...gibPaket(r),t:r.gesendet?.t||Date.now()},r.kanal||'')},mitneu:()=>{if(S?.mit)post.push({art:'teil',tu:'oeffne',sid:S.mit.sid,link:meinTeil().link})},teilzeig:i=>zeigeRueck(i),
  teilgr:(i,b)=>{const k=b.dataset.id;if(!TAUF.delete(k))TAUF.add(k);zeigeBereiche()},
  teilauf:(i,b)=>{if(KST.holt)return;const r=TEILE[b.dataset.id];KST.holt=r.sid;zeigeStart();post.push({art:'teil',tu:'oeffne',sid:r.sid,link:r.art==='mit'?r.link:''})},
  teilweg:(i,b)=>{const r=TEILE[b.dataset.id];if(!r)return;if(r.art==='mit')frage(`„${esc(r.name)}“ entfernen?`,`<p>Entfernt die geteilte Tour und deine Änderungen aus dieser App.${r.wf&&r.ws?r.wa===3?' Beim Ersteller verschwindest du aus den Zuschauern.':' Deine Antwort und dein Standort werden gelöscht.':''} Beim Absender bleibt die Tour, wie sie ist.</p>`,[['Entfernen',()=>{frageZu();if(r.dabei&&eigAdr())meldeAb(r,'raus');teilRaus(r.sid);zeigeStart()}],['Behalten',frageZu]]);
    else frage(`„${esc(r.name)}“ nicht mehr teilen?`,`<p>Der Link öffnet dann nichts mehr, und verschickte Dateien melden keine Änderungen mehr.${r.os?' Alle Antworten und Standorte werden gelöscht.':''} Deine Route und deine Checkpoints bleiben.</p>`,[['Teilen beenden',()=>{frageZu();if(!teilGeht(r)){melde('Dafür muss Dropbox verbunden sein.');return}dbPost('ende',{url:r.url,pfad:r.pfad})}],['Weiter teilen',frageZu]])}});
// Touren, die ich geteilt habe: mit Dropbox die Dateien dort, sonst die Links bei Cloudflare
const geteilt=()=>DB.an?DB.geteilt:Object.values(TEILE).filter(r=>r.art==='von'&&r.link);
function geteiltHtml(){
  const G=geteilt();if(!DB.an&&G.length)return`<div class="block cloud">${G.map(r=>`<div class="zeile"><span class="gt"><b>${esc(r.name)}</b></span><button class="klein2" data-tu="teillink" data-id="${esc(r.sid)}">Link</button></div>`).join('')}<p class="hin">Zum Beenden tippst du in der Übersicht auf das X neben der Tour.</p></div>`;
  return`<div class="block cloud">${G?.length?G.map((g,i)=>`<div class="zeile"><span class="gt"><b>${esc(g.name)}</b><small>geteilt am ${new Date(g.t).toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'})}</small></span><button class="klein2" data-tu="dbzeig" data-i="${i}">Link</button><button class="zu" data-tu="dbende" data-i="${i}" aria-label="${esc(g.name)} nicht mehr teilen">${KREUZ(17)}</button></div>`).join('')+'<p class="hin">Das X beendet das Teilen, der Link öffnet dann nichts mehr.</p>':`<p class="hin">${G?'Noch keine. Öffne eine Tour, tippe auf „Senden“ und dann auf „Link teilen“.':'Wird geladen …'}</p>`}</div>`;
}
function dbHtml(){
  const f=DB.fehler?`<p class="fehler" role="alert">${esc(DB.fehler)}</p>`:'';
  if(!DB.an)return`<div class="block cloud" id="dropbox"><h2>Dropbox <em>nicht verbunden</em></h2>${f}<p>Einmal anmelden, danach sichert die App von selbst: Optionen, Räder, Gepäck, Checkpoints, geteilte Touren und dein Tempo.</p><p style="margin-top:10px">Geteilte Touren bleiben mit Dropbox, bis du das Teilen beendest. Ohne Dropbox gilt ein Link 365 Tage.</p><button class="knopf" data-tu="dbverbinden" ${DB.wartet?'disabled':''}>${DB.wartet?'Anmeldung wird geöffnet …':'Mit Dropbox verbinden'}</button><p class="hin">Du meldest dich auf der Seite von Dropbox an, dein Passwort bekommt die App nicht. Sie sieht nur ihren eigenen Ordner.</p></div>`;
  return`<div class="block cloud" id="dropbox"><h2>Dropbox <em class="an">verbunden</em></h2>${f}<div class="sdatei"><b>${DB.laeuft?'Wird gesichert …':DB.fehler||!DB.zeit?'Noch nicht alles gesichert':'Gesichert'}</b><small>${DB.zeit?'zuletzt '+dbTag(DB.zeit):'noch keine Sicherung'}</small></div><button class="opt cloud-auto" data-tu="dbauto" role="switch" aria-checked="${DB.auto!==false}"><span><b>Automatisch sichern</b><small>Nach jeder Änderung, solange die App offen ist.</small></span><i></i></button>${DB.auto===false||DB.fehler?'<button class="knopf" data-tu="dbsichern">Jetzt sichern</button>':''}${dkHtml()}<button class="knopf rand" data-tu="dbladen">Sicherung laden</button><p class="hin">Zum Beispiel auf einem neuen Gerät. Die Datei liegt in deiner Dropbox im Ordner der App unter „Sicherung“.</p><button class="plus" data-tu="dbtrennen">Dropbox trennen</button></div>`;
}
// Bis 0.0.4 gab es statt MTB ein Tourenrad; eigene Namen und Gewichte bleiben
const ohneTouren=()=>{if(OPT.rad==='touren')OPT.rad='mtb';OPT.raeder=OPT.raeder.map(r=>r.a!=='touren'?r:r.n==='Tourenrad'&&r.kg===15?{...r,n:'MTB',kg:13,a:'mtb'}:{...r,a:'mtb'});
  // Bis 0.0.5 hatte das MTB nur drei Lenkerhöhen
  const H={oben:'mittel-hoch',brems:'mittel-mittel',unten:'mittel-tief',aero:'mittel-mittel'},neu=g=>H[g]||g;OPT.raeder=OPT.raeder.map(r=>r.a!=='mtb'||!(r.g in H)&&!Object.keys(r.cw||{}).some(k=>k in H)?r:{...r,...(r.g?{g:neu(r.g)}:{}),...(r.cw?{cw:Object.fromEntries(Object.entries(r.cw).map(([k,v])=>[neu(k),v]))}:{})})};
// Bis 0.1.0 galt das Gepäck für alle Räder: Jedes Rad bekommt eine eigene Kopie davon
const gepaeckJeRad=()=>{for(const r of OPT.raeder)if(!Array.isArray(r.gep))r.gep=(OPT.gep||[]).map(g=>({...g}))};gepaeckJeRad();
window.beginne=j=>{Object.assign(MELD,j.meldung||{});MELD.L=adrGut(MELD.L);Object.assign(DB,j.dropbox||{});if(j.teile)TEILE=j.teile;for(const r of Object.values(TEILE))if(!Array.isArray(r.wg))r.wg=antW(r);VER=j.version||'';Object.assign(OPT,j.opt||{});if(OPT.wz&&!OPT.vda)OPT.wz={...OPT.wz,v:true};OPT.vda=1; // Windstärke ist seit 0.1.19 voreingestellt, einmalig auch für alle, die das Wettermenü schon benutzt haben
  darNeu();ohneTouren();gehHol();gepaeckJeRad();Fahrzeit.grenzen(OPT.vmax);KST.an=!!j.coros;KST.safari=!!j.safari;OLISTE=j.offline||[];OGR=j.offGr||0;if(!S&&!j.datei)zeigeStart();neuesPruefe(j);wfRausLos()};
window.coros=j=>{
  if('an'in j)KST.an=j.an;if(j.safari!=null)KST.safari=j.safari;KST.weg2=j.weg2||'';KST.adresse=!!j.adresse;
  if('verbunden'in j){KST.wartet=false;KST.fehler=j.fehler||'';VON=j.von||VON;if(!j.verbunden){if(VON==='senden')A={art:'senden'};zeigeOptionen(VON)}else if(VON==='senden'&&S){$('start').hidden=$('optionen').hidden=true;A={art:'senden'};alles()}else if(VON==='start'||!S)zeigeStart();else zeigeOptionen(VON);return}
  if(j.gesendet){for(const k of['start','liste','optionen','verlauf'])$(k).hidden=true;A={art:'senden',stand:'ok'};alles();return}
  if(j.bei==='sende'){for(const k of['start','liste','optionen','verlauf'])$(k).hidden=true;A={art:'senden',fehler:j.fehler};alles();return}
  if(j.routen){KST.laedt=false;KST.fehler='';ROUTEN=j.neu?j.routen:[...ROUTEN,...j.routen.filter(r=>!ROUTEN.some(o=>o.id===r.id))];WEITER=j.weiter&&(j.neu||j.weiter!==WEITER)?j.weiter:null}
  if(j.fehler){KST.laedt=false;KST.holt=null;KST.fehler=j.fehler;if(!KST.an)ROUTEN=[]}
  if(!$('start').hidden)zeigeStart();if(!$('optionen').hidden)optionen();
};

// ---------------------------------------------------------------- Fahrzeiten
const dauer=s=>{const m=Math.round(s/60);return`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} h`};
// ---- Eigenes Tempo: aus den Fahrten in COROS lernen, wie lange man je Rad und Untergrund wirklich braucht. Alles bleibt auf diesem Gerät, von den Fahrten nur Summen, keine Orte
// FA: kg Gewicht aus COROS, L Fahrten {id,tag,rad,km,typ,E}, E je Untergrund [Meter, Sekunden gefahren, Sekunden gerechnet, Watt]
let FA={L:[]},FNR=0,FLAUF=false,FZAHL=0,FMEM=null;
const FMIN={km:30,v:20,n:15},fAn=()=>!!OPT.eig&&(KST.an||FA.L.length>0),fahrerKg=()=>fAn()&&KST.an&&OPT.kgc!==false&&FA.kg||OPT.fahrer,fMon=()=>[6,12,24].includes(OPT.fmon)?OPT.fmon:24,
  fAb=(m=fMon())=>{const d=new Date();d.setMonth(d.getMonth()-m);return isoTag(d)},fListe=a=>FA.L.filter(r=>r.rad===a&&r.tag>=fAb()).sort((x,y)=>x.tag<y.tag?1:-1).slice(0,FMIN.n),
  fSpeicher=()=>{FNR++;FMEM=null;post.push({art:'fahrtsp',wert:JSON.parse(JSON.stringify(FA))})};
// Neuere Fahrten zählen mehr: nach sechs Monaten noch halb
function fSumme(a){
  const k=FNR+'|'+fMon()+'|'+isoTag(new Date());if(FMEM?.k!==k)FMEM={k};if(FMEM[a])return FMEM[a];const M={};
  for(const r of fListe(a))if(r.E){const w=.5**((Date.now()-new Date(r.tag+'T12:00'))/15778e6);for(const[g,[d,t,m,w0,ms]]of Object.entries(r.E)){const o=M[g]=M[g]||{km:0,d:0,t:0,m:0,w:0,z:0};if(ms){o.w+=w0*t*w;o.z+=t*w}o.km+=d/1e3;o.d+=d*w;o.t+=t*w;o.m+=m*w}}
  for(const o of Object.values(M))o.f=o.km>=10?Math.max(.6,Math.min(1.8,(o.t+1200)/(o.m+1200))):0;return FMEM[a]=M;
}
// Auf Asphalt zählt, wievielmal so lange man braucht. Loser Boden bekommt stattdessen den Rollwiderstand, der zum gemessenen Tempo passt.
// So wird man dort mit mehr Watt schneller, aber nie schneller als auf Asphalt, wenn man es nicht wirklich war
const radFuer=a=>{const br=OPT.raeder.find(r=>r.a===a)||{a,kg:10,gep:[]},gr=Fahrzeit.griff(a,br.g);return{art:[a,gr[0],br.cw?.[gr[0]]||gr[2]].join('/'),kg:fahrerKg()+radKg(br)}};
function fBoden(a,M){
  const fa=M.a?.f||1,R={},{art,kg}=radFuer(a);
  for(const g of'kswfu'){const o=M[g];if(!o?.f)continue;const w=Math.max(40,o.z?o.w/o.z:OPT.watt),G=Fahrzeit.GRUND[a][g],ziel=Fahrzeit.tempo(w,kg,0,art,0,g)*fa/o.f;let x=.003,y=.06;for(let i=0;i<30;i++){const c=(x+y)/2;Fahrzeit.tempo(w,kg,0,art,0,[c,G[1]])>ziel?x=c:y=c}R[g]=[fa,[x,G[1]]]}
  return R;
}
const eigenF=a=>{if(!fAn()||OPT.eig===false)return null;const M=fSumme(a),B=fBoden(a,M);return g=>B[g]||M[g==='-'?'x':g]?.f||/^[bx-]?$/.test(g)&&M.a?.f||1};
// FIT-Datei: nur die Messpunkte, davon Zeit, Ort, Höhe, Strecke, Tempo und Leistung
function fitLies(B){
  const V=new DataView(B.buffer,B.byteOffset,B.byteLength),R=[],DEF={};if(B.length<14||String.fromCharCode(...B.slice(8,12))!=='.FIT')throw Error('FIT');let i=B[0],zt=0;const ende=Math.min(B.length,i+V.getUint32(4,true));
  const zahl=(p,n,art,le)=>{const s=art===0x83||art===0x85||art===1,w=n===1?B[p]:n===2?V.getUint16(p,le):n===4?V.getUint32(p,le):null;if(w===null||w===(s?2**(n*8-1)-1:2**(n*8)-1))return null;return s?n===1?V.getInt8(p):n===2?V.getInt16(p,le):V.getInt32(p,le):w};
  while(i<ende){const h=B[i++];
    if(!(h&128)&&h&64){const le=!B[i+1],g=V.getUint16(i+2,le),n=B[i+4],FL=[];i+=5;for(let k=0;k<n;k++,i+=3)FL.push([B[i],B[i+1],B[i+2]]);let dev=0;if(h&32){const m=B[i++];for(let k=0;k<m;k++,i+=3)dev+=B[i+1]}DEF[h&15]={g,le,FL,dev};continue}
    const D=DEF[h&128?h>>5&3:h&15];if(!D)throw Error('FIT');const o={};for(const[nr,n,art]of D.FL){if(D.g===20&&(nr<8||nr===253||nr===73||nr===78)||D.g===18&&(nr===5||nr===6)||D.g===0&&nr===1)o[nr]=zahl(i,n,art,D.le);i+=n}i+=D.dev;if(i>ende)break;
    if(D.g===18){R.sport=o[5];R.sub=o[6]}else if(D.g===0)R.von=o[1];if(D.g!==20)continue;if(h&128)zt+=(h&31)-(zt&31)+((h&31)<(zt&31)?32:0);else if(o[253])zt=o[253];const g=v=>v==null?null:v*180/2**31,el=o[78]??o[2],sp=o[73]??o[6];
    R.push({t:zt,lat:g(o[0]),lon:g(o[1]),ele:el==null?null:el/5-500,d:o[5]==null?null:o[5]/100,v:sp==null?null:sp/1e3,w:o[7]??null})}
  return R;
}
// Dateien von Garmin, Wahoo und anderen: FIT einzeln, gepackt (.fit.gz) oder als ZIP, wie Garmin Connect sie herausgibt
const fPack=async(b,art)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream(art))).arrayBuffer());
async function fitAus(f){
  const B=new Uint8Array(await f.arrayBuffer());if(B[0]===31&&B[1]===139)return[await fPack(B,'gzip')];if(!(B[0]===80&&B[1]===75))return[B];
  const V=new DataView(B.buffer),R=[];let e=B.length-22;while(e>=0&&V.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('ZIP');let i=V.getUint32(e+16,true);
  for(let k=V.getUint16(e+10,true);k>0&&R.length<500&&i+46<=B.length&&V.getUint32(i,true)===0x02014b50;k--){const art=V.getUint16(i+10,true),g=V.getUint32(i+20,true),n=V.getUint16(i+28,true),p=V.getUint32(i+42,true),name=new TextDecoder().decode(B.slice(i+46,i+46+n));i+=46+n+V.getUint16(i+30,true)+V.getUint16(i+32,true);
    if(!/\.fit(\.gz)?$/i.test(name)||g>4e7)continue;const s=p+30+V.getUint16(p+26,true)+V.getUint16(p+28,true);let b=B.slice(s,s+g);if(art===8)b=await fPack(b,'deflate-raw');if(b[0]===31&&b[1]===139)b=await fPack(b,'gzip');R.push(b)}
  return R;
}
// Passt eine Fahrt? Gibt sie zurück oder den Grund, warum nicht
function fPruefe(R){
  if(R.sport!=null&&R.sport!==2&&R.sport!==21)return'keine Radfahrt';if(R.von===260||R.sub===58||R.sub===6)return'virtuell';let t=0,d=0,a=null,o=0;for(const r of R){if(r.lat!=null)o++;if(a){const dt=r.t-a.t,v=r.v??(r.d!=null&&a.d!=null?(r.d-a.d)/Math.max(1,dt):r.lat!=null&&a.lat!=null?Core.hav(a,r)/Math.max(1,dt):0);if(dt>0&&dt<=5&&v>.8){t+=dt;d+=v*dt}}a=r}
  if(o<100)return'ohne Ort';const km=Math.round(d/10)/100,z=new Date((R[0].t+631065600)*1e3),tag=isoTag(z);if(km<FMIN.km)return`unter ${FMIN.km} km`;if(d/t*3.6<FMIN.v)return`unter ${FMIN.v} km/h`;if(tag<fAb(24))return'älter als zwei Jahre';if(z>Date.now()+864e5)return'falsches Datum';return{id:'d'+R[0].t,tag,km,v:Math.round(d/t*36)/10,R};
}
let FD=null; // Stand beim Laden von Dateien
async function fDateien(L){
  if(FD)return;FD='Dateien werden gelesen …';fZeig();const gut=[],nein=new Map(),weg=g=>nein.set(g,(nein.get(g)||0)+1);
  for(const f of[...L].slice(0,200)){let B=[];try{B=f.size>2e8?[]:await fitAus(f)}catch(e){}if(!B.length){weg('keine FIT-Datei');continue}for(const b of B){let r;try{r=fPruefe(fitLies(b))}catch(e){r='nicht lesbar'}if(typeof r==='string')weg(r);else if(gut.some(q=>q.id===r.id)||FA.L.some(q=>q.id===r.id&&q.E))weg('schon da');else gut.push(r)}await warteMs(0)}
  FD=null;fZeig();const N=[...nein.values()].reduce((s,n)=>s+n,0),warum=N?` ${N===1?'Eine weitere passt':N+' weitere passen'} nicht: ${[...nein.keys()].join(', ')}.`:'';
  if(!gut.length){frage('Keine passende Fahrt','<p>'+(N?'Nicht verwendet: '+[...nein].map(([g,n])=>`${n} ${g}`).join(', ')+'.':'In den Dateien ist keine Radfahrt.')+`</p><p style="margin-top:8px">Es zählen Radfahrten ab ${FMIN.km} km mit mindestens ${FMIN.v} km/h im Schnitt.</p>`,[['Fertig',frageZu]]);return}
  frage('Welches Rad war es?',`<p>${gut.length===1?'1 Fahrt':gut.length+' Fahrten'} erkannt, ${nf0.format(gut.reduce((s,r)=>s+r.km,0))} km.${warum}</p>`,[...ARTEN.map(([a,t])=>[a==='gravel'?'Gravelbike':t,()=>{frageZu();fNimm(gut,a)}]),['Abbrechen',frageZu]]);
}
async function fNimm(gut,rad){
  gut.sort((x,y)=>x.tag<y.tag?1:-1);const J=gut.slice(0,FMIN.n);let n=0,karte=false;
  for(const g of J){FD=`Fahrt ${n+1} von ${J.length} wird ausgewertet …`;fZeig();try{const{R,...r}=g;r.rad=rad;r.E=await fRechne(R,rad);FA.L=FA.L.filter(q=>q.id!==r.id);FA.L.push(r);n++}catch(e){if(e.message==='Karte'){karte=true;break}}}
  FD=null;if(n){OPT.eig=true;sichere();fSpeicher();fNeu()}fZeig();melde(karte?`${n?n+' ausgewertet. ':''}Für die übrigen fehlt die Karte. Prüfe das Internet und lade sie noch einmal.`:n===1?'1 Fahrt ausgewertet.':n+' Fahrten ausgewertet.');
}
async function fRechne(R,rad){
  // Strecke aus den Messpunkten, alle zehn Meter einer
  const P=[];let d=0,l=null;for(const r of R){if(r.lat==null||r.lon==null)continue;if(l){const h=Core.hav(l,r);if(h>2000&&r.t-l.t<60)continue;d+=h}r.m=d;l=r;const q=P[P.length-1];if(!q||d-q.d>=10)P.push({lat:r.lat,lon:r.lon,ele:r.ele??q?.ele??0,d})}
  if(P.length<100)throw Error('ohne Ort');const u=await Karte.untergrund(P,Core.at);if(!u||u.fehlt||!u.genau)throw Error('Karte');const n=u.text.length,s=P[P.length-1].d/n,E={},da=new Uint8Array(n);
  let a=null;for(const r of R){if(r.m==null)continue;if(a){const dt=r.t-a.t,v=r.v??(r.m-a.m)/Math.max(1,dt);if(dt>0&&dt<=5&&v>.8){const k=Math.min(n-1,Math.floor(r.m/s)),g=u.text[k]==='-'?'x':u.text[k],o=E[g]=E[g]||{d:0,t:0,m:0,w:0,z:0};o.t+=dt;if(r.w!=null){o.w+=r.w*dt;o.z+=dt}if(!da[k]){da[k]=1;o.d+=s}}}a=r}
  const br=OPT.raeder.find(r=>r.a===rad)||{a:rad,kg:10,gep:[]},gr=Fahrzeit.griff(rad,br.g),art=[rad,gr[0],br.cw?.[gr[0]]||gr[2]].join('/'),kg=(FA.kg||OPT.fahrer)+radKg(br),grund=x=>u.text[Math.max(0,Math.min(n-1,Math.floor(x/s)))],Z={};
  for(const[g,o]of Object.entries(E)){if(o.d<200)continue;const w=o.z>o.t*.7?o.w/o.z:OPT.watt,f=Fahrzeit.rechne(P,Core.at,Math.max(40,w),kg,art,null,0,grund).zeit;for(let k=0;k<n;k++)if(da[k]&&(u.text[k]==='-'?'x':u.text[k])===g)o.m+=f((k+1)*s)-f(k*s);Z[g]=[o.d,o.t,o.m,w,o.z>o.t*.7?1:0,2].map(Math.round)}
  return Z;
}
// Bis 0.1.11 war loser Boden fest auf 18 bis 32 km/h begrenzt. Damals ausgewertete Fahrten werden sofort umgerechnet, die aus COROS danach einmal neu geladen (neu)
const FALT={rennrad:{k:[.0095,22],s:[.012,24],w:[.018,20],f:[.018,18],u:[.012,25]},gravel:{k:[.009,24],s:[.010,27],w:[.014,23],f:[.014,20],u:[.011,32]},mtb:{k:[.011,25],s:[.012,28],w:[.015,24],f:[.016,20],u:[.015,32]}};
for(const[r,L]of Object.entries({rennrad:[10,6,4,3.5,3.5,3.5],gravel:[14,10,6,4,3.5,3.5],mtb:[18,14,10,7,5,4]}))L.forEach((v,i)=>FALT[r][i]=[FALT[r].f[0],v]);
function fNeueGrenze(L){let n=0;for(const r of L)for(const[g,e]of Object.entries(r.E||{}))if(e[5]!==2){
  const alt=FALT[r.rad]?.[g];if(alt){const{art,kg}=radFuer(r.rad),w=Math.max(40,e[3]||OPT.watt);e[2]=Math.round(e[2]*Fahrzeit.tempo(w,kg,0,art,0,alt)/Fahrzeit.tempo(w,kg,0,art,0,g))}
  e[4]=e[4]||0;e[5]=2;n++;if(r.id&&r.id[0]!=='d')r.neu=1}return n}
// Beim Öffnen: Liste höchstens alle zwölf Stunden, dann einige Aufzeichnungen, neueste zuerst. COROS begrenzt, wie viele es am Tag herausgibt
const fGeht=r=>(!r.nein||r.nd!==isoTag(new Date()))&&((r.nein||0)<3||r.nd<fAb(1));let FERR=0;addEventListener('visibilitychange',()=>setTimeout(fahrtenLos,3000));
const fNaechste=()=>{const J=['rennrad','gravel','mtb'].map(a=>[fListe(a).filter(r=>r.E&&!r.neu).length,fListe(a).filter(r=>(!r.E||r.neu)&&fGeht(r)).sort((x,y)=>x.tag<y.tag?1:-1)[0]]).filter(x=>x[1]).sort((x,y)=>x[0]-y[0]);return J[0]?.[1]};
function fahrtenLos(jetzt){
  if(!KST.an||!fAn()||FLAUF||navigator.onLine===false||document.hidden||KST.laedt||KST.holt)return;
  if(jetzt||Date.now()-(FA.stand||0)>432e5){FLAUF=true;post.push({art:'fahrten',tu:'liste',ab:fAb(24).replace(/-/g,'')});fZeig();return}
  // Beim ersten Mal so viele, wie COROS an einem Tag herausgibt. Danach fünf je Öffnen
  if(FA.pause&&(FZAHL>=5||FA.pause===isoTag(new Date())))return;const r=fNaechste();if(!r)return;FLAUF=true;FZAHL++;post.push({art:'fahrten',tu:'hole',id:r.id,typ:r.typ});fZeig();
}
const fZeig=()=>{if(!$('optionen').hidden&&RT==='rad')optRuhig()},fWeiter=()=>{FLAUF=false;fZeig();setTimeout(fahrtenLos,1500)};
window.fahrtenDa=j=>{if(j&&Array.isArray(j.L)){FA={...j,L:j.L.filter(r=>r&&/^d?\d+$/.test(r.id)&&/^\d{4}-\d\d-\d\d$/.test(r.tag))};if(fNeueGrenze(FA.L))fSpeicher();FNR++;FMEM=null}setTimeout(fahrtenLos,6000)};
window.fahrtListe=o=>{
  if(o.fehler){FA.fehler=o.fehler;FLAUF=false;fZeig();return}delete FA.fehler;if(!fAn()){FLAUF=false;return}if(o.kg>=25&&o.kg<=250)FA.kg=Math.round(o.kg*10)/10;const alt=new Map(FA.L.map(r=>[r.id,r]));
  FA.L=o.L.filter(r=>r.km>=FMIN.km&&r.v>=FMIN.v).map(r=>{const q=alt.get(r.id);return q&&q.rad===r.rad?{...q,...r}:r}).slice(0,400);const da=alt=>FA.L.some(q=>q.rad===alt.rad&&q.tag===alt.tag&&Math.abs(q.km-alt.km)<=alt.km*.01);for(const r of alt.values())if(r.id[0]==='d'&&!da(r))FA.L.push(r);FA.stand=Date.now();fSpeicher();fNeu();fWeiter();
};
window.fahrt=async o=>{
  const r=FA.L.find(r=>r.id===o.id);if(!r||!fAn()){FLAUF=false;return}if(o.b){FERR=0;const h=isoTag(new Date());FA.heut=[h,(FA.heut?.[0]===h?FA.heut[1]:0)+1]}else if(!o.netz&&++FERR>1)o.grenze=true;if(o.grenze){FERR=0;FA.pause=isoTag(new Date());fSpeicher();FLAUF=false;fZeig();return}if(o.netz){FLAUF=false;fZeig();return}
  try{if(!o.b)throw Error('leer');r.E=await fRechne(fitLies(o.b),r.rad);delete r.nein;delete r.neu}catch(e){if(e.message==='Karte'){FLAUF=false;fZeig();return}r.nein=(r.nein||0)%3+1;r.nd=isoTag(new Date());if(r.E)delete r.neu}if(!FA.L.includes(r)){FLAUF=false;return}fSpeicher();fNeu();fWeiter();
};
// Neue Zeiten zeigen, ohne ein Eingabefeld wegzunehmen
const fNeu=()=>{if(S)belagDa(S)};
// Tabelle: Tempo in der Ebene ohne Wind je Untergrund und Leistung, mit dem eigenen Faktor gerechnet
const FWATT=[100,150,200];
// Höchsttempo je Rad und Untergrund, eingeklappt in den Optionen
let VAUF=false;const VREIHE=[['a','Asphalt, befestigt'],['p','Pflaster'],['k','Kopfstein&shy;pflaster'],['l','Schotter, Feldweg, Pfad'],['t','Singletrail']],VRAD=[['rennrad','Rennrad'],['gravel','Gravel'],['mtb','MTB']];
const vmaxHtml=()=>`<div class="fach vm"><button class="oz" data-tu="vauf" aria-expanded="${VAUF}"><b>Höchsttempo</b><em>${OPT.vmax?'angepasst':''}</em>${WINKEL(VAUF?'o':'u')}</button>${VAUF?`<p>Schneller rechnet die App dich nie, auch nicht bergab.</p><table><tr><th scope="col">km/h</th>${VRAD.map(([,t])=>`<th scope="col">${t}</th>`).join('')}</tr>${VREIHE.map(([g,t])=>`<tr><th scope="row">${t}</th>${VRAD.map(([r,n])=>`<td><input data-vm="${r}/${g}" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="2" value="${OPT.vmax?.[r]?.[g]||Fahrzeit.VSTD[r][g]}" aria-label="${t.replace('&shy;','')}, ${n}"></td>`).join('')}</tr>`).join('')}</table><p>Erlaubt sind 10 bis 90 km/h.</p>${OPT.vmax?'<button class="vstd" data-tu="vstd">Standardwerte</button>':''}`:''}</div>`;
const vNeu=()=>{Fahrzeit.grenzen(OPT.vmax);FNR++;FMEM=null;sichere();fNeu()};
tu.vauf=()=>{VAUF=!VAUF;optRuhig()};tu.vstd=()=>{delete OPT.vmax;vNeu();optRuhig()};
addEventListener('change',e=>{const k=e.target.dataset?.vm;if(!k)return;const[r,g]=k.split('/'),v=Math.round(zahl(e.target.value)),std=Fahrzeit.VSTD[r][g],V=JSON.parse(JSON.stringify(OPT.vmax||{}));
  if(!(v>=10&&v<=90)){e.target.value=OPT.vmax?.[r]?.[g]||std;melde('Erlaubt sind 10 bis 90 km/h.');return}
  e.target.value=v;V[r]={...V[r]};if(v===std)delete V[r][g];else V[r][g]=v;if(!Object.keys(V[r]).length)delete V[r];if(Object.keys(V).length)OPT.vmax=V;else delete OPT.vmax;vNeu();setTimeout(optRuhig,50)});
const FARM=new Set();tu.farm=(i,b)=>{const k=b.dataset.k;FARM.has(k)?FARM.delete(k):FARM.add(k);optRuhig()};
function fTabelle(a,M){
  const{art,kg}=radFuer(a),B=fBoden(a,M),K=Object.entries(M).filter(([g,o])=>g!=='x'&&o.km>=.5).sort((x,y)=>y[1].km-x[1].km);if(!K.length)return'';
  const z=Object.values(M).reduce((s,o)=>s+o.z,0),w=Object.values(M).reduce((s,o)=>s+o.w,0),arm=K.some(([,o])=>!o.f),viele=K.some(([,o])=>o.f);
  return`<table class="eigt"><tr><th scope="col">km/h bei</th>${FWATT.map(x=>`<th scope="col">${x} W</th>`).join('')}</tr>${[...K.filter(([,o])=>o.f),...(arm&&viele?[0]:[]),...(arm&&(FARM.has(a)||!viele)?K.filter(([,o])=>!o.f):[])].map(x=>{if(!x)return`<tr class="mehr"><th scope="row" colspan="${FWATT.length+1}"><button data-tu="farm" data-k="${a}" aria-expanded="${FARM.has(a)}"><span>Weitere, unter 10 km</span>${WINKEL(FARM.has(a)?'o':'u')}</button></th></tr>`;const[g,o]=x;return`<tr${o.f?'':' class="arm"'}><th scope="row">${bPunkt(g)}<span>${bName(g)}<small>${nf0.format(Math.max(1,o.km))} km</small></span></th>${FWATT.map(x=>`<td>${nf.format(Math.round(Fahrzeit.tempo(x,kg,0,art,0,B[g]?B[g][1]:g)*36/(B[g]?B[g][0]:o.f||1))/10)}</td>`).join('')}</tr>`}).join('')}</table><p class="hin">In der Ebene ohne Wind. ${z?`Gemessen im Schnitt mit ${Math.round(w/z)} Watt, die anderen Werte rechnet die App daraus.`:`Ohne Leistungsmesser rechnet die App mit den ${OPT.watt} Watt von unten.`}${arm&&(FARM.has(a)||!viele)?' Grau: noch unter 10 km, Schätzung der App.':''}</p>`;
}
function fHtml(){
  const lad=`<button class="knopf rand" data-tu="fdat" ${FD?'disabled':''}>Fahrten als Datei laden</button><p class="hin">FIT-Dateien von Garmin, Wahoo und anderen, auch als ZIP. Du kannst mehrere auf einmal wählen.</p>`,stand=FD?`<p class="hin" role="status">${FD}</p>`:'',regel=`<p class="hin">Je Rad zählen die neuesten ${FMIN.n} Fahrten ab ${FMIN.km} km mit mindestens ${FMIN.v} km/h im Schnitt. Zwift und andere virtuelle Fahrten nicht.</p>`,datei=FA.L.filter(r=>r.id[0]==='d').length;
  const kopf=`<h2>Aus deinen Fahrten${KST.an?' <em class="an">COROS</em>':''}</h2><p>Die App lernt aus deinen Fahrten, wie schnell du auf welchem Untergrund bist.</p>`;
  if(!KST.an&&!FA.L.length)return`<div class="block cloud" id="eigen">${kopf}<button class="knopf" data-tu="verbinden" ${KST.wartet?'disabled':''}>${KST.wartet?'Anmeldung wird geöffnet …':'Mit COROS verbinden'}</button>${lad}${stand}${regel}<p class="hin">Ausgewertet wird nur auf diesem Gerät.</p></div>`;
  const A=ARTEN.map(([a,t])=>[a,a==='gravel'?'Gravelbike':t,fListe(a)]).filter(x=>x[2].length),alle=A.flatMap(x=>x[2]),fertig=alle.filter(r=>r.E&&!r.neu).length,offen=alle.filter(r=>(!r.E||r.neu)&&fGeht(r)).length;
  const st=stand||(KST.an&&FA.fehler?`<p class="fehler" role="alert">${esc(FA.fehler)}</p>`:KST.an&&!FA.stand?'<p class="hin" role="status">Deine Fahrten werden geladen …</p>':!alle.length?'<p class="hin">In dieser Zeit gibt es keine passende Fahrt.</p>':offen?`<p class="hin" role="status">${fertig} von ${alle.length} Fahrten ausgewertet. ${FLAUF?'Die nächste wird geladen …':FA.pause===isoTag(new Date())?`${FA.heut?.[0]===FA.pause?`COROS hat heute ${FA.heut[1]===1?'eine herausgegeben und':FA.heut[1]+' herausgegeben und'} gibt keine weiteren. Morgen geht es weiter.`:'COROS gibt heute keine weiteren heraus, morgen geht es weiter.'}`:FA.pause?'Bei jedem Öffnen kommen einige dazu.':'Lass die App offen, dann geht es gleich weiter.'}</p>`:`<p class="hin">${alle.length===1?'Die eine Fahrt ist':`Alle ${alle.length} Fahrten sind`} ausgewertet.</p>`);
  return`<div class="block cloud" id="eigen">${kopf}
<button class="opt cloud-auto" data-tu="eig" role="switch" aria-checked="${!!OPT.eig}"><span><b>Fahrzeiten daran anpassen</b></span><i></i></button>${OPT.eig?`${KST.an?`<button class="opt cloud-auto" style="margin-top:0" data-tu="kgc" role="switch" aria-checked="${OPT.kgc!==false}"><span><b>Gewicht aus COROS</b><small>${FA.kg?kgT(FA.kg)+' kg, Rad und Gepäck kommen dazu':'wird geladen'}</small></span><i></i></button>`:''}
<p style="margin-top:10px;font-weight:600">Wie weit zurück</p><div class="drei fmon" role="group" aria-label="Zeitraum">${[[6,'6 Monate'],[12,'1 Jahr'],[24,'2 Jahre']].map(([m,t])=>`<button data-tu="fmon" data-k="${m}" aria-pressed="${m===fMon()}">${t}</button>`).join('')}</div>${regel}${st}`:`<p class="hin">${KST.an?'Die App lädt dafür nach und nach je Rad bis zu 15 Aufzeichnungen aus COROS, je Fahrt etwa ein halbes Megabyte. ':''}Ausgewertet wird nur auf diesem Gerät.</p>${stand}`}${lad}${datei?`<button class="plus" data-tu="fweg">${datei===1?'Die geladene Fahrt löschen':`Die ${datei} geladenen Fahrten löschen`}</button>`:''}</div>`+
    (OPT.eig?A.map(([a,t,L])=>{const M=fSumme(a),v=Object.values(M),d=v.reduce((s,o)=>s+o.d,0),z=v.reduce((s,o)=>s+o.t,0);return`<div class="block eigr"><h2>${t}</h2><p>${L.length===1?'1 Fahrt':L.length+' Fahrten'}, ${nf0.format(L.reduce((s,r)=>s+r.km,0))} km${z?`, im Schnitt ${nf.format(Math.round(d/z*36)/10)} km/h`:''}</p>${fTabelle(a,M)}</div>`}).join(''):'');
}
const nf0=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
const ARTEN=[['rennrad','Rennrad'],['gravel','Gravel'],['mtb','MTB']],kgT=v=>String(Math.round(v*10)/10).replace('.',','),meinRad=()=>OPT.raeder[OPT.rnr]||OPT.raeder[0],meinGriff=()=>Fahrzeit.griff(meinRad().a,meinRad().g),meinCw=(g=meinGriff()[0])=>meinRad().cw?.[g]||Fahrzeit.griff(meinRad().a,g)[2],radArt=(g=meinGriff()[0])=>[meinRad().a,g,meinCw(g)].join('/'),cwT=v=>v.toFixed(3).replace(/0$/,'').replace('.',','),radKg=r=>r.kg+r.gep.reduce((s,g)=>s+(g.an?g.kg:0),0),gewicht=()=>Math.round((fahrerKg()+radKg(meinRad()))*10)/10;
const HIMMEL=r=>['Nord','Nordost','Ost','Südost','Süd','Südwest','West','Nordwest'][Math.round(((r+360)%360)/45)%8];
const ortWind=(d,t)=>{const o=windBei(d,t);return o?`${Math.round(o.v)} km/h aus ${['Nord','Nordost','Ost','Südost','Süd','Südwest','West','Nordwest'][Math.round(((o.r+360)%360)/45)%8]}`:''};
// Untergrund: BEL.text gehört zur ursprünglichen Strecke, für geänderte Strecken wird die nächste bekannte Stelle gesucht
let BEL=null,BLAUF=0,GR=null,BNR=0;
const grobB=()=>!BEL||BEL.grob;
const setzeBelag=t=>{const P=S.basisP,n=Math.max(1,Math.round(P[P.length-1].d/50));BNR++;if(!t||t.replace('?','').length!==n){BEL=null;return false}const s=P[P.length-1].d/n,kx=Math.cos(P[0].lat*Math.PI/180)*111195/40,ky=111195/40,Z=new Map();
  for(let i=0;i<n;i++){const p=Core.at(P,(i+.5)*s),x=p.lon*kx,y=p.lat*ky,k=Math.floor(x)+'/'+Math.floor(y);const o=[x,y,t[i]];Z.has(k)?Z.get(k).push(o):Z.set(k,[o])}BEL={t:t.slice(0,n),Z,kx,ky,grob:/\?$|^[bu-]*$/.test(t)};GR=null;return true};
// Geänderte Strecke: Für neue Stücke den Untergrund nachholen
const NACHB=new WeakSet();function nachBelag(P){if(NACHB.has(P))return;NACHB.add(P);const s=S;setTimeout(async()=>{if(S!==s||S.points!==P)return;const r=await Karte.untergrund(P,Core.at,()=>S!==s||S.points!==P).catch(()=>null);if(!r||r.fehlt||S!==s||S.points!==P||!BEL)return;grundF([...r.text],P[P.length-1].d/r.text.length,P);BNR++;belagDa(S)},700)}
function grundF(G,s,P){const n=G.length,f=d=>G[Math.max(0,Math.min(n-1,Math.floor(d/s)))];
  // Zusammenhängende Stücke gleicher Art zwischen zwei Stellen: [von, bis, Art]
  f.teile=(v,b)=>{const L=[];for(let i=Math.floor(v/s);i<n&&i*s<b;i++){const g=G[i]==='-'?'x':G[i],l=L[L.length-1],e=Math.min(b,(i+1)*s);if(l&&l[2]===g)l[1]=e;else L.push([Math.max(v,i*s),e,g])}return L};GR={P,B:BEL,f};return f}
function belag(){
  if(!BEL)return null;if(GR&&GR.P===S.points&&GR.B===BEL)return GR.f;const P=S.points,T=P[P.length-1].d,n=Math.max(1,Math.round(T/50)),s=T/n;let G=[];
  if(P===S.basisP)G=[...BEL.t];else for(let i=0;i<n;i++){const p=Core.at(P,(i+.5)*s),x=p.lon*BEL.kx,y=p.lat*BEL.ky;let v=1,g='-';for(let a=Math.floor(x)-1;a<=Math.floor(x)+1;a++)for(let b=Math.floor(y)-1;b<=Math.floor(y)+1;b++)for(const o of BEL.Z.get(a+'/'+b)||[]){const d=(o[0]-x)**2+(o[1]-y)**2;if(d<v){v=d;g=o[2]}}G.push(g)}
  if(P!==S.basisP&&G.filter(g=>g==='-').length>[...BEL.t].filter(g=>g==='-').length+2)nachBelag(P);return grundF(G,s,P);
}
// Watt nur für diese Tour, vom Schieberegler in den Fahrzeiten. Ohne eigenen Wert gilt der aus den Optionen
const wattSl=()=>S.mit?.sid||S.id||'',tWatt=()=>{const v=S&&OPT.twatt?.[wattSl()];return v>=40&&v<=600?v:OPT.watt},setzeWatt=v=>{const k=wattSl(),W={...OPT.twatt};delete W[k];if(v&&v!==OPT.watt)W[k]=v;OPT.twatt=Object.fromEntries(Object.entries(W).slice(-60))},wattGr=()=>[Math.min(60,OPT.watt,tWatt()),Math.max(300,Math.ceil(Math.max(OPT.watt,tWatt())/50)*50+50)];
const rechneWeg=(wind,ab,g=belag())=>Fahrzeit.rechne(S.points,Core.at,tWatt(),gewicht(),radArt(),wind,ab,g,eigenF(meinRad().a));
async function holeBelag(){
  const n=++BLAUF,s=S,r=await Karte.untergrund(S.basisP,Core.at,()=>n!==BLAUF||S!==s).catch(()=>null);if(!r||r.fehlt||n!==BLAUF||S!==s||!r.genau&&BEL&&!/^[bu-]*$/.test(BEL.t)||!setzeBelag(r.text+(r.genau?'':'?')))return;
  post.push({art:'belag',id:S.id,wert:r.text+(r.genau?'':'?')});belagDa(S);
}
// Neu zeichnen, aber niemandem das Eingabefeld unter den Fingern wegnehmen
function belagDa(s){if(S!==s)return;const e=document.activeElement;if(/^(INPUT|TEXTAREA)$/.test(e?.tagName)&&e.closest('#blatt,#liste,#zeiten')){setTimeout(()=>belagDa(s),400);return}ZP=null;zeiten();if($('zeiten').hidden)alles()}
// ---- Beschaffenheit: Streifen, Legende und Stellen auf der Karte
const BART={a:['Asphalt','#4b4f54'],p:['Pflaster','#b9bec4'],k:['Kopfsteinpflaster','#7a4fa3'],s:['Schotter','#e3b341'],w:['Feld-, Waldweg','#8a5527'],f:['Pfad','#ef8fc0'],b:['Befestigt','#8a8f96'],u:['Unbefestigt','#c9a27a'],x:['Unbekannt','#fff']};for(let i=0;i<6;i++)BART[i]=['Singletrail S'+i,'#0b7fb8'];
let BZ=null;const gruppe=k=>/\d/.test(k)?'t':k,bName=k=>k==='t'?'Singletrail':BART[k][0],bFarbe=k=>k==='t'?'#0b7fb8':BART[k][1],bPunkt=k=>`<i class="bp" style="background:${bFarbe(k)}"></i>`;
const bSumme=(v,b,art=k=>k)=>{const m={};for(const[x,y,k]of belag().teile(v,b))m[art(k)]=(m[art(k)]||0)+y-x;return Object.entries(m).filter(([k,d])=>d>=50||b-v<100).sort((a,b)=>(a[0]==='x')-(b[0]==='x')||b[1]-a[1])};
const bBand=(v,b)=>`<svg class="bband" viewBox="0 0 1000 10" preserveAspectRatio="none" aria-hidden="true">${belag().teile(v,b).map(([x,y,k])=>`<rect x="${((x-v)/(b-v)*1e3).toFixed(1)}" width="${((y-x)/(b-v)*1e3+.6).toFixed(1)}" height="10" fill="${BART[k][1]}"/>`).join('')}</svg>`;
// Je Abschnitt die drei längsten Arten, der Rest zusammengefasst
const bLeg=(v,b)=>{const L=bSumme(v,b),z=L.length>4?L.splice(3):[];return`<span class="bleg">${L.map(([k,d])=>`<span>${bPunkt(k)}${bName(k)} ${km(d)}</span>`).join('')}${z.length?`<span>${z.length} weitere ${km(z.reduce((s,[,d])=>s+d,0))}</span>`:''}</span>`};
// Nur zeigen, wenn wenigstens etwas bekannt ist
const bDa=()=>belag()?.teile(0,T()).some(t=>t[2]!=='x');
const bAbschnitt=(v,b)=>bDa()&&b-v>=50?`${bBand(v,b)}${bLeg(v,b)}`:'';
// Streifen auf der Tour: antippen öffnet die Übersicht. Ist eine Art gewählt, steht hier, was die Karte zeigt
function bStreifen(){
  if(!bDa())return'';if(BZ){const L=belag().teile(0,T()).filter(t=>t[2]===BZ),d=L.reduce((s,t)=>s+t[1]-t[0],0);if(L.length)return`<div class="bstr"><span>${bPunkt(BZ)}<b>${bName(BZ)}</b> ${km(d)} km, ${L.length===1?'eine Stelle':L.length+' Stellen'}</span><button data-tu="bzaus" aria-label="Stellen ausblenden">${KREUZ(16)}</button></div>`;BZ=null}
  const L=bSumme(0,T(),gruppe),breit=(WEIT?380:innerWidth)-34;let platzB=0;const kurz={k:'Kopfstein',w:'Feldweg',t:'Trail'};return`<button class="bstr" data-tu="beschaff" aria-label="Beschaffenheit der Strecke">${bBand(0,T())}<span class="bleg">${L.filter(([k])=>(platzB+=36+(kurz[k]||bName(k)).length*7.4+(platzB?18:44))<=breit).map(([k,d],i)=>`<span>${bPunkt(k)}${kurz[k]||bName(k)} ${d<1e4?km(d):Math.round(d/1e3)}${i?'':' km'}</span>`).join('')}</span></button>`;
}
function bBlock(d0,f,f1){
  if(!bDa())return'';const ges=T()-d0,m=Math.round((f.zeit(T())-f1.zeit(T()))/60);
  return`<div class="block" id="beschaff"><h2>Beschaffenheit</h2><p>${m>0?`Der Untergrund kostet dich ${m===1?'eine Minute':m+' Minuten'} gegenüber Asphalt. `:''}Tippe auf eine Art, dann zeigt die Karte die Stellen.</p>${bBand(d0,T())}<div class="bliste">${bSumme(d0,T()).map(([k,d])=>`<button data-tu="bzeig" data-k="${k}">${bPunkt(k)}<b>${bName(k)}</b><span>${km(d)} km</span><small>${d/ges<.01?'unter 1':Math.round(d/ges*100)} %</small></button>`).join('')}</div></div>`;
}
// Gewählte Abschnitte in den Details
function maleWahl(b){const W=dBlau();for(const[w,c]of[[b+10,'#fff'],[b+4,'#0a62e0']])for(const[v,e]of W){og.strokeStyle=c;og.lineWidth=w;og.stroke(weg(v,e))}}
function maleBelag(b){if(!BZ||!belag())return;const R=A.art==='details'&&ORT&&!ORT.fehlt?dGewaehlt().map(x=>[x.v,x.d]):[[0,T()]];for(const[v,e,k]of R.flatMap(([v,e])=>belag().teile(v,e)))if(k===BZ){const p=weg(v,e);for(const[w,c]of[[b+10,'#fff'],[b+7,'#1a1108'],[b+3.5,BART[k][1]]]){og.strokeStyle=c;og.lineWidth=w;og.stroke(p)}}}
// Ankunft bei Kilometer d, mit den Pausen an den Checkpoints davor
const ankunft=(d,f=zeitPlan())=>new Date(Date.now()+(f.zeit(d)-f.zeit(ORT.m)+S.cps.filter(c=>c.d>ORT.m+15&&c.d<d-1).length*OPT.pause*60)*1e3);
const RADB='<svg class="rdb" width="30" height="20" viewBox="0 0 30 20" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="14" r="4.800"/><circle cx="24" cy="14" r="4.800"/><path d="M6 14l5-9h9l4 9M11 5l4 9 5-9M9 3h4M19 2h3.500"/></svg>';
// Womit man unterwegs ist. Die Wahl gilt wie in den Optionen für alle Touren
function radWahl(){
  const alt=OPT.rnr,L=OPT.raeder.map((r,i)=>{OPT.rnr=i;const f=zeitPlan();return[r.n,f.zeit(T())-f.zeit(ORT.m)]});OPT.rnr=alt;zeitPlan();
  frage('Womit fährst du?',`<div class="rwl" role="radiogroup" aria-label="Rad">${L.map(([n,t],i)=>`<button data-tu="radn" data-i="${i}" role="radio" aria-checked="${i===alt}">${RADB}<span><b>${esc(n)}</b><small>${kurz(t)} bis zum Ziel</small></span>${i===alt?'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.500l5.500 5.500L20 6.500" fill="none" stroke="#0a62e0" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</button>`).join('')}</div>`,[['Abbrechen',frageZu]]);
}
// Worauf man gerade fährt und was danach kommt. Stücke unter 150 m zählen zum Stück davor, sonst springt die Zeile
function ugJetzt(m){
  const L=[];for(const[a,b,k]of belag().teile(Math.max(0,m-200),T())){const l=L[L.length-1];if(l&&(l[2]===k||b-a<150&&b<T()-1))l[1]=b;else L.push([a,b,k])}
  const i=L.findIndex(x=>x[1]>m+5);return i<0?null:[L[i],L[i+1]];
}
const ugName=k=>({k:'Kopfstein',w:'Feldweg'})[k]||bName(k);
function ugHtml(){
  if(!bDa())return'';const m=ORT.m,U=ugJetzt(m);if(!U)return'';const[a,b]=U;
  return`<div class="ugb"><p>${bPunkt(a[2])}<b>${ugName(a[2])}</b> ${b?`noch ${strecke(a[1]-m)}, dann ${ugName(b[2])} ${strecke(b[1]-b[0])}`:'bis zum Ziel'}</p>${bBand(Math.min(m,T()-10),T())}</div>`;
}
// ---- Details unterwegs: jeder Checkpoint steht für das Stück davor, der nächste für das Stück ab hier. DW: gewählte Stücke, nichts gewählt heißt alles bis zum Ziel
const DW=new Set();let DM=-1,DFING=false,DROLL=0,DKS=0,DKT=0;
const dStuecke=()=>{const m=Math.min(ORT.m,T()-10),L=[...S.cps.map((c,i)=>({k:String(i),n:i+1,name:c.name,d:c.d,c})).filter(c=>c.d>m+15),{k:'z',n:'Z',name:S.finish==='Ziel'?'':S.finish,d:T()}];let v=m,n=0;for(const x of L){x.v=v;x.vor=n;v=x.d;n=x.n}return L};
const dGewaehlt=(L=dStuecke())=>{const G=L.filter(x=>DW.has(x.k));return G.length?G:L};
// Was die Karte in Blau zeigt
const dBlau=()=>A.art==='details'&&ORT&&!ORT.fehlt&&DW.size?dGewaehlt().filter(x=>DW.has(x.k)).map(x=>[x.v,x.d]):[];
function dTitel(L,G){
  if(G.length===L.length)return'Bis zum Ziel';const i=L.indexOf(G[0]),l=G[G.length-1];if(L.indexOf(l)-i!==G.length-1)return G.length+' Abschnitte';
  return`${G[0].vor?'Checkpoint '+G[0].vor:'Du'} bis ${l.k==='z'?'zum Ziel':(G[0].vor?'':'Checkpoint ')+l.n}`;
}
function detailHtml(){
  const L=dStuecke(),G=dGewaehlt(L),w=x=>DW.has(x.k),f=zeitPlan(),p=windPlan(),mitW=OPT.wind&&windPasst(),sum={},erst={};let weit=0,zeit=0,hm=0;
  for(const x of G){weit+=x.d-x.v;zeit+=f.zeit(x.d)-f.zeit(x.v);hm+=f.hm(x.d)-f.hm(x.v);if(belag())for(const[a,b,k]of belag().teile(x.v,x.d)){sum[k]=(sum[k]||0)+b-a;if(!(k in erst)&&b-a>1)erst[k]=a-ORT.m}}
  const du=L[0]&&w(L[0]),art=Object.entries(sum).filter(([k,d])=>d>=50||weit<100).sort((a,b)=>(a[0]==='x')-(b[0]==='x')||b[1]-a[1]),anz=({k})=>k==='z'?'<svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 14.500V2.500h8.500L10.300 5.500l2.200 3H4" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>':+k+1;
  const nah={};for(const q of PUNKTE)if('swbtle'.includes(q.k)&&!AUS.has(q.k)&&q.m>ORT.m+30&&q.ab<=400&&!(q.m-ORT.m>=(nah[q.k]??1e9))&&!fehltDort(q.k,q.m))nah[q.k]=q.m-ORT.m;for(const c of S.cps)for(const k of'swbtle')if(c.d>ORT.m+30&&!AUS.has(k)&&Core.hat(c,k)&&!(c.d-ORT.m>=(nah[k]??1e9)))nah[k]=c.d-ORT.m;const N=Object.entries(nah).sort((a,b)=>a[1]-b[1]);
  return`<div class="dkopf"><div class="dt"><span><h1>${dTitel(L,G)}</h1><p>${km(weit)} km, ${kurz(zeit)}${f.hoch?`, ${Math.round(hm)} Hm`:''}</p></span>${DW.size?'<button class="dalles" data-tu="dalles">Alles</button>':''}<button class="dzu" data-tu="dzu" aria-label="Details schließen">${KREUZ(16)}</button></div>
  <div class="dkette" role="group" aria-label="Abschnitte wählen"><button data-tu="ddu" class="du" aria-pressed="${!!du}" aria-label="Ab deiner Position">Du</button>${L.map(x=>`<i class="${w(x)?'an':''}"></i><button data-tu="dw" data-k="${x.k}" aria-pressed="${w(x)}" aria-label="${x.k==='z'?'Letzter Abschnitt bis zum Ziel':`Abschnitt bis Checkpoint ${x.n}`}">${anz(x)}</button>`).join('')}</div></div>
  <div class="drolle"><h2>Untergrund</h2>${art.length&&bDa()?`<div class="dband">${G.map(x=>`<span style="flex:${Math.max(1,Math.round(x.d-x.v))}">${bBand(x.v,x.d)}</span>`).join('')}</div><div class="bliste">${art.map(([k,d])=>`<button data-tu="dbz" data-k="${k}" aria-pressed="${BZ===k}">${bPunkt(k)}<b>${bName(k)}<small>${erst[k]<30?'jetzt':'in '+strecke(erst[k])}</small></b><span>${km(d)} km</span><small>${d/weit<.01?'unter 1':Math.round(d/weit*100)} %</small></button>`).join('')}</div>`:'<p class="klein">Der Untergrund ist noch nicht geladen. Dafür braucht die App einmal Internet.</p>'}
  <h2>Abschnitte</h2><button class="ghier" data-tu="ddu" aria-pressed="${!!du}"><i></i>Du bist hier, km ${km(ORT.m)}</button>${L.map(x=>{const g=(f.geg(x.d)-f.geg(x.v))/Math.max(1,x.d-x.v),a=mitW&&zeigt('w')?`<span class="wtx">${windBild(g)}${Math.abs(g)<=NEUTRAL?'neutral':`${g>0?'Gegen':'Rücken'} ${Math.round(Math.abs(g))} km/h`}</span>`:'',b=p?wetterText(p.wetter(x.d)):'';
    return`<button class="zeile zt dz" data-tu="dw" data-k="${x.k}" aria-pressed="${w(x)}">${x.c?cpBild(x.c,x.n-1):`<i class="marke">${x.n}</i>`}<span><b${x.c&&Core.fehlt(x.c)?' class="wegt"':''}>${esc(x.name)||(x.k==='z'?'Ziel':'Checkpoint '+x.n)}</b><small>${km(x.d-x.v)} km${f.hoch?`, ${Math.round(f.hm(x.d)-f.hm(x.v))} Hm`:''}, ${kurz(f.zeit(x.d)-f.zeit(x.v))}${a||b?`<span class="wzeile">${a}${b}</span>`:''}</small>${x.c?.inf?`<small class="infz">${esc(x.c.inf)}</small>`:''}${x.c?gKlein(x.c):''}</span><strong>${hhmm(ankunft(x.d,f))}</strong></button>`}).join('')}
  ${N.length?`<h2>Als Nächstes auf der Strecke</h2>${nahListe(N.map(([k,d])=>[k,strecke(d)+'<br>'+kurz(f.zeit(ORT.m+d)-f.zeit(ORT.m))]))}`:''}</div>`;
}
// Die Karte zeigt, was gewählt ist: die Stellen der angetippten Art, sonst die Stücke
function dKarte(){
  let R=dGewaehlt().map(x=>[x.v,x.d]);if(BZ&&belag()){const q=R.flatMap(([v,b])=>belag().teile(v,b)).filter(t=>t[2]===BZ);if(q.length)R=q}
  const P=R.flatMap(([v,b])=>{const n=Math.max(1,Math.ceil((b-v)/300));return Array.from({length:n+1},(_,i)=>stelle(v+(b-v)*i/n))});const z=passe(P,40);z.s=Math.min(z.s,512*2**14);FOLGT=false;fliege(z);
}
const dNeu=()=>{for(const k of[...DW])if(!dStuecke().some(x=>x.k===k))DW.delete(k);blatt();dKarte()};
Object.assign(tu,{radw:()=>radWahl(),radn:i=>{OPT.rnr=i;sichere();frageZu();alles()},
  details:()=>{DW.clear();BZ=null;DROLL=DKS=0;melde('');A={art:'details'};alles();dKarte()},
  dzu:()=>{A={art:'tour'};BZ=null;DW.clear();FOLGT=true;alles();zuMir()},dalles:()=>{DW.clear();BZ=null;dNeu()},
  dw:(i,b)=>{const k=b.dataset.k;if(DW.has(k))DW.delete(k);else DW.add(k);BZ=null;dNeu()},
  // Ab hier bis zum weitesten gewählten Stück. Ist das schon so, geht die Auswahl wieder weg
  ddu:()=>{const L=dStuecke(),n=Math.max(0,...L.map((x,i)=>DW.has(x.k)?i:0)),V=L.slice(0,n+1);if(V.every(x=>DW.has(x.k)))DW.clear();else for(const x of V)DW.add(x.k);BZ=null;dNeu()},
  dbz:(i,b)=>{BZ=BZ===b.dataset.k?null:b.dataset.k;dNeu()}});
// Am Kopf nach unten gewischt schließt die Details
let DWI=null;$('blatt').addEventListener('touchstart',e=>{const q=e.touches[0];DWI=A.art==='details'&&e.touches.length===1&&e.target.closest('.dkopf,.griff')?[q.clientX,q.clientY]:null},{passive:true});$('blatt').addEventListener('touchend',e=>{if(!DWI)return;const q=e.changedTouches[0],y=q.clientY-DWI[1];if(A.art==='details'&&y>60&&y>2*Math.abs(q.clientX-DWI[0])){if(e.cancelable)e.preventDefault();tu.dzu()}DWI=null});
// Solange ein Finger auf dem Blatt liegt oder es rollt, bleibt es, wie es ist
$('blatt').addEventListener('touchstart',()=>{DFING=true},{passive:true});for(const k of['touchend','touchcancel'])addEventListener(k,()=>{DFING=false},{passive:true});
function detailOrt(){const ab=ORT.m;if(DFING||Date.now()-DKT<500||Math.abs(ab-DM)<30)return;blatt()}
function detailBau(e){
  const aktiv=e.contains(document.activeElement)?document.activeElement.dataset:null,wo=document.activeElement?.closest?.('.drolle')?'.drolle ':'';e.innerHTML='<i class="griff" aria-hidden="true"></i>'+detailHtml();DM=ORT.m;
  const m=e.querySelector('.drolle'),k=e.querySelector('.dkette');m.scrollTop=DROLL;m.onscroll=()=>{DROLL=m.scrollTop;DKT=Date.now()};k.scrollLeft=DKS;k.onscroll=()=>{DKS=k.scrollLeft;DKT=Date.now()};
  if(aktiv?.tu)e.querySelector(`${wo}[data-tu=${aktiv.tu}]${aktiv.k?`[data-k="${aktiv.k}"]`:''}`)?.focus({preventScroll:true});
}
const wattF=v=>{const[a,b]=wattGr();return((v-a)/(b-a)).toFixed(4)};let WZIEH=false,WBILD=0;
// Beim Ziehen bleibt der Regler selbst stehen, alles darum herum wird neu gezeichnet. Sonst verlöre der Finger ihn
function umRegler(e,html){
  const t=document.createElement('template');t.innerHTML=html;const alt=e.querySelector('main'),neu=t.content.querySelector('main'),r=alt.querySelector('.wregler'),q=neu.querySelector('.wregler'),a=r.parentNode,b=q.parentNode;
  r.style.cssText=q.style.cssText;$('zwatt').setAttribute('aria-valuetext',tWatt()+' Watt');for(const x of[...a.childNodes])if(x!==r)x.remove();let vor=true;for(const x of[...b.childNodes])if(x===q)vor=false;else a.insertBefore(x,vor?r:null);
  for(const x of[...alt.childNodes])if(x!==a)x.remove();for(const x of[...neu.childNodes])if(x!==b)alt.append(x);
}
addEventListener('input',e=>{if(e.target.id!=='zwatt'||!S)return;setzeWatt(+e.target.value);WZIEH=true;WBILD=WBILD||requestAnimationFrame(()=>{WBILD=0;if(WZIEH)zeiten()})});
addEventListener('change',e=>{if(e.target.id!=='zwatt'||!S)return;cancelAnimationFrame(WBILD);WBILD=0;WZIEH=true;zeiten();WZIEH=false;sichere()});
tu.wattweg=()=>{setzeWatt(0);sichere();const m=$('zeiten').querySelector('main'),y=m.scrollTop;zeiten();$('zeiten').querySelector('main').scrollTop=y};
function zeiten(){
  const e=$('zeiten');if(e.hidden||!S)return;
  const O=POS();AB=HIERAB&&O?{m:Math.min(O.m,T()-60),t:Date.now()}:null;ZA=AB;const sucht=HIERAB&&!AB,d0=AB?.m||0,CP=S.cps.map((c,i)=>({...c,i,nr:i})).filter(c=>c.d>d0+15);
  if(!sucht&&brauchtWetter()&&!WL&&!WF&&(!windPasst()||!WIND.w||Date.now()-WIND.t>108e5)&&S.points.length){holeWind();return}
  const mitW=OPT.wind&&windPasst(),t0=+beginn()/1e3,vor=d=>CP.reduce((s,c)=>s+(c.d<d?OPT.pause*60:0),0),R=w=>rechneWeg(w,d0),f0=R(),f=mitW?R((d,t)=>windBei(d,t0+t+vor(d))):f0,gw=(g,w)=>{const a=mitW&&zeigt('w')?`<span class="wtx">${windBild(g)}${Math.abs(g)<=NEUTRAL?'neutral':`${g>0?'Gegen':'Rücken'} ${Math.round(Math.abs(g))} km/h`}</span>`:'',b=wetterText(w);return a||b?`<span class="wzeile">${a}${b}</span>`:''},hatW=windPasst(),[h,m]=AB?[new Date().getHours(),new Date().getMinutes()]:OPT.start.split(':').map(Number),ab=h*3600+m*60,pa=OPT.pause*60,ges=f.zeit(T()),hm=v=>f.hoch?`, ${Math.round(v)} Hm`:'';
  const uhr=s=>{const n=Math.round((ab+s)/60),t=Math.floor(n/1440);return`${Math.floor(n%1440/60)}:${String(n%60).padStart(2,'0')}${t?`<small>+${t} Tag${t>1?'e':''}</small>`:''}`};let v=d0;const hm0=f.hm(T())-f.hm(d0),rest=T()-d0;
  const orte=AB?Core.passes(S.points,{lat:O.la,lon:O.lo},Math.max(150,Math.min(400,O.genau*2))).list.filter((o,i,a)=>!i||o.d-a[i-1].d>1000):[];
  const n=AB&&O.nah?S.cps.length-CP.length:0;let vg=0;const davor=!n?'':geschaftKopf(d0,n)+(GAUF?S.cps.slice(0,n).map((c,i)=>{const r=`<div class="zeile zt gz"><i class="marke">${HAKEN}</i><span><b>${i+1}. ${esc(c.name)||'Checkpoint'}</b><small>${km(c.d-vg)} km, bei km ${km(c.d)}${bAbschnitt(vg,c.d)}</small></span></div>`;vg=c.d;return r}).join(''):'')+hierZeile(d0);
  const L=davor+[...CP,{name:S.finish,d:T(),z:1}].map((c,i)=>{const r=`<div class="zeile zt">${c.z?'<i class="marke">Z</i>':cpBild(c,c.nr)}<span><b${!c.z&&Core.fehlt(c)?' class="wegt"':''}>${esc(c.name)||'Checkpoint '+(c.nr+1)}</b>${c.z?'':zZusatz(c)}<small>${km(c.d-v)} km${hm(f.hm(c.d)-f.hm(v))}, ${dauer(f.zeit(c.d)-f.zeit(v))}${gw((f.geg(c.d)-f.geg(v))/Math.max(1,c.d-v),hatW?abschnitt(v,c.d,d=>wetterBei(d,t0+f.zeit(d)+vor(d))):null)}${bAbschnitt(v,c.d)}</small></span><strong>${uhr(f.zeit(c.d)+i*pa)}</strong></div>`;v=c.d;return r}).join('');
  const neuHtml=`<header><h1>Fahrzeiten</h1><button data-tu="zeitzu">${WEIT?'Zurück':'Karte'}</button></header><main><div class="block"><div class="zwahl"><button data-tu="abhier" data-k="0" aria-pressed="${!HIERAB}">Ganze Strecke</button><button data-tu="abhier" data-k="1" aria-pressed="${HIERAB}">Ab Standort</button></div>${sucht?'<p>Position wird gesucht …</p>':''}<h2>${AB?'Noch ':''}${dauer(ges)} Fahrzeit</h2><p>${km(rest)} km${hm(hm0)}, im Schnitt ${nf.format(rest/ges*3.6)} km/h${pa&&CP.length?`, dazu ${dauer(pa*CP.length)} Pause`:''}</p>${AB?`<p>Du bist bei km ${km(d0)}${O.nah?'':`, aber ${strecke(O.ab)} neben der Strecke. Der Weg zurück ist nicht eingerechnet`}. Gerechnet ab jetzt, ${uhr(0)} Uhr.</p>${orte.length>1?`<p style="margin-top:8px">Die Route führt hier mehrmals vorbei. Wo bist du?</p><div class="chips">${orte.map(o=>`<button data-tu="wobin" data-d="${o.d}" aria-pressed="${Math.abs(o.d-O.m)<500}">km ${km(o.d)}</button>`).join('')}</div>`:''}`:''}${AUFF.some(o=>o[1]>d0)?warn(`<b>Mit Fähre bei km ${AUFF.filter(o=>o[1]>d0).slice(0,6).map(o=>km(o[0])).join(' und ')}</b>Wartezeit ist nicht eingerechnet.`):''}<label class="startz" ${AB||sucht?'hidden':''}>Start um<input id="zstart" type="time" value="${OPT.start}"><input id="zdatum" type="date" value="${isoTag(beginn())}" min="${isoTag(new Date())}" aria-label="Datum"></label>${OPT.wind?`<div class="info windb"><p>${WL?'Wind wird geladen …':mitW?`<b>Wind ${ortWind(d0,t0)}</b>`:'<b>Ohne Wind gerechnet</b>'}</p><small>${mitW?`${(x=>Math.abs(x)<60?'Ändert die Fahrzeit kaum':x>0?`Kostet dich ${Math.round(x/60)} Minuten`:`Spart dir ${Math.round(-x/60)} Minuten`)(ges-f0.zeit(T()))}. Stand ${new Date(WIND.t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}${f.luecke>.02?`. Für ${Math.round(f.luecke*100)} % der Strecke fehlt die Vorhersage`:''}.`:esc(WF)}</small><div><button data-tu="windneu" ${WL?'disabled':''}>Wind neu holen</button></div></div>`:''}<div class="radw"><div class="chips${OPT.raeder.length>3||OPT.raeder.map(r=>r.n).join('').length>26?' viel':''}" role="group" aria-label="Rad">${OPT.raeder.map((r,i)=>`<button data-tu="rnr" data-i="${i}" aria-pressed="${i===OPT.rnr}">${esc(r.n)}</button>`).join('')}</div></div><label class="wregler" style="--f:${wattF(tWatt())};--s:${wattF(OPT.watt)}"><input id="zwatt" type="range" min="${wattGr()[0]}" max="${wattGr()[1]}" step="5" value="${tWatt()}" aria-label="Leistung für diese Tour" aria-valuetext="${tWatt()} Watt"></label><output class="wzahl" for="zwatt">${tWatt()}<small>W</small></output>${tWatt()!==OPT.watt?`<div class="wnur"><span>Nur für diese Tour</span><button data-tu="wattweg">Zurück auf ${OPT.watt} W</button></div>`:''}</div>${profil(f,d0,d=>uhr(f.zeit(d)+vor(d)).replace(/<.*/,''),mitW&&zeigt('w'))}${belag()?bBlock(d0,f,rechneWeg(mitW?(d,t)=>windBei(d,t0+t+vor(d)):undefined,d0,()=>'a')):''}${L}<div class="block"><p>Gerechnet mit ${tWatt()} Watt und ${kgT(gewicht())} kg: Fahrer ${kgT(OPT.fahrer)}, ${[meinRad(),...meinRad().gep.filter(g=>g.an)].map(o=>esc(o.n)+' '+kgT(o.kg)).join(', ')}${pa?`, ${OPT.pause} Minuten Pause je Checkpoint`:''}. ${meinRad().a==='mtb'?'Lenkerbreite':'Griffposition:'} ${meinGriff()[1]} (cwA ${cwT(meinCw())}).</p><button class="knopf rand" data-tu="zeitopt">Werte ändern</button><p class="fein">${f.hoch?'':'In dieser Route fehlen Höhen, deshalb rechnet die App flach. '}${hatW?'Wetter: Deutscher Wetterdienst über Bright Sky. ':''}${mitW?'Wind am Rad mit 60 % der Stärke gerechnet. ':'Wind ist nicht eingerechnet. '}${belag()?'Tempo je Untergrund geschätzt, Belag aus OpenStreetMap. ':''}Ampeln, Nässe und Müdigkeit fehlen in der Rechnung.</p></div></main>`;if(WZIEH&&$('zwatt')){umRegler(e,neuHtml);return}e.innerHTML=neuHtml;
  if(GROLL&&AB&&!sucht){if(!WL)GROLL=false;const m=e.querySelector('main'),g=e.querySelector('.gkopf');if(g&&!e.querySelector('[data-tu=wobin]'))m.scrollTop=g.offsetTop-m.offsetTop}
}
const THERMO='<svg width="16" height="24" viewBox="0 0 16 24" aria-hidden="true"><path d="M5 13.500V4.500a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0Z" fill="#fff" stroke="#1a1108" stroke-width="2"/><circle cx="8" cy="17.500" r="2.800" fill="#c81e1e"/><path d="M8 17V8" stroke="#c81e1e" stroke-width="2.200" stroke-linecap="round"/></svg>';
function wetterMenue(){const m=$('wmenu');$('wetter').setAttribute('aria-expanded',!m.hidden);if(!m.hidden)m.innerHTML=[['w','Wind',windBild(9)],['v','Windstärke','<svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true"><rect x="1" y="1" width="24" height="18" rx="9" fill="#fff" stroke="#c81e1e" stroke-width="2"/><text x="13" y="14.500" text-anchor="middle" font-weight="800" font-size="12" fill="#1a1108">18</text></svg>'],['r','Regen',wetterBild('r')],['s','Sonne',wetterBild('s')],['t','Temperatur',THERMO]].map(([k,t,b])=>`<button data-tu="wz" data-k="${k}" role="switch" aria-checked="${zeigt(k)}" ${k==='v'&&!zeigt('w')?'disabled':''}><span>${b}</span>${t}<i></i></button>`).join('')}
addEventListener('pointerdown',e=>{if(!$('wmenu').hidden&&!e.target.closest?.('#wmenu,#wetter')){$('wmenu').hidden=true;wetterMenue()}},true);
const dingNeu=()=>{const y=$('optionen').querySelector('main').scrollTop;sichere();optionen();$('optionen').querySelector('main').scrollTop=y};
// Windvorhersage des Deutschen Wetterdienstes über Bright Sky, alle 30 km ein Ort
let WIND=null,WL=false,WF='',DATUM='',HIERAB=false,AB=null;
const isoTag=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function beginn(){if(AB)return new Date(AB.t);const[h,m]=OPT.start.split(':').map(Number),d=new Date();if(DATUM){const[a,b,c]=DATUM.split('-').map(Number);d.setFullYear(a,b-1,c)}d.setHours(h,m,0,0);if(!DATUM&&d<Date.now()-6e5)d.setDate(d.getDate()+1);return d}
// Ein Ort: Stundenwerte, leer ohne Vorhersage, null wenn der Dienst auch beim dritten Versuch nicht antwortet
const warteMs=ms=>new Promise(g=>setTimeout(g,ms));
async function holeOrt(p,von,bis,gilt){
  for(let v=0;v<3&&gilt();v++){
    if(v)await warteMs(500*v);const c=new AbortController(),u=setTimeout(()=>c.abort(),12000);
    try{const r=await fetch(`https://api.brightsky.dev/weather?lat=${p.lat.toFixed(2)}&lon=${p.lon.toFixed(2)}&date=${von}&last_date=${bis}`,{signal:c.signal});if(r.status===404)return[];if(!r.ok)throw Error();
      return(await r.json()).weather.filter(w=>w.wind_speed!=null&&w.wind_direction!=null).map(w=>[Date.parse(w.timestamp)/1e3,w.wind_speed,w.wind_direction,w.precipitation??0,w.temperature,/snow|sleet|hail/.test(w.condition||'')?3:(w.cloud_cover??(/clear|partly/.test(w.icon||'')?30:100))>50?0:(w.solar!=null?w.solar>0:/day/.test(w.icon||''))?1:2])}catch(e){if(navigator.onLine===false)return null}finally{clearTimeout(u)}
  }
  return null;
}
// Bright Sky lehnt mehr als 10 Abfragen auf einmal ab. Darum gehen höchstens 4 nebeneinander hinaus. Fehlen am Ende einzelne Orte, gilt dort der nächstgelegene
async function holeWind(){
  if(WL||!S)return;const s=S,t0=+beginn(),f=rechneWeg(null,AB?.m||0),bis=t0+(f.zeit(T())*1.6+OPT.pause*60*S.cps.length+10800)*1e3,n=Math.min(20,Math.max(2,Math.ceil(T()/30000)+1)),lang=T(),zeit=t=>new Date(t).toISOString().slice(0,16)+'Z';WL=true;WF='';zeiten();
  try{
    const O=[];let i=0,gut=0,weg=0;const gilt=()=>S===s&&(gut||weg<4);
    await Promise.all(Array.from({length:4},async()=>{while(i<n&&gilt()){const d=lang*i++/(n-1),h=await holeOrt(Core.at(s.points,d),zeit(t0-36e5),zeit(bis),gilt);if(h){gut++;O.push({d,h})}else weg++}}));
    if(S!==s)return;if(gut<n/2)throw Error();
    const L=O.filter(o=>o.h.length).sort((a,b)=>a.d-b.d);if(!L.length)WF='Für diesen Tag gibt es noch keine Vorhersage. Sie reicht etwa zehn Tage.';else{WIND={t:Date.now(),w:1,von:t0/1e3,bis:bis/1e3,O:L};post.push({art:'wind',id:S.id,wert:WIND})}
  }catch(e){WF=navigator.onLine===false?`Die Vorhersage ließ sich nicht laden. Dafür braucht das ${GERAET} Internet.`:'Der Wetterdienst antwortet gerade nicht. Versuche es gleich noch einmal.'}finally{WL=false;if(S===s){zeiten();ordne();neuMalen();if(A.art==='tour')blatt()}}
}
const windPasst=()=>AB&&WIND?+beginn()/1e3>=WIND.von-3600&&+beginn()/1e3+(WIND.rest=rechneWeg(null,AB.m).zeit(T()))*1.2+OPT.pause*60*S.cps.filter(c=>c.d>AB.m).length<=WIND.bis:WIND&&+beginn()/1e3>=WIND.von-3600&&+beginn()/1e3<=WIND.von+3600;
function windBei(d,t){
  const o=WIND.O.reduce((a,b)=>Math.abs(b.d-d)<Math.abs(a.d-d)?b:a);let a=null,b=null;for(const h of o.h){if(h[0]<=t)a=h;else{b=h;break}}a=a||b;b=b||a;if(!a||Math.min(Math.abs(a[0]-t),Math.abs(b[0]-t))>7200)return null;
  const q=a===b?0:(t-a[0])/(b[0]-a[0]),r=Math.PI/180,x=a[1]*Math.sin(a[2]*r)*(1-q)+b[1]*Math.sin(b[2]*r)*q,y=a[1]*Math.cos(a[2]*r)*(1-q)+b[1]*Math.cos(b[2]*r)*q;return{v:Math.hypot(x,y),r:Math.atan2(x,y)/r};
}
// Wetter an einer Stelle zu einer Uhrzeit. Die Regenmenge gilt für die Stunde vor der angegebenen Zeit
function wetterBei(d,t){
  if(!WIND?.w)return null;const o=WIND.O.reduce((a,b)=>Math.abs(b.d-d)<Math.abs(a.d-d)?b:a),b=o.h.find(h=>h[0]>=t)||o.h[o.h.length-1];if(!b||Math.abs(b[0]-t)>7200)return null;
  const a=o.h[o.h.indexOf(b)-1]||b,q=a===b?1:Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),c=b[4]==null?null:a[4]==null?b[4]:a[4]+(b[4]-a[4])*q,mm=b[3]||0;return{mm,c,k:mm>=.1?b[5]===3?'n':'r':['w','s','m','w'][b[5]]};
}
// Was eingeblendet ist: w Wind, v Windstärke am Pfeil, r Regen, s Sonne, t Temperatur
const zeigt=k=>OPT.wz?.[k]??(k!=='w'&&k!=='v'||OPT.wind),brauchtWetter=()=>OPT.wind||['w','r','s','t'].some(zeigt);
const grad=c=>`${Math.round(c)||0}°`,mmT=v=>(v<10?v.toFixed(1):String(Math.round(v))).replace('.',',')+' mm';
function schild(w){
  if(!w)return null;const nass=w.k==='r'||w.k==='n',k=nass?zeigt('r')&&w.k:w.k==='s'?zeigt('s')&&'s':zeigt('t')&&zeigt('s')&&zeigt('r')&&w.k,c=zeigt('t')&&w.c!=null?grad(w.c):'',mm=nass&&zeigt('r')?mmT(w.mm):'';return k||c?{k:k||'',c,mm}:null;
}
// Ein Abschnitt zusammengefasst: höchste Regenmenge je Stunde, mittlere Temperatur, überwiegend Sonne oder Wolken
function abschnitt(a,b,bei){
  const n=Math.max(1,Math.min(12,Math.round((b-a)/3000))),L=[];for(let i=0;i<n;i++){const w=bei(a+(b-a)*(i+.5)/n);if(w)L.push(w)}if(!L.length)return null;
  const nass=L.reduce((x,y)=>y.mm>x.mm?y:x),T=L.filter(w=>w.c!=null),oft=k=>L.filter(w=>w.k===k).length*2>=L.length;return{mm:nass.mm,c:T.length?T.reduce((s,w)=>s+w.c,0)/T.length:null,k:nass.mm>=.1?nass.k:oft('s')?'s':oft('m')?'m':'w'};
}
const wetterText=w=>{const s=schild(w);return s?`<span class="wtx">${s.k?wetterBild(s.k):''}${[s.c,s.mm].filter(Boolean).join(', ')||(s.k==='s'?'sonnig':'')}</span>`:''};
// Wind zu der Uhrzeit, zu der man laut Plan an der jeweiligen Stelle ist; Grundlage für die Pfeile auf der Karte
let WP=null,ZA=null,HW='';const setzeAB=()=>{AB=($('zeiten').hidden?ORT?.nah:HIERAB)&&ORT&&!ORT.fehlt?{m:Math.min(ORT.m,T()-60),t:Date.now()}:null};
function windPlan(){
  if(!brauchtWetter()||!S)return null;setzeAB();const k=[WIND?.t,OPT.wind,BEL?BNR:0,FNR,tWatt(),gewicht(),radArt(),OPT.pause,AB?Math.round(AB.m/1500)+'/'+Math.round(AB.t/3e5):+beginn(),S.cps.map(c=>Math.round(c.d))].join();if(WP&&WP.k===k&&WP.P===S.points)return WP.o;
  let o=null;if(windPasst()){const t0=+beginn()/1e3,d0=AB?.m||0,vor=d=>S.cps.reduce((s,c)=>s+(c.d>d0+15&&c.d<d?OPT.pause*60:0),0),fw=rechneWeg((d,t)=>windBei(d,t0+t+vor(d)),d0),f=OPT.wind?fw:rechneWeg(null,d0);
    o={d0,t0,wetter:d=>wetterBei(d,t0+f.zeit(d)+vor(d)),uhr:d=>new Date((t0+f.zeit(d)+vor(d))*1e3),bei:d=>{const w=windBei(d,t0+f.zeit(d)+vor(d));return w&&{...w,g:(fw.geg(Math.min(T(),d+150))-fw.geg(Math.max(0,d-150)))/(Math.min(T(),d+150)-Math.max(0,d-150))}}}}
  if((!o||!WIND.w||Date.now()-WIND.t>108e5)&&!WL&&!WF&&!(WIND&&Date.now()-WIND.t<6e4&&HW===(AB?'ab':String(+beginn()))))HW=AB?'ab':String(+beginn()),setTimeout(()=>{if(S&&!WL)holeWind()});
  WP={k,P:S.points,o};return o;
}
// Fahrzeiten für die Anzeigen auf der Karte: ab Standort oder für die ganze Strecke, mit Wind, sobald er geladen ist
let ZP=null;const kurz=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+' min':`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} h`};
function zeitPlan(){
  windPlan();setzeAB();const von=AB?Math.floor(AB.m/1500)*1500:0,k=[BEL?BNR:0,FNR,WIND?.t,OPT.wind,tWatt(),gewicht(),radArt(),OPT.pause,von,AB?Math.round(AB.t/3e5):+beginn(),S.cps.map(c=>Math.round(c.d))].join();if(ZP&&ZP.k===k&&ZP.P===S.points)return ZP.f;
  const t0=+beginn()/1e3,vor=d=>S.cps.reduce((s,c)=>s+(c.d>von+15&&c.d<d?OPT.pause*60:0),0),f=rechneWeg(OPT.wind&&windPasst()?(d,t)=>windBei(d,t0+t+vor(d)):null,von);ZP={k,P:S.points,f};return f;
}
const hhmm=d=>`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`,windArt=g=>g>NEUTRAL?`Gegenwind ${Math.round(g)} km/h`:g<-NEUTRAL?`Rückenwind ${Math.round(-g)} km/h`:'neutral';
const windZeile=()=>{const o=windPlan();if(!o||!['w','r','s','t'].some(zeigt))return'';const d=new Date(o.t0*1e3);const st=o.d0?'ab jetzt':`Start ${d.getDate()}.${d.getMonth()+1}., ${hhmm(d)}`;return`<p class="windz">${zeigt('w')?`${windBild(9)}Gegen${windBild(-9)}Rücken${windBild(0)}neutral<span>${st}</span>`:`<span class="links">Wetter für ${st}</span>`}</p>`};
const windHier=d=>{const o=windPlan();if(!o||d<o.d0)return'';const w=o.bei(d);return`<p class="klein" style="margin-top:6px">Hier gegen ${hhmm(o.uhr(d))} Uhr${w?`. Wind ${Math.round(w.v)} km/h aus ${HIMMEL(w.r)}, ${windArt(w.g)}`:''}.${(q=>q?` ${{s:'Sonnig',r:'Regen '+mmT(q.mm),n:'Schnee '+mmT(q.mm),w:'Bewölkt',m:'Klar'}[q.k]}${q.c==null?'':', '+grad(q.c)}.`:'')(o.wetter(d))}</p>`};
// Höhenprofil mit Checkpoints, darunter der Wind als Farbband
let PROF=null;
function profil(f,d0,uhrBei,mitW){
  const N=180,W=358,HO=104,L=Array.from({length:N+1},(_,i)=>Core.at(S.points,T()*i/N).ele);if(!f.hoch)return'';const lo=Math.min(...L),hi=Math.max(...L),sp=Math.max(40,hi-lo),x=d=>(d/T()*W).toFixed(1),y=h=>(HO-6-(h-lo)/sp*(HO-34)).toFixed(1),pf=(a,b)=>{const q=[];for(let i=a;i<=b;i++)q.push(`${x(T()*i/N)} ${y(L[i])}`);return q.join('L')},k=Math.min(N,Math.max(0,Math.round(d0/T()*N))),fl=(a,b,c)=>b>a?`<path d="M${x(T()*a/N)} ${HO}L${pf(a,b)}L${x(T()*b/N)} ${HO}Z" fill="${c}"/>`:'';
  let band='';if(mitW)for(let i=k;i<N;i+=2){const a=T()*i/N,b=T()*Math.min(N,i+2)/N;band+=`<rect x="${x(a)}" y="${HO+4}" width="${(W*2/N+.3).toFixed(1)}" height="7" fill="${windFarbe((f.geg(b)-f.geg(a))/(b-a))}"/>`}
  const st=[5,10,20,25,50,100,200].find(s=>T()/1e3/s<=6)||250;let ti='';for(let v=0;v<T()/1e3-st*.35;v+=st)ti+=`<text x="${v?x(v*1e3):0}" y="${HO+26}" text-anchor="${v?'middle':'start'}">${v}</text>`;
  let vx=-99;const cp=S.cps.map((c,i)=>{const X=+x(c.d),nah=X-vx<17;if(!nah)vx=X;return`<path d="M${X} ${nah?20:18}V${HO}" stroke="#1a1108" stroke-width="1.200" stroke-dasharray="3 3"/>${nah?'':`<circle cx="${X}" cy="10" r="8.500" fill="${c.d<d0?'#d6d2ca':'#ff7a00'}" stroke="#1a1108" stroke-width="1.500"/><text x="${X}" y="14" text-anchor="middle" font-weight="800" font-size="11">${i+1}</text>`}`}).join('');
  PROF={uhrBei,f,mitW,d0};
  return`<div class="profil"><svg id="profil" viewBox="0 0 ${W} ${HO+30}" role="img" aria-label="Höhenprofil, ${Math.round(lo)} bis ${Math.round(hi)} Meter">${fl(0,k,'#d6d2ca')}${fl(k,N,'#ffb36b')}<path d="M${pf(0,N)}" fill="none" stroke="#1a1108" stroke-width="1.800" stroke-linejoin="round"/>${cp}${d0?`<path d="M${x(d0)} 0V${HO}" stroke="#0a62e0" stroke-width="3"/>`:''}${band}${ti}<text x="${W}" y="${HO+26}" text-anchor="end">km</text><path id="pz" d="" stroke="#0a62e0" stroke-width="2"/></svg><p id="pt">Höhe ${Math.round(lo)} bis ${Math.round(hi)} m. Tippe ins Profil für Uhrzeit und Wind.</p></div>`;
}
const zeigProfil=e=>{const s=e.target.closest?.('#profil');if(!s||!PROF||!S||(e.type==='pointermove'&&!e.pressure))return;const r=s.getBoundingClientRect(),u=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),d=u*T(),a=Math.max(0,d-200),b=Math.min(T(),d+200);$('pz').setAttribute('d',`M${u*358} 0V104`);$('pt').textContent=`km ${km(d)}, ${Math.round(Core.at(S.points,d).ele)} m${d<PROF.d0?', schon gefahren':`, ${PROF.uhrBei(d)} Uhr${PROF.mitW?', '+windArt((PROF.f.geg(b)-PROF.f.geg(a))/(b-a)):''}`}`};
addEventListener('pointerdown',zeigProfil);addEventListener('pointermove',zeigProfil);
const GRENZ={watt:[40,600],fahrer:[25,250],pause:[0,600]},sichere=()=>post.push({art:'optionen',wert:{...OPT}});
addEventListener('change',e=>{const t=e.target,k=t.dataset?.opt;if(t.id==='zdatum'){DATUM=/^\d{4}-\d\d-\d\d$/.test(t.value)?t.value:'';WF='';zeiten()}else if(t.id==='zstart'){WF='';if(/^\d\d:\d\d/.test(t.value))OPT.start=t.value.slice(0,5);post.push({art:'optionen',wert:{...OPT}});zeiten()}
  else if(t.id==='cwein'){const v=Math.round(zahl(t.value)*1e3)/1e3,r=meinRad(),g=meinGriff();if(v>=.15&&v<=.9){r.cw={...r.cw,[g[0]]:v};if(v===g[2])delete r.cw[g[0]];sichere()}else melde('Bitte einen cwA-Wert zwischen 0,15 und 0,9.');griffeNeu()}
  else if(t.dataset?.ding){const o=dingL(t.dataset.ding)[+t.dataset.i],f=t.dataset.f;if(!o)return;if(f==='kg'){const v=zahl(t.value);if(v>=0&&v<=100)o.kg=Math.round(v*10)/10;else melde('Bitte ein Gewicht zwischen 0 und 100 kg.');t.value=kgT(o.kg)}else if(f==='a'){o.a=t.value;delete o.cw}else o.n=t.value.trim().slice(0,24)||o.n;sichere();if(t.dataset.ding==='raeder'){const z=$('optseite')?.querySelector(`[data-k=rad${+t.dataset.i}]`);if(z){z.querySelector('b').textContent=o.n;z.querySelector('em').textContent=radWert(o,+t.dataset.i)}}const g=$('summe');if(g)g.textContent=kgT(gewicht())+' kg';griffeNeu()}
  else if(k){const v=Math.round(zahl(t.value)),[a,b]=GRENZ[k];if(v>=a&&v<=b)OPT[k]=v;else melde(`Bitte einen Wert zwischen ${a} und ${b}.`);t.value=OPT[k];post.push({art:'optionen',wert:{...OPT}});const g=$('summe');if(g)g.textContent=kgT(gewicht())+' kg';griffeNeu()}});

// ---------------------------------------------------------------- Optionen
const merkeOpt=()=>{post.push({art:'optionen',wert:{...OPT}});optionen();if(S){blatt();liste()}};
// ---- Optionen: Zeilen in Gruppen. Rechts steht der Stand, ein Tipp klappt die Zeile auf
let OAUF=new Set(),OWAR={};
let ostart=()=>new Set();
const fach=(k,t,w,h)=>{const a=OAUF.has(k);return`<div class="fach f-${k}"><button class="oz" data-tu="oauf" data-k="${k}" aria-expanded="${a}"><b>${t}</b><em>${w}</em>${WINKEL(a?'o':'u')}</button>${a?h.replace(/<h2[^>]*>.*?<\/h2>/s,''):''}</div>`};
const ogr=(t,...L)=>{const h=L.filter(Boolean).join('');return h?`<section class="gr">${t?`<h3>${t}</h3>`:''}<div class="gb">${h}</div></section>`:''};
tu.oauf=(i,b)=>{const k=b.dataset.k,a=!OAUF.has(k);a?OAUF.add(k):OAUF.delete(k);optRuhig(true);const f=$('optseite').querySelector('.f-'+k);if(!f)return;f.firstElementChild.focus({preventScroll:true});if(a){if(regt())f.lastElementChild.animate([{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],{duration:200,easing:EASE});const m=$('optseite').getBoundingClientRect(),r=f.getBoundingClientRect();if(r.bottom>m.bottom)$('optseite').scrollTop+=Math.min(r.bottom-m.bottom+14,r.top-m.top-14)}};
let RT='karte';const REITER=[['karte','Touren'],['rad','Räder'],['allg','Allgemein']];
function zeigeOptionen(von){OFRAGE='';VON=von||(!$('start').hidden?'start':A.art==='senden'?'senden':'karte');if(VON==='zeiten')RT='rad';else if(VON==='senden'||KST.fehler||KST.wartet||VON==='start'&&!KST.an)RT='allg';melde('');SI=LEER();if(DB.an)dbPost('geteilt');DESK=false;OAUF=ostart();OWAR={};if(VON==='senden'||VON==='start'&&!KST.an)OAUF.add('coros');$('optionen').innerHTML='';$('optionen').hidden=false;optionen()}
// Griffpositionen als Nahaufnahme: Lenker von der Seite, Fahrtrichtung rechts; beim MTB die Lenkerhöhe zum Sattel (gestrichelt)
const GRIFFB={oben:`<path class="grau" d="M27 58L36 104" stroke-width="13"/><path class="grau" d="M29 62L52 52" stroke-width="11"/><path class="grau" d="M120 40C126 56 132 66 130 86" stroke-width="5"/><path class="band" d="M52 52L84 49C120 46 130 66 114 84C106 93 88 94 64 94" stroke-width="10"/><path class="band" d="M88 47L118 38L123 24" stroke-width="13"/><path class="rand" d="M-8 -12L40 32" stroke-width="23"/><path class="rand" d="M40 32L52 40" stroke-width="24"/><path class="rand" d="M50 36C64 35 71 44 68 60" stroke-width="17"/><path class="haut" d="M-8 -12L40 32" stroke-width="17"/><path class="haut" d="M40 32L52 40" stroke-width="18"/><path class="haut" d="M50 36C64 35 71 44 68 60" stroke-width="11"/><circle class="ende" cx="55" cy="54" r="6.5"/>`,brems:`<path class="grau" d="M27 58L36 104" stroke-width="13"/><path class="grau" d="M29 62L52 52" stroke-width="11"/><path class="grau" d="M120 40C126 56 132 66 130 86" stroke-width="5"/><path class="band" d="M52 52L84 49C120 46 130 66 114 84C106 93 88 94 64 94" stroke-width="10"/><path class="band" d="M88 47L118 38L123 24" stroke-width="13"/><path class="rand" d="M-14 2L70 28" stroke-width="23"/><path class="rand" d="M70 28L98 32" stroke-width="25"/><path class="haut" d="M-14 2L70 28" stroke-width="17"/><path class="haut" d="M70 28L98 32" stroke-width="19"/><path class="rand" d="M94 36L97 57" stroke-width="14"/><path class="haut" d="M94 36L97 57" stroke-width="8"/><path class="rand" d="M103 35L107 57" stroke-width="14"/><path class="haut" d="M103 35L107 57" stroke-width="8"/><path class="rand" d="M112 32L118 54" stroke-width="14"/><path class="haut" d="M112 32L118 54" stroke-width="8"/>`,unten:`<path class="grau" d="M27 58L36 104" stroke-width="13"/><path class="grau" d="M29 62L52 52" stroke-width="11"/><path class="grau" d="M120 40C126 56 132 66 130 86" stroke-width="5"/><path class="band" d="M52 52L84 49C120 46 130 66 114 84C106 93 88 94 64 94" stroke-width="10"/><path class="band" d="M88 47L118 38L123 24" stroke-width="13"/><path class="rand" d="M-14 20L78 66" stroke-width="23"/><path class="rand" d="M78 66L104 72" stroke-width="28"/><path class="haut" d="M-14 20L78 66" stroke-width="17"/><path class="haut" d="M78 66L104 72" stroke-width="22"/><path class="rand" d="M104 59L126 57" stroke-width="14"/><path class="haut" d="M104 59L126 57" stroke-width="8"/><path class="rand" d="M104 69L127 68" stroke-width="14"/><path class="haut" d="M104 69L127 68" stroke-width="8"/><path class="rand" d="M103 79L122 80" stroke-width="14"/><path class="haut" d="M103 79L122 80" stroke-width="8"/><path class="rand" d="M98 88L112 91" stroke-width="14"/><path class="haut" d="M98 88L112 91" stroke-width="8"/>`,aero:`<path class="grau" d="M27 58L36 104" stroke-width="13"/><path class="grau" d="M29 62L52 52" stroke-width="11"/><path class="grau" d="M120 40C126 56 132 66 130 86" stroke-width="5"/><path class="band" d="M52 52L84 49C120 46 130 66 114 84C106 93 88 94 64 94" stroke-width="10"/><path class="band" d="M88 47L118 38L123 24" stroke-width="13"/><path class="band" d="M52 50L52 40M52 38L134 34L150 20" stroke-width="7"/><path class="band" d="M38 35L60 34" stroke-width="7"/><path class="rand" d="M20 -14L40 22" stroke-width="23"/><path class="rand" d="M40 22L112 20" stroke-width="22"/><path class="rand" d="M112 20L132 22" stroke-width="25"/><path class="haut" d="M20 -14L40 22" stroke-width="17"/><path class="haut" d="M40 22L112 20" stroke-width="16"/><path class="haut" d="M112 20L132 22" stroke-width="19"/><path class="rand" d="M132 17L146 27" stroke-width="14"/><path class="haut" d="M132 17L146 27" stroke-width="8"/><path class="rand" d="M125 22L138 34" stroke-width="14"/><path class="haut" d="M125 22L138 34" stroke-width="8"/>`,t_oben:`<path class="linie" d="M6 58H150"/><path class="band" d="M8 58C20 54 34 58 48 58" stroke-width="9"/><path class="grau" d="M28 62L34 104" stroke-width="8"/><path class="grau" d="M112 40L124 104" stroke-width="12"/><path class="grau" d="M112 40L120 34" stroke-width="10"/><path class="rand" d="M5 -60L104 24" stroke-width="22"/><path class="rand" d="M104 24L114 27" stroke-width="23"/><path class="rand" d="M112 24C126 21 134 30 130 43" stroke-width="17"/><path class="haut" d="M5 -60L104 24" stroke-width="16"/><path class="haut" d="M104 24L114 27" stroke-width="17"/><path class="haut" d="M112 24C126 21 134 30 130 43" stroke-width="11"/><circle class="ende" cx="117" cy="39" r="6.5"/>`,t_brems:`<path class="linie" d="M6 58H150"/><path class="band" d="M8 58C20 54 34 58 48 58" stroke-width="9"/><path class="grau" d="M28 62L34 104" stroke-width="8"/><path class="grau" d="M112 60L124 104" stroke-width="12"/><path class="grau" d="M112 60L120 54" stroke-width="10"/><path class="rand" d="M5 -40L104 44" stroke-width="22"/><path class="rand" d="M104 44L114 47" stroke-width="23"/><path class="rand" d="M112 44C126 41 134 50 130 63" stroke-width="17"/><path class="haut" d="M5 -40L104 44" stroke-width="16"/><path class="haut" d="M104 44L114 47" stroke-width="17"/><path class="haut" d="M112 44C126 41 134 50 130 63" stroke-width="11"/><circle class="ende" cx="117" cy="59" r="6.5"/>`,t_unten:`<path class="linie" d="M6 58H150"/><path class="band" d="M8 58C20 54 34 58 48 58" stroke-width="9"/><path class="grau" d="M28 62L34 104" stroke-width="8"/><path class="grau" d="M112 80L124 104" stroke-width="12"/><path class="grau" d="M112 80L120 74" stroke-width="10"/><path class="rand" d="M5 -20L104 64" stroke-width="22"/><path class="rand" d="M104 64L114 67" stroke-width="23"/><path class="rand" d="M112 64C126 61 134 70 130 83" stroke-width="17"/><path class="haut" d="M5 -20L104 64" stroke-width="16"/><path class="haut" d="M104 64L114 67" stroke-width="17"/><path class="haut" d="M112 64C126 61 134 70 130 83" stroke-width="11"/><circle class="ende" cx="117" cy="79" r="6.5"/>`,b_schmal:`<path class="grau" d="M80 2V28" stroke-width="17"/><path class="grau" d="M80 66V46" stroke-width="12"/><circle class="ende" cx="80" cy="67" r="8"/><path class="grau" d="M65 41C56 32 47 31 36 34M95 41C104 32 113 31 124 34" stroke-width="4.5"/><path class="band" d="M32 51C56 49 62 44 80 44S104 49 128 51" stroke-width="8"/><path class="band" d="M32 51L60 48.500M128 51L100 48.500" stroke-width="12"/><path class="rand" d="M46 122L49 62" stroke-width="22"/><path class="haut" d="M46 122L49 62" stroke-width="16"/><path class="rand" d="M35.0 58L35.0 43" stroke-width="11"/><path class="haut" d="M35.0 58L35.0 43" stroke-width="6"/><path class="rand" d="M42.4 58L42.4 43" stroke-width="11"/><path class="haut" d="M42.4 58L42.4 43" stroke-width="6"/><path class="rand" d="M49.8 58L49.8 43" stroke-width="11"/><path class="haut" d="M49.8 58L49.8 43" stroke-width="6"/><path class="rand" d="M57.2 58L57.2 43" stroke-width="11"/><path class="haut" d="M57.2 58L57.2 43" stroke-width="6"/><path class="rand" d="M114 122L111 62" stroke-width="22"/><path class="haut" d="M114 122L111 62" stroke-width="16"/><path class="rand" d="M103.0 58L103.0 43" stroke-width="11"/><path class="haut" d="M103.0 58L103.0 43" stroke-width="6"/><path class="rand" d="M110.4 58L110.4 43" stroke-width="11"/><path class="haut" d="M110.4 58L110.4 43" stroke-width="6"/><path class="rand" d="M117.8 58L117.8 43" stroke-width="11"/><path class="haut" d="M117.8 58L117.8 43" stroke-width="6"/><path class="rand" d="M125.2 58L125.2 43" stroke-width="11"/><path class="haut" d="M125.2 58L125.2 43" stroke-width="6"/><rect class="feld" x="0" y="84" width="160" height="40"/><path class="mass" d="M36 96H124M42 90L36 96L42 102M118 90L124 96L118 102" stroke-width="3.5"/><rect class="feld" x="56" y="84" width="48" height="40"/><text x="80" y="103" text-anchor="middle">70</text>`,b_mittel:`<path class="grau" d="M80 2V28" stroke-width="17"/><path class="grau" d="M80 66V46" stroke-width="12"/><circle class="ende" cx="80" cy="67" r="8"/><path class="grau" d="M53 41C44 32 35 31 24 34M107 41C116 32 125 31 136 34" stroke-width="4.5"/><path class="band" d="M20 51C44 49 62 44 80 44S116 49 140 51" stroke-width="8"/><path class="band" d="M20 51L48 48.500M140 51L112 48.500" stroke-width="12"/><path class="rand" d="M46 122L37 62" stroke-width="22"/><path class="haut" d="M46 122L37 62" stroke-width="16"/><path class="rand" d="M23.0 58L23.0 43" stroke-width="11"/><path class="haut" d="M23.0 58L23.0 43" stroke-width="6"/><path class="rand" d="M30.4 58L30.4 43" stroke-width="11"/><path class="haut" d="M30.4 58L30.4 43" stroke-width="6"/><path class="rand" d="M37.8 58L37.8 43" stroke-width="11"/><path class="haut" d="M37.8 58L37.8 43" stroke-width="6"/><path class="rand" d="M45.2 58L45.2 43" stroke-width="11"/><path class="haut" d="M45.2 58L45.2 43" stroke-width="6"/><path class="rand" d="M114 122L123 62" stroke-width="22"/><path class="haut" d="M114 122L123 62" stroke-width="16"/><path class="rand" d="M115.0 58L115.0 43" stroke-width="11"/><path class="haut" d="M115.0 58L115.0 43" stroke-width="6"/><path class="rand" d="M122.4 58L122.4 43" stroke-width="11"/><path class="haut" d="M122.4 58L122.4 43" stroke-width="6"/><path class="rand" d="M129.8 58L129.8 43" stroke-width="11"/><path class="haut" d="M129.8 58L129.8 43" stroke-width="6"/><path class="rand" d="M137.2 58L137.2 43" stroke-width="11"/><path class="haut" d="M137.2 58L137.2 43" stroke-width="6"/><rect class="feld" x="0" y="84" width="160" height="40"/><path class="mass" d="M24 96H136M30 90L24 96L30 102M130 90L136 96L130 102" stroke-width="3.5"/><rect class="feld" x="56" y="84" width="48" height="40"/><text x="80" y="103" text-anchor="middle">74</text>`,b_breit:`<path class="grau" d="M80 2V28" stroke-width="17"/><path class="grau" d="M80 66V46" stroke-width="12"/><circle class="ende" cx="80" cy="67" r="8"/><path class="grau" d="M41 41C32 32 23 31 12 34M119 41C128 32 137 31 148 34" stroke-width="4.5"/><path class="band" d="M8 51C32 49 62 44 80 44S128 49 152 51" stroke-width="8"/><path class="band" d="M8 51L36 48.500M152 51L124 48.500" stroke-width="12"/><path class="rand" d="M46 122L25 62" stroke-width="22"/><path class="haut" d="M46 122L25 62" stroke-width="16"/><path class="rand" d="M11.0 58L11.0 43" stroke-width="11"/><path class="haut" d="M11.0 58L11.0 43" stroke-width="6"/><path class="rand" d="M18.4 58L18.4 43" stroke-width="11"/><path class="haut" d="M18.4 58L18.4 43" stroke-width="6"/><path class="rand" d="M25.8 58L25.8 43" stroke-width="11"/><path class="haut" d="M25.8 58L25.8 43" stroke-width="6"/><path class="rand" d="M33.2 58L33.2 43" stroke-width="11"/><path class="haut" d="M33.2 58L33.2 43" stroke-width="6"/><path class="rand" d="M114 122L135 62" stroke-width="22"/><path class="haut" d="M114 122L135 62" stroke-width="16"/><path class="rand" d="M127.0 58L127.0 43" stroke-width="11"/><path class="haut" d="M127.0 58L127.0 43" stroke-width="6"/><path class="rand" d="M134.4 58L134.4 43" stroke-width="11"/><path class="haut" d="M134.4 58L134.4 43" stroke-width="6"/><path class="rand" d="M141.8 58L141.8 43" stroke-width="11"/><path class="haut" d="M141.8 58L141.8 43" stroke-width="6"/><path class="rand" d="M149.2 58L149.2 43" stroke-width="11"/><path class="haut" d="M149.2 58L149.2 43" stroke-width="6"/><rect class="feld" x="0" y="84" width="160" height="40"/><path class="mass" d="M12 96H148M18 90L12 96L18 102M142 90L148 96L142 102" stroke-width="3.5"/><rect class="feld" x="56" y="84" width="48" height="40"/><text x="80" y="103" text-anchor="middle">78</text>`},griffBild=k=>`<svg class="lenker" viewBox="0 ${k.startsWith('b_')?0:-2} 160 108" aria-hidden="true">${GRIFFB[k]}</svg>`;
// Griffpositionen des gewählten Rads, mit dem Tempo, das deine Leistung in der Ebene ohne Wind ergibt
const griffe=()=>{const r=meinRad(),jetzt=meinGriff()[0],feld=(g,name,bild)=>`<button data-tu="griff" data-g="${g}" role="radio" aria-checked="${g===jetzt}" aria-label="${name}">${griffBild(bild)}<b>${nf.format(Fahrzeit.tempo(OPT.watt,gewicht(),0,radArt(g))*3.6)} km/h</b><small>cwA ${cwT(meinCw(g))}</small></button>`,reihe=(id,titel,k,F)=>`<b id="${id}">${titel}</b><div role="radiogroup" class="${k}" aria-labelledby="${id}">${F.join('')}</div>`;
  let F;if(r.a==='mtb'){const[br,ho]=jetzt.split('-');F=reihe('grifft','Lenkerbreite in cm','drei3',Object.entries(Fahrzeit.BREITE).map(([k,[t]])=>feld(k+'-'+ho,'Lenkerbreite '+t,'b_'+k)))+reihe('griffh','Lenkerhöhe','drei3',Object.entries(Fahrzeit.HOEHE).map(([k,[t]])=>feld(br+'-'+k,'Lenkerhöhe '+t,'t_'+{hoch:'oben',mittel:'brems',tief:'unten'}[k])))}
  else F=reihe('grifft','Griffposition','',(Fahrzeit.GRIFF[r.a]||Fahrzeit.GRIFF.rennrad).map(([g,t])=>feld(g,t,g)));
  return`${F}<p>${r.a==='mtb'?'':'Wähle, wie du die meiste Zeit fährst. '}Tempo: flach, ohne Wind, mit ${OPT.watt} Watt.</p><label>cwA ${esc(meinGriff()[1])}<span><input id="cwein" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${cwT(meinCw())}">m²</span></label>${r.cw?.[jetzt]?`<button class="zurueck" data-tu="cwstd">Standardwert ${cwT(meinGriff()[2])} nehmen</button>`:''}`},griffeNeu=()=>{const e=$('griffe');if(e)e.innerHTML=griffe()};
const dingL=k=>k==='gep'?meinRad().gep:OPT.raeder;
const dinge=(k,titel,wort)=>`<h3>${titel}</h3>${dingL(k).map((o,i)=>dingHtml(k,o,i)).join('')}<button class="plus" data-tu="dingneu" data-k="${k}">+ ${wort} hinzufügen</button>`;
const dingHtml=(k,o,i,an=k==='gep'?o.an:i===OPT.rnr)=>`<div class="ding"><button class="wahl ${k}" data-tu="ding" data-k="${k}" data-i="${i}" role="${k==='gep'?'checkbox':'radio'}" aria-checked="${an}" aria-label="${esc(o.n)}"></button><input data-ding="${k}" data-i="${i}" data-f="n" value="${esc(o.n)}" maxlength="24" autocomplete="off" enterkeyhint="done" aria-label="Name">${k==='raeder'?`<select data-ding="raeder" data-i="${i}" data-f="a" aria-label="Art">${ARTEN.map(([a,t])=>`<option value="${a}" ${a===o.a?'selected':''}>${t}</option>`).join('')}</select>`:''}<input class="kg" data-ding="${k}" data-i="${i}" data-f="kg" inputmode="decimal" enterkeyhint="done" value="${kgT(o.kg)}" aria-label="Kilogramm">kg<button class="zu" data-tu="dingweg" data-k="${k}" data-i="${i}" aria-label="${esc(o.n)} löschen" ${k==='raeder'&&OPT.raeder.length<2?'disabled':''}>${KREUZ(15)}</button></div>`;
// Je Rad eine Zeile zum Aufklappen. Griffposition und Gepäck gehören zum gewählten Rad
const radWert=(o,i)=>`${kgT(o.kg)} kg${i===OPT.rnr?', gewählt':''}`;
const radHtml=(o,i)=>`<div class="fb werte">${dingHtml('raeder',o,i)}${i===OPT.rnr?`<div class="griffe" id="griffe">${griffe()}</div><div class="amrad">${dinge('gep','Gepäck an diesem Rad','Gepäck')}</div>`:'<p>Tippe links auf den Kreis, wenn du mit diesem Rad fährst. Dann stellst du hier auch Griffposition und Gepäck ein.</p>'}</div>`;
// Ersatz, falls der Weg zurück von COROS nicht klappt: Die Adresse der letzten Seite enthält alles für den Abschluss
const weg2Html=()=>`<div class="weg2">${KST.weg2?`<p>COROS leitet nicht von selbst hierher zurück. In drei Schritten klappt es trotzdem.</p><p><b>1.</b> Öffne COROS und melde dich an.</p><a class="knopf rand" href="${esc(KST.weg2)}" target="_blank" rel="noopener">COROS öffnen</a><p><b>2.</b> Danach meldet der Browser, dass er die Seite nicht findet. Das ist richtig so. Kopiere die ganze Adresse, sie beginnt mit 127.0.0.1.</p><p><b>3.</b> Füge sie hier ein.</p>`:'<p>Bist du nach der Anmeldung nicht hierher zurückgekommen? Dann kopiere die Adresse der Seite, auf der du gelandet bist, und füge sie hier ein.</p>'}<input id="w2" placeholder="Adresse einfügen" aria-label="Adresse nach der Anmeldung" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><button class="knopf" data-tu="w2fertig">Anmeldung abschließen</button>${KST.weg2?'':'<button class="knopf rand" data-tu="safari">Anderen Weg nehmen</button>'}</div>`;
// ---------------------------------------------------------------- Nach einem Update: kurz durch die Neuerungen führen
// Je Schritt: Bild, Überschrift, Text und, falls nötig, für wen er gilt
const nHand=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="13" fill="none" stroke="#1a1108" stroke-width="1.800" opacity=".45"/><path d="M-6 0a6 6 0 0 1 12 0v13l9 3c4 1.500 6 4 5 8l-2.500 12H-4L-14 21c-2-3 1-6 4-4l4 3Z" fill="#fff" stroke="#1a1108" stroke-width="2.200" stroke-linejoin="round"/></g>`,nPfeil=d=>`<path d="${d}" fill="none" stroke="#1a1108" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`,nTel=(x,i)=>`<g transform="translate(${x} 14)"><rect width="98" height="170" rx="15" fill="#fff" stroke="#1a1108" stroke-width="3"/><rect x="37" y="7" width="24" height="4" rx="2" fill="#1a1108"/>${i}</g>`;
const NEU7=[
  [`${nTel(116,'<rect x="9" y="18" width="80" height="20" rx="4" fill="#ff7a00"/><path d="M49 46a8 8 0 1 1-8 8" fill="none" stroke="#ff7a00" stroke-width="3.500" stroke-linecap="round"/><rect x="9" y="72" width="80" height="16" rx="4" fill="#eee"/><rect x="9" y="94" width="80" height="16" rx="4" fill="#eee"/>')}${nPfeil('M238 34V84M232 77L238 84L244 77')}${nHand(238,102)}`,'Zieh nach unten zum Aktualisieren','Auf jeder Seite. Die App holt dann neue Routen, Änderungen an geteilten Touren und das Wetter.'],
  ['<text x="24" y="38" font-size="13">Bisher</text><rect x="20" y="46" width="290" height="30" rx="8" fill="#fff" opacity=".65"/><text x="34" y="66" font-size="15" fill="#6d655a">Heiderunde CP</text><text x="24" y="98" font-size="13" font-weight="700">Jetzt</text><rect x="20" y="106" width="290" height="32" rx="8" fill="#fff" stroke="#1a1108" stroke-width="2"/><rect x="29" y="112" width="28" height="20" rx="5" fill="#ff7a00"/><text x="43" y="127.500" font-size="15" font-weight="750" text-anchor="middle">CP</text><text x="63" y="127.500" font-size="15" font-weight="600">Heiderunde</text>','CP steht vorn im Namen','So findest du deine Routen in COROS auch dann, wenn der Name gekürzt wird.'],
  [`${nTel(36,'<rect x="22" y="30" width="66" height="34" rx="9" fill="#cde2b6"/><path d="M32 42h46M32 52h28" stroke="#1a1108" stroke-width="3" stroke-linecap="round"/>')}${nPfeil('M150 74H184M177 68L184 74L177 80')}${nTel(200,'<rect x="6" y="18" width="86" height="34" rx="9" fill="#ff7a00" stroke="#1a1108" stroke-width="2"/><path d="M16 30h46M16 40h60" stroke="#1a1108" stroke-width="3" stroke-linecap="round"/><rect x="9" y="62" width="80" height="60" rx="5" fill="#f4f0e4"/><path d="M16 112q8-34 26-26t38-18" fill="none" stroke="#ff7a00" stroke-width="5" stroke-linecap="round"/>')}`,'Links aus WhatsApp in der App öffnen','Safari schickt den Link als Meldung an deine App. Das richtest du einmal ein: Optionen, Allgemein.',()=>linkKann()],
  ['<g transform="rotate(-6 120 80)"><rect x="76" y="18" width="84" height="118" rx="5" fill="#ff7a00" stroke="#1a1108" stroke-width="2.500"/><text x="118" y="42" font-size="14" font-weight="750" text-anchor="middle">Handbuch</text><rect x="94" y="54" width="48" height="80" rx="6" fill="#fff" stroke="#1a1108" stroke-width="2"/><path d="M100 108q8-30 20-22t16-20" fill="none" stroke="#ff7a00" stroke-width="4" stroke-linecap="round"/></g><g transform="rotate(5 210 80)"><rect x="172" y="22" width="80" height="112" rx="5" fill="#fff" stroke="#1a1108" stroke-width="2.500"/><rect x="172" y="22" width="80" height="20" fill="#ff7a00" stroke="#1a1108" stroke-width="2.500"/><path d="M182 56h60M182 66h50M182 76h56M182 116h60M182 124h40" stroke="#b9ae9f" stroke-width="3" stroke-linecap="round"/><rect x="182" y="84" width="60" height="24" rx="4" fill="#cde2b6"/></g>','Es gibt ein Handbuch','Alle Funktionen mit Bildern, als PDF. Du findest es unter Optionen, Allgemein.']],nZeile=(y,h,i='')=>`<rect x="20" y="${y}" width="290" height="${h}" rx="8" fill="#fff" stroke="#1a1108" stroke-width="2"/>${i}`,nMarke=(x,y,b,f,c,t)=>`<rect x="${x}" y="${y}" width="${b}" height="22" rx="6" fill="${f}"/><text x="${x+b/2}" y="${y+15.500}" font-size="13" font-weight="650" fill="${c}" text-anchor="middle">${t}</text>`;
const NEU8=[
  [`<g opacity=".45"><rect x="44" y="12" width="242" height="30" rx="8" fill="#fff" stroke="#1a1108" stroke-width="2"/><rect x="32" y="26" width="266" height="34" rx="8" fill="#fff" stroke="#1a1108" stroke-width="2"/></g>${nZeile(44,62,'<text x="36" y="70" font-size="17" font-weight="750">Heiderunde</text><text x="36" y="92" font-size="14">99,9 km, mit dir geteilt</text>')}<path d="M36 119l6 6-6 6" fill="none" stroke="#1a1108" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><text x="54" y="130" font-size="14" font-weight="600">Von dir geteilt: 2 Links</text>`,'Jede geteilte Tour nur einmal','Deine eigenen Links zur gleichen Tour stehen darunter und lassen sich aufklappen.'],
  [`${nZeile(20,50,'<text x="34" y="50" font-size="16" font-weight="700">Neu: Eisdiele</text>'+nMarke(238,34,58,'#dbe7ff','#0b3fa8','offen'))}${nZeile(80,50,'<text x="34" y="110" font-size="16" font-weight="700">km 62 bis 66</text>'+nMarke(214,94,82,'#fbdcd8','#96170f','abgelehnt'))}`,'Deine Vorschläge im Blick','In einer Tour, die mit dir geteilt ist, siehst du, was offen und was abgelehnt ist. Angenommenes gehört zur Tour.']];
const NEU9=[
  [`<rect x="16" y="22" width="92" height="106" rx="9" fill="#f4f0e4" stroke="#1a1108" stroke-width="2.500"/><path d="M18 90l40-20 22-46M58 70l48 26" fill="none" stroke="#c9c3b7" stroke-width="6"/><rect x="119" y="22" width="92" height="106" rx="9" fill="#3d6b45" stroke="#1a1108" stroke-width="2.500"/><path d="M121 84l36-16 18 58h-46a8 8 0 0 1-8-8Z" fill="#b9a36a"/><path d="M168 24h33a8 8 0 0 1 8 8v34l-30-10Z" fill="#86ab5d"/><rect x="222" y="22" width="92" height="106" rx="9" fill="#dfe3b4" stroke="#1a1108" stroke-width="2.500"/><path d="M232 96q4-46 38-52t38 34-32 36-44-18ZM250 90q4-24 20-26t20 18-18 18-22-10Z" fill="none" stroke="#8a4f22" stroke-width="2.200"/>${[62,165,268].map(x=>`<path d="M${x-34} 112q10-40 32-34t34-36" fill="none" stroke="#1a1108" stroke-width="8" stroke-linecap="round"/><path d="M${x-34} 112q10-40 32-34t34-36" fill="none" stroke="#ff7a00" stroke-width="5" stroke-linecap="round"/>`).join('')}`,'Karte, Satellit oder Höhen','Der neue Knopf über dem Wetter wechselt die Ansicht. Beim Heranzoomen zeigt Satellit in vielen Ländern Europas scharfe Luftbilder. Bei den Höhen stehen die Meter an den Linien.'],
  [`<rect x="16" y="26" width="298" height="24" rx="5" fill="#4b4f54"/><path d="M96 26h44v24H96Z" fill="#e3b341"/><path d="M140 26h52v24h-52Z" fill="#8a5527"/><path d="M192 26h22v24h-22Z" fill="#0b7fb8"/><path d="M262 26h26v24h-26Z" fill="#7a4fa3"/><rect x="16" y="26" width="298" height="24" rx="5" fill="none" stroke="#1a1108" stroke-width="2.500"/>${[['#4b4f54','Asphalt',16,86],['#e3b341','Schotter',176,86],['#8a5527','Feld-, Waldweg',16,118],['#0b7fb8','Singletrail',176,118]].map(([c,t,x,y])=>`<rect x="${x}" y="${y-13}" width="16" height="16" rx="3" fill="${c}" stroke="#1a1108" stroke-width="2"/><text x="${x+24}" y="${y}" font-size="16" font-weight="600">${t}</text>`).join('')}`,'Worauf du fährst','Der Streifen zeigt den Untergrund. Die Fahrzeit rechnet jetzt damit und kann sich dadurch ändern. Tippe auf den Streifen für mehr.']];
const nSchalt=(x,y)=>`<rect x="${x}" y="${y}" width="42" height="25" rx="12.500" fill="#1a1108"/><circle cx="${x+29}" cy="${y+12.500}" r="9.500" fill="#fff"/>`;
const NEU10=[
  [`<rect x="20" y="14" width="290" height="54" rx="14" fill="#fff" stroke="#1a1108" stroke-width="2"/><rect x="30" y="24" width="34" height="34" rx="8" fill="#ff7a00"/><path d="M41 45v-7a6 6 0 0 1 12 0v7l2 2H39ZM45 51h4" fill="none" stroke="#1a1108" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><text x="74" y="38" font-size="15" font-weight="750">Heiderunde</text><text x="74" y="56" font-size="14">hat einen neuen Stand</text>${nZeile(88,46,'<text x="34" y="116" font-size="16" font-weight="700">Bescheid bei Änderungen</text>'+nSchalt(256,98.500))}`,'Bescheid kommt von selbst','Ändert jemand eine Tour, die er mit dir geteilt hat, bekommst du eine Meldung. Der Absender sieht, dass du dabei bist. Je Tour kannst du es ausschalten. Ohne Meldungen sieht die App beim Öffnen nach.'],
  [`<path d="M36 16h50l22 22v96H36Z" fill="#fff" stroke="#1a1108" stroke-width="2.500" stroke-linejoin="round"/><path d="M86 16v22h22" fill="none" stroke="#1a1108" stroke-width="2.500" stroke-linejoin="round"/><path d="M48 108q8-30 22-24t26-28" fill="none" stroke="#ff7a00" stroke-width="5" stroke-linecap="round"/><text x="72" y="126" font-size="13" font-weight="750" text-anchor="middle">GPX</text>${nPfeil('M126 75H168M160 67L168 75L160 83')}<rect x="186" y="44" width="124" height="62" rx="9" fill="#fff" stroke="#1a1108" stroke-width="2.500"/><text x="248" y="71" font-size="15" font-weight="750" text-anchor="middle">Neuer Stand</text><text x="248" y="91" font-size="14" text-anchor="middle">vom Absender</text>`,'Auch Dateien melden Änderungen','Teilst du eine Tour als Datei, sieht der andere in GPX-Finish, wenn du sie änderst. Dafür brauchst du Dropbox, der andere nicht. Einen Link gibst du jetzt auch als QR-Code weiter.'],
  [`${nZeile(12,40,'<circle cx="42" cy="32" r="13" fill="#1a7a35"/><path d="M36 32.500l4.500 4.500 8-9.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="66" y="38" font-size="16" font-weight="700">3 Checkpoints geschafft</text>')}<rect x="20" y="58" width="290" height="30" rx="8" fill="#e6eefc" stroke="#1a1108" stroke-width="2"/><circle cx="42" cy="73" r="8" fill="#0a62e0" stroke="#fff" stroke-width="3"/><circle cx="42" cy="73" r="10" fill="none" stroke="#0a62e0" stroke-width="2"/><text x="66" y="78" font-size="15" font-weight="700">Du bist hier</text>${nZeile(94,44,'<circle cx="42" cy="116" r="13" fill="#ff7a00" stroke="#1a1108" stroke-width="2"/><text x="42" y="121" font-size="14" font-weight="800" text-anchor="middle">4</text><text x="66" y="122" font-size="16" font-weight="700">Café</text><text x="296" y="122" font-size="16" font-weight="700" text-anchor="end">10:31</text>')}`,'Unterwegs zählt, was noch kommt','Bist du mitten auf der Strecke, klappt die App geschaffte Checkpoints zusammen. Checkpoints und Fahrzeiten beginnen dann dort, wo du bist. Antippen zeigt sie wieder.'],
  [`${nZeile(16,50,'<text x="34" y="47" font-size="17" font-weight="700">Heiderunde</text><path d="M274 28h14l-2 12 6 6v3h-22v-3l6-6Z" fill="#ff7a00" stroke="#1a1108" stroke-width="2" stroke-linejoin="round"/><path d="M281 49v9" stroke="#1a1108" stroke-width="2.400" stroke-linecap="round"/>')}${nZeile(80,50,'<text x="34" y="111" font-size="17" font-weight="700">Weserrunde</text><path d="M274 92h14l-2 12 6 6v3h-22v-3l6-6Z" fill="none" stroke="#1a1108" stroke-width="2" stroke-linejoin="round"/><path d="M281 113v9" stroke="#1a1108" stroke-width="2.400" stroke-linecap="round"/>')}`,'Wichtige Strecken anpinnen','Tippe in der Liste auf die Nadel. Die Strecke steht dann ganz oben, bis du die Nadel wieder antippst.']];
const NEU11=[
  [`${nZeile(10,38,'<text x="34" y="35" font-size="16" font-weight="700">Rennrad</text><text x="296" y="35" font-size="14" text-anchor="end">aus deinen Fahrten</text>')}${[['#4b4f54','Asphalt','31 km/h',58],['#e3b341','Schotter','23 km/h',88],['#8a5527','Feld-, Waldweg','19 km/h',118]].map(([c,t,v,y])=>`<rect x="34" y="${y}" width="18" height="18" rx="4" fill="${c}" stroke="#1a1108" stroke-width="2"/><text x="62" y="${y+15}" font-size="16" font-weight="600">${t}</text><text x="296" y="${y+15}" font-size="16" font-weight="700" text-anchor="end">${v}</text>`).join('')}`,'Fahrzeiten nach deinem Tempo','Die App lernt aus deinen Fahrten, wie schnell du mit welchem Rad auf welchem Untergrund bist. Sie kommen aus COROS oder als Datei von Garmin, Wahoo und anderen. Du findest es unter Optionen, Räder.'],
  [`<rect x="30" y="26" width="92" height="38" rx="9" fill="#ff7a00" stroke="#1a1108" stroke-width="2"/><text x="76" y="51" font-size="16" font-weight="700" text-anchor="middle">Gravelbike</text><rect x="130" y="26" width="56" height="38" rx="9" fill="#fff" stroke="#1a1108" stroke-width="2"/><text x="158" y="51" font-size="16" font-weight="700" text-anchor="middle">MTB</text><rect x="222" y="26" width="74" height="38" rx="9" fill="#fff" stroke="#b9b3a8" stroke-width="2"/><text x="259" y="51" font-size="18" font-weight="800" text-anchor="middle">180 W</text><path d="M30 98H296" stroke="#dcd8d1" stroke-width="6" stroke-linecap="round"/><path d="M30 98H170" stroke="#ff7a00" stroke-width="6" stroke-linecap="round"/><path d="M132 90v16" stroke="#4a453f" stroke-width="2"/><circle cx="170" cy="98" r="13" fill="#fff" stroke="#1a1108" stroke-width="3"/>`,'Mehr oder weniger Watt','In den Fahrzeiten schiebst du die Leistung für diese Tour, zum Beispiel, wenn es heute gut läuft. Fahrzeit und Ankunft ändern sich sofort. Deine Einstellung in den Optionen bleibt.'],
  [`<rect x="112" y="62" width="102" height="66" rx="10" fill="#ff7a00" stroke="#1a1108" stroke-width="3"/><path d="M134 62V44a29 29 0 0 1 58 0v18" fill="none" stroke="#1a1108" stroke-width="6"/><circle cx="163" cy="90" r="7" fill="#1a1108"/><path d="M163 92v16" stroke="#1a1108" stroke-width="5" stroke-linecap="round"/>`,'Sicherung mit Kennwort','Schütze die Sicherung in deiner Dropbox mit einem Kennwort. Dann können auch deine Zugänge zu COROS und Dropbox dabei sein. Geteilte Touren und dein Tempo sind jetzt immer dabei. Du findest es unter Optionen, Allgemein.']];
const NEU12=[
  [`<g stroke="#1a1108" stroke-width="2"><rect x="34" y="26" width="18" height="18" rx="4" fill="#e3b341"/><rect x="34" y="76" width="18" height="18" rx="4" fill="#8a5527"/></g><text x="62" y="41" font-size="16" font-weight="600">Schotter</text><text x="62" y="91" font-size="16" font-weight="600">Feld-, Waldweg</text>${[[52,'25','30'],[102,'23','27']].map(([y,b,c])=>`<text x="62" y="${y+13}" font-size="14">150 W: ${b} km/h</text><text x="296" y="${y+13}" font-size="14" font-weight="700" text-anchor="end">200 W: ${c} km/h</text>`).join('')}`,'Mehr Watt, mehr Tempo','Auf Schotter, Feld- und Waldwegen und Pfaden rechnet die App jetzt auch bei viel Leistung realistisch. Fahrten aus COROS wertet sie dafür einmal neu aus, lass sie dazu kurz offen. Das Höchsttempo stellst du unter Optionen, Räder selbst ein.']];
const NEU13=[
  [`${[['Max',1,24],['Eva',1,58],['Jens',0,92]].map(([n,a,y])=>`<rect x="34" y="${y}" width="262" height="30" rx="7" fill="#fff" stroke="#dcd8d1" stroke-width="1.500"/><text x="46" y="${y+21}" font-size="16" font-weight="700">${n}</text><circle cx="278" cy="${y+15}" r="10.500" fill="${a?'#1a7a35':'#c0271d'}"/><path d="${a?`M273 ${y+15.5}l3.500 3.500 6.500-7.500`:`M274 ${y+11}l8 8M282 ${y+11}l-8 8`}" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`,'Wer fährt mit?','Bei geteilten Touren steht jetzt, von wem sie kommen. Mit Haken oder Kreuz sagst du zu oder ab, und alle sehen in einer Tabelle, wer dabei ist. Deine Antwort kannst du jederzeit ändern oder löschen.'],
  [`<rect x="34" y="40" width="96" height="70" rx="10" fill="#fff" stroke="#1a1108" stroke-width="2.500"/><path d="M48 96q8-34 26-28t40-18" fill="none" stroke="#ff7a00" stroke-width="5" stroke-linecap="round"/>${nPfeil('M146 75H184M176 67L184 75L176 83')}<rect x="200" y="52" width="100" height="46" rx="23" fill="#1a1108"/><text x="250" y="81" font-size="18" font-weight="750" fill="#fff" text-anchor="middle">Link</text>`,'Teilen ohne Dropbox','Einen Link zu deiner Tour erstellst du jetzt auch ohne Dropbox, bis 350 km und fünfmal am Tag. Die Tour liegt verschlüsselt bei Cloudflare und wird nach 365 Tagen gelöscht. Mit Dropbox bleibt sie.']];
const nSchild=(x,y,b,n,z,f)=>`<rect x="${x}" y="${y}" width="${b}" height="32" rx="16" fill="${f?'#0a62e0':'#fff'}" stroke="${f?'#fff':'#6b665f'}" stroke-width="2.500"/><text x="${x+13}" y="${y+22}" font-size="17" font-weight="800" fill="${f?'#fff':'#4a453f'}">${n}</text><text x="${x+b-13}" y="${y+22}" font-size="15" font-weight="600" fill="${f?'#fff':'#4a453f'}" text-anchor="end">${z}</text>`,nPunkt=(x,y,f)=>`<circle cx="${x}" cy="${y}" r="9.500" fill="#fff"/><circle cx="${x}" cy="${y}" r="6.500" fill="${f?'#0a62e0':'#6b665f'}"/>`;
const NEU14=[
  [`<path d="M14 118Q70 122 104 88T196 74T316 30" fill="none" stroke="#1a1108" stroke-width="10" stroke-linecap="round"/><path d="M14 118Q70 122 104 88T196 74T316 30" fill="none" stroke="#ff7a00" stroke-width="6.500" stroke-linecap="round"/><circle cx="153" cy="67" r="24" fill="#0a62e0" opacity=".18"/>${nPunkt(153,67,1)}<path d="M246 104l9-26 11 26Z" fill="#0a62e0" stroke="#fff" stroke-width="2.500"/>${nPunkt(255,73,1)}${nSchild(204,100,110,'Eva','14:04',1)}<path d="M58 68l6.500 38 11-38Z" fill="#fff" stroke="#6b665f" stroke-width="2.500"/>${nPunkt(64.5,112.5,0)}${nSchild(14,40,118,'Petra','13:10',0)}`,'Mitfahrer auf der Karte','Bei geteilten Touren siehst du, wo die anderen sind, mit Namen und Uhrzeit. Unterwegs steht da, wie weit sie vor oder hinter dir sind.'],
  [`${nTel(40,'<path d="M36 78v-9a13 13 0 0 1 26 0v9" fill="none" stroke="#1a1108" stroke-width="4"/><rect x="30" y="77" width="38" height="30" rx="6" fill="#1a1108"/><circle cx="49" cy="90" r="4" fill="#fff"/><path d="M49 92v7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>')}${nPfeil('M156 70H194M186 62L194 70L186 78')}<rect x="212" y="30" width="92" height="92" rx="14" fill="#fff" stroke="#1a1108" stroke-width="3"/><path d="M222 104q10-38 32-32t40-26" fill="none" stroke="#ff7a00" stroke-width="6" stroke-linecap="round"/>${nPunkt(258,71,1)}`,'Auch mit gesperrtem Handy','Tippe bei „Wer fährt mit?“ auf „Bin hier“. Die App sendet einmal oder alle 5 Minuten, solange sie offen ist. Mit der kostenlosen App OwnTracks geht es auch aus der Tasche.'],
  [`${nZeile(30,46,'<rect x="32" y="36" width="34" height="34" rx="8" fill="#ff7a00"/><path d="M43 57v-7a6 6 0 0 1 12 0v7l2 2H41ZM47 63h4" fill="none" stroke="#1a1108" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><text x="78" y="59" font-size="16" font-weight="750">Max fragt: Wo bist du?</text>')}<rect x="20" y="92" width="140" height="42" rx="10" fill="#0a62e0"/><text x="90" y="119" font-size="17" font-weight="750" fill="#fff" text-anchor="middle">Bin hier</text><rect x="171" y="93" width="138" height="40" rx="10" fill="#fff" stroke="#1a1108" stroke-width="2"/><text x="240" y="119" font-size="17" font-weight="750" text-anchor="middle">Wo seid ihr?</text>`,'Wo seid ihr?','Mit einem Tipp fragst du die anderen. Sie bekommen eine Meldung und senden mit einem Tipp darauf ihren Standort. Dafür müssen ihre Benachrichtigungen an sein.']];
const NEU15=[
  [`<rect x="26" y="45" width="60" height="60" rx="13" fill="#ff7a00" stroke="#1a1108" stroke-width="3"/><path d="M39 65h8l4-6h12l4 6h8v24H39z" fill="none" stroke="#1a1108" stroke-width="3.400" stroke-linejoin="round"/><circle cx="57" cy="76.500" r="7" fill="none" stroke="#1a1108" stroke-width="3.400"/>${nPfeil('M102 75H138M130 67L138 75L130 83')}<g transform="translate(160 20)"><rect x="6" y="6" width="98" height="98" rx="10" fill="#fff"/>${[[16,16],[66,16],[16,66]].map(([x,y])=>`<rect x="${x+3}" y="${y+3}" width="22" height="22" fill="none" stroke="#1a1108" stroke-width="6"/><rect x="${x+10}" y="${y+10}" width="8" height="8" fill="#1a1108"/>`).join('')}<path d="M50 18h8v8h-8zM50 34h8v8h-8zM50 50h8v8h-8zM16 50h8v8h-8zM34 50h8v8h-8zM66 50h8v8h-8zM84 50h8v8h-8zM58 66h8v8h-8zM74 66h8v8h-8zM50 82h8v8h-8zM66 82h8v8h-8zM84 74h8v8h-8zM84 90h8v4h-8z" fill="#1a1108"/><path d="M0 24V10A10 10 0 0 1 10 0H24M86 0h14a10 10 0 0 1 10 10V24M110 86v14a10 10 0 0 1-10 10H86M24 110H10A10 10 0 0 1 0 100V86" fill="none" stroke="#ff7a00" stroke-width="5" stroke-linecap="round"/></g>`,'QR-Code scannen','Auf der Startseite gibt es oben jetzt eine Kamera. Halte sie auf den QR-Code einer geteilten Tour, dann öffnet sie sich gleich hier in der App. Ein Bild mit dem Code geht auch.']];
const NEU16=[
  [`<path d="M8 112Q40 92 74 96T150 62" fill="none" stroke="#1a1108" stroke-width="10" stroke-linecap="round"/><path d="M8 112Q40 92 74 96T150 62" fill="none" stroke="#ff7a00" stroke-width="6.500" stroke-linecap="round"/><circle cx="70" cy="50" r="27" fill="#0a62e0"/><path d="M57 50L83 38L72 64L68.500 53.500Z" fill="none" stroke="#fff" stroke-width="3.400" stroke-linejoin="round"/>${nHand(84,66)}<rect x="160" y="26" width="156" height="98" rx="12" fill="#fff" stroke="#1a1108" stroke-width="2.500"/><circle cx="178" cy="50" r="7" fill="#0a62e0"/><text x="192" y="56" font-size="16" font-weight="800" fill="#1a1108">Standort teilen?</text><rect x="172" y="78" width="62" height="32" rx="8" fill="#fff" stroke="#1a1108" stroke-width="2.200"/><text x="203" y="99" font-size="15" font-weight="700" fill="#1a1108" text-anchor="middle">Nein</text><rect x="242" y="78" width="62" height="32" rx="8" fill="#1a1108"/><text x="273" y="99" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">Teilen</text>`,'Standort teilen?','Tippe auf der Karte auf den Pfeil. Die App zeigt, wo du bist, und fragt bei geteilten Touren, ob die anderen es auch sehen sollen. Bei „Nein“ fragt sie an diesem Tag nicht noch einmal.']];
const NEU17=[
  [`<rect x="20" y="24" width="290" height="102" rx="10" fill="#fff" stroke="#1a1108" stroke-width="2"/><text x="36" y="54" font-size="19" font-weight="750">Heiderunde</text><text x="36" y="74" font-size="14">99,9 km, von dir geteilt</text><rect x="252" y="38" width="44" height="24" rx="5" fill="#ffe3c7"/><text x="274" y="55" font-size="14" font-weight="650" fill="#5c2b00" text-anchor="middle">neu</text><rect x="36" y="86" width="72" height="28" rx="8" fill="#fff" stroke="#1a1108" stroke-width="2.200"/><g fill="none" stroke="#1a1108" stroke-width="1.800"><circle cx="49" cy="100" r="2.400"/><circle cx="58" cy="95" r="2.400"/><circle cx="58" cy="105" r="2.400"/><path d="M51 99L56 96M51 101L56 104"/></g><text x="66" y="105" font-size="15" font-weight="700">Link</text><g font-size="15" font-weight="700"><circle cx="130" cy="100" r="10.500" fill="#1a7a35"/><path d="M125 100.500l3.500 3.500 6.500-7.500" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/><text x="146" y="105">2</text><circle cx="178" cy="100" r="10.500" fill="#c0271d"/><path d="M174 96l8 8M182 96l-8 8" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><text x="194" y="105">1</text></g>${nMarke(212,86.500,86,'#dbe7ff','#0b3fa8','1 Vorschlag')}`,'Rückmeldungen in der Übersicht','Auf der Startseite siehst du jetzt, was geteilt ist, wer mitfährt und ob es etwas Neues gibt. „Link“ öffnet den Link noch einmal, auch als QR-Code.'],
  [`<rect x="40" y="16" width="250" height="52" rx="10" fill="#1a1108"/><g fill="none" stroke="#fff" stroke-width="2.600"><circle cx="86" cy="42" r="3.600"/><circle cx="100" cy="34" r="3.600"/><circle cx="100" cy="50" r="3.600"/><path d="M89 40L97 36M89 44L97 48"/></g><text x="116" y="49" font-size="20" font-weight="800" fill="#fff">Link teilen</text><rect x="40" y="78" width="120" height="54" rx="10" fill="#fff" stroke="#1a1108" stroke-width="2"/><text x="100" y="110" font-size="15" font-weight="700" text-anchor="middle">An COROS</text><rect x="170" y="78" width="120" height="54" rx="10" fill="#fff" stroke="#1a1108" stroke-width="2"/><text x="230" y="110" font-size="15" font-weight="700" text-anchor="middle">GPX-Datei</text>`,'„Route senden“ neu geordnet','Oben teilst du den Link mit Mitfahrern. Darunter geht die Route an COROS oder als GPX-Datei hinaus, zum Beispiel für Garmin, Wahoo oder Komoot.'],
  [`<rect x="112" y="6" width="106" height="138" rx="13" fill="#1a1108"/><rect x="118" y="13" width="94" height="124" rx="7" fill="#e9eedd"/><path d="M134 44Q146 20 166 26T198 36Q196 52 172 48T134 44Z" fill="none" stroke="#1a1108" stroke-width="6.500"/><path d="M134 44Q146 20 166 26T198 36Q196 52 172 48T134 44Z" fill="none" stroke="#ff7a00" stroke-width="4"/><path d="M118 65q0-9 9-9h76q9 0 9 9v65q0 7-7 7h-80q-7 0-7-7Z" fill="#ff7a00"/><rect x="126" y="64" width="46" height="7" rx="3" fill="#1a1108"/><rect x="126" y="80" width="37" height="14" rx="4" fill="#fff"/><rect x="167" y="80" width="37" height="14" rx="4" fill="#fff"/><rect x="126" y="100" width="37" height="14" rx="4" fill="#fff"/><rect x="167" y="100" width="37" height="14" rx="4" fill="#1a1108"/><path d="M232 13v43M226 13h12M226 56h12M232 62v75M226 137h12M226 62h12" stroke="#1a1108" stroke-width="2"/><text x="244" y="40" font-size="16" font-weight="750">Karte</text><text x="244" y="105" font-size="16" font-weight="750">Tour</text>`,'Mehr Karte auf kleinen Handys','Die Karte behält jetzt immer mindestens ein Drittel der Höhe. Die Knöpfe rücken dafür zusammen, und „Bescheid bei Änderungen“ wird zur Glocke.'],
  [`<g stroke="#1a1108" stroke-width="2"><rect x="24" y="18" width="84" height="114" rx="11" fill="#f4f0e4"/><path d="M24 82h84v39q0 11-11 11H35q-11 0-11-11Z" fill="#ff7a00"/><rect x="123" y="18" width="84" height="114" rx="11" fill="#f4f0e4"/><path d="M123 82h84v39q0 11-11 11h-62q-11 0-11-11Z" fill="#1c1c1e"/><rect x="222" y="18" width="84" height="114" rx="11" fill="#3a3a3c"/><path d="M222 82h84v39q0 11-11 11h-62q-11 0-11-11Z" fill="#1c1c1e"/></g>${[0,99,198].map(x=>`<path d="M${36+x} 66Q${52+x} 34 ${70+x} 48T${97+x} 34" fill="none" stroke="#ff7a00" stroke-width="5" stroke-linecap="round"/><rect x="${34+x}" y="108" width="29" height="13" rx="4" fill="${x?'#3a3a3c':'#fff'}"/><rect x="${69+x}" y="108" width="29" height="13" rx="4" fill="${x?'#ff8a1f':'#1a1108'}"/>`).join('')}`,'Dunkle Ansicht','Die App wird dunkel, wenn dein Gerät dunkel eingestellt ist. Die Karte bleibt hell. Unter Optionen, „Allgemein“ stellst du sie auf immer hell oder auf Nacht mit dunkler Karte.']];
// still: Die Führung geht bei dieser Fassung nicht von selbst auf, in den Optionen steht sie trotzdem
const NEUES={v:'0.1.18',still:true,S:[
  [`<rect x="20" y="8" width="290" height="134" rx="12" fill="#f1eee8" stroke="#1a1108" stroke-width="2"/><path d="M21 42V20a11 11 0 0 1 11-11h266a11 11 0 0 1 11 11v22Z" fill="#ff7a00"/><path d="M30 42V29a8 8 0 0 1 8-8h72a8 8 0 0 1 8 8v13Z" fill="#f1eee8"/><text x="74" y="37" font-size="14" font-weight="750" text-anchor="middle">Touren</text><text x="164" y="37" font-size="14" font-weight="700" text-anchor="middle">Räder</text><text x="254" y="37" font-size="14" font-weight="700" text-anchor="middle">Allgemein</text><rect x="32" y="54" width="266" height="76" rx="9" fill="#fff"/><path d="M44 92H298" stroke="#dcd8d1" stroke-width="1.500"/>${[['Geteilte Touren','3',78],['Offline-Karten','24 MB',116]].map(([a,b,y])=>`<text x="44" y="${y}" font-size="15" font-weight="700">${a}</text><text x="270" y="${y}" font-size="14" text-anchor="end" fill="#5b554d">${b}</text><path d="M278 ${y-7}l5 5 5-5" fill="none" stroke="#8b857b" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`,'Optionen auf einen Blick','Alles steht jetzt in Gruppen, rechts siehst du den Stand. Ein Tipp klappt die Zeile auf. „Karten“ heißt jetzt „Touren“, dort findest du auch deine geteilten Touren.'],
  [`<rect x="26" y="18" width="206" height="114" rx="13" fill="#fff" stroke="#1a1108" stroke-width="2"/><path d="M27 75H231" stroke="#dcd8d1" stroke-width="1.500"/><circle cx="50" cy="47" r="11" fill="#0a62e0" opacity=".25"/><circle cx="50" cy="47" r="6" fill="#0a62e0" stroke="#fff" stroke-width="2.200"/><text x="72" y="45" font-size="15" font-weight="750">Standort anzeigen</text><text x="72" y="62" font-size="13">Nur für dich</text><g fill="none" stroke="#1a1108" stroke-width="2"><circle cx="44" cy="103" r="3"/><circle cx="57" cy="96" r="3"/><circle cx="57" cy="110" r="3"/><path d="M47 101.500l7-4M47 104.500l7 4"/></g><text x="72" y="101" font-size="15" font-weight="750">Standort teilen</text><text x="72" y="118" font-size="13">15 Minuten bis 24 Stunden</text><circle cx="278" cy="105" r="27" fill="#0a62e0" stroke="#ff7a00" stroke-width="4"/><path d="M265 105L291 93L280 119L276.500 108.500Z" fill="none" stroke="#fff" stroke-width="3.200" stroke-linejoin="round"/>`,'Standort anzeigen oder teilen','Bei geteilten Touren öffnet der Pfeil auf der Karte jetzt ein kleines Menü. Wie lange du teilst, stellst du mit dem Schieberegler ein.']]};
const NALLE=[['0.1.7',NEU7],['0.1.8',NEU8],['0.1.9',NEU9],['0.1.10',NEU10],['0.1.11',NEU11],['0.1.12',NEU12],['0.1.13',NEU13],['0.1.14',NEU14],['0.1.15',NEU15],['0.1.16',NEU16],['0.1.17',NEU17],[NEUES.v,NEUES.S]];
let NSCH=null,NAB=0;const nSchritte=()=>NALLE.flatMap(([v,L])=>nrV(v)>NAB?L.map(s=>({v,s})):[]).filter(({s})=>!s[3]||s[3]()),nrV=v=>String(v||'0').split('.').reduce((s,n)=>s*1000+(+n||0),0);
// Nur einmal, nur nach einem Update und nur, wenn gerade nichts anderes aufgeht. Wer neu anfängt, sieht sie nicht
function neuesPruefe(j){
  if(!VER)return;const alt=j.opt&&Object.keys(j.opt).length>0,gesehen=nrV(OPT.neuV);if(gesehen>=nrV(VER))return;
  if(!alt||NEUES.still||nrV(NEUES.v)>nrV(VER)||gesehen>=nrV(NEUES.v)){OPT.neuV=VER;return}if(j.datei||j.still||S)return;
  OPT.neuV=VER;sichere();neuesAuf(gesehen);
}
function neuesAuf(ab=nrV(NEUES.v)-1){NAB=ab;if(FRAGE)frageZu();FRV=document.activeElement;FRAGE=[];neuesZeig(0)}
function neuesZeig(i){
  const L=nSchritte(),{v,s:[b,h,t]}=L[NSCH=i],ende=i===L.length-1,e=$('frage');
  e.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="frt" class="nw"><small>Neu in Version ${esc(v)}</small><div class="nwb"><svg viewBox="0 0 330 150" aria-hidden="true"><rect width="330" height="150" fill="#f4f0e4"/>${b}</svg><h2 id="frt">${h}</h2><p>${t}</p></div><div class="nwp" role="img" aria-label="Schritt ${i+1} von ${L.length}">${L.map((_,k)=>`<i${k===i?' class="an"':''}></i>`).join('')}</div><div class="reihe">${ende?(L.some(q=>q.s===NEU7[3])?'<button class="knopf rand halb" data-tu="nwhb">Handbuch zeigen</button>':'')+'<button class="knopf halb" data-tu="nwzu">Fertig</button>':'<button class="knopf rand halb" data-tu="nwzu">Überspringen</button><button class="knopf halb" data-tu="nwweiter">Weiter</button>'}</div></div>`;e.hidden=false;e.querySelector('.knopf:last-child').focus({preventScroll:true});
}
const nwGeh=d=>{const i=NSCH+d;if(i>=0&&i<nSchritte().length)neuesZeig(i)};let NWX=null;
$('frage').addEventListener('touchstart',e=>{NWX=NSCH!==null&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
$('frage').addEventListener('touchend',e=>{if(!NWX||NSCH===null)return;const t=e.changedTouches[0],x=t.clientX-NWX[0],y=t.clientY-NWX[1];NWX=null;if(Math.abs(x)>50&&Math.abs(x)>2*Math.abs(y))nwGeh(x<0?1:-1)});
addEventListener('keydown',e=>{if(NSCH!==null&&/^Arrow(Left|Right)$/.test(e.key))nwGeh(e.key==='ArrowRight'?1:-1)});

// ---------------------------------------------------------------- Links aus WhatsApp: iPhone und iPad öffnen sie immer im Browser. Safari kennt nach dem Einrichten die Adresse
// der abgelegten App und schickt ihr den Link als verschlüsselte Meldung. Antippen öffnet die Tour in der App
let inSafari=u=>{location.href='x-safari-'+u},APPL=false;
const linkKann=()=>/^iP/.test(GERAET)&&alsApp()&&meldeKann()==='ja',eigAdr=()=>MELD.an&&MELD.L[0]||null,linkDa=()=>!!OPT.link&&eigAdr()?.e.slice(-24)===OPT.link;
const linkWeg=()=>location.origin+location.pathname+'#app='+btoa(JSON.stringify(eigAdr())).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function linkHtml(){
  if(APPL&&!alsApp())return fach('links','Links aus WhatsApp','eingerichtet','<div class="block" id="links"><p>Dieser Browser schickt Links zu Touren an deine App.</p><button class="knopf rand" data-tu="linkaus">Nicht mehr schicken</button></div>');
  if(!linkKann())return'';
  return fach('links','Links aus WhatsApp',linkDa()?'eingerichtet':'',`<div class="block" id="links"><p>${linkDa()?'Safari schickt Links zu Touren an diese App. Tippe dann auf die Meldung.':'Safari schickt Links zu Touren an diese App. Dafür richtest du es einmal ein.'}</p>${MELD.an?`<button class="knopf${linkDa()?' rand':''}" data-tu="linkan">${linkDa()?'Neu einrichten':'In Safari einrichten'}</button>`:'<p class="fein">Schalte dafür zuerst die Benachrichtigungen ein.</p>'}</div>`);
}
window.neuesWeg=()=>{if(NSCH!==null)frageZu()};
window.appLink=an=>{APPL=an;optRuhig()};
window.gekoppelt=()=>{const a=eigAdr();if(!a)return;OPT.link=a.e.slice(-24);sichere();optRuhig();melde('Eingerichtet. Links zu Touren kommen jetzt als Meldung hierher.')};
// In Safari: erst fragen, denn diesen Link könnte auch jemand anderes geschickt haben
window.koppelFrage=t=>{
  let a=null;try{a=adrGut([JSON.parse(atob(t.replace(/-/g,'+').replace(/_/g,'/')))])[0]}catch(e){}
  if(!a)return melde('Dieser Link ist unvollständig. Tippe in der App noch einmal auf „In Safari einrichten“.');
  frage('Links an deine App schicken?','<p>Links zu Touren gehen dann als Meldung an GPX-Finish auf deinem Home-Bildschirm.</p><p>Bestätige nur, wenn du gerade selbst in der App auf „In Safari einrichten“ getippt hast.</p>',[['Einschalten',()=>{frageZu();post.push({art:'melden',tu:'koppeln',adr:a})}],['Abbrechen',frageZu]]);
};
window.geschickt=o=>{
  let e=$('geschickt');if(!o){e?.remove();return}if(!e){e=document.createElement('section');e.id='geschickt';document.body.append(e)}
  e.innerHTML=`<img src="logo/app-192.png" width="96" height="96" alt=""><h1 role="status">${o.laeuft?'Geht an deine App …':'An deine App geschickt'}</h1>${o.laeuft?'':'<p>Tippe oben auf die Meldung. Dann öffnet sich die Tour in GPX-Finish.</p><button class="plus" data-tu="linkhier">Lieber hier im Browser öffnen</button>'}`;
};
Object.assign(tu,{neues:()=>neuesAuf(),nwzu:()=>frageZu(),nwweiter:()=>nwGeh(1),nwhb:()=>{frageZu();tu.hbzeig()},
  linkaus:()=>post.push({art:'melden',tu:'entkoppeln'}),linkhier:()=>{window.geschickt(null);post.push({art:'linkhier'})},
  linkan:()=>{if(!eigAdr())return;const u=linkWeg();inSafari(u);setTimeout(()=>{if(!document.hidden&&!linkDa())frage('Safari ist nicht aufgegangen?','<p>Kopiere die Adresse und füge sie in Safari oben ein.</p>',[['Adresse kopieren',()=>{navigator.clipboard?.writeText(u).then(()=>melde('Die Adresse ist kopiert.'),()=>melde('Kopieren ist hier gesperrt.'));frageZu()}],['Schließen',frageZu]])},4000)}});
// Das Handbuch liegt als PDF neben der App. Aus der abgelegten App öffnet es Safari, denn dort gäbe es sonst keinen Weg zurück
let HBD=null,HBL=false;const hbLink=()=>new URL('Handbuch.pdf?v='+VER,location.origin+location.pathname).href;
const handbuchHtml=()=>`<div class="block" id="handbuch"><h2>Handbuch</h2><p>Alle Funktionen mit Bildern, als PDF.</p><div class="reihe"><button class="knopf halb" data-tu="hbzeig">Anzeigen</button><button class="knopf rand halb" data-tu="hblade" ${HBL?'disabled':''}>${HBL?'Wird geladen …':'Herunterladen'}</button></div></div>`;
async function hbLaden(){
  if(HBL)return;if(!HBD){HBL=true;optRuhig();try{const r=await fetch(hbLink());if(!r.ok)throw 0;HBD=new File([await r.blob()],'GPX-Finish Handbuch.pdf',{type:'application/pdf'})}catch(e){melde('Das Handbuch ließ sich nicht laden. Dafür brauchst du Internet.')}HBL=false;optRuhig();if(!HBD)return}
  if(GERAET!=='Gerät'&&navigator.canShare?.({files:[HBD]}))try{await navigator.share({files:[HBD]});return}catch(e){if(e.name!=='AbortError')melde('Das Handbuch ist geladen. Tippe noch einmal auf „Herunterladen“.');return}
  const a=document.createElement('a');a.href=URL.createObjectURL(HBD);a.download=HBD.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);melde('Das Handbuch liegt jetzt bei deinen Downloads.');
}
// Punkte, die auf der Karte fehlen sollen, merkt sich die App für alle Touren
function ausLesen(){AUS.clear();for(const k of Array.isArray(OPT.aus)?OPT.aus:['m'])if(WORT[k])AUS.add(k)}
const poiWert=()=>`${Object.keys(WORT).filter(k=>!AUS.has(k)).length} von ${Object.keys(WORT).length}`;
const poiHtml=()=>`<div class="block pois"><h2>Punkte auf der Karte</h2><p>Was du hier ausschaltest, bleibt auch bei neuen Touren aus.</p><div>${Object.keys(WORT).map(k=>`<button data-art="${k}" aria-pressed="${!AUS.has(k)}">${svg(k,24)}<span>${WORT[k]}</span></button>`).join('')}</div></div>`;
// ---- Datenschutz und Impressum. Sichtbar erst, wenn in kontakt.json steht, wer verantwortlich ist
const KON=()=>Object(window.__kontakt),dsDa=()=>!!(KON().name&&KON().mail),impDa=()=>!!(KON().name&&KON().adresse),rechtText=()=>[impDa()&&'Impressum',dsDa()&&'Datenschutz'].filter(Boolean).join(' und ');
const rechtHtml=()=>{const t=rechtText();return t?`<button class="oz" data-tu="recht"><b>${t}</b><em></em>${WINKEL('r')}</button>`:''};
function zeigeRecht(){
  const e=$('recht'),o=KON(),mail=o.mail?`<a href="mailto:${esc(o.mail)}">${esc(o.mail)}</a>`:'',H=t=>`<h2>${t}</h2>`,P=(...L)=>L.map(t=>`<p>${t}</p>`).join(''),LI=(...L)=>`<ul>${L.map(t=>`<li>${t}</li>`).join('')}</ul>`,adr=esc(o.adresse||'').replace(/\n/g,'<br>');
  const T={impressum:['Impressum',P(`${esc(o.name)}<br>${adr}`)+(mail?P('E-Mail: '+mail):'')+(o.telefon?P('Telefon: '+esc(o.telefon)):'')+P('GPX-Finish ist ein privates, kostenloses Projekt ohne Werbung.')],
   datenschutz:['Datenschutz',H('Kurz gesagt')+P('GPX-Finish hat keine Werbung, keine Statistik und kein Benutzerkonto. Deine Daten liegen auf deinem Gerät. Damit Karte, Wetter und Wege funktionieren, fragt die App andere Dienste ab. Dabei sehen diese deine IP-Adresse und welchen Ausschnitt du brauchst.')+
    H('Wer verantwortlich ist')+P(`${esc(o.name)}${adr?'<br>'+adr:''}<br>E-Mail: ${mail}`)+
    H('Was auf deinem Gerät liegt')+P('Routen, Checkpoints, Optionen, Offline-Karten, geteilte Touren, die Anmeldung bei COROS und Dropbox und Auswertungen deiner Fahrten. Der Speicher des Browsers ist dafür nötig, Cookies setzt die App nicht. Löschst du die App oder die Websitedaten im Browser, ist alles weg.')+
    H('Beim Öffnen der App')+P('Die App und ihre Updates liegen bei GitHub (GitHub Pages). GitHub verarbeitet dabei deine IP-Adresse und technische Angaben zum Abruf. Mehr dazu in der <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">Datenschutzerklärung von GitHub</a>.')+
    H('Dienste, die die App von selbst abfragt')+LI('<b>Karte und Punkte:</b> OpenFreeMap','<b>Untergrund:</b> VersaTiles','<b>Satellit und Höhen</b>, nur in dieser Ansicht: Mapterhorn, VersaTiles und die Dienste der Landesämter und Behörden, zu deren Gebiet der Ausschnitt gehört','<b>Öffnungszeiten:</b> OpenStreetMap über Nominatim und Overpass, beim Antippen eines Punkts','<b>Umwege und Höhen dazu:</b> BRouter, dorthin gehen die Koordinaten des Umwegs','<b>Wind und Wetter:</b> Bright Sky mit Daten des Deutschen Wetterdienstes, dorthin gehen Orte entlang der Strecke')+
    H('Dein Standort')+P('Die App fragt dich vorher um Erlaubnis. Der Standort wird auf dem Gerät benutzt und nicht gespeichert, außer du sendest ihn an deine Mitfahrer. Folgt die Karte dir, werden Ausschnitte rund um dich geladen.')+H('Kamera')+P('Nur wenn du einen QR-Code scannst und der Kamera zustimmst. Das Bild wird auf dem Gerät ausgewertet, nicht gespeichert und nicht gesendet.')+
    H('Nur wenn du es einrichtest')+LI('<b>COROS:</b> Routen laden und anlegen. Schaltest du es ein, auch dein Gewicht und Aufzeichnungen deiner Radfahrten. Ausgewertet werden sie auf dem Gerät, gespeichert nur Summen je Untergrund. Für den Untergrund lädt die App Kartenteile entlang der Fahrten.','<b>Dropbox:</b> Sicherungen und geteilte Touren in deiner eigenen Dropbox. Mit einem Kennwort ist die Sicherung verschlüsselt und kann auch deine Zugänge zu COROS und Dropbox enthalten. Es gilt die <a href="https://www.dropbox.com/privacy" target="_blank" rel="noopener">Datenschutzerklärung von Dropbox</a>.','<b>Geteilte Touren:</b> Wer den Link, den QR-Code oder die Datei hat, sieht die Tour mit den Infos an den Checkpoints. Öffnet er sie in der App, erfährt der andere das und den Namen, den er sich gegeben hat. Gibst du beim Teilen deinen Namen an, sehen ihn alle, die die Tour haben.','<b>Teilen ohne Dropbox:</b> Dann speichert der Vermittler bei Cloudflare die Tour mit Namen, Strecke, Checkpoints und deinen Infos dazu. Dein Gerät verschlüsselt sie vorher, der Schlüssel steckt nur im Link. Gelöscht wird sie 365 Tage nach deiner letzten Änderung oder sofort, wenn du das Teilen beendest. Damit niemand die Ablage füllt, zählt der Vermittler neue Touren je Anschluss und Tag. Dafür speichert er eine Kennung, die am nächsten Tag gelöscht wird, nicht deine IP-Adresse.','<b>Vorschläge zu geteilten Touren:</b> Schickst du dem Absender deine Änderungen, liegen sie mit deinem Namen verschlüsselt in deiner Dropbox, wenn sie verbunden ist, und der Vermittler bei Cloudflare speichert nur den verschlüsselten Verweis darauf. Ohne Dropbox speichert er den Vorschlag selbst, ebenfalls verschlüsselt. Ausgegeben wird beides nur an den Absender der Tour. Bei Cloudflare gelöscht wird ein Vorschlag, sobald der Absender über alles entschieden hat, das Teilen beendet oder du die Tour aus deiner App entfernst, sonst nach 365 Tagen. In deiner Dropbox kannst du ihn selbst löschen. Damit niemand die Ablage füllt, zählt der Vermittler Vorschläge je Anschluss und Tag wie neue Touren.','<b>Wer fährt mit:</b> Antwortest du, speichert der Vermittler bei Cloudflare deinen Namen, deine Antwort und ihre Uhrzeit, damit alle mit dieser Tour sie sehen. Schon wenn du die Tour öffnest und damit speicherst, trägt dich die App dort als Zuschauer ein, mit deinem Namen oder auf Wunsch ohne. Zuschauer zeigt die App nur dem, der die Tour geteilt hat. Hast du geantwortet und sind deine Benachrichtigungen an, steht auch die Adresse für Meldungen an deine Geräte dabei. Damit können die anderen dich fragen, wo du bist. Dein Gerät verschlüsselt das vorher. Der Schlüssel steckt nur in der geteilten Tour, Cloudflare und der Betreiber der App können es ohne sie nicht lesen. Gelöscht wird es sofort, wenn der Absender das Teilen beendet, wenn du deine Antwort löschst oder die Tour aus deiner App entfernst, sonst 365 Tage nach der letzten Antwort zu der Tour. Von einer beendeten Tour bleibt so lange nur eine Kennung ohne Namen, damit niemand mehr etwas zu ihr ablegt. In den Sicherungen von Cloudflare kann es danach noch bis zu 7 Tage liegen.','<b>Standort für Mitfahrer:</b> Sendest du deinen Standort, speichert der Vermittler bei Cloudflare den Ort, die Uhrzeit und die Genauigkeit. Alle mit dieser Tour sehen ihn mit deinem Namen. Dein Handy verschlüsselt ihn vorher, Cloudflare und der Betreiber der App können ihn ohne die Tour nicht lesen. Es gibt immer nur deinen letzten Punkt, jeder neue ersetzt ihn. Gelöscht wird er, sobald du das Senden beendest, ihn löschst oder die Tour aus deiner App entfernst und wenn der Absender das Teilen beendet, sonst nach 48 Stunden: Dann sieht ihn niemand mehr, und spätestens in der Nacht darauf ist er gelöscht. In den Sicherungen von Cloudflare kann er danach noch bis zu 7 Tage liegen, ebenfalls verschlüsselt.','<b>OwnTracks:</b> Mit dieser App sendest du auch bei gesperrtem Handy. GPX-Finish richtet sie nur ein, wenn du es startest. Sie schickt deinen Standort verschlüsselt an denselben Vermittler, je nach Handy auch Akkustand, Höhe und Tempo, die GPX-Finish nicht anzeigt. Nach der gewählten Zeit nimmt der Vermittler nichts mehr an und schaltet das Senden ab. Für OwnTracks selbst gilt dessen <a href="https://owntracks.org/booklet/privacy/" target="_blank" rel="noopener">Datenschutzerklärung</a>.','<b>Benachrichtigungen:</b> Sie gehen verschlüsselt über einen Vermittler bei Cloudflare an den Push-Dienst deines Geräts, zum Beispiel von Apple, Google, Mozilla oder Microsoft. Die Meldungen speichert der Vermittler nicht.')+
    H('Rechtsgrundlagen')+P('Was für die gewünschte Funktion nötig ist: Art. 6 Abs. 1 Buchst. b DSGVO. Die sichere Bereitstellung der App: Art. 6 Abs. 1 Buchst. f DSGVO. Standort, Benachrichtigungen und das Verbinden mit COROS oder Dropbox: deine Einwilligung, Art. 6 Abs. 1 Buchst. a DSGVO. Du kannst sie jederzeit für die Zukunft zurücknehmen, in den Optionen oder in den Einstellungen des Geräts.')+
    H('Daten außerhalb der EU')+P('GitHub, Dropbox, Cloudflare und die Push-Dienste können Daten auch in den USA verarbeiten.')+
    H('Wie lange')+P('Auf deinem Gerät, bis du sie löschst. Beim Vermittler des Betreibers liegen nur die verschlüsselten Antworten zu „Wer fährt mit?“ und die ohne Dropbox geteilten Touren, höchstens bis 365 Tage nach der letzten Antwort oder Änderung, und dein letzter Standort, höchstens 24 Stunden. Wie lange die genannten Dienste Zugriffe speichern, legen sie selbst fest.')+
    H('Deine Rechte')+P('Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Übertragbarkeit und Widerspruch. Schreib dafür an die E-Mail-Adresse oben. Du kannst dich auch bei einer Datenschutz-Aufsichtsbehörde beschweren.')+P('Stand: Version '+esc(VER))]};
  e.innerHTML=`<header><h1>Rechtliches</h1><button data-tu="rechtzu">Fertig</button></header><main class="recht">${[impDa()&&T.impressum,dsDa()&&T.datenschutz].filter(Boolean).map(([t,x])=>`<h2 class="rk">${t}</h2>${x}`).join('<hr>')}</main>`;e.hidden=false;e.querySelector('main').scrollTop=0;
}
function optionen(){
  const e=$('optionen');if(e.hidden)return;const yalt=e.querySelector('main')?.scrollTop||0;const bsp=OPT.km?'Cp1+82Km Hamburg':'Hamburg',rad=S?S.rad:OPT.rad||'rennrad';
  const konto=`<div class="block"><h2>COROS <em class="${KST.an?'an':''}">${KST.an?'verbunden':'nicht verbunden'}</em></h2>${KST.fehler?`<p class="fehler" role="alert">${esc(KST.fehler)}</p>`:''}${KST.an?'<p>Der Zugangsschlüssel liegt nur hier, im Speicher der Web-App. Trennen löscht ihn und sperrt ihn bei COROS.</p><button class="knopf rand" data-tu="trennen">Verbindung trennen</button>':
    `<p>Du meldest dich auf der Seite von COROS an, dein Passwort bekommt die App nicht. Sie merkt sich nur den Zugangsschlüssel von COROS, im Speicher der Web-App.</p>${KST.adresse?'<button class="knopf" data-tu="adresse">Adresse kopieren</button>':''}<button class="knopf" data-tu="verbinden" ${KST.wartet?'disabled':''}>${KST.wartet?'Anmeldung wird geöffnet …':'Mit COROS verbinden'}</button>${!KST.safari||KST.wartet?'':weg2Html()}`}<p class="fein">COROS gibt den Zugang nur für alle Daten auf einmal frei. Diese App nutzt davon: deine Routen laden und neue Routen anlegen. Nur wenn du es unter „Räder“ einschaltest, auch dein Gewicht und deine Radfahrten.</p></div>`;
  // Wo etwas zu tun ist oder nicht geklappt hat, geht die Zeile von selbst auf, aber nur einmal
  const W={coros:KST.fehler||!KST.an&&(KST.weg2||KST.wartet&&'w'||KST.adresse&&'a'||KST.safari&&'s'),dropbox:DB.fehler||DB.wartet&&'w',sich:SI.fehler||SI.datei&&'d'||SI.fertig&&'f',offline:OL?.fehler||OL?.laeuft&&'l',ver:UPD.stand==='geladen'&&'g',eigen:KST.an&&FA.fehler||FD};
  for(const k in W)if(W[k]&&W[k]!==OWAR[k])OAUF.add(k);OWAR=W;
  ausLesen();const neuV=UPD.stand==='geladen'&&UPD.version,G=geteilt(),RW=[['rennrad','Rennrad'],['gravel','Gravel'],['mtb','MTB']],T={
    karte:()=>ogr('',fach('geteilt','Geteilte Touren',G?G.length||'keine':'',geteiltHtml()),fach('offline','Offline-Karten',OL?.laeuft?'wird gespeichert':OLISTE.length?mb(OGR):'keine',offlineHtml()))+
      ogr('Karte',fach('poi','Punkte auf der Karte',poiWert(),poiHtml()),fach('umweg','Umwege suchen für',RW.find(([k])=>k===rad)?.[1]||'',`<div class="fb"><p>Gilt für neue Punkte neben der Strecke.</p><div class="drei" role="group" aria-label="Umwege suchen für">${RW.map(([k,t])=>`<button data-tu="rad" data-k="${k}" aria-pressed="${k===rad}">${t}</button>`).join('')}</div></div>`)),
    rad:()=>ogr('Meine Räder',...OPT.raeder.map((o,i)=>fach('rad'+i,esc(o.n),radWert(o,i),radHtml(o,i))),'<button class="fl" data-tu="dingneu" data-k="raeder">Rad hinzufügen</button>')+
      ogr('Fahrer',`<div class="werte zahlen">${[['watt','Leistung','Watt'],['fahrer','Gewicht Fahrer','kg'],['pause','Pause je Checkpoint','min']].map(([k,t,z])=>`<label>${t}<span><input data-opt="${k}" inputmode="numeric" enterkeyhint="done" value="${k==='fahrer'?kgT(fahrerKg()):OPT[k]}" ${k==='fahrer'&&fahrerKg()!==OPT.fahrer?'disabled aria-description="aus COROS"':''}>${z}</span></label>`).join('')}</div>`)+`<p class="gf">Mit Rad und Gepäck zusammen <strong id="summe">${kgT(gewicht())} kg</strong></p>`+
      ogr('Fahrzeiten',fach('eigen','Aus deinen Fahrten',OPT.eig?'an':'aus',fHtml()),`<button class="opt" data-tu="wind" role="switch" aria-checked="${OPT.wind}"><span><b>Wind einrechnen</b></span><i></i></button>`,vmaxHtml()),
    allg:()=>ogr('Mitteilungen',meldeHtml(),linkHtml())+
      ogr('Anzeige',fach('dar','Darstellung',DARW()[dar(OPT.dar)][0],darHtml()),`<button class="opt" data-tu="km" role="switch" aria-checked="${OPT.km}"><span><b>Kilometer im Namen</b><small>Auf dem DURA: ${esc(bsp)}</small></span><i></i></button>`)+
      ogr('Konten',`<label class="opt nam"><b>Dein Name</b><input id="optname" value="${esc(OPT.name||'')}" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="ohne Namen"></label>`,fach('coros','COROS',KST.an?'verbunden':'nicht verbunden',konto),fach('dropbox','Dropbox',DB.an?DB.fehler?'Fehler':'verbunden':'nicht verbunden',dbHtml()))+
      '<p class="gf">Deinen Namen sehen andere bei geteilten Touren.</p>'+ogr('',fach('sich','Datensicherung','',sichHtml()))+
      ogr('Über GPX-Finish',VER?fach('ver','Version '+esc(VER),{aktuell:'aktuell',laedt:'wird geladen',sucht:'sucht …',geladen:'neue geladen'}[UPD.stand]||'',versionHtml()):'',fach('handbuch','Handbuch','',handbuchHtml()),alsApp()?'':fach('symbol',GERAET==='Gerät'?'Desktop-App':'Als App ablegen','',symbolHtml()),fach('quellen','Quellen und Hinweise','',`<div class="fb"><p class="fein">Luftbilder: Landesämter, AGEA, PNOA, GURS, Kapsi, GUGiK und <a href="https://versatiles.org/sources/" target="_blank" rel="noopener">VersaTiles</a></p><p class="fein">Updates kommen von GitHub (Hansi478/GPX-Finish). Karte und Punkte kommen aus OpenStreetMap über OpenMapTiles und OpenFreeMap, der Belag über VersaTiles, Öffnungszeiten aus OpenStreetMap über Nominatim und Overpass. Umwege sucht das ${GERAET} selbst. Nur die Höhen dazu kommen von BRouter, dorthin gehen die Koordinaten des Umwegs. BRouter hilft auch, wenn das ${GERAET} keinen Weg findet.</p></div>`),rechtHtml())};
  e.innerHTML=`<header class="mitreiter"><h1>Optionen${VER?`<small>Version ${esc(VER)}${neuV?`, ${esc(neuV)} ist da`:''}</small>`:''}</h1><button data-tu="optzu">Fertig</button><div class="reiter" role="tablist" aria-label="Bereiche der Optionen">${REITER.map(([k,t])=>`<button role="tab" id="rt-${k}" data-tu="reiter" data-k="${k}" aria-selected="${k===RT}" aria-controls="optseite">${t}${k==='allg'&&neuV?'<i aria-hidden="true"></i>':''}</button>`).join('')}</div></header><main id="optseite" role="tabpanel" aria-labelledby="rt-${RT}">${T[RT]()}</main>`;if(yalt)e.querySelector('main').scrollTop=yalt;
}

// ---------------------------------------------------------------- Neue Route abgeben
// Gekürzte Namen merken: Kommt die Route aus COROS zurück, steht wieder der volle Name da
const merkeKurz=()=>{const N={...OPT.lang};let neu=false;S.cps.forEach((c,i)=>{const n=c.name||'',l=Core.label(S.points,c,i,OPT.km);if(!n||Core.fehlt(c)||l.endsWith(n))return;const k=Core.rein(l);if(k&&N[k]!==n){delete N[k];N[k]=n;neu=true}});if(neu){OPT.lang=Object.fromEntries(Object.entries(N).slice(-300));sichere()}};
const vollerName=n=>Object.hasOwn(OPT.lang||{},n)&&(n.endsWith('.')||Core.dur(OPT.lang[n])===n)?OPT.lang[n]:n,langName=n=>{const k=Core.short(n);return!k?'':k!==n&&n.length>24?Core.kurzName(n,40):vollerName(k)};
const paket=()=>{merkeKurz();return window.__r={name:Core.safe(S.title)+'.gpx',titel:S.title,typ:S.fuss?2:1,gpx:Core.edit(S.src,S.points,S.cps,S.title,{km:OPT.km,neu:S.points.some(o=>o.u),typ:S.typNeu?S.type:''}).replace(/<!--gpx-finish:[A-Za-z0-9+\/=]*-->\s*/g,'')}};
// Eine verschickte Datei kann die Adresse der Tour in der Dropbox mitbringen: Dann sieht GPX-Finish beim anderen dort nach Änderungen
const dateiMit=()=>!!S&&!S.mit&&(DB.an||!!eigenerTeil()?.vs)&&OPT.dmeld!==false;
window.teilOrt=text=>{const m=text.match(/<!--gpx-finish:([A-Za-z0-9+/=]+)-->\s*$/);if(!m)return'';try{const o=lies64(m[1]).ort;return typeof o==='string'&&o.length<400&&metaAus(text)?o:''}catch(e){return''}};
function dateiPaket(r){
  const p=teilPaket(r);let rev=r.rev||p.rev;if(p.sig!==r.sig&&!r.fremd){rev=p.rev;clearTimeout(TEILU);dbPost('aktual',{sid:r.sid,pfad:r.pfad,gpx:p.gpx,sig:p.sig,rev,basis:r.rev||0,cps:cpStand()})}
  return{name:p.name,gpx:p.gpx.replace(/<!--gpx-finish:([A-Za-z0-9+/=]+)-->\s*$/,(_,m)=>`<!--gpx-finish:${meta64({...lies64(m),rev,ort:r.link.split('#tour=')[1]})}-->\n`)};
}
function dateiFertig(){
  const r=eigenerTeil();if(!r)return;const d=dateiPaket(r);if(!navigator.canShare?.({files:[new File([d.gpx],d.name,{type:'application/gpx+xml'})]})){gibDatei(d);return}
  frage('Die Datei ist fertig','<p>Der andere sieht in GPX-Finish, wenn du die Tour änderst.</p>',[['Datei teilen',()=>{frageZu();gibDatei(d)}],['Abbrechen',frageZu]]);
}
// Neue geteilte Tour: Nummer vergeben und alles für web.js zusammenstellen
function neuTeil(){const sid=zufallsId(),r=teilPaket(NEUT[sid]=mitWf({sid}));blatt();return {sid,name:r.name,titel:S.title,gpx:r.gpx,sig:r.sig,rev:r.rev}}
function teilen(){
  if(!dateiMit())return gibDatei(paket());if(DBL)return;const da=eigenerTeil();if(da?.link?.includes('#tour='))return gibDatei(dateiPaket(mitWf(da)));
  mitNamen(()=>{DBL='datei';dbPost('teile',neuTeil())},'Datei erstellen');
}
async function gibDatei(r){
  const f=new File([r.gpx],r.name,{type:'application/gpx+xml'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.gpx],{type:'application/gpx+xml'}));a.download=r.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);melde(`„${r.name}“ liegt jetzt bei deinen Downloads.`);
}
window.oeffne=oeffne;
async function nimmDatei(f){const t=await f.text();if(window.teilOrt(t)){post.push({art:'teil',tu:'datei',text:t,name:f.name});return}post.push({art:'offen',text:t,name:f.name});oeffne(t,f.name)}
$('datei').addEventListener('change',async e=>{const f=e.target.files[0];if(f)await nimmDatei(f);e.target.value=''});
$('fdatei').addEventListener('change',e=>{const L=[...e.target.files];e.target.value='';if(L.length)fDateien(L)});
$('sidatei').addEventListener('change',e=>{const f=e.target.files[0];if(f)waehleSicherung(f);e.target.value=''});
$('frei').innerHTML=`${LOGO}${NAME}<p>Öffne links eine Tour oder zieh eine GPX-Datei hierher.</p>`;fenster();
const datei=e=>[...e.dataTransfer?.types||[]].includes('Files'),zieht=an=>document.body.classList.toggle('zieht',an);
addEventListener('dragover',e=>{if(datei(e)){e.preventDefault();zieht(true)}});addEventListener('dragleave',e=>{if(!e.relatedTarget)zieht(false)});
addEventListener('drop',e=>{if(!datei(e))return;e.preventDefault();zieht(false);const f=e.dataTransfer.files[0];if(f)nimmDatei(f)});
let gr=0;addEventListener('resize',()=>{clearTimeout(gr);gr=setTimeout(()=>{if(innerWidth-LX===B&&Math.abs(innerHeight-H)<2||tippt())return;const w=WEIT;groesse();if(w&&!WEIT){$('liste').hidden=true;OFFEN=-1}blatt();if(S&&!angefasst&&!ORT&&B>50&&H>50)Object.assign(V,PASST=passe(S.welt));ruhe()},120)});
visualViewport?.addEventListener('resize',()=>{const t=Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop);document.documentElement.style.setProperty('--tast',(t>80?t:0)+'px');if(S)platz()});
document.fonts?.ready.then(()=>{if(S){ordne();neuMalen()}});
}
