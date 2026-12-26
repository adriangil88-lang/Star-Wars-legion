// Oráculo 301: coherencia cruzada de data/specops.json, specops_index.json, imágenes img/specops, specops.html y datos de IA.
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%11===0)ok=!ok;if(!ok)V.push(m)}
const J=f=>JSON.parse(fs.readFileSync(R+f,'utf8'));
const sw0=fs.readFileSync(R+'sw.js','utf8');const S=J('data/specops.json'),IX=J('specops_index.json');
chk('A1 board 36x36',S.board.length===2&&S.board[0]===36&&S.board[1]===36);chk('A2 4 rondas',S.rounds===4);chk('A3 rango 6 pulgadas',S.rangeInch===6);
chk('A4 4 misiones',S.missions.length===4&&new Set(S.missions).size===4);
chk('A5 clima con 5 claves',['dice','crit','hit','surge','blank'].every(k=>typeof S.weather[k]==='string'&&S.weather[k].length>2));
// índice vs images
chk('B1 specops_index.json = images',JSON.stringify(IX)===JSON.stringify(S.images));
const kinds={};for(const x of IX){kinds[x.kind]=(kinds[x.kind]||0)+1;chk('B2 existe '+x.f,fs.existsSync(R+x.f));chk('B3 kind válido '+x.f,['unit','loadout','cmd'].includes(x.kind));const ex={unit:[1048,738],loadout:[488,740],cmd:[738,1048]}[x.kind];chk('B4 tamaño del índice ≈ '+ex+' '+x.f,Array.isArray(x.size)&&Math.abs(x.size[0]-ex[0])<=2&&Math.abs(x.size[1]-ex[1])<=2)}
chk('B5 85 unit, 60 loadout, 40 cmd',kinds.unit===85&&kinds.loadout===60&&kinds.cmd===40);
chk('B6 sin imágenes repetidas en el índice',new Set(IX.map(x=>x.f)).size===IX.length);
const onDisk=fs.readdirSync(R+'img/specops');chk('B7 todas las imágenes del disco están en el índice',onDisk.every(f=>IX.some(x=>x.f==='img/specops/'+f)));
let real_sz={};try{real_sz=JSON.parse(require('child_process').execFileSync('python3',['-I','-c',"import json,sys\nfrom PIL import Image\nprint(json.dumps({f:Image.open(f).size for f in sys.argv[1:]}))",...IX.map(x=>R+x.f)],{maxBuffer:1<<24}).toString())}catch(e){U.push('PIL no disponible: tamaños reales no comprobados')}
for(const x of IX){const r=real_sz[R+x.f];if(r)chk('B8 tamaño real = índice '+x.f,r[0]===x.size[0]&&r[1]===x.size[1])}
// escuadras
const sq=S.squads;chk('C1 10 escuadras ids 0..9',sq.length===10&&sq.every((s,i)=>s.id===i));
for(const s of sq){chk('C2 faccion válida '+s.name,['REBEL','EMPIRE','REPUBLIC','CIS','SEPARATIST','IMPERIAL','MERC','MERCENARY','GAR'].includes(s.faction)||/^[A-Z]+$/.test(s.faction));
 chk('C3 3 loadouts A/B '+s.name,s.loadouts.length===3&&s.loadouts.every(l=>l.A&&l.B));chk('C4 tiene unidades '+s.name,s.units.length>=3)}
// loadouts
const LC=S.loadoutCards;chk('D1 60 loadout cards = 10×3×2',LC.length===60);
for(const c of LC){const s=sq[c.squad];chk('D2 squad existe '+c.title,!!s);if(!s)continue;chk('D3 nombre de escuadra coincide '+c.title,c.name===s.name);
 chk('D4 slot 1..3 y lado A/B '+c.title,[1,2,3].includes(c.slot)&&['A','B'].includes(c.side));
 chk('D5 título = el de la escuadra '+c.title,s.loadouts[c.slot-1][c.side]===c.title);chk('D6 texto no vacío '+c.title,c.text.length>15);
 chk('D7 imagen loadout existe y es de kind loadout '+c.img,fs.existsSync(R+c.img)&&(IX.find(x=>x.f===c.img)||{}).kind==='loadout')}
for(const s of sq)for(let i=0;i<3;i++)for(const side of ['A','B'])chk('D8 hay carta para '+s.name+' '+(i+1)+side,LC.some(c=>c.squad===s.id&&c.slot===i+1&&c.side===side));
// mando
const CC=S.commandCards;chk('E1 40 cartas de mando',CC.length===40);
for(const c of CC){chk('E2 imagen de mando '+c.title,fs.existsSync(R+c.img)&&(IX.find(x=>x.f===c.img)||{}).kind==='cmd');chk('E3 pips 1..4 '+c.title,[1,2,3,4].includes(c.pips));chk('E4 texto '+c.title,c.text.length>10);
 if(c.squad!=null)chk('E5 squad válido '+c.title,!!sq[c.squad])}
