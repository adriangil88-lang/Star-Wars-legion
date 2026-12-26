// ORÁCULO 387: composición legal de la Mano de Mando (p.18): 7 cartas = 2 de 1 pip + 2 de 2 + 2 de 3 + «Standing Orders» (4), sin duplicados; solo cartas no retiradas de la Facción del ejército (o Genéricas / multifacción),
// con su restricción impresa cumplida (unidad, Battle Force, «Mercenary Commander or Operative»). El pip a efectos de mano es el «treat this card as though it has N pips» (handPip) si existe.
// Modelo propio (sin handPool) comparado con AI.handPool y AI.validateHand sobre ejércitos aleatorios.
const J='../../js/';global.window=global;const fs=require('fs');
const D=JSON.parse(fs.readFileSync('../../data/data.json','utf8'));const AI=require(J+'ai.js');
const MUT=process.env.MUT==='a';const SEED=+(process.env.SEED||387);let seed=SEED;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=n=>Math.floor(rnd()*n);
let n=0,viol=0,k=0;const V=[];function chk(m,ok){n++;if(MUT&&(++k%9===0))ok=!ok;if(!ok){viol++;if(V.length<40)V.push(m)}}
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9&,]+/g,' ').replace(/\s+/g,' ').trim();
const BFN={'212th attack battalion':'212','501st legion':'501','blizzard force':'blizzard','bright tree village':'brighttree','echo base defenders':'echo','experimental droids':'expdroids','imperial remnant':'remnant','mandalorian clans':'mando','the ohnaka gang':'ohnaka','rapid interdiction force':'rrf','separatist invasion':'sepinv','shadow collective':'shadow','stormtrooper battalion':'stormbn','tempest force':'tempest','wookiee war grove':'wookiee','custom clone battalion':'custclone','224th armored division':'a224','irregulars':'irreg'};
const U=D.units.map((u,i)=>({i,u,nm:norm(u.name),tt:norm(u.title)}));
const find=t=>{t=norm(t);let r=U.filter(x=>x.nm===t);if(r.length)return r;const m=/^(.+?), (.+)$/.exec(t);const r2=m?U.filter(x=>x.nm===m[1]&&x.tt===m[2]):[];return r2.length?r2:U.filter(x=>x.tt===t)};
const isMerc=u=>u.faction==='MERCENARY'||(u.kw||[]).some(x=>/^Mercenary/.test(x));
// ¿cumple el ejército (defs, bf) la restricción impresa de la carta? null = restricción no modelada
function reqOk(c,defs,bf){const req=String(c.req||'').trim(),r=norm(req);if(!req||r==='generic'||/^(galactic )?(republic|empire)$|^rebel( alliance)?$|^separatist( alliance)?$|^mercenary$|^paragon$/.test(r))return true;
 if(BFN[r])return bf===BFN[r];
 if(/^mercenary commander or operative$/.test(r))return defs.some(i=>isMerc(D.units[i])&&['Commander','Operative'].includes(D.units[i].rank));
 const has=g=>g.some(x=>defs.includes(x.i));
 const whole=find(req);if(whole.length)return has(whole);
 let p=req.split(/\s+or\s+/i),mode='any';if(p.length<2){p=req.split(/\s*(?:&|\band\b)\s*/i);mode='all'}
 if(p.length>1){const gs=p.map(find);if(gs.every(g=>g.length))return mode==='any'?gs.some(has):gs.every(has)}
 return null}
const pipOf=c=>c.handPip||c.pip;
function expected(F,defs,bf){const out=new Map();let unk=0;
 for(const c of D.commands){if(c.retired||c.name==='Standing Orders'||c.faction==='Paragon')continue;
  if(!(c.faction===F||c.faction==='Generic'||(c.factions||[]).includes(F)))continue;
  const o=reqOk(c,defs,bf);if(o===null){unk++;continue}if(!o)continue;
  // «Jedi Council», «Imperial High Command»… no son unidades: no restringen (reqOk devuelve null y se cuenta como no modelada)
  out.set(c.i,pipOf(c))}return {out,unk}}
