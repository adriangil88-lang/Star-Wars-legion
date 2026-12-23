// ORÁCULO 49 — Cartas de unidad de los PDF de facciones 2026 (DOC61_*Cards.pdf) y unidades con título de las Battle Forces.
// (1) imagen de 12 unidades clave idéntica a la carta del PDF; (2) contenido OCR (kw/armas/nombre) de esas 12; (3) Prototype Tank Droid
// (Experimental Droids) con la carta nueva transcrita; (4) todo «Nombre (Título)» de DOC61_BattleForces existe en data.json con carta propia.
const fs=require('fs'),cp=require('child_process');const R=__dirname+'/../..';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R+'/data/data.json','utf8'));
const OCR=JSON.parse(fs.readFileSync(process.env.OCR||__dirname+'/cards_ocr49.json','utf8'));
const BF=fs.readFileSync(process.env.TXT||__dirname+'/battleforces_rules.txt','utf8');
const V=[],U=[];let n=0;const ok=(c,m)=>{n++;if(!c)V.push(m)};
const sq=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{const d=[];for(let i=0;i<=a.length;i++)d[i]=[i];for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
const fz=(h,nd,t=0.2)=>{const H=sq(h),N=sq(nd);if(N.length<3)return true;const tol=Math.floor(N.length*t);for(let i=0;i<H.length;i++)for(const L of [N.length-1,N.length,N.length+1])if(L>0&&i+L<=H.length&&lev(H.substr(i,L),N)<=tol)return true;return false};
// (1) imágenes
const r=cp.spawnSync('python3',[__dirname+'/corr49.py'],{env:process.env,maxBuffer:1<<26,timeout:300000});let C={};try{C=JSON.parse(r.stdout.toString())}catch(e){V.push('corr49.py falló: '+r.stderr.toString().slice(-200))}
ok(Object.keys(C).length===12,'se esperaban 12 comparaciones de imagen y hay '+Object.keys(C).length);
for(const i in C)ok(C[i]>=0.995,'unidad #'+i+' '+D.units[+i].name+' / '+D.units[+i].title+': la imagen no es la carta del PDF 2026 (corr '+C[i].toFixed(3)+')');
// (2) contenido OCR
const KWEXC={197:['Jump 3 (free action)','Repair 1: Capacity 1 (free action)'],184:[]};const WEXC={197:['Spears'],184:['Heavy Blasters']};
for(const [i,o] of Object.entries(OCR)){const u=D.units[+i],who='#'+i+' '+u.name+' / '+u.title;
 ok(fz(o.t,u.name),who+': OCR no encuentra el nombre');ok(!u.title||fz(o.t,u.title),who+': OCR no encuentra el título');
 for(const k of u.kw){const b=k.replace(/\s*\(action\)|\s*\(free action\)/,'').replace(/ \d+( icons?)?$/,'').replace(/^Mercenary.*/,'');if(!b)continue;
  if((KWEXC[i]||[]).includes(k)){U.push(who+': «'+k+'» lleva icono de acción delante y el OCR no lo lee; verificado a ojo');ok(true,'');continue}
  ok(fz(o.t,b.replace(/^[A-Za-z ]+: /,'')),who+': OCR no encuentra la palabra clave «'+k+'»')}
 for(const w of u.weapons){if((WEXC[i]||[]).includes(w.n)){ok(true,'');U.push(who+': arma «'+w.n+'» verificada a ojo');continue}ok(fz(o.t,w.n),who+': OCR no encuentra el arma «'+w.n+'»')}}
// (3) Prototype Tank Droid (carta nueva transcrita)
{const u=D.units[184],b=D.units[172];const kw=['Armor 5','Arsenal 3','Direct: Trooper Unit','Programmed','Reposition','Special Issue: Experimental Droids','Weak Point 1: Sides'];
 ok(u.name==='Persuader-Class Tank Droid'&&u.title==='Prototype Tank Droid','#184: nombre/título');ok(u.dup_of==null,'#184: no puede ser copia de #172 (tiene carta propia con reglas distintas)');
 ok(JSON.stringify([...u.kw].sort())===JSON.stringify([...kw].sort()),'#184: palabras clave '+JSON.stringify(u.kw));
 ok(u.w===11&&u.res===7&&u.defense==='white'&&u.surge_def==='block'&&!u.atk_surge&&u.nmini===1&&u.type==='Ground Vehicle'&&u.rank==='Heavy','#184: estadísticas (11 heridas, resistencia 7, defensa blanca+bloqueo, sin surge de ataque)');
 const w=u.weapons;ok(w.length===2&&w[0].n==='Heavy Blasters'&&w[0].rng==='1-4'&&JSON.stringify(w[0].dice)==='{"red":1,"white":2,"black":2}'&&JSON.stringify([...w[0].kw].sort())==='["Critical 1","Fixed: Front"]','#184: Heavy Blasters');
 ok(w[1]&&w[1].n==='Prototype Ion Cannons'&&w[1].rng==='1-2'&&JSON.stringify(w[1].dice)==='{"red":1,"black":1}'&&JSON.stringify([...w[1].kw].sort())==='["Fixed: Front","Impact 1","Ion 1"]','#184: Prototype Ion Cannons');
 ok(JSON.stringify(u.weapons)!==JSON.stringify(b.weapons)&&u.kw.includes('Arsenal 3')&&!u.kw.includes('Transport'),'#184: no debe heredar las reglas de la carta antigua (Arsenal 2, Transport, Ion Cannons)')}
// #197 Geonosian Engineers (carta vista): dados y surge
{const u=D.units[197];ok(u.w===1&&u.courage===1&&u.defense==='white'&&u.surge_def==='block'&&u.atk_surge==='hit'&&u.nmini===4,'#197: estadísticas');ok(JSON.stringify(u.weapons.map(w=>[w.n,w.rng,w.dice]))===JSON.stringify([['Spears','melee',{white:1}],['Sonic Blasters','1-2',{black:1}]]),'#197: armas')}
// (4) «Nombre (Título)» de las Battle Forces
const pairs=[...new Set([...BF.matchAll(/([A-Z][A-Za-z0-9'’.&-]*(?:[ -][A-Za-z0-9'’.&-]+){0,3}) \(([A-Z][A-Za-z0-9'’ ,.&-]+)\)/g)].map(m=>[m[1].trim(),m[2].trim()]))].filter(([a,b])=>!/^(Asset|required|Strike|CONT)/.test(b)&&!/required/.test(b));
const NAMEFIX=s=>s.replace(/^.*?(ARC Troopers|Gar Saxon|General Grievous|Geonosian Warriors|IG-100 MagnaGuard|Mandalorian Warriors|Maul|Persuader-class Tank Droid|Stormtrooper Riot Squad|Wookiee Warriors|Sabine Wren|Super Tactical Command Droid)$/,'$1');
let checked=0;
for(let [a,b] of pairs){a=NAMEFIX(a);if(!/ARC Troopers|Gar Saxon|Grievous|Geonosian|MagnaGuard|Mandalorian Warriors|Maul|Persuader|Riot Squad|Wookiee Warriors|Sabine|Super Tactical/.test(a))continue;checked++;
 const c=D.units.filter(u=>!u.retired&&sq(u.name).includes(sq(a).slice(0,10))&&u.title&&(sq(u.title).includes(sq(b).replace('wheelbikewarlord','wheel').slice(0,8))||sq(b).includes(sq(u.title).slice(0,8))));
 ok(c.length>0,'Battle Force: «'+a+' ('+b+')» no existe en data.json');
 for(const u of c)ok(u.dup_of==null||D.units[u.dup_of].img!==u.img||false,'«'+a+' ('+b+')» #'+u.id+' es copia con la imagen de otra carta (#'+u.dup_of+')')}
ok(checked>=14,'pares Nombre (Título) comprobados: '+checked);
U.push('Mandalorian Warriors (Fire Support), Stormtrooper Riot Squad (Trench Busters), Wookiee Warriors (Fearsome Guardians / Treetop Defenders), Super Tactical Command Droid (Command and Control): su carta no está en los PDF 2026 del repositorio; imagen de otra fuente');
U.push('Anakin (The Chosen One), General Veers y Imperial Dark Troopers: el PDF 2026 trae ilustración nueva con idéntico texto; el proyecto conserva la ilustración anterior (mismo contenido, sin efecto en reglas)');
U.push('puntos impresos en las caras de arte de los PDF: difieren de la tabla de puntos vigente (Errata 12.01.2026, verificada por el oráculo 27); no se usan como fuente');
console.log('ORÁCULO 49 (cartas de unidad de los PDF 2026 y Battle Forces con título): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,60).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
