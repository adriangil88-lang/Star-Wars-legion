const fs=require('fs');
const norm=s=>s.replace(/ﬃ/g,'ffi').replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl').replace(/ﬀ/g,'ff').replace(/ﬄ/g,'ffl').replace(/[–—]/g,'-').replace(/[’‘]/g,"'");
function parse(file){
 const T=norm(fs.readFileSync(file,'utf8')).split('\n');const blocks=[];let cur=null;
 for(let i=0;i<T.length;i++){const l=T[i];if(/^SPECIAL RULES$/.test(l)){cur={lines:[],name:null};blocks.push(cur);continue}if(cur)cur.lines.push(l)}
 const out=[];
 for(const b of blocks){const L=b.lines.map(x=>x.trim());const txt=L.join(' ').replace(/\s+/g,' ');if(!/Allowed Units/.test(txt))continue;
  const nm=L.find(l=>/^[A-Z0-9][A-Z0-9 '&\.\-]{6,}$/.test(l)&&!/^(ARMY BUILDING|SPECIAL RULES|ALLOWED UNITS)/.test(l)&&!/^(RANK|RECON)/i.test(l));
  const fac=/Battle Force is part of the (?:Galactic |Rebel |Separatist |Shadow )?([A-Za-z ]+?) Faction/.exec(txt)||/part of the ([A-Za-z ]+?) Faction/.exec(txt);
  const ai=L.findIndex(l=>/^Allowed Units/.test(l));const ui=L.findIndex(l=>/^Unique Upgrades Allowed/.test(l));
  const ci=L.findIndex(l=>/^ARMY BUILDING \(CONT\)/.test(l));const ri=L.findIndex((l,k)=>k>(ui>=0?ui:ai)&&/^Rank Requirements/.test(l));const rci=L.findIndex(l=>/^Recon Rank Requir/.test(l));
  const join=(a,b)=>L.slice(a,b).reduce((s,l)=>s+(s.endsWith('-')?'':' ')+l.trim(),'').trim();
  const stopIdx=(from)=>{const k=L.findIndex((l,j)=>j>from&&/^(ARMY BUILDING|Rank Requirements|SUGGESTED)/.test(l));return k<0?L.length:k};const allowedTxt=join(ai+1,ui>=0?ui:stopIdx(ai));const upTxt=ui>=0?join(ui,stopIdx(ui)).replace(/^Unique Upgrades Allowed:\s*/,''):'';
  const std=join(ri+1,rci),rec=join(rci+1,L.length);
  const allowed={};const re=/(Commander\/Operative|Commander|Operative|Corps|Special Forces|Support|Heavy|Flier):\s*/g;let m,idx=[];while((m=re.exec(allowedTxt)))idx.push([m[1],m.index,re.lastIndex]);
  idx.forEach((x,k)=>{const end=k+1<idx.length?idx[k+1][1]:allowedTxt.length;allowed[x[0]]=allowedTxt.slice(x[2],end).trim()});
  const parseRanks=t=>{const R={};const rr=/(Commander\/Operative|Commander|Operative|Corps|Special Forces|Support|Heavy|Flier):\s*Each army (must|may) include (up to )?([^.]*?)(?:units?|Commander and Operative)/g;let q;const items=[];const re2=/(Commander\/Operative|Commander|Operative|Corps|Special Forces|Support|Heavy|Flier):/g;let z,ix=[];while((z=re2.exec(t)))ix.push([z[1],z.index]);ix.forEach((x,k)=>{const seg=t.slice(x[1],k+1<ix.length?ix[k+1][1]:t.length);R[x[0]]=seg.replace(/^[^:]*:\s*/,'').trim()});return R};
  out.push({nameRaw:nm,faction:fac&&fac[1],allowed,uniques:upTxt,std:parseRanks(std),rec:parseRanks(rec),raw:{std,rec}})}
 return out}
module.exports=parse;
if(require.main===module){const r=parse(__dirname+'/battleforces_rules.txt');console.log(r.length);r.slice(0,3).forEach(x=>console.log(JSON.stringify(x,null,1).slice(0,1500)))}
