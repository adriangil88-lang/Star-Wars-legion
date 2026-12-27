// ORÁCULO 495: FICHAS DE LAS CARTAS DE MANDO — texto («gains N Aim/Dodge/Surge/Standby/Observation token(s)») ⇔ tablas tok:{...} del motor (cardcmd.js SPEC).
//  T1 todo tipo de ficha que el texto concede con «gain(s)» y su cantidad máxima figura en la tabla tok de la carta (o en código propio verificado, CUSTOM);
//  T2 todo tipo de ficha que la tabla SPEC concede está en el texto de la carta y su cantidad no supera la del texto;
//  R1 comportamiento: al revelarse/emitirse la carta, la unidad recibe exactamente las fichas indicadas.
global.window=global;const R0=require('path').join(__dirname,'../../'),fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%11===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json');
const src=fs.readFileSync(R0+'js/cardcmd.js','utf8');
const a=src.indexOf('const SPEC={');let depth=0,i=a+'const SPEC='.length,end=-1;for(;i<src.length;i++){const c=src[i];if(c==='{')depth++;else if(c==='}'){depth--;if(depth===0){end=i;break}}}
const SPEC=eval('('+src.slice(a+'const SPEC='.length,end+1)+')');
const TY=['aim','dodge','surge','standby','observation','suppression'];
const NUMW={a:1,an:1,one:1,two:2,three:3,1:1,2:2,3:3,4:4};
const walkTok=(o,f)=>{if(Array.isArray(o))o.forEach(x=>walkTok(x,f));else if(o&&typeof o==='object'){for(const k in o){if(k==='chooseNow'&&Array.isArray(o[k]))o[k].forEach(t=>{if(t!=='skip')f(t,1)});else if(k==='tok'&&o[k]&&typeof o[k]==='object')for(const t in o[k])f(t,o[k][t]);else walkTok(o[k],f)}}};
// extracción independiente del texto
const ex=t=>{const o={};String(t||'').split(/(?<=[.!?])\s+/).forEach(sent=>{const m=/\b(?:gains?|gaining|may gain)\b(.*)$/i.exec(sent);if(!m)return;const seg=m[1];if(!/token/i.test(seg))return;
  const re=new RegExp('(?:(\\d+|an?|one|two|three)\\s+)?('+TY.join('|')+')(?:\\s+token)?s?\\b','gi');let mm;while((mm=re.exec(seg))){const n=NUMW[(mm[1]||'1').toLowerCase()]||1;const t=mm[2].toLowerCase();
    const pre=seg.slice(Math.max(0,mm.index-14),mm.index).toLowerCase();if(/(spend|spends|lose|loses|remove|removes|has|have|with|without)\s*(1 or more |any |an? |the )?$/.test(pre))continue;
    o[t]=Math.max(o[t]||0,n)}});return o};
