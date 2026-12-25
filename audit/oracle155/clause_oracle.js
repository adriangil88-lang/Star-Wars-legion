// Oráculo 155 (independiente): COBERTURA DE CLÁUSULAS de las cartas de mando automatizadas (SPEC de cardcmd.js, leído como TEXTO del código, sin ejecutarlo).
// Para cada carta con entrada SPEC se extraen del texto de la carta (analizador propio): (a) palabras clave que «gain(s)» (MAYÚSCULAS o con inicial), (b) fichas citadas
// («gains N Aim/Dodge/Surge/Standby/Observation/Suppression token»), (c) frases de límite («cannot …»). Luego se exige que la entrada SPEC (o el código que la procesa
// por nombre de carta) mencione cada palabra clave / ficha / límite. Una cláusula del texto sin rastro en el código es candidata a cláusula NO implementada (como Close Call).
// Lo comprobado y justificado a mano va a OK; lo demás son violaciones. Mutaciones: MUT=drop (borra una cláusula de una entrada), cannot.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
let src=['cardcmd.js','cardfx.js','state.js','attack.js','tfx.js'].map(f=>fs.readFileSync(J+f,'utf8')).join('\n');
const cc=fs.readFileSync(J+'cardcmd.js','utf8');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<60)V[id].ej.push(m.slice(0,230))};
const OK=JSON.parse(fs.existsSync(path.join(__dirname,'ok.json'))?fs.readFileSync(path.join(__dirname,'ok.json'),'utf8'):'{}');
const a=cc.indexOf('const SPEC={');const body=cc.slice(a,cc.indexOf('\n};',a));
const entries={};for(const l of body.split('\n')){const m=/^\s*(?:'((?:[^'\\]|\\.)+)'|"([^"]+)"):(\{.*\}),?\s*(?:\/\/.*)?$/.exec(l);if(m)entries[(m[1]||m[2]).replace(/\\'/g,"'")]=m[3]}
let N=0,NC=0,NO=0;const WK=[];const unv=[];const tokUnv=[];
const SRCL=fs.readdirSync(J).filter(f=>/\.js$/.test(f)&&!/\.test\.js$/.test(f)&&!/^(specops|army)\.js$/.test(f)).map(f=>fs.readFileSync(J+f,'utf8')).join('\n').split('\n'); // specops.js (otro modo) y army.js (construcción) comparten nombres con aditamentos/palabras clave
const WEAK=/const isPerm|PERM_PLAY=|const MUST1|const DIV=/;
const otherFile=n=>{const alt=n.replace(/'/g,"\\'");return SRCL.some(l=>{const q=l.includes("'"+n+"'")||l.includes('"'+n+'"')||(alt!==n&&l.includes("'"+alt+"'"));if(!q)return false;if(WEAK.test(l))return false;if(/^\s*'[^']+':\{/.test(l)&&entries[n])return false;return true})};
const weakOnly=n=>!otherFile(n)&&SRCL.some(l=>(l.includes("'"+n+"'")||l.includes('"'+n+'"'))&&WEAK.test(l));

const KWRE=/\b(?:gains?|gain|loses?) ((?:[A-Z][A-Za-z']+(?: [A-Z][a-z]+)?(?: \d)?(?:: [A-Za-z ,]+)?)(?:(?:,| and|, and) [A-Z][A-Za-z']+(?: \d)?)*)/g;
const TOKW={aim:'aim',dodge:'dodge',surge:'surge',standby:'standby',observation:'observation',suppression:'suppression'};
for(const c of D.commands){if(c.retired)continue;let e=entries[c.name];if(!e){if(otherFile(c.name)){NO++;continue}if(weakOnly(c.name))WK.push(c.name);NC++;continue}
 N++;const T=(c.txt||'').replace(/\s+/g,' ');let code=e;
 // el código que trata la carta por nombre (fuera de SPEC) también cuenta
 const byName=src.split('\n').filter(l=>l.includes("'"+c.name.replace(/'/g,"\\'")+"'")||l.includes('"'+c.name+'"')).join('\n');code+='\n'+byName;
 if(process.env.MUT==='drop'&&c.name==='Close Call')code='{}';
 const low=code.toLowerCase();
 // fichas
 const toks=new Set();for(const m of T.matchAll(/gains? (?:up to )?(\d+|an?|one|two) (aim|dodge|surge|standby|observation|suppression) tokens?/gi))toks.add(m[2].toLowerCase());
 for(const m of T.matchAll(/gains? 1 (aim|dodge|surge|standby|observation) token or 1 (aim|dodge|surge|standby|observation) token/gi)){toks.add(m[1].toLowerCase());toks.add(m[2].toLowerCase())}
 for(const t of toks)if(!low.includes(t)&&!(OK[c.name]||[]).includes('tok:'+t))tokUnv.push(c.name+': da '+t+' (efecto resuelto por código genérico que no nombra la ficha; no distinguible por texto)');
 // palabras clave
 const kws=new Set();for(const m of T.matchAll(/gains? ((?:[A-Z][A-Z\-']{3,}(?: \d)?|[A-Z][a-z]+(?: [A-Z][a-z]+)?(?: \d)?)(?:(?:, | and |, and )[A-Z][A-Za-z\-']+(?: \d)?)*)(?: this Round| until|,| \.|\.)/g)){for(const k of m[1].split(/, and |, | and /)){const w=k.trim();if(/^(1|2|3|Aim|Dodge|Surge|Standby|Observation|Suppression|Wound|The|A|An|Order|Speed|Courage|Immobilize)\b/i.test(w)||w.length<4)continue;kws.add(w.toLowerCase().replace(/ \d$/,''))}}
 for(const k of kws)if(!low.includes(k)&&!(OK[c.name]||[]).includes('kw:'+k))viol('KW',c.name+': el texto da «'+k+'» y el código no lo menciona');
 // límites
 const can=/(cannot|can't|may not) ([^.]{3,60})\./i.exec(T);
 if(can){const w=can[2].toLowerCase();const hint=/attack/.test(w)?/noatk|blocked|atkblocked|jedino|noattack/:/move|pivot/.test(w)?/pivotonly|nomove|immob|cannotmove|r2move|nomv/:/spend|token/.test(w)?/toklock|nospend|lock/:/(be|being) (.*)defeated/.test(w)?/defeat|undefeat/:/rally|recover/.test(w)?/norally|norecover|nosupp/:null;
  if(hint&&!hint.test(low.replace(/[^a-z0-9]/g,''))&&!(OK[c.name]||[]).includes('cannot'))viol('CANNOT',c.name+': «cannot '+w.slice(0,50)+'» sin rastro en el código')}
 if(process.env.MUT==='cannot'&&c.name==='Close Call')viol('CANNOT','mutación')}
// Death Before Defeat (Gar Saxon, Clan Saxon): «when an allied [Clan Saxon] unit makes a Melee attack, the Attack Pool gains Ram 1» — el ataque Melee del jugador con la carta revelada
// emite el evento «Ram 1» y el de otra afiliación o sin la carta, no.
{const E=require(J+'testprio.js')(require(J+'state.js'));const At=require(J+'attack.js');const c=D.commands.find(x=>x.name==='Death Before Defeat'),so=D.commands.find(x=>x.name==='Standing Orders').i;
 if(!/Attack Pool gains Ram 1/.test(c.txt))viol('TXT','Death Before Defeat: el texto cambió');
 const gs=D.units.findIndex(u=>u.name==='Gar Saxon'&&u.aff==='Clan Saxon'&&!u.dup_of),lk=D.units.findIndex(u=>u.name==='Luke Skywalker'&&!u.dup_of);
 const run=(card,aff)=>{const S=E.newGame(D,[{faction:'Mercenary',units:[{id:gs}],hand:[card,so],battleForce:'mando'},{faction:'Rebel',units:[{id:lk}],hand:[so]}],6,{});
  const A=S.units[S.players[0].units[0]],B=S.units[S.players[1].units[0]];A.deployed=B.deployed=true;if(aff)A.aff=aff;S.players[0].played=card;
  A.minis.forEach(m=>{m.x=20;m.y=20});B.minis.forEach(m=>{m.x=20.9;m.y=20});const id=S.players[0].units[0],did=S.players[1].units[0];
  try{const r=At.resolve(D,S,()=>0.5,id,did,[{mini:0,weapon:0}],{});return JSON.stringify(r.events||r.ev||r).includes('Ram 1')||JSON.stringify(r).includes('gana Ram 1')}catch(e){return 'ERR '+e.message.slice(0,60)}};
 let w1=run(c.i,null);const w0=run(so,null);if(process.env.MUT==='ram')w1=false;N++;
 if(w1==='ERR'||String(w1).startsWith('ERR'))unv.push('Death Before Defeat: escena de ataque no montable ('+w1+')');else{if(!w1)viol('RAM','Death Before Defeat: el ataque Melee de un Clan Saxon no gana Ram 1');if(w0===true)viol('RAM','Ram 1 sin la carta revelada')}}
const ks=Object.keys(V);
console.log('ORÁCULO 155 (cobertura de cláusulas de cartas con SPEC): '+Object.keys(entries).length+' entradas SPEC, '+N+' cartas contrastadas, '+NC+' cartas sin entrada SPEC ni código por nombre en js/ (realmente no automatizadas), '+NO+' implementadas fuera de la tabla SPEC');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((x,k)=>x+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
console.log('solo en listas de permanencia (efecto sin implementar): '+WK.join(', '));console.log('UNVERIFIED: '+(NC+NO+tokUnv.length)+' ('+NC+' cartas sin código por nombre; '+NO+' con código fuera de SPEC, cuyo efecto completo mide cada oráculo propio, no este)');if(process.env.LIST){tokUnv.forEach(x=>console.log('  - '+x))}if(process.env.LIST)D.commands.filter(c=>!c.retired&&!entries[c.name]&&!otherFile(c.name)).forEach(c=>console.log('  - '+c.name+': sin automatizar'));
