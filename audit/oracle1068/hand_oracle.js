// ORÁCULO 1068: la mano automática (AI.buildHand) es siempre una mano legal: 7 cartas (Standing Orders + 2 de 1 pip, 2 de 2 y 2 de 3), sin duplicados ni retiradas, de la facción propia o genéricas, con las cartas obligatorias («this card must be included») y válida según validateHand, para ejércitos aleatorios de cada facción y Battle Force.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/state.js'),AI=require(J+'/ai.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={'Republique':'Republic','Empire':'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist','Mercenaires':'Mercenary','Mercenaires/Mandalorien':'Mercenary'};
const so=D.commands.find(c=>c.name==='Standing Orders').i;
let seed0=987654321;const rnd=()=>{seed0=(seed0*1664525+1013904223)%4294967296;return seed0/4294967296};
let limit=0;const cfgs=[['Rebel',null],['Empire',null],['Republic',null],['Separatist',null]].concat(D.battleforces.map(b=>[FAC[b.faction],b.id]));
for(const [fa,bf] of cfgs){const B=bf&&D.battleforces.find(b=>b.id===bf),bn=B?new Set([].concat(...Object.values(B.units_en||{}).filter(Array.isArray)).map(x=>x&&x.name).filter(Boolean)):null;/* unidades de la Battle Force (nombre en inglés); sin BF, todas las de la facción */
 const pool=D.units.map((u,i)=>({u,i})).filter(x=>(bn||!x.u.dup_of)&&x.u.faction.toUpperCase()===fa.toUpperCase()&&(!bn||bn.has(x.u.name)));if(!pool.length){chk(fa+'/'+bf+': hay unidades (BF '+(bn?[...bn].slice(0,6).join(','):'')+')',false);continue}
 for(let k=0;k<12;k++){const pick=()=>pool[Math.floor(rnd()*pool.length)].i;const defs=[];for(let j=0;j<4+Math.floor(rnd()*3);j++)defs.push(pick());
  const h=AI.buildHand(D,fa,rnd,defs,bf);const lab=fa+(bf?'/'+bf:'')+' #'+k;
  /* cartas seleccionables por pip: permitidas por la reserva (handPool), con efecto implementado y que puedan elegirse en la Fase de Mando (The Hand Thing «cannot be selected during the Command Phase» rompe la partida de la IA); las de NO UNITS (Ploy…) solo entran de relleno; si hay <2 la mano automática queda corta (LÍMITE) */
  const pp={1:[],2:[],3:[]};for(const x of AI.handPool(D,fa,defs,undefined,undefined,bf)){const c=D.commands[x.i];if(c.fx!==false&&!/cannot be selected during the Command Phase/i.test(c.txt||''))pp[x.pip].push(x.i)}
  const full=[1,2,3].every(q=>pp[q].length>=2);if(!full)limit++;
  chk(lab+': incluye Standing Orders y sin duplicados',h.includes(so)&&new Set(h).size===h.length);
  const cs=h.filter(i=>i!==so).map(i=>D.commands[i]);
  chk(lab+': ninguna retirada y de la facción o Genérica',cs.every(c=>!c.retired&&(c.faction===fa||c.faction==='Generic'||(c.factions||[]).includes(fa))));
  const cnt={1:0,2:0,3:0};cs.forEach(c=>{cnt[c.handPip||c.pip]++});
  chk(lab+': cartas por pip = min(2, jugables) ('+JSON.stringify(cnt)+' con jugables '+[1,2,3].map(q=>pp[q].length)+')',[1,2,3].every(q=>cnt[q]===Math.min(2,pp[q].length)));
  chk(lab+': todas las cartas son jugables',cs.every(c=>pp[c.handPip||c.pip].includes(c.i)));
  if(full){chk(lab+': 7 cartas',h.length===7);const v=AI.validateHand(D,h,fa,defs,[],undefined,bf);chk(lab+': validateHand ok '+v.errors.join('|'),v.ok)}
  else{const v=AI.validateHand(D,h,fa,defs,[],undefined,bf);chk(lab+': (límite) la mano corta solo incumple por falta de cartas ('+v.errors.join('|')+')',v.errors.every(e=>/exactamente 7|Debes incluir 2 cartas/.test(e)))}
  for(const i of AI.mustInclude(D,fa,defs))chk(lab+': incluye la obligatoria «'+D.commands[i].name+'»',h.includes(i))}}
// mano sin ejército (defs indefinidas, como bane.test/mcarn.test): nunca incluye cartas que «cannot be selected during the Command Phase» y es legal
for(const fa of ['Mercenary','Rebel','Empire','Republic','Separatist'])for(let k=0;k<10;k++){const h=AI.buildHand(D,fa,rnd,undefined,null);const lab=fa+' sin ejército #'+k;
 chk(lab+': sin cartas no seleccionables en la Fase de Mando',h.every(i=>!/cannot be selected during the Command Phase/i.test(D.commands[i].txt||'')));
 const cnt={1:0,2:0,3:0};h.filter(i=>i!==so).forEach(i=>cnt[D.commands[i].handPip||D.commands[i].pip]++);if(fa!=='Mercenary')chk(lab+': 2/2/2 ('+JSON.stringify(cnt)+')',cnt[1]===2&&cnt[2]===2&&cnt[3]===2)}
console.log('ORÁCULO 1068 (mano automática legal salvo falta de cartas jugables): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
console.log('LÍMITE (documentado): '+limit+' ejércitos aleatorios sin 2 cartas jugables por pip (mano automática corta)');
