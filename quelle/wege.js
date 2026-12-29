// Wegsuche auf dem iPhone: baut aus den Straßen der Kartendaten ein Netz und sucht den Weg vom Punkt zur Strecke
const Wege=(()=>{
const N=16384*4096,nx=l=>(l+180)/360*N,ny=l=>(1-Math.asinh(Math.tan(l*Math.PI/180))/Math.PI)/2*N,lo=x=>x/N*360-180,la=y=>Math.atan(Math.sinh(Math.PI*(1-2*y/N)))*180/Math.PI;
// Aufwand je Meter: Straße 1, Schlechteres mehr, Verbotenes unendlich
function aufwand(s,rad){
  const r=rad==='rennrad'?0:rad==='gravel'||rad==='mtb'?2:1,berg=rad==='mtb',w=(...a)=>a[r],un=s.f==='unpaved',frei=/^(yes|designated|official)$/.test(s.b||'');let k;
  if(s.k==='ferry')return s.a==='no'||s.a==='private'?Infinity:6;if(/motorway|construction|rail|aerialway|raceway|pier/.test(s.k)||s.u==='steps'||s.u==='corridor'||s.u==='platform')return Infinity;
  if(s.k==='trunk')k=5;else if(s.k==='primary')k=w(1.8,2,2.2);else if(s.k==='secondary')k=w(1.3,1.5,1.6);else if(s.k==='tertiary')k=1.1;else if(s.k==='minor')k=1;else if(s.k==='service')k=1.15;
  else if(s.k==='track')k=s.f==='paved'?1.15:un?w(5,1.8,1.05):w(3.5,1.6,1.05);
  else if(s.k==='path')k=s.u==='cycleway'?1:s.u==='pedestrian'?1.6:frei?w(un?3:1.3,1.2,1.05):s.u==='footway'?w(3,2.5,2.5):s.u==='bridleway'?(berg?2:8):berg?1.15:w(5,2.5,1.6);
  else if(s.k==='busway'||s.k==='bus_guideway')k=4;else return Infinity;
  if(un&&s.k!=='track'&&s.k!=='path')k*=w(2.2,1.3,1);if(s.b==='no'){if(s.k==='trunk')return Infinity;k=Math.max(k,2)*2}if(s.a==='no'||s.a==='private')k*=15;return k;
}
function haufen(){const h=[];return{gib(){const t=h[0],l=h.pop();if(h.length){let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=l[0])break;h[i]=h[c];i=c}h[i]=l}return t},rein(e){let i=h.push(e)-1;while(i){const p=(i-1)>>1;if(h[p][0]<=e[0])break;h[i]=h[p];i=p}h[i]=e},get n(){return h.length}}}
// L: Straßen {k,u,f,b,o,a,br,L:[x,y,x,y…]}, P: Strecke, z: Punkt, m: Meter der Strecke dort, w: Suchweite
function suche(L,P,z,m,w,rad){
  const zx=nx(z.lon),zy=ny(z.lat),me=40075016.7*Math.cos(z.lat*Math.PI/180)/N,von=m-w,bis=m+w;let x0=zx,x1=zx,y0=zy,y1=zy;
  for(const p of P)if(p.d>=von&&p.d<=bis){const x=nx(p.lon),y=ny(p.lat);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const R=350/me;x0-=R;x1+=R;y0-=R;y1+=R;
  const G=[],Z=256,gitter=new Map(),zellen=(a,b,c,d,f)=>{for(let x=Math.floor(Math.min(a,c)/Z);x<=Math.floor(Math.max(a,c)/Z);x++)for(let y=Math.floor(Math.min(b,d)/Z);y<=Math.floor(Math.max(b,d)/Z);y++)f(x+'/'+y)},enden=[];
  L.forEach((s,i)=>{const c=aufwand(s,rad);if(c===Infinity)return;const q=s.L,fa=s.k==='ferry',lev=fa||s.br==='bridge'||s.br==='tunnel'?i+1:0,l=q.length;
    for(let j=0;j<l;j+=2){if(!lev||!j||j===l-2)enden.push([q[j],q[j+1],!j||j===l-2?5:2]);if(!j)continue;const a=q[j-2],b=q[j-1],e=q[j],f=q[j+1];if(Math.max(a,e)<x0||Math.min(a,e)>x1||Math.max(b,f)<y0||Math.min(b,f)>y1||(a===e&&b===f))continue;
      const g={a,b,e,f,c,o:+s.o||0,lev,fa,t:[]},n=G.push(g)-1;zellen(a,b,e,f,k=>{let v=gitter.get(k);if(!v)gitter.set(k,v=[]);v.push(n)})}});
  if(!G.length)return null;
  // Kreuzungen auf gleicher Ebene; Brücken und Tunnel hängen nur an ihren Enden
  for(const v of gitter.values())for(let i=0;i<v.length;i++){const p=G[v[i]];if(p.lev)continue;const rx=p.e-p.a,ry=p.f-p.b;for(let j=i+1;j<v.length;j++){const s=G[v[j]];if(s.lev)continue;const sx=s.e-s.a,sy=s.f-s.b,D=rx*sy-ry*sx;if(Math.abs(D)<1e-9)continue;const t=((s.a-p.a)*sy-(s.b-p.b)*sx)/D,u=((s.a-p.a)*ry-(s.b-p.b)*rx)/D;if(t<0||t>1||u<0||u>1)continue;const x=p.a+t*rx,y=p.b+t*ry;p.t.push([t,x,y]);s.t.push([u,x,y])}}
  const lot=(g,x,y)=>{const dx=g.e-g.a,dy=g.f-g.b,t=Math.max(0,Math.min(1,((x-g.a)*dx+(y-g.b)*dy)/(dx*dx+dy*dy))),a=g.a+t*dx,b=g.b+t*dy;return[Math.hypot(x-a,y-b),t,a,b]};
  for(const[x,y,tol]of enden)zellen(x-tol,y-tol,x+tol,y+tol,k=>{for(const n of gitter.get(k)||[]){const g=G[n];if(g.lev)continue;const l=lot(g,x,y);if(l[0]<=tol)g.t.push([l[1],x,y])}});
  // Der Punkt selbst: die nächsten Wege, zu denen man schieben kann
  const start=G.filter(g=>!g.fa).map(g=>[lot(g,zx,zy),g]).filter(([l])=>l[0]*me<=350).sort((a,b)=>a[0][0]-b[0][0]).slice(0,8);if(!start.length)return null;for(const[l,g]of start)g.t.push([l[1],l[2],l[3]]);
  const K=[],E=[],FK=new Set(),eben=[],kn=new Map(),knoten=(x,y)=>{const a=Math.floor(x/4),b=Math.floor(y/4);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const n of kn.get(i+'/'+j)||[])if(Math.hypot(K[n][0]-x,K[n][1]-y)<=3)return n;const n=K.push([x,y])-1;E.push([]);const k=a+'/'+b;kn.has(k)?kn.get(k).push(n):kn.set(k,[n]);return n};
  for(const g of G){const T=[[0,g.a,g.b],...g.t,[1,g.e,g.f]].sort((a,b)=>a[0]-b[0]);let v=knoten(T[0][1],T[0][2]);if(!g.lev)eben[v]=1;for(let i=1;i<T.length;i++){const n=knoten(T[i][1],T[i][2]);if(!g.lev)eben[n]=1;if(n===v)continue;const l=Math.hypot(K[n][0]-K[v][0],K[n][1]-K[v][1])*me,c=l*g.c;if(g.fa){FK.add(v+'/'+n);FK.add(n+'/'+v)}E[v].push([n,c*(g.o===-1?4:1),c*(g.o===1?4:1),l]);E[n].push([v,c*(g.o===1?4:1),c*(g.o===-1?4:1),l]);v=n}}
  const ll=n=>({lat:la(K[n][1]),lon:lo(K[n][0]),ele:NaN}),ziel=K.map((k,i)=>{if(!eben[i]||k[0]<x0||k[0]>x1||k[1]<y0||k[1]>y1)return null;const s=Core.nahe(P,ll(i),von,bis);return s.off<=12?s.d:null});
  // r=1: vom Punkt weg, r=2: zum Punkt hin (für Einbahnstraßen). An der Strecke endet die Suche
  const lauf=(Q,r)=>{const D=new Map(),vor=new Map(),len=new Map(),h=haufen(),aus=[];for(const[n,c]of Q)if(c<(D.get(n)??1e9)){D.set(n,c);len.set(n,0);h.rein([c,n])}const fest=new Set();while(h.n){const[c,n]=h.gib();if(fest.has(n))continue;fest.add(n);if(ziel[n]!=null){aus.push({n,c,d:ziel[n],l:len.get(n)});continue}if(c>40000)break;for(const e of E[n]){const v=c+e[r];if(v<(D.get(e[0])??1e12)){D.set(e[0],v);vor.set(e[0],n);len.set(e[0],len.get(n)+e[3]);h.rein([v,e[0]])}}}
    return{aus,weg:n=>{const W=[];for(let i=n;i!=null;i=vor.get(i))W.push(i);return W.reverse()}}};
  const Q=start.map(([l])=>[knoten(l[2],l[3]),l[0]*me*3]);
  // Zuerst nur Wege direkt am Punkt, weiter entfernte erst, wenn von dort nichts zur Strecke führt
  let erst;for(const nah of start[0][0][0]*me>60?[25,80,350]:[25,80]){erst=lauf(Q.filter((_,i)=>start[i][0][0]*me<=start[0][0][0]*me+nah),2);if(erst.aus.length)break}if(!erst.aus.length)return null;
  const best=erst.aus[0],W=erst.weg(best.n),q=W[0],leg=n=>n.map(ll),faehre=n=>n.some((k,i)=>i&&FK.has(n[i-1]+'/'+k));if(W.length<2)return{an:best.d,rest:Core.hav(ll(q),z)};
  const rein=lauf([[q,0]],2),raus=lauf([[q,0]],1);let paar=null,wert=1e12;for(const a of rein.aus)for(const b of raus.aus)if(b.d-a.d>20){const v=a.c+b.c-.6*(b.d-a.d);if(v<wert){wert=v;paar=[a,b]}}
  const A=paar&&rein.weg(paar[0].n),B=paar&&raus.weg(paar[1].n);return{hin:leg(W),durch:paar&&[leg(A),leg(B)],faehre:[faehre(W),!!paar&&(faehre(A)||faehre(B))],rest:Core.hav(ll(q),z)};
}
return{suche,nx,ny,la,lo};
})();