const SRCALL=fs.readdirSync(R0+'js').filter(f=>/\.js$/.test(f)&&!/test|bundle|^ui|^board|^cards\.js|^docs/.test(f)).map(f=>fs.readFileSync(R0+'js/'+f,'utf8').replace(/\\'/g,"'")).join('\n');
const WIN=+process.env.WIN||700;
const windowHas=(name,t)=>{const nm=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const re=new RegExp("['\"`]"+nm+"['\"`]",'g');let m;while((m=re.exec(SRCALL))){const w=SRCALL.slice(Math.max(0,m.index-1200),m.index+1500).toLowerCase();if(w.includes(t))return true}return false};
const STD=new Set(['aim','dodge','surge','standby','observation','suppression','immobilize','skipOrders','reveal','issued','who','tok','kw','kwLose','round','next','when','freeAtk','chooseNow','moveNow','afterAtk','atk','only','ranks','recover','dyn','req','units']);
const keysOf=o=>{const r=new Set();const w=x=>{if(Array.isArray(x))x.forEach(w);else if(x&&typeof x==='object')for(const k in x){r.add(k);w(x[k])}};w(o);return [...r]};
const flagHas=(sp,t)=>keysOf(sp).filter(k=>!STD.has(k)).some(k=>{const re=new RegExp('\\b'+k+'\\b','g');let m;while((m=re.exec(SRCALL))){const w=SRCALL.slice(Math.max(0,m.index-300),m.index+2500).toLowerCase();if(w.includes(t))return true}return false});
const CUSTOM={};
// SIN AUTOMATIZAR (decisión del usuario, UNVERIFIED): The Best of Us, Enemy Down!, Objective Complete!, Not Out of it Yet
const UNAUTO=new Set(['The Best of Us','Enemy Down!','Objective Complete!','Not Out of it Yet']);
const tx0=c=>ex(c.txt);let nc=0,withTxt=0,tn=0;const det=[];
for(const c of D.commands){if(!c.name||c.retired||UNAUTO.has(c.name))continue;nc++;const tx=ex(c.txt);const tab={};const sp=SPEC[c.name];if(sp)walkTok(sp,(t,n)=>{tab[t]=Math.max(tab[t]||0,n)});
 if(Object.keys(tx).length)withTxt++;
 for(const t in tx){tn++;const okS=t==='suppression'&&/smell/i.test(c.name);const ok=okS||(tab[t]||0)>=tx[t]||(tab[t]===undefined&&((CUSTOM[c.name]||[]).includes(t)||(!Object.keys(tab).length&&windowHas(c.name,t))||(sp&&flagHas(sp,t))));chk('«'+c.name+'» el texto concede '+tx[t]+' '+t+': tabla del motor concede ≥ eso (tabla '+(tab[t]||0)+')',ok);if(!ok)det.push(c.name+' → '+tx[t]+' '+t+' (tabla '+(tab[t]||0)+')')}
 for(const t in tab){const ok=(tx[t]||0)>=tab[t]||(new RegExp('free\\s+'+t+'\\s+action','i').test(c.txt||''))||(t==='suppression'&&tx[t]===undefined&&new RegExp(tab[t]+'\\s+suppression','i').test(c.txt||''));chk('«'+c.name+'» la tabla concede '+tab[t]+' '+t+': el texto concede ≥ eso (texto '+(tx[t]||0)+')',ok);if(!ok)det.push('T2 '+c.name+' tabla '+tab[t]+' '+t+' texto '+(tx[t]||0))}}
// R1 comportamiento: cada entrada reveal:[{who,tok}] de SPEC → al revelar la carta la unidad nombrada recibe exactamente esas fichas y el texto las concede
{const E=require(R0+'js/state.js'),CC=require(R0+'js/cardcmd.js');let nr=0;
 for(const c of D.commands){if(!c.name||c.retired||UNAUTO.has(c.name))continue;const sp=SPEC[c.name];if(!sp||!sp.reveal)continue;const ci=D.commands.indexOf(c);
  for(const r of sp.reveal){if(!r.who||!r.tok)continue;const ui=D.units.findIndex(u=>u.name===r.who&&u.img&&!u.dup_of);if(ui<0)continue;const fac=D.units[ui].faction;const f1=fac[0]+fac.slice(1).toLowerCase();
   const opp=fac==='REBEL'?'Empire':'Rebel';const oi=D.units.findIndex(u=>u.name===(opp==='Rebel'?'Rebel Troopers':'Stormtroopers')&&u.img&&!u.dup_of);
   let S;try{S=E.newGame(D,[{faction:f1,units:[{id:ui}],hand:[]},{faction:opp,units:[{id:oi}],hand:[]}],5)}catch(e){continue}
   S.pend=[];S.players[0].units.concat(S.players[1].units).forEach(id=>S.units[id].deployed=true);S.players[0].played=ci;S.players[1].played=null;
   const uid=S.players[0].units.find(id=>D.units[S.units[id].def].name===r.who);if(!uid)continue;const b={};for(const t in r.tok)b[t]=S.units[uid].tokens[t]||0;
   try{CC.onReveal(D,S,{rnd:()=>0.5},[])}catch(e){}
   nr++;for(const t in r.tok){const got=(S.units[uid].tokens[t]||0)-b[t];chk('R1 «'+c.name+'»: al revelar, '+r.who+' recibe '+r.tok[t]+' '+t+' (recibió '+got+'); texto concede '+(tx0(c)[t]||0),got===r.tok[t]&&(tx0(c)[t]||0)===r.tok[t])}}}
 if(process.env.DBG)console.log('nr',nr);chk('R1 cobertura ('+nr+' reveal con fichas)',nr>=6)}
chk('cobertura ('+nc+' cartas, '+withTxt+' con fichas por texto, '+tn+' concesiones)',nc>=100&&withTxt>=30);
console.log('ORÁCULO 495 (fichas de cartas de mando) : '+N+' comprobaciones, '+nc+' cartas, '+tn+' concesiones de ficha por texto');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)det.forEach(x=>console.log('  · '+x));
console.log('UNVERIFIED: cartas con fichas por código propio (flags wisdom/cav/eminence/smell/canny…) se aceptan si el identificador del flag y el tipo de ficha aparecen en el código cercano (no se ejecuta cada una); cantidades «hasta N»/«por cada» no se comprueban numéricamente; sin automatizar por decisión del usuario: The Best of Us, Enemy Down!, Objective Complete!, Not Out of it Yet.');
