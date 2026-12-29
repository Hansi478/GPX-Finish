// Kartendaten aus OpenStreetMap: Kacheln laden, lesen und in ruhigen Farben zeichnen
const Karte=(()=>{
const QUELLE='https://tiles.openfreemap.org/planet';
const nx=l=>(l+180)/360,ny=l=>(1-Math.asinh(Math.tan(l*Math.PI/180))/Math.PI)/2;
const lo=x=>x*360-180,la=y=>Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI;

let adr=null;const adresse=()=>adr||(adr=fetch(QUELLE).then(r=>{if(!r.ok)throw Error('Karte '+r.status);return r.json()}).then(j=>j.tiles[0]).catch(e=>{adr=null;throw e}));
// Höchstens sechs Abrufe gleichzeitig, der Kartengrund geht vor
let aktiv=0;const vorn=[],hinten=[];
function weiter(){while(aktiv<6){const a=vorn.shift()||hinten.shift();if(!a)return;aktiv++;a().finally(()=>{aktiv--;weiter()})}}
// Offline gespeicherte Kacheln der offenen Strecke gehen vor
const OFF=new Map();
async function roh(z,x,y){
  const u=(await adresse()).replace('{z}',z).replace('{x}',x).replace('{y}',y);let r;
  try{r=await fetch(u)}catch(e){r=await fetch(u,{cache:'force-cache'})}
  if(r.status===404||r.status===204)return new Uint8Array(0);if(!r.ok)throw Error('Karte '+r.status);
  return new Uint8Array(await r.arrayBuffer());
}
// Für offline nur die Ebenen behalten, die gezeichnet oder ausgewertet werden (ohne Hausnummern, Straßennamen, Grenzen, Gipfel …)
const NUR=new Set(['landcover','landuse','water','building','waterway','transportation','place','poi']);
function schlank(b){try{
  const T=[],vi=()=>{let r=0,s=1,c;do{if(i>=b.length)throw Error();c=b[i++];r+=(c&127)*s;s*=128}while(c>127);return r},weiter=t=>{if(t===2){const l=vi();i+=l}else if(t===0)vi();else if(t===5)i+=4;else if(t===1)i+=8;else throw Error()};let i=0,n=0;
  while(i<b.length){const a=i,k=vi();let ja=true;if(k!==26)weiter(k&7);else{const l=vi(),e=i+l;let name='';while(i<e&&!name){const f=vi();if(f===10){const m=vi();name=new TextDecoder().decode(b.subarray(i,i+m));i+=m}else weiter(f&7)}i=e;ja=NUR.has(name)}if(i>b.length)throw Error();if(ja){T.push(b.subarray(a,i));n+=i-a}}
  const r=new Uint8Array(n);let o=0;for(const t of T){r.set(t,o);o+=t.length}return r;
}catch(e){return b}}
function hole(z,x,y,eilig){return new Promise((gut,schlecht)=>{(eilig?vorn:hinten).push(async()=>{try{
  const b=OFF.get(z+'/'+x+'/'+y)||await roh(z,x,y);gut(b.length?MVT(b):{});
}catch(e){schlecht(e)}});weiter()})}

const ist=(...k)=>p=>k.includes(p.class);
const FL=[['landcover',ist('grass'),'#e8efd6'],['landcover',ist('wood'),'#c4deaf'],['landcover',ist('wetland'),'#d5e5ce'],['landuse',ist('residential','suburb','neighbourhood'),'#e5dccf'],['landuse',ist('industrial','commercial','retail'),'#e1d8d3'],['landuse',ist('cemetery'),'#cfe2bf'],['water',()=>true,'#9fd1ec'],['building',()=>true,'#d2c7b8',12.7]];
// Breiten in Bildpunkten bei den Zoomstufen 9.1, 11 und 13.5
const W=[['waterway',ist('stream','ditch','drain'),'#9fd1ec',null,[0,.9,2.2],0,10.4],['waterway',ist('river','canal'),'#8ac8e8',null,[1.6,2.8,8]],['transportation',ist('path','track'),'#a5a29b',null,[0,.8,1.6],[4,3.2],10.9],['transportation',ist('ferry'),'#4f8fb4',null,[0,1.2,2],[3,3],10.9],['transportation',ist('rail'),'#94918c',null,[1,1.5,2.6],[5,3]],
['transportation',ist('service'),'#fff','#d3cec4',[0,0,2.3],0,12.5,[0,0,3.6]],['transportation',ist('minor'),'#fff','#cfc8bc',[0,1.1,4.8],0,10.5,[0,1.9,6.4]],['transportation',ist('tertiary'),'#fff','#c9c3b7',[.9,2.1,6.6],0,0,[1.7,3.2,8.5]],['transportation',ist('secondary'),'#fff','#b7b2a8',[1.3,2.8,7.8],0,0,[2.3,4,10]],['transportation',ist('primary'),'#e6e6ec','#a6a6ae',[1.7,3.2,8.6],0,0,[2.8,4.6,11]],['transportation',ist('trunk'),'#d6d6de','#9b9ba3',[1.9,3.6,9],0,0,[3,5,12]],['transportation',ist('motorway'),'#bfbfc9','#8e8e96',[2.4,4.4,10.5],0,0,[3.8,6.4,14]]];
const breit=(z,b)=>{const S=[9.1,11,13.5];if(z<=S[0])return b[0]*Math.max(.6,1-(S[0]-z)*.2);for(let i=1;i<3;i++)if(z<=S[i])return b[i-1]+(b[i]-b[i-1])*(z-S[i-1])/(S[i]-S[i-1]);return b[2]*2**((z-S[2])*.55)};
const MASS=4096;
function pfad(l,test,art){
  const p=new Path2D();let ja=0;if(!l)return null;const f=MASS/l.extent;
  for(let i=0;i<l.length;i++){const m=l.feature(i);if(m.type!==art||!test(m.properties)||m.properties.brunnel==='tunnel')continue;ja=1;
    for(const r of m.loadGeometry()){for(let j=0;j<r.length;j++)j?p.lineTo(r[j].x*f,r[j].y*f):p.moveTo(r[j].x*f,r[j].y*f);if(art===3)p.closePath()}}
  return ja?p:null;
}
function einlesen(L,z,x,y){
  const n=2**z,punkt=(l,m)=>{const g=m.loadGeometry()[0][0];if(g.x<0||g.y<0||g.x>=l.extent||g.y>=l.extent)return null;return[(x+g.x/l.extent)/n,(y+g.y/l.extent)/n]},orte=[];
  if(L.place)for(let i=0;i<L.place.length;i++){const m=L.place.feature(i),p=m.properties;if(!/^(city|town|village|suburb|hamlet)$/.test(p.class)||!p.name)continue;const o=punkt(L.place,m);if(o)orte.push({n:p.name,k:p.class,r:p.rank||99,x:o[0],y:o[1]})}
  return{orte,punkt};
}
// Straßen einer Kachel für die Wegsuche, in ganzen Einheiten der Weltkarte
const STR=new Map();
function strassen(T,x,y){
  const k=x+'/'+y;if(STR.has(k))return STR.get(k);const l=T.transportation,A=[];
  if(l)for(let i=0;i<l.length;i++){const m=l.feature(i);if(m.type!==2)continue;const p=m.properties,f=4096/l.extent;for(const r of m.loadGeometry()){const L=[];for(const q of r)L.push(x*4096+q.x*f,y*4096+q.y*f);A.push({k:p.class,u:p.subclass,f:p.surface,b:p.bicycle,o:p.oneway,a:p.access,br:p.brunnel,L})}}
  STR.set(k,A);return A;
}
async function netz(la0,lo0,la1,lo1){
  const n=16384,J=[];for(let x=Math.floor(nx(lo0)*n);x<=Math.floor(nx(lo1)*n);x++)for(let y=Math.floor(ny(la1)*n);y<=Math.floor(ny(la0)*n);y++)J.push(STR.get(x+'/'+y)||hole(14,x,y,true).then(T=>strassen(T,x,y)).catch(()=>null));
  const L=await Promise.all(J),A=L.filter(Boolean);if(!A.length)throw Error('Karte');const E=A.flat();E.lueckig=A.length<L.length;return E;
}
// Untergrund alle 50 m der Strecke: b befestigt, u unbefestigt, - unbekannt. Fehlt die Angabe, entscheidet die Art des Wegs
const grundVon=s=>s.f==='paved'?'b':s.f==='unpaved'?'u':/^(primary|secondary|tertiary|trunk|minor|motorway|busway)$/.test(s.k)||s.k==='path'&&/^(cycleway|pedestrian)$/.test(s.u||'')?'b':s.k==='track'||s.k==='path'&&/^(path|bridleway)$/.test(s.u||'')?'u':'-';
async function untergrund(P,at,stopp){
  const E=16384*4096,T=P[P.length-1].d,n=Math.max(1,Math.round(T/50)),s=T/n,me=40075016.7*Math.cos(P[P.length>>1].lat*Math.PI/180)/E,Z=64/me,M=[],cel=new Map(),W=18/me;
  for(let i=0;i<n;i++){const a=at(P,i*s),b=at(P,(i+1)*s),m=at(P,(i+.5)*s),o={x:nx(m.lon)*E,y:ny(m.lat)*E,w:Math.atan2((ny(b.lat)-ny(a.lat)),nx(b.lon)-nx(a.lon)),v:1e9,g:'-',fa:0};M.push(o);const cx=Math.floor(o.x/Z),cy=Math.floor(o.y/Z);for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++){const q=x+'/'+y;cel.has(q)?cel.get(q).push(o):cel.set(q,[o])}}
  const L=entlang(P,40);let fehlt=0,zahl=0;
  await Promise.all(L.map(async([x,y])=>{let A;try{A=STR.get(x+'/'+y)||await hole(14,x,y,false).then(T=>strassen(T,x,y))}catch(e){fehlt++;return}
    if(++zahl%12===0)await new Promise(r=>setTimeout(r));if(stopp?.())return;
    for(const s of A){const g=grundVon(s);if(/rail|aerialway|construction/.test(s.k))continue;for(let j=2;j<s.L.length;j+=2){const a=s.L[j-2],b=s.L[j-1],c=s.L[j],d=s.L[j+1],dx=c-a,dy=d-b,l=dx*dx+dy*dy;if(!l)continue;const st=Math.max(1,Math.ceil(Math.sqrt(l)/Z)),da=new Set();
      for(let t=0;t<=st;t++){const O=cel.get(Math.floor((a+dx*t/st)/Z)+'/'+Math.floor((b+dy*t/st)/Z));if(!O)continue;for(const o of O){if(da.has(o))continue;da.add(o);const u=Math.max(0,Math.min(1,((o.x-a)*dx+(o.y-b)*dy)/l)),e=Math.hypot(a+u*dx-o.x,b+u*dy-o.y);if(e>W)continue;
        // Querende Wege zählen kaum, der Weg in Fahrtrichtung gewinnt
        const v=e+Math.abs(Math.sin(Math.atan2(dy,dx)-o.w))*30/me;if(v<o.v){o.v=v;o.g=s.k==='ferry'?'-':g}}}}}
  }));
  return stopp?.()?null:{text:M.map(o=>o.g).join(''),fehlt};
}
const lager=new Map(),fehl=new Map();let neu=()=>{},nochmal=0;
function kachel(z,x,y){
  const k=z+'/'+x+'/'+y;let t=lager.get(k);if(t){lager.delete(k);lager.set(k,t);return t}
  t={z,x,y,fl:null,ln:null,orte:[],da:false};if(Date.now()-fehl.get(k)<8000&&!OFF.has(k))return t;lager.set(k,t);
  hole(z,x,y,true).then(L=>{t.fl=FL.map(f=>pfad(L[f[0]],f[1],3));t.ln=W.map(f=>pfad(L[f[0]],f[1],2));t.orte=einlesen(L,z,x,y).orte;t.da=true;neu(t)}).catch(()=>{lager.delete(k);fehl.set(k,Date.now());if(!nochmal)nochmal=setTimeout(()=>{nochmal=0;neu(null)},8100)});
  if(lager.size>170)for(const[q,v]of lager){if(lager.size<=130)break;if(v.da)lager.delete(q)}
  return t;
}
// Zeichnet den Ausschnitt: Mitte cx,cy in Weltkoordinaten 0..1, s Bildpunkte je Welt, B und H in Bildpunkten, q Pixeldichte
function zeichne(g,B,H,cx,cy,s,q){
  const z=Math.log2(s/512),tz=Math.max(0,Math.min(14,Math.floor(z+2))),n=2**tz,ox=cx*s-B/2,oy=cy*s-H/2,T=[];let fehlt=0;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#f5f3e9';g.fillRect(0,0,B*q,H*q);g.lineJoin='round';
  for(let x=Math.floor(ox/s*n);x<=(ox+B)/s*n;x++)for(let y=Math.floor(oy/s*n);y<=(oy+H)/s*n;y++){
    if(y<0||y>=n||x<0||x>=n)continue;const t=kachel(tz,x,y);if(t.da){T.push({t,clip:null});continue}
    fehlt++;for(let d=1;d<7&&tz-d>=0;d++){const v=`${tz-d}/${x>>d}/${y>>d}`,e=lager.get(v)||(OFF.has(v)?kachel(tz-d,x>>d,y>>d):null);if(e?.da){T.push({t:e,clip:[x/n*s-ox,y/n*s-oy,s/n]});break}}
  }
  const setz=(t)=>{const k=s/2**t.z/MASS*q;g.setTransform(k,0,0,k,(t.x/2**t.z*s-ox)*q,(t.y/2**t.z*s-oy)*q);return k};
  const je=f=>{for(const e of T){g.save();if(e.clip){g.setTransform(q,0,0,q,0,0);g.beginPath();g.rect(e.clip[0]-.5,e.clip[1]-.5,e.clip[2]+1,e.clip[2]+1);g.clip()}f(e.t,setz(e.t));g.restore()}};
  FL.forEach((f,i)=>{if(f[3]&&z<f[3])return;g.fillStyle=f[2];je(t=>t.fl[i]&&g.fill(t.fl[i]))});
  const linie=(i,farbe,b,strich)=>{const w=breit(z,b);if(w<=0)return;je((t,k)=>{const p=t.ln[i];if(!p)return;g.strokeStyle=farbe;g.lineWidth=w*q/k;g.lineCap=strich?'butt':'round';g.setLineDash(strich?strich.map(v=>v*Math.max(1,w*.7)*q/k):[]);g.stroke(p)})};
  W.forEach((f,i)=>{if((f[6]||0)<=z&&!f[3])linie(i,f[2],f[4],f[5])});
  W.forEach((f,i)=>{if((f[6]||0)<=z&&f[3])linie(i,f[3],f[7],0)});
  W.forEach((f,i)=>{if((f[6]||0)<=z&&f[3])linie(i,f[2],f[4],0)});
  g.setTransform(1,0,0,1,0,0);return{fehlt,orte:T.flatMap(e=>e.t.orte)};
}

// Punkte entlang der Strecke: Unterarten aus den Kartendaten auf unsere Arten abbilden
const ART={};for(const[k,l]of Object.entries({s:'shelter alpine_hut wilderness_hut',w:'drinking_water water_point cemetery grave_yard',t:'toilets',e:'restaurant fast_food cafe biergarten pub bar ice_cream food_court',b:'bakery',l:'supermarket convenience kiosk beverages butcher greengrocer farm',k:'fuel',c:'camp_site',h:'hotel guest_house hostel motel bed_and_breakfast',r:'bicycle bicycle_repair_station',a:'pharmacy hospital',d:'station halt',v:'attraction museum castle viewpoint picnic_site swimming_area'}))for(const n of l.split(' '))ART[n]=k;
const R=6371008.8,rad=Math.PI/180;
// Abstand zur Strecke und Meter dort
function lotsen(P){
  const ky=R*rad,kx=ky*Math.cos(P[P.length>>1].lat*rad),X=P.map(p=>p.lon*kx),Y=P.map(p=>p.lat*ky);
  return q=>{const x=q.lo*kx,y=q.la*ky;let m=1e18,d=0;for(let i=1;i<X.length;i++){const ax=X[i-1]-x,ay=Y[i-1]-y,dx=X[i]-X[i-1],dy=Y[i]-Y[i-1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l)):0,a=ax+t*dx,b=ay+t*dy,v=a*a+b*b;if(v<m){m=v;d=P[i-1].d+t*(P[i].d-P[i-1].d)}}return[Math.sqrt(m),d]};
}
// Kacheln der Stufe 14, die näher als weite an der Strecke liegen
function entlang(P,weite,stufe=14){
  // P: Streckenpunkte {lat,lon,d}; alle Kacheln der Stufe 14, die näher als weite an der Strecke liegen
  const n=2**stufe,mlat=P[P.length>>1].lat,rk=weite/(40075016.7*Math.cos(mlat*rad)/n),Z=new Map();let letzte=-1e9;
  for(const p of P){if(p.d-letzte<250&&p!==P[P.length-1])continue;letzte=p.d;const x=nx(p.lon)*n,y=ny(p.lat)*n;for(let a=Math.floor(x-rk);a<=x+rk;a++)for(let b=Math.floor(y-rk);b<=y+rk;b++)Z.set(a+'/'+b,[a,b])}
  return[...Z.values()];
}
const punkte=(P,weite,melde,stopp)=>sammle(entlang(P,weite),P,weite,melde,stopp);
async function sammle(L,P,weite,melde,stopp){
  const mlat=P[P.length>>1].lat,kx=R*rad*Math.cos(mlat*rad),ky=R*rad,roh=new Map(),bus=[],orte=new Map();let fertig=0,fehler=0;
  const abstand=(a,b)=>Math.hypot((a.lo-b.lo)*kx,(a.la-b.la)*ky);
  await Promise.all(L.map(async([x,y])=>{
    if(stopp?.())return;
    try{const T=await hole(14,x,y,false);strassen(T,x,y);const e=einlesen(T,14,x,y),l=T.poi;for(const o of e.orte)orte.set(o.n+Math.round(o.x*2000),{...o,la:la(o.y),lo:lo(o.x)});
      if(l)for(let i=0;i<l.length;i++){const m=l.feature(i),p=m.properties,u=p.subclass||p.class;if(u!=='bus_stop'&&!ART[u])continue;const g=e.punkt(l,m);if(!g)continue;const q={la:la(g[1]),lo:lo(g[0])};if(u==='bus_stop'){bus.push(q);continue}roh.set(u+q.la.toFixed(5)+q.lo.toFixed(5),{...q,k:ART[u],u,n:String(p.name||'').slice(0,60),i:m.id||0})}
    }catch(e){fehler++}
    fertig++;if(fertig%8===0||fertig===L.length)melde?.(fertig/L.length);
  }));
  if(stopp?.())return null;
  const lot=lotsen(P);
  let A=[];for(const p of roh.values()){const[ab,m]=lot(p);if(ab<=weite)A.push({...p,ab,m})}
  const bahn=A.filter(p=>p.k==='d');for(const p of A)if(p.k==='s'&&(bus.some(b=>abstand(b,p)<=40)||bahn.some(b=>abstand(b,p)<=90)))p.k='m';
  // Doppelte zusammenfassen: gleiche Art, dicht beieinander
  A.sort((a,b)=>(b.n?1:0)-(a.n?1:0)||a.m-b.m);const E=[];for(const p of A)if(!E.some(q=>q.k===p.k&&abstand(p,q)<(p.n&&q.n&&p.n!==q.n?8:60)))E.push(p);
  E.sort((a,b)=>a.m-b.m);
  const O=[...orte.values()],gew={city:3,town:2.2,village:1.3,suburb:1.3,hamlet:1};
  const ortBei=(la,lo)=>{let b=null,v=1e9;for(const o of O){const d=abstand(o,{la,lo});if(d/gew[o.k]<v&&d<4500){v=d/gew[o.k];b=o}}return b?b.n.replace(/\s*\(.*\)$/,'').replace(/^(Bad|Groß|Klein|Alt|Neu)[- ](?=\p{Lu})/u,''):''};
  for(const p of E)p.ort=ortBei(p.la,p.lo);
  const faehren=[];for(const[x,y]of L)for(const s of STR.get(x+'/'+y)||[])if(s.k==='ferry'&&s.L.length>3){const F=[];for(let i=0;i<s.L.length;i+=2)F.push([+la(s.L[i+1]/67108864).toFixed(6),+lo(s.L[i]/67108864).toFixed(6)]);faehren.push(F)}
  return{faehren,punkte:E,orte:O.map(({n,k,la,lo})=>({n,k,la,lo})),fehler,kacheln:L.length};
}
const frisch=()=>{fehl.clear();for(const[q,v]of lager)if(!v.da)lager.delete(q)};
return{OFF,untergrund,roh,schlank,frisch,zeichne,punkte,sammle,entlang,netz,lote:(P,A)=>{const l=lotsen(P);for(const p of A)[p.ab,p.m]=l(p)},nx,ny,lo,la,wenn:f=>{neu=f},ART};
})();
