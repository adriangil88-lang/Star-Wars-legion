// ORÁCULO 374: Experimental Droids en partida (DOC61 p.9-10, leída como imagen): al inicio de cada Fase de Activación elige hasta 1 Commander aliado y pone 3 fichas Advantage; una vez en su activación, una unidad aliada Corps/Special Forces/Support con keyword AI a Range 3 de la elegida (o ella misma) puede gastar 1 Advantage (acción gratuita): +1 Velocidad, Aim/Dodge, +1 dado negro y 1 blanco, quitar hasta 2 Supresión.
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CF=require(J+'cardfx.js');const Geo=require(J+'geometry.js');
let seed=+(process.env.SEED||374)>>>0;const r=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const MUT=process.env.MUT==='a';let n=0,viol=0,k=0;const ok=(c,m)=>{n++;if(MUT&&(++k%13===0))c=!c;if(!c){viol++;if(viol<=15)console.log('VIOL',m)}};
const SO=D.commands.find(x=>x.name==='Standing Orders').i;
const idx=nm=>D.units.map((u,i)=>[u,i]).filter(([u])=>u.name===nm&&!u.dup_of&&!u.retired&&u.img).map(([,i])=>i)[0];
const gapU=(a,b)=>{let g=1e9;for(const x of a.minis)for(const y of b.minis){if(x.dead||y.dead||x.x==null||y.x==null)continue;g=Math.min(g,Geo.gap(Geo.baseShape(Geo.baseKey(D.units[a.def]),x.x,x.y,x.ang),Geo.baseShape(Geo.baseKey(D.units[b.def]),y.x,y.y,y.ang)))}return g};
const NAMES=['Kalani','Kraken','T-Series Tactical Droid','B1 Battle Droids','B2 Super Battle Droids','BX-series Droid Commandos','Droidekas','IG-100 MagnaGuard'].filter(x=>idx(x)!=null);
const hasAI=u=>(D.units[u.def].kw||[]).concat(u.kwAdd||[]).some(x=>/^AI(:|$)/i.test(x));
for(const bf of ['expdroids','none']){for(let it=0;it<50;it++){
 const nm=NAMES.slice().sort(()=>r()-.5).slice(0,5);
 const S=E.newGame(D,[{faction:'Separatist',bf:bf==='none'?undefined:bf,units:nm.map(x=>({id:idx(x)})),hand:[SO]},{faction:'Rebel',units:[{id:idx('Rebel Troopers')}],hand:[SO]}],5,{format:'standard'});
 const ids=S.players[0].units.slice();ids.forEach((id,i)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,j)=>{m.dead=false;m.x=20+r()*40+j*1.2;m.y=20+(i%3)*3;m.ang=0})});S.pend=[];
 const rem=bf==='expdroids';
 // inicio de Fase de Activación
 CF.actPhaseStart(D,S,{},[]);
 const ex=S.pend.find(p=>p.eff==='expAdv');
 if(rem){const cmds=ids.filter(id=>D.units[S.units[id].def].rank==='Commander');ok(cmds.length?(!!ex&&ex.min===0&&ex.max===1&&ex.cand.length===cmds.length&&ex.cand.every(c=>cmds.includes(c))):!ex,'expAdv: solo Commanders aliados, hasta 1');
  if(ex&&ex.cand.length){const ch=ex.cand[0];S.pend=S.pend.filter(x=>x!==ex);CF.resolve(D,S,{rnd:r},ex,{uids:[ch]},[]);ok(S.units[ch].adv===3,`3 Advantage al elegido (hay ${S.units[ch].adv})`);ok(ids.filter(x=>x!==ch).every(x=>!S.units[x].adv),'solo el elegido tiene Advantage');
   for(const id of ids){const u=S.units[id];const o=CF.advSpendOpts(D,S,id);const rk=D.units[u.def].rank;
    const exp=['Corps','Special Forces','Support'].includes(rk)&&hasAI(u)&&(id===ch||gapU(u,S.units[ch])<=18.001);
    ok(!!o===exp,`advSpend ${D.units[u.def].name} rango ${rk} AI ${hasAI(u)} dist ${id===ch?0:gapU(u,S.units[ch]).toFixed(1)} esp ${exp}`);
    if(o)ok(['spd','aim','dodge','dice','supp'].every(x=>o.opts.includes(x))&&o.opts.length===5&&o.src===ch,'4 efectos de la regla (+1 Velocidad, Aim/Dodge, dados, Supresión)')}}
 }else{ok(!ex,'sin Battle Force: no elige Advantage');for(const id of ids)ok(!CF.advSpendOpts(D,S,id),'sin Battle Force: sin gasto de Advantage')}
}}
console.log(`ORÁCULO 374 (Experimental Droids) : ${n} comprobaciones`);console.log(viol?`VIOLACIONES ${viol}`:'SIN VIOLACIONES');console.log('UNVERIFIED: 2');