const FACS=['Rebel','Empire','Republic','Separatist','Mercenary'];const UF={Rebel:'REBEL',Empire:'EMPIRE',Republic:'REPUBLIC',Separatist:'SEPARATIST',Mercenary:'MERCENARY'};
const so=D.commands.find(c=>c.name==='Standing Orders').i;let unkTot=0,pairs=0;
for(let g=0;g<400;g++){const F=FACS[g%5];const pool=U.filter(x=>!x.u.dup_of&&!x.u.retired&&(F==='Mercenary'?isMerc(x.u):x.u.faction===UF[F]));
 const defs=[];for(let q=2+ri(7);q>0;q--)defs.push(pool[ri(pool.length)].i);
 const bfc=Object.values(BFN),bf=rnd()<0.5?null:bfc[ri(bfc.length)];
 const {out,unk}=expected(F,defs,bf);unkTot+=unk;
 const got=AI.handPool(D,F,defs,[],[],bf);const gm=new Map(got.map(x=>[x.i,x.pip]));
 // M1 las cartas del modelo (con restricción modelada y SIN condiciones de unidad ordenada) están todas; M2 el motor no añade cartas que el modelo rechaza
 for(const [i,p] of out){const c=D.commands[i];const o=AI.handPool?1:0;
  // el motor además exige que las unidades NOMBRADAS en «units» estén en el ejército solo cuando la carta no tiene restricción de unidad (reqUnitsOf) ni reqU; el modelo del reglamento solo exige req
  chk('P1 g'+g+' '+F+' bf='+bf+': «'+c.name+'» debe poder elegirse',gm.has(i)&&gm.get(i)===p)}
 for(const [i] of gm){const c=D.commands[i];if(c.name==='Standing Orders (Paragon)')continue;
  const m=expected(F,defs,bf);const reqNull=reqOk(c,defs,bf)===null;
  chk('P2 g'+g+' '+F+' bf='+bf+': «'+c.name+'» no debería estar en el pool',out.has(i)||reqNull)}
 pairs++;
 // validateHand: mano legal construida desde el modelo
 const byPip={1:[],2:[],3:[]};for(const [i,p] of out)if(byPip[p]&&gm.has(i))byPip[p].push(i);
 if([1,2,3].every(p=>byPip[p].length>=2)){const pick=[];for(const p of [1,2,3]){const a=byPip[p].slice();for(let q=0;q<2;q++)pick.push(a.splice(ri(a.length),1)[0])}
  const hand=pick.concat([so]);const must=AI.mustInclude(D,F,defs);
  const v=AI.validateHand(D,hand,F,defs,[],[],bf);const errs=v.errors.filter(e=>!/debe incluirse/.test(e));
  chk('V1 g'+g+': mano legal 2+2+2+SO aceptada ('+errs.join('|')+')',errs.length===0);
  // 6 cartas, duplicada, sin SO, 3 de un pip: ilegales
  chk('V2 g'+g+': 6 cartas rechazada',!AI.validateHand(D,hand.slice(0,6),F,defs,[],[],bf).ok);
  chk('V3 g'+g+': sin Standing Orders rechazada',!AI.validateHand(D,pick.concat([pick[0]]),F,defs,[],[],bf).ok);
  const h3=hand.slice();const extra=byPip[1].find(i=>!hand.includes(i));if(extra!==undefined){h3[2]=extra;chk('V4 g'+g+': 3 de 1 pip y 1 de 2 rechazada',!AI.validateHand(D,h3,F,defs,[],[],bf).ok||h3.slice(0,6).filter(i=>pipOf(D.commands[i])===1).length===2)}}
 // carta de otra facción: rechazada
 const other=D.commands.find(c=>!c.retired&&c.faction!==F&&c.faction!=='Generic'&&c.faction!=='Paragon'&&!(c.factions||[]).includes(F)&&c.name!=='Standing Orders');
 if(other)chk('V5 g'+g+': carta de otra facción «'+other.name+'» rechazada',AI.validateHand(D,[so,other.i].concat(Array(5).fill(other.i)),F,defs,[],[],bf).errors.some(e=>e.includes('«'+other.name+'» no está permitida')))}
console.log('ORÁCULO 387 (composición legal de la mano de mando; '+pairs+' ejércitos aleatorios) : '+n+' comprobaciones');
console.log(viol?'VIOLACIONES '+viol:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+unkTot+' apariciones de cartas con restricción no modelada (Jedi Council, Imperial High Command, Mounted Jedi General, Paragon…)');
