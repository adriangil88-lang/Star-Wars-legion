// Oráculo 148 (independiente): restos de OCR y erratas en textos ES (txt_es, es, desc_es…) y en NOMBRES (name, req, restr.include.unit, title) de data.json.
//  CASE: mayúsculas intercaladas; JUNK: símbolos basura; SPACE: espacios dobles o signos pegados («,X»); CROSS: un nombre de unidad citado en una restricción/req
//  debe existir como unidad (comparación sin mayúsculas/acentos); NUMS: en cartas de mando y mejoras, los números del EN deben aparecer en el ES (multiconjunto).
// Mutaciones: MUT=case, junk, cross, nums.
const fs=require('fs'),path=require('path');const D=JSON.parse(fs.readFileSync(path.join(__dirname,'../../data/data.json')));
const OK=new Set(['vps','pois','magnaguard','gavw','mandalorianos','cotw']);
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<30)V[id].ej.push(m.slice(0,200))};
const nk=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const es=[],names=[];
function walk(o,pth){if(o==null)return;if(typeof o==='string'){if(/(^|\.)(txt_es|es|desc_es|text_es)$/.test(pth))es.push({p:pth,s:o});else if(/(^|\.)(name|title|req)$/.test(pth))names.push({p:pth,s:o});return}
 if(Array.isArray(o))o.forEach(x=>walk(x,pth));else if(typeof o==='object')for(const k in o)walk(o[k],pth?pth+'.'+k:k)}
for(const k of ['commands','upgrades','units','weapons','keywords','battle','kw','conditions'])if(D[k])walk(D[k],k);
if(process.env.MUT==='case')es.push({p:'mut',s:'La unidad gana ImPeERvious'});
if(process.env.MUT==='junk')es.push({p:'mut',s:'gana 1 Aim _ y | Dodge'});
const tok=s=>s.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ'’\-]*/g)||[];
for(const t of es.concat(names)){
 const s=t.s;
 if(/[_|}{~\^\\¦]/.test(s.replace(/ \| /g,' ')))viol('JUNK',t.p+': «'+s.slice(0,100)+'»');
 if(/ {2,}|[a-záéíóú],[A-ZÁÉÍÓÚa-z]|\( | \)/.test(s))viol('SPACE',t.p+': «'+s.slice(0,100)+'»');
 for(const w of tok(s)){if(OK.has(w.toLowerCase()))continue;if(/[a-záéíóúñ][A-ZÁÉÍÓÚÑ]/.test(w)&&!/^(Mc|Mac|De)[A-Z]/.test(w)&&!/^[A-Za-z]+[A-Z][a-z]+$/.test(w.replace(/^(.)/,'$1'))&&false)continue;
  if(/[a-záéíóúñ][A-ZÁÉÍÓÚÑ]/.test(w)&&!/^[A-Z][a-z]+[A-Z][a-z]+$/.test(w))viol('CASE',t.p+': «'+w+'»');
  else if(/^[A-Z]{2,}[a-z]+$/.test(w))viol('CASE',t.p+': «'+w+'»')}}
// CROSS: restricciones por nombre de unidad
const TYPES=new Set();D.units.forEach(u=>{const t=String(u.type||'').trim().split(/\s+/);for(let i=0;i<t.length;i++)TYPES.add(nk(t.slice(i).join(' ')))});
const unitNames=new Set(D.units.map(u=>nk(u.name)));
(D.upgrades||[]).forEach(u=>{const inc=u.restr&&u.restr.include&&u.restr.include.unit||[];for(const n of inc){let nn=n;if(process.env.MUT==='cross'&&u.i===26)nn='Zzzz Droid';if(!unitNames.has(nk(nn))&&!TYPES.has(nk(nn)))viol('CROSS','mejora «'+u.name+'»: unidad «'+nn+'» no existe')}});
// NUMS: números EN vs ES
let nn_=0;const nums=s=>[...new Set(((s.replace(/Speed-(\d)/gi,'Speed $1').replace(/\[[^\]]*\]/g,' ').replace(/\S*[A-Za-z]\S*\d\S*|\S*\d\S*[A-Za-z]\S*/g,' ').match(/\d+/g))||[]).filter(x=>+x>=2))].sort().join(',');
for(const k of ['commands','upgrades'])for(const c of D[k]||[]){if(!c.txt||!c.txt_es||c.retired)continue;nn_++;let a=nums(c.txt),b=nums(c.txt_es);if(process.env.MUT==='nums'&&c.name==='Blast Off!')b+=',9';if(a!==b)viol('NUMS',k+' #'+c.i+' '+c.name+': EN['+a+'] ES['+b+']')}
const ks=Object.keys(V);
console.log('ORÁCULO 148 (ES y nombres): '+es.length+' textos ES, '+names.length+' nombres, '+nn_+' pares EN/ES');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
console.log('UNVERIFIED: 1');if(process.env.LIST)console.log('  - la gramática/ortografía ES general no se verifica (sin diccionario ES offline); solo patrones de OCR, números y nombres');