chk('E6 2 cartas por escuadra',sq.every(s=>CC.filter(c=>c.squad===s.id).length===2));chk('E7 20 genéricas (squad null)',CC.filter(c=>c.squad==null).length===20);
// unidades
const UN=S.units,ids=Object.keys(UN);chk('F1 85 unidades c-000…',ids.length===85);
const names=new Set(sq.flatMap(s=>s.units.map(u=>u.replace(/^\d+x\s*/,'').toLowerCase())));
let real=0,dups=0;for(const id of ids){const u=UN[id];chk('F2a imagen existe '+id,(IX.find(x=>x.f==='img/specops/'+id+'.webp')||{}).kind==='unit');if(u.dup){dups++;chk('F2b duplicado apunta a unidad real '+id,!!UN[u.dup]&&!!UN[u.dup].name&&!UN[u.dup].dup);chk('F2c dup con icono de rango '+id,/^[1-6]$/.test(u.ic));continue}if(u.card){chk('F2d carta auxiliar con nota '+id,u.note.length>10);continue}real++;chk('F2 imagen de unidad '+id,(IX.find(x=>x.f==='img/specops/'+id+'.webp')||{}).kind==='unit');chk('F3 heridas>0 '+id,u.wounds>0&&u.wounds<=20);const imm=u.name==='Immobilized Vehicle';chk('F4 move 1..3 (vehículo inmovilizado: 0) '+id,imm?u.move===0:(u.move>=1&&u.move<=3));
 chk('F5 def blanca o roja (inmovilizado sin dado) '+id,imm?!u.def:['white','red'].includes(u.def));chk('F6 armas '+id,Array.isArray(u.weapons)&&u.weapons.length>=1);
 for(const w of u.weapons)chk('F7 dados válidos '+id+' '+w.name,w.dice.length>=1&&w.dice.every(d=>['red','black','white'].includes(d))&&(w.range==='melee'||(w.range>=1&&w.range<=30)))}
// IA
for(const f of ['data/specops_ai.json','data/specops_ai_vehicle.json']){const d=J(f);chk('G1 '+f+' tiene gens (número) e improvements (lista)',Number.isInteger(d.gens)&&d.gens>0&&Array.isArray(d.improvements));const walk=x=>{if(typeof x==='number')return Number.isFinite(x);if(Array.isArray(x))return x.every(walk);if(x&&typeof x==='object')return Object.values(x).every(walk);return true};chk('G2 '+f+' sin NaN/Infinity en pesos',walk(d))}
// toda ruta literal data/js/vendor citada por index.html/specops.html/js/*.js debe estar precacheada
const filesSw=new Set(JSON.parse(sw0.match(/const FILES=(\[[^\]]*\])/)[1]));const refs=new Set();for(const f of ['index.html','specops.html',...fs.readdirSync(R+'js').filter(x=>/\.js$/.test(x)&&!/test|selfplay|train\./.test(x)).map(x=>'js/'+x)])for(const m of fs.readFileSync(R+f,'utf8').matchAll(/['"]((?:data|js|vendor)\/[A-Za-z0-9_.\/-]+\.(?:json|js|mjs))['"]/g))refs.add(m[1]);
for(const r of refs)if(fs.existsSync(R+r)&&/fetch\(\s*['"]/.test('')===false&&(r.startsWith('data/')&&/specops_ai|data\.json|faq|kw_es|rules|specops\.json|ai_weights/.test(r)))chk('H5 recurso de datos usado por la app está precacheado '+r,filesSw.has(r));
// html
const H=fs.readFileSync(R+'specops.html','utf8'),sw=fs.readFileSync(R+'sw.js','utf8');
for(const m of H.matchAll(/(?:fetch\('|src=")((?:data|js)\/[^'"?]+)/g))chk('H1 recurso de specops.html existe '+m[1],fs.existsSync(R+m[1]));
chk('H2 specops.html en sw FILES',/"specops\.html"/.test(sw));chk('H3 specops.json en sw FILES',/"data\/specops\.json"/.test(sw));
for(const f of ['data/specops_ai.json','data/specops_ai_vehicle.json','data/specops_ai_codes.json','data/specops_ai_shields.json'])chk('H4 '+f+' en sw FILES',sw.includes('"'+f+'"'));
// nombres de unidades de escuadra vs unidades con carta
const cardNames=new Set(ids.map(i=>(UN[i].name+(UN[i].sub?' '+UN[i].sub:'')).toLowerCase()));let miss=[];
for(const s of sq)for(const u of s.units){const n=u.replace(/^\d+x\s*/,'').toLowerCase();const ok=[...cardNames].some(c=>c.includes(n.replace(/s$/,''))||n.includes(c)||n.split(/[ ,]+/).every(w=>[...cardNames].some(c=>c.includes(w.replace(/s$/,'')))));if(!ok)miss.push(s.name+': '+u)}
chk('F8 55 unidades reales + 29 duplicadas + 1 carta',real===55&&dups===29);chk('I1 cada unidad de escuadra tiene carta de unidad (coincidencia por nombre)',miss.length===0);miss.forEach(m=>U.push('Sin carta por nombre: '+m));
U.push('Coincidencia nombre escuadra↔carta es aproximada (texto libre del manual); correspondencia exacta unidad↔imagen se verifica en oráculos 290/ocr');
const out=['ORÁCULO 301 (Spec-Ops: datos cruzados): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,60).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u));console.log(out.join('\n'));
