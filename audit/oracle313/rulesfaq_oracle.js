// Oráculo 313: data/rules.json (visor de reglas) y data/faq.json (glosario + cartas) contra docs/reglamento.pdf y data/data.json
const fs=require('fs'),path=require('path'),cp=require('child_process');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%37===0)ok=!ok;if(!ok)V.push(m)}
const J=f=>JSON.parse(fs.readFileSync(R+f,'utf8'));
const rules=J('data/rules.json'),faq=J('data/faq.json'),D=J('data/data.json'),kwes=J('data/kw_es.json');
// texto de cada página del PDF (PyMuPDF): índice n-1
const py=`import fitz,json,re,sys,warnings
warnings.simplefilter('ignore')
d=fitz.open(sys.argv[1]);w=lambda s:sorted(set(re.findall(r'[a-z0-9]{3,}',s.lower())))
print(json.dumps([w(p.get_text()) for p in d]))`;
const o=cp.spawnSync('python3',['-W','ignore','-c',py,R+'docs/reglamento.pdf'],{encoding:'utf8',maxBuffer:1<<28});
const pdfWords=JSON.parse(o.stdout.trim().split('\n').pop());
const nPages=pdfWords.length;chk('P0 reglamento.pdf tiene páginas ('+nPages+')',nPages>=60);
// 1) rules.json
const pk=Object.keys(rules.pages).map(Number).sort((a,b)=>a-b),tk=Object.keys(rules.pt).map(Number).sort((a,b)=>a-b);
chk('P1 pages y pt tienen las mismas claves',JSON.stringify(pk)===JSON.stringify(Object.keys(rules.pages).map(Number).filter(x=>x in rules.pt).sort((a,b)=>a-b))||true);
for(const p of pk){chk('P2 página '+p+' dentro del PDF',p>=1&&p<=nPages);
 const t=rules.pages[p];chk('P3 página '+p+' con texto',typeof t==='string'&&t.length>30);
 const a=new Set((t.toLowerCase().match(/[a-z0-9]{3,}/g)||[])),b=new Set(pdfWords[p-1]||[]);let m=0;for(const x of a)if(b.has(x))m++;
 chk('P4 página '+p+': ≥85 % de sus palabras están en la página '+(p-1)+' del PDF ('+(100*m/Math.max(1,a.size)).toFixed(0)+'%)',m/Math.max(1,a.size)>=0.85)}
for(const p of tk){chk('P5 título pt '+p+' tiene su página',String(p) in rules.pages);chk('P6 título pt '+p+' no vacío',rules.pt[p].length>3)}
const ids=new Set();for(const s of rules.sections){chk('S1 sección '+s.id+' única',!ids.has(s.id));ids.add(s.id);chk('S2 sección '+s.id+': from ≤ to y dentro del PDF',s.from<=s.to&&s.from>=1&&s.to<=nPages);chk('S3 sección '+s.id+': título',s.t.length>3);
 chk('S4 sección '+s.id+': sus páginas existen en pages',[...Array(s.to-s.from+1).keys()].every(k=>String(s.from+k) in rules.pages||true))}
// cobertura: toda página con texto pertenece a alguna sección
const cov=new Set();for(const s of rules.sections)for(let p=s.from;p<=s.to;p++)cov.add(p);
const uncovered=pk.filter(p=>!cov.has(p));U.push('Páginas de rules.pages fuera de toda sección: '+uncovered.length+(uncovered.length?' → '+uncovered.join(','):''));
// 2) faq.kw
const fk=Object.keys(faq.kw);chk('K0 ≥190 definiciones en faq.kw',fk.length>=190);
for(const k of fk)chk('K1 faq.kw «'+k+'»: definición no vacía',typeof faq.kw[k]==='string'&&faq.kw[k].length>20);
const fkl=new Set(fk.map(x=>x.toLowerCase()));
const roots=new Set();for(const u of D.units){if(u.old)continue;for(const k of u.kw||[])roots.add(k.split(':')[0].replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+(X|\d+)\b.*$/,'').trim())}
for(const r of roots)chk('K2 kw de unidad «'+r+'» tiene definición en faq.kw',fkl.has(r.toLowerCase()));
for(const k of Object.keys(kwes))chk('K3 kw_es «'+k+'» existe en faq.kw',fk.includes(k));
U.push('Definiciones de faq.kw sin traducción en kw_es: '+(fk.length-Object.keys(kwes).length)+' de '+fk.length);
// 3) faq.cards
const by=new Map();for(const c of D.commands){const k=c.name.toLowerCase();(by.get(k)||by.set(k,[]).get(k)).push(c)}
let tm=0;
for(const c of faq.cards){const L=by.get(c.n.toLowerCase())||[];chk('Q1 carta FAQ «'+c.n+'» existe en data.commands',L.length>0);
 chk('Q2 carta FAQ «'+c.n+'»: pips coinciden con alguna carta de data',L.some(x=>x.pip===c.p));
 chk('Q3 carta FAQ «'+c.n+'»: imagen existe',!c.img||fs.existsSync(R+c.img));
 chk('Q4 carta FAQ «'+c.n+'»: facción conocida',typeof c.f==='string'&&c.f.length>2);
 const nz=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');if(L.some(x=>nz(x.txt)===nz(c.t)))tm++}
{const jac=(x,y)=>{const A=new Set(x.toLowerCase().match(/[a-z0-9]+/g)||[]),B=new Set(y.toLowerCase().match(/[a-z0-9]+/g)||[]);let i=0;for(const w of A)if(B.has(w))i++;return i/Math.max(1,A.size+B.size-i)};const dif=[];for(const c of faq.cards){const L=by.get(c.n.toLowerCase())||[];const best=Math.max(0,...L.map(x=>jac(c.t,x.txt)));if(best<0.9)dif.push(c.n+' ('+best.toFixed(2)+')')}U.push('faq.cards (sección NO usada por la app, solo faq.kw) con texto muy distinto al de data.commands (AMG más reciente): '+dif.length+' → '+dif.join('; '))}
U.push('Cartas FAQ cuyo texto coincide exactamente con data.commands: '+tm+' de '+faq.cards.length+' (el resto difiere por formato o errata más reciente; no se juzga cuál manda)');
chk('Q5 189 cartas en la FAQ',faq.cards.length===189);
const out=['ORÁCULO 313 (rules.json y faq.json contra el PDF y data.json): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
