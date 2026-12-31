// Fahrzeit aus Leistung, Gewicht, Strecke und Steigung. Wind auf Wunsch. Ohne Ampeln und Müdigkeit
const Fahrzeit=(()=>{
const RAD={rennrad:[.005,.35,70],gravel:[.008,.40,70],mtb:[.012,.50,60]};
// Rollwiderstand und Höchsttempo (Schätzwerte) je Untergrund, loser Boden überall bis 40 km/h; langsam macht ihn der Rollwiderstand: a Asphalt, p Pflaster, k Kopfsteinpflaster, s Schotter, w Feld- und Waldweg, f Pfad,
// b befestigt und u unbefestigt ohne nähere Angabe, x Straße ohne Angabe, 0 bis 5 Singletrail; ohne alles gilt der Durchschnitt des Rads
const GRUND={rennrad:{a:[.005,70],p:[.006,40],k:[.015,40],s:[.012,40],w:[.018,40],f:[.018,40],b:[.005,70],u:[.012,40]},
  gravel:{a:[.0065,70],p:[.007,40],k:[.013,40],s:[.010,40],w:[.014,40],f:[.016,40],b:[.0065,70],u:[.011,40]},
  mtb:{a:[.009,60],p:[.0095,40],k:[.013,40],s:[.012,40],w:[.015,40],f:[.018,40],b:[.009,60],u:[.015,40]}};
// Singletrail: Tempo in km/h je Stufe bei 150 Watt in der Ebene, daraus der Widerstand
for(const[r,L]of Object.entries({rennrad:[10,6,4,3.5,3.5,3.5],gravel:[14,10,6,4,3.5,3.5],mtb:[18,14,10,7,5,4]})){GRUND[r].x=GRUND[r].b;L.forEach((v,i)=>{v/=3.6;GRUND[r][i]=[(145.5/v-.6125*RAD[r][1]*v*v)/(85*9.81),35]})}
// Höchsttempo in fünf Gruppen, vom Nutzer einstellbar: a Asphalt und befestigt, p Pflaster, k Kopfsteinpflaster, l loser Boden, t Singletrail
const GRUPPE={a:'abx',p:'p',k:'k',l:'swfu',t:'012345'},VSTD={rennrad:{a:70,p:40,k:40,l:40,t:35},gravel:{a:70,p:40,k:40,l:40,t:35},mtb:{a:60,p:40,k:40,l:40,t:35}};
const grenzen=E=>{for(const r in VSTD)for(const g in GRUPPE){const e=E?.[r]?.[g],v=e>=10&&e<=90?e:VSTD[r][g];for(const x of GRUPPE[g])GRUND[r][x][1]=v;if(g==='a')RAD[r][2]=v}};
// Griffposition: Luftwiderstand cwA in m², übliche Mittelwerte; die zweite ist jeweils die Voreinstellung
const GRIFF={rennrad:[['oben','Oberlenker',.40],['brems','Bremsgriffe',.35],['unten','Unterlenker',.32],['aero','Aerolenker',.27]],
  gravel:[['oben','Oberlenker',.45],['brems','Bremsgriffe',.40],['unten','Unterlenker',.36],['aero','Aerolenker',.31]],
mtb:[]};
// MTB: Lenkerbreite und Lenkerhöhe zusammen, Schlüssel 'breite-höhe'; die Voreinstellung steht auch hier an zweiter Stelle
const BREITE={schmal:['70 cm',.48],mittel:['74 cm',.50],breit:['78 cm',.52]},HOEHE={hoch:['hoch',.04],mittel:['mittel',0],tief:['tief',-.03]};
for(const h of['hoch','mittel','tief'])for(const b of['mittel','schmal','breit'])GRIFF.mtb.push([b+'-'+h,BREITE[b][0]+', Lenker '+HOEHE[h][0],Math.round((BREITE[b][1]+HOEHE[h][1])*100)/100]);
GRIFF.mtb.sort((a,b)=>(a[0]==='mittel-mittel'?1:a[0]==='mittel-hoch'?0:2)-(b[0]==='mittel-mittel'?1:b[0]==='mittel-hoch'?0:2));
const griff=(a,g)=>{const L=GRIFF[a]||GRIFF.rennrad;return L.find(x=>x[0]===g)||L[1]};
// rad: 'rennrad', mit Griffposition 'rennrad/unten' oder mit eigenem cwA 'rennrad/unten/0.31'
function tempo(watt,kg,steig,rad,gegen=0,grund=''){
  const[art,gr,eig]=String(rad).split('/'),[cr,vmax]=Array.isArray(grund)?grund:(GRUND[art]||GRUND.rennrad)[grund]||[(RAD[art]||RAD.rennrad)[0],(RAD[art]||RAD.rennrad)[2]],cw=+eig||griff(art,gr)[2],w=Math.atan(steig),F=kg*9.81*(Math.sin(w)+cr*Math.cos(w));let a=.3,b=vmax/3.6;
  for(let i=0;i<30;i++){const v=(a+b)/2;v*(F+.6125*cw*(v+gegen)*Math.abs(v+gegen))>watt*.97?b=v:a=v}return Math.max(a,.9); // unter 3 km/h wird geschoben
}
// Alle 50 m Zeit und Höhenmeter aufsummiert; Höhen vorher geglättet, damit Messrauschen nicht als Anstieg zählt
// wind(meter,sekunden) liefert {v km/h, r Richtung, aus der er weht} in 10 m Höhe; am Rad kommen etwa 60 % an
// ab: Meter, ab denen gefahren wird; davor vergeht keine Zeit
// grund(meter) liefert den Buchstaben für den Untergrund
// eigen(Buchstabe) liefert, wievielmal so lange man dort wirklich braucht, gelernt aus eigenen Fahrten; auf losem Boden [Faktor, [Rollwiderstand, Höchsttempo]]
function rechne(P,at,watt,kg,rad,wind,ab=0,grund=null,eigen=null){
  const T=P[P.length-1].d,n=Math.max(1,Math.round(T/50)),s=T/n,H=[],G=[];for(let i=0;i<=n;i++)H.push(at(P,i*s).ele);const hoch=H.every(Number.isFinite);
  const S=[0];for(const h of H)S.push(S[S.length-1]+(hoch?h:0));for(let i=0;i<=n;i++){const r=Math.min(3,i,n-i);G.push((S[i+r+1]-S[i-r])/(2*r+1))}
  const zeit=[0],hm=[0],geg=[0];let luecke=0;let tief=G[0],oben=G[0];
  for(let i=1;i<=n;i++){const teil=Math.max(0,Math.min(1,(i*s-ab)/s));let g=0;if(wind&&teil){const o=wind((i-.5)*s,zeit[i-1]);if(o){const a=at(P,(i-1)*s),b=at(P,i*s),k=Math.atan2((b.lon-a.lon)*Math.cos(a.lat*Math.PI/180),b.lat-a.lat);g=o.v*Math.cos(o.r*Math.PI/180-k)}else luecke++}geg.push(geg[i-1]+g*s);
    const b=grund?grund((i-.5)*s):'',e=eigen?eigen(b):1,l=Array.isArray(e);zeit.push(zeit[i-1]+teil*s/tempo(watt,kg,Math.max(-.2,Math.min(.2,(G[i]-G[i-1])/s)),rad,g/3.6*.6,l?e[1]:b)*(l?e[0]:e));
    // Anstiege erst ab 2 m zählen
    let p=0;if(G[i]>oben){oben=G[i]}if(oben-tief>=2&&G[i]>=oben){p=oben-tief;tief=oben}else if(oben-G[i]>=2||G[i]<tief){tief=oben=G[i]}hm.push(hm[i-1]+p)}
  const bei=A=>d=>{const x=Math.max(0,Math.min(n,d/s)),i=Math.min(n-1,Math.floor(x));return A[i]+(A[i+1]-A[i])*(x-i)};return{zeit:bei(zeit),hm:bei(hm),geg:bei(geg),luecke:luecke/n,hoch};
}
return{tempo,rechne,GRUND,VSTD,grenzen,GRIFF,griff,BREITE,HOEHE};
})();
