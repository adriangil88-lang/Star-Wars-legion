// ORÁCULO 494: KEYWORDS DE LAS CARTAS DE MANDO — texto de la carta (extracción independiente) ⇔ tabla del motor (cardcmd.js SPEC y similares).
//  K1 toda keyword con X que el texto concede («gains Demoralize 2», «gains the Charge keyword»…) aparece en alguna tabla kw:[...] de la carta en cardcmd.js/cardfx.js/state.js;
//  K2 toda keyword que la tabla SPEC concede a una carta está en su texto (no se concede de más).
global.window=global;const R0=require('path').join(__dirname,'../../'),fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%13===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json');
const src=fs.readFileSync(R0+'js/cardcmd.js','utf8');
const a=src.indexOf('const SPEC={');let depth=0,i=a+'const SPEC='.length,end=-1;for(;i<src.length;i++){const c=src[i];if(c==='{')depth++;else if(c==='}'){depth--;if(depth===0){end=i;break}}}
const SPEC=eval('('+src.slice(a+'const SPEC='.length,end+1)+')');
const walk=(o,f)=>{if(Array.isArray(o))o.forEach(x=>walk(x,f));else if(o&&typeof o==='object'){for(const k in o){if(k==='kw'&&Array.isArray(o[k]))o[k].forEach(f);else walk(o[k],f)}}};
const KWRE=/^(Demoralize|Inspire|Guardian|Sharpshooter|Pierce|Precise|Agile|Tactical|Reliable|Scout|Defend|Target|Cover|Armor|Compel|Charge|Steady|Duelist|Deflect|Dauntless|Disengage|Impervious|Sentinel|Marksman|Jedi Hunter|Gunslinger|Bounty|Outmaneuver|Disciplined|Nimble|Relentless|Low Profile|Uncanny Luck|Infiltrate|Incognito|Exemplar|Cunning|Arsenal|Immune|Indomitable|Danger Sense|Enrage|Quick Thinking|Reposition|Full Pivot|Barrage|Unhindered|Scale|Expert Climber|Unconcerned|Block|Spur|Ruthless|Impact|Blast|Critical|Suppressive|Lethal|Ram|Spray|Pierce|Cumbersome|High Velocity|Immobilize|Seismic|Ion|Overrun|Versatile|Detonate|Jump|Stationary|Coordinate|Direct|Retinue|Teamwork|Self-Preservation|Tough|Disciplined|Entourage|Independent|Standby|Mercenary)\b/;
const NAMES=KWRE.source.replace(/^\^\(/,'').replace(/\)\\b$/,'').split('|');
const norm=x=>x.toLowerCase().replace(/\s+/g,' ').trim();
const ex=t=>{const o=new Set();for(const sent of String(t||'').split(/(?<=\.)\s+/)){const m=/\bgains?\b(.*)$/i.exec(sent);if(!m)continue;const seg=m[1].replace(/\bweapons gain\b.*$/i,m2=>m2); for(const nme of NAMES){const re=new RegExp('\\b'+nme.replace(/ /g,'\\s+')+'(?:\\s+(\\d))?(?::\\s*([A-Za-z ]+?))?(?=[,.]|\\s+(?:this|until|and|for|keyword)|$)','i');const mm=re.exec(seg);if(mm&&!/ token/i.test(seg.slice(mm.index+mm[0].length,mm.index+mm[0].length+8)))o.add(norm(nme+(mm[1]?' '+mm[1]:'')))}}return o};
const SRCALL=fs.readdirSync(R0+'js').filter(f=>/\.js$/.test(f)&&!/test|bundle|^ui|^board|^cards\.js|^docs/.test(f)).map(f=>fs.readFileSync(R0+'js/'+f,'utf8').replace(/\\'/g,"'")).join('\n');
const windowHas=(name,x)=>{const nm=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const re=new RegExp("['\"`]"+nm+"['\"`]",'g');let m;const xl=x.toLowerCase();while((m=re.exec(SRCALL))){const w=SRCALL.slice(m.index,m.index+500).toLowerCase();if(w.includes(xl))return true}return false};
const tabs=fs.readdirSync(R0+'js').filter(f=>/\.js$/.test(f)&&!/test/.test(f)).map(f=>fs.readFileSync(R0+'js/'+f,'utf8')).join('\n');
// Concesiones implementadas con código propio (fuera de tablas kw:[]), verificadas leyendo el motor: cardcmd.js evasiveOrder (Outmaneuver), actStart2 (Marksman), línea ~441 (We Do What We Do), CHGC/permPlay (Detonate 2), cardfx ventress, smsRefresh (Deflect), idmPick (Tactical 1), unityPick (Mercenary)
const CUSTOM={'Evasive Action':['outmaneuver'],'A Simple Man':['marksman'],'We Do What We Do':['tactical 1','reliable 1','precise 1','inspire 1','suppressive'],'Explosions!':['detonate 2'],'Size Matters Sometimes':['deflect'],'Yes, My Master':['bounty','demoralize 1','outmaneuver'],"I'll Do it Myself!":['tactical 1'],'Unity Wins Wars':['mercenary']};
let nc=0,withTxt=0,kwN=0;const detail=[];
for(const c of D.commands){if(!c.name||c.retired)continue;nc++;const tx=ex(c.txt);const tab=new Set();const sp=SPEC[c.name];if(sp)walk(sp,x=>tab.add(norm(x.replace(/ \((?:free )?action\)$/,''))));
 if(tx.size){withTxt++;for(const x of tx){kwN++;const inTab=tab.has(x)||[...tab].some(y=>y.split(':')[0]===x.split(':')[0]);
   const anywhere=tabs.includes(x);const inEng=inTab||windowHas(c.name,x)||(CUSTOM[c.name]||[]).includes(x);chk('«'+c.name+'» concede «'+x+'»: el motor lo concede junto al nombre de la carta (tabla de efectos)',inEng);if(!inEng)detail.push(c.name+' → «'+x+'»'+(anywhere?' (nombre presente en otro lugar del motor)':' (NO aparece en el motor)'))}}
 for(const x of tab){chk('«'+c.name+'» SPEC concede «'+x+'»: figura en el texto de la carta',tx.has(x)||norm(String(c.txt||'')).includes(x.split(/[ :(]/)[0]))}}
// R1 comportamiento: al revelarse la carta, la unidad nombrada gana las keywords del texto «gains X this Round»
{const E=require(R0+'js/state.js'),CC=require(R0+'js/cardcmd.js'),At=require(R0+'js/attack.js');const fu=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);const RT=fu('Rebel Troopers');
 for(const [card,unit,kw,fac] of [['This Is Where the Fun Begins','Anakin Skywalker','Jump 2','Republic'],['General Skywalker','Anakin Skywalker','Inspire 2','Republic']]){const ci=D.commands.findIndex(c=>c.name===card),ui=fu(unit);if(ci<0||ui<0)continue;
  const S=E.newGame(D,[{faction:fac,units:[{id:ui}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],5);S.pend=[];S.players[0].units.concat(S.players[1].units).forEach(id=>S.units[id].deployed=true);S.players[0].played=ci;S.players[1].played=null;
  const uid=S.players[0].units[0];const before=At.ukw(D,S.units[uid]).includes(kw);const ev=[];try{CC.onReveal(D,S,{rnd:()=>0.5},ev)}catch(e){ev.push({err:String(e)})}
  chk('R1 «'+card+'»: al revelarse, '+unit+' gana '+kw+' (antes '+before+')',!before&&At.ukw(D,S.units[uid]).includes(kw))}}
chk('cobertura ('+nc+' cartas, '+withTxt+' con keywords concedidas por texto, '+kwN+' keywords)',nc>=100&&withTxt>=15);
console.log('ORÁCULO 494 (keywords de cartas de mando) : '+N+' comprobaciones, '+nc+' cartas, '+kwN+' keywords concedidas por texto');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
if(process.env.LIST)detail.forEach(x=>console.log('  · '+x));
console.log('UNVERIFIED: keywords concedidas por mecanismos fuera de SPEC (PERM_PLAY, dyn, tablas de state.js) pueden aparecer como violación K1 aunque estén implementadas: ver LIST');
