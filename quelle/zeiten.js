// Öffnungszeiten aus OpenStreetMap lesen, zum Beispiel "Mo-Fr 07:00-20:00; Sa 08:00-14:00; PH off"
const Zeiten=(()=>{
const T=['Mo','Tu','We','Th','Fr','Sa','Su'],D=['Mo','Di','Mi','Do','Fr','Sa','So'];
function lies(s){
  s=String(s||'').trim().replace(/[–—]/g,'-');if(!s)return null;const W=Array.from({length:7},()=>[]);let ph='';
  if(/^24\s*\/\s*7$/.test(s))return{W:W.map(()=>[[0,1440]]),ph,immer:true};
  for(const regel of s.replace(/(\d|off|closed)\s*,\s*(?=(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b)/g,'$1;').split(';')){
    const r=regel.trim();if(!r)continue;const m=r.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)(?:\s*-\s*(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)*):?\s*(.*)$/);if(!m)return null;
    const tage=new Set();let f=false;for(const t of m[1].split(',').map(t=>t.replace(/\s/g,'')).filter(Boolean)){if(t==='PH'){f=true;continue}if(t==='SH')return null;const[a,b]=t.split('-').map(x=>T.indexOf(x));if(a<0||b<0)return null;if(b==null)tage.add(a);else for(let i=a;;i=(i+1)%7){tage.add(i);if(i===b)break}}
    if(!m[1].trim())for(let i=0;i<7;i++)tage.add(i);
    let z=[];const x=m[2].trim();if(!/^(off|closed)$/i.test(x)){if(!x)return null;for(const t of x.split(',')){const q=t.trim().match(/^(\d{1,2}):(\d\d)\s*-\s*(\d{1,2}):(\d\d)$/);if(!q)return null;let a=+q[1]*60+ +q[2],b=+q[3]*60+ +q[4];if(b<=a)b+=1440;z.push([a,b])}}
    for(const t of tage)W[t]=z;if(f)ph=z.length?zeit(z):'geschlossen';
  }
  return{W,ph};
}
const uhr=m=>{m%=1440;return Math.floor(m/60)+(m%60?':'+String(m%60).padStart(2,'0'):'')},bis=m=>m===1440?'24':uhr(m);
const zeit=z=>!z.length?'geschlossen':z.length===1&&z[0][0]===0&&z[0][1]===1440?'rund um die Uhr':z.map(([a,b])=>uhr(a)+'–'+bis(b)).join(' und ')+' Uhr';
// Anzeige für jetzt: heute, offen oder zu, und die ganze Woche
function text(s,jetzt=new Date()){
  const o=lies(s);if(!o)return null;if(o.immer)return{heute:'Immer offen',status:'',woche:''};
  const t=(jetzt.getDay()+6)%7,m=jetzt.getHours()*60+jetzt.getMinutes(),offen=o.W[t].some(([a,b])=>m>=a&&m<b)||o.W[(t+6)%7].some(([,b])=>m+1440<b),G=[];
  o.W.forEach((z,i)=>{const w=zeit(z),l=G[G.length-1];l&&l.w===w?l.b=i:G.push({a:i,b:i,w})});
  return{heute:'Heute '+zeit(o.W[t]),status:offen?'jetzt offen':o.W[t].length?'jetzt zu':'',woche:G.map(g=>(g.a===0&&g.b===6?'täglich':g.a===g.b?D[g.a]:D[g.a]+'–'+D[g.b])+' '+g.w).join(', ')+(o.ph?', Feiertage '+o.ph:'')};
}
return{lies,text};
})();
