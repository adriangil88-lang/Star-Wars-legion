// Regenera data/faq.json → kw desde el Glosario del reglamento 2026 (glossary_rulebook.json, extraído del PDF por extract_glossary.py).
// Reparaciones deterministas de la extracción: ligaturas perdidas (Te→The, Tis→This…), iconos privados (Courage, Force, Heavy Weapon, Programming, Ewok) y letras de rango (p,o,m,n,r,q).
const fs=require('fs'),path=require('path');const ROOT=path.resolve(__dirname,'../..');
const G=JSON.parse(fs.readFileSync(__dirname+'/glossary_rulebook.json','utf8'));const FP=ROOT+'/data/faq.json';const F=JSON.parse(fs.readFileSync(FP,'utf8'));
const LIG=[[/\bTe\b/g,'The'],[/\bTis\b/g,'This'],[/\bTat\b/g,'That'],[/\bTen\b/g,'Then'],[/\bTese\b/g,'These'],[/\bTey\b/g,'They'],[/\bTere\b/g,'There'],[/\bTose\b/g,'Those'],[/\bTeir\b/g,'Their'],[/\bTem\b/g,'Them'],[/\bTan\b/g,'Than'],[/\bTough\b/g,'Though'],[/\bTrough\b/g,'Through'],[/\bTree\b/g,'Three'],[/\bTat's\b/g,"That's"],[/\bTe(?=[A-Z])/g,'The'],
 [/\bafer\b/g,'after'],[/\bAfer\b/g,'After'],[/\blef\b/g,'left'],[/\bLef\b/g,'Left'],[/\bofen\b/g,'often'],[/\bsof\b/g,'soft'],[/\bsuf?er\b/g,'suffer'],[/\bsuﬀer/g,'suffer']];
const ICON={'\ue910':'Courage','\ue915':'Ewok','\ue907':'Heavy Weapon','\ue906':'Force','\ue90e':'Programming'};
const RANK={p:'Commander',o:'Operative',m:'Corps',n:'Special Forces',r:'Support',q:'Heavy'};
function clean(t){let s=t;for(const [a,b] of LIG)s=s.replace(a,b);for(const k in ICON)s=s.split(k).join(' '+ICON[k]+' ');
 s=s.replace(/(?<![A-Za-z'’\-\(])([pomnrq])(?![A-Za-z'’\-\)])/g,(m,c)=>RANK[c]);s=s.replace(/\s+([,.;:])/g,'$1').replace(/\s+/g,' ').replace(/ ?• ?/g,' • ').trim();return s}
const nb=s=>s.toUpperCase().replace(/[’]/g,"'").replace(/:.*$/,'').replace(/\s+X$/,'').replace(/[^A-Z0-9' \-]/g,' ').replace(/\s+/g,' ').trim();
const title=h=>{const b=h.replace(/\s+X(?=$|:)/,'');return b.toLowerCase().replace(/(^|[\s\-\/'])([a-z])/g,(m,a,c)=>a+c.toUpperCase()).replace(/\b(Of|The|On|Is|To|Or|A|Too)\b/g,w=>w.toLowerCase()).replace(/^./,c=>c.toUpperCase())};
const byBase={};for(const h in G){if(/UPDATE$/.test(h))continue;(byBase[nb(h)]=byBase[nb(h)]||[]).push(h)}
const ALIAS={'MY MOOD IS BASED ON PROFIT':'MY MOOD IS BASED ON MY PROFIT'};
const body=hs=>hs.length===1?clean(G[hs[0]]):hs.map(h=>clean(h.replace(/\b(\w)(\w*)/g,(m,a,b)=>a+b.toLowerCase()))+': '+clean(G[h])).join('\n');
const out={};const used=new Set();
for(const k of Object.keys(F.kw)){let b=nb(k);b=ALIAS[b]||b;const hs=byBase[b];if(!hs){out[k]=F.kw[k];console.log('SIN ENTRADA en el reglamento (se conserva):',k);continue}out[k]=body(hs);used.add(b)}
for(const b in byBase){if(used.has(b))continue;const hs=byBase[b];out[title(hs[0].replace(/:.*$/,'').replace(/\s+X$/,''))]=body(hs)}
const keys=Object.keys(out).sort((a,b)=>a.localeCompare(b));const sorted={};keys.forEach(k=>sorted[k]=out[k]);
F.kw=sorted;fs.writeFileSync(FP,JSON.stringify(F));console.log('entradas',keys.length);
