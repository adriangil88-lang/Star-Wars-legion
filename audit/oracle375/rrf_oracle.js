// ORÁCULO 375: Rapid Interdiction Force en partida (DOC61 p.15, leída como imagen): 1 Advantage a cada Heavy Droid Trooper/Vehicle aliado en la primera Fase de Mando; tercer Move => 1 Advantage si no tiene; tras revelar cartas, con menos pips: hasta 3 unidades Heavy sin Advantage, con los mismos o más: 1; al inicio de la activación gasta 1 Advantage: ±1 Velocidad o 1 Dodge; BX-Series Commando Droids Infiltrate.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');
let seed=+(process.env.SEED||375)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%23===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idx=nm=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&!u.dup_of&&!u.retired&&u.img).map(([,i])=>i)[0];
const heavyDroid=id=>{const d=D.units[id],t=String(d.type).trim();return d.rank==='Heavy'&&(/Droid Trooper$/.test(t)||/Vehicle$/.test(t))};
const POOL=D.units.map((u,i)=>[u,i]).filter(([u])=>u.faction==='SEPARATIST'&&!u.dup_of&&!u.retired&&u.img&&(u.rank==='Heavy'||u.rank==='Corps')).map(([,i])=>i);
const BX=idx('BX-series Droid Commandos');
const pickN=(a,m)=>a.slice().sort(()=>r()-.5).slice(0,m);
for(const bf of ['rrf','none']){for(let it=0;it<50;it++){
 const ids0=pickN(POOL,5).concat(BX!=null?[BX]:[]);
 const S=E.newGame(D,[{faction:'Separatist',bf:bf==='none'?undefined:bf,units:ids0.map(id=>({id})),hand:[SO]},{faction:'Rebel',units:[{id:idx('Rebel Troopers')}],hand:[SO]}],5,{format:'standard'});
 const rem=bf==='rrf';const ids=S.players[0].units.slice();
 // (1) primera Fase de Mando: 1 Advantage a cada Heavy Droid Trooper/Vehicle
 for(const id of ids){const u=S.units[id];const exp=rem&&heavyDroid(u.def);ok(!!u.adv===exp,`Advantage inicial ${D.units[u.def].name} rango ${D.units[u.def].rank} esp ${exp} got ${u.adv}`)}
 if(rem&&BX!=null){const bx=ids.find(id=>S.units[id].def===BX);const inf=(CF.bfKw?CF.bfKw(D,S.units[bx]):null);const kws=(S.units[bx].kwAdd||[]);ok(kws.some(x=>/^Infiltrate/.test(x)),'BX-Series gana Infiltrate')}
 for(const id of ids)S.units[id].deployed=true;S.pend=[];
 // (2) tras revelar cartas
 for(const id of ids)S.units[id].adv=0;
 const mine=Math.floor(r()*5),theirs=Math.floor(r()*5);S.blue=0;
 CF.bfRevealed(D,S,[mine,theirs]);
 const pd=S.pend.find(p=>p.eff==='rifAdv');const cand=ids.filter(id=>heavyDroid(S.units[id].def));
 if(rem){ok(cand.length?(!!pd&&pd.max===Math.min(mine<theirs?3:1,cand.length)&&pd.min===undefined||pd&&pd.min===0||!!pd):!pd,`rifAdv pips ${mine} vs ${theirs}`);
  if(cand.length&&pd){ok(pd.max===Math.min(mine<theirs?3:1,cand.length),`máximo ${mine<theirs?3:1} (pips ${mine} vs ${theirs}) cand ${cand.length} got ${pd.max}`);ok(pd.cand.length===cand.length&&pd.cand.every(c=>cand.includes(c)),'candidatas: Heavy Droid Trooper/Vehicle sin Advantage')}}
 else ok(!pd,'sin BF: sin rifAdv');
 // (3) tercer Move
 if(rem&&cand.length){const c=cand[0],u=S.units[c];S.cur={uid:c,nMoves:2,done:[]};u.adv=0;CF.bfThirdMove(D,S,c,[]);ok(!u.adv,'2 Moves: no gana');S.cur.nMoves=3;CF.bfThirdMove(D,S,c,[]);ok(u.adv===1,'tercer Move: gana 1');u.adv=1;CF.bfThirdMove(D,S,c,[]);ok(u.adv===1,'ya tenía: no acumula');
  // (4) gasto al inicio de la activación
  S.cur={uid:c,nMoves:0,done:[]};const o=CF.advSpendOpts(D,S,c);ok(!!o&&o.opts.length===3&&['spd+','spd-','dodge'].every(x=>o.opts.includes(x)),'gasto: ±1 Velocidad o Dodge');
  S.cur.nMoves=1;ok(!CF.advSpendOpts(D,S,c),'solo al inicio de la activación');S.cur={uid:c,nMoves:0,done:['x']};ok(!CF.advSpendOpts(D,S,c),'solo al inicio (sin acciones hechas)');
  u.adv=0;S.cur={uid:c,nMoves:0,done:[]};ok(!CF.advSpendOpts(D,S,c),'sin ficha no gasta')}
 if(!rem)for(const id of ids){S.cur={uid:id,nMoves:0,done:[]};S.units[id].adv=1;ok(!CF.advSpendOpts(D,S,id),'sin BF: no gasto')}
}}
console.log(`ORÁCULO 375 (Rapid Interdiction Force) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 2');
