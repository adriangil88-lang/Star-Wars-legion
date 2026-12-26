// ORÁCULO 400: TODA «Recover action» (propia, gratuita de carta, Saxon, No Time to Lose, Undisciplined, Independent) debe producir los MISMOS efectos que la acción básica (p.23 + keywords):
//  quitar Supresión (cualquier número, elige el jugador), enderezar mejoras agotadas, Recharge X (voltear hasta X Shield inactivas), Reconfigure (ofrecer voltear) y Baron Rudor (+1 Aim).
//  (A) estático: ningún `suppression=0` + `upRecover(` fuera de la ruta única CardFx.recoverFx; (B) dinámico: cada ruta ejecutada con una unidad con Recharge/Reconfigure/Baron Rudor y su resultado comparado con el esperado calculado del TEXTO de las cartas.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
// (A)
for(const f of fs.readdirSync(R0+'js').filter(x=>/\.js$/.test(x)&&!/test\.js$/.test(x))){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/upRecover\(/g;let m;
 while((m=re.exec(s))){const ln=s.slice(0,m.index).split('\n').length;const a=s.lastIndexOf('\n',m.index),b=s.indexOf('\n',m.index);const line=s.slice(a+1,b<0?undefined:b);
  const ok=/^function upRecover|upRecover,|const API|function recoverFx/.test(line)||/A\.upRecover\(u\);/.test(line)&&f==='cardfx.js'&&/function recoverFx/.test(s.slice(Math.max(0,a-400),a+200));
  chk('A '+f+':'+ln+' upRecover fuera de la ruta única recoverFx',!!ok)}}
// (B)
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js'),CC=require(R0+'js/cardcmd.js'),AT=require(R0+'js/attack.js');
const ci=D.units.findIndex(u=>u.name==='Clone Commandos'&&!u.retired&&u.img&&/Recharge/.test(JSON.stringify(u)));
const cfg=D.upgrades.findIndex(u=>u.name==='DC-17m ICWS Config'),baron=D.upgrades.findIndex(u=>u.name==='Baron Rudor');
if(ci<0||cfg<0||baron<0){unv.push('unidad/mejoras no encontradas '+[ci,cfg,baron])}else{
 const mk=()=>{const S=E.newGame(D,[{faction:'Republic',units:[{id:ci,upgrades:[cfg]}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img)}],hand:[]}],11,{mission:true,secondary:true});return S};
 const rcOf=u=>AT.kwVal(AT.ukw(D,u),'Recharge')||0;
 const routes={
  cmdOpt:(S,id,ev)=>CF.effects.cmdOpt(D,S,{},{data:{uid:id,card:'T'}},{choice:'recover'},ev),
  recoverU:(S,id,ev)=>CC.recoverU?CC.recoverU(D,S,id,ev,'T'):CF.recoverFx(D,S,id,ev),
  saxonAct:(S,id,ev)=>CF.effects.saxonAct(D,S,{},{data:{uid:id},p:S.units[id].owner},{choice:'recover'},ev),
  ntl:(S,id,ev)=>{S.players[S.units[id].owner].pass=1;CF.effects.ntl(D,S,{},{data:{uid:id},p:S.units[id].owner},{choice:'recover'},ev)},
  guidAct:(S,id,ev)=>CF.effects.guidAct(D,S,{},{data:{uid:id},p:S.units[id].owner},{choice:'recover'},ev),
  irrCorps:(S,id,ev)=>CF.effects.irrCorps(D,S,{},{data:{uid:id}},{choice:'recover'},ev)};
 for(const [nm,fn] of Object.entries(routes)){let S;try{S=mk()}catch(e){unv.push('newGame '+nm+': '+e.message.slice(0,40));continue}
  const id=S.players[0].units[0],U=S.units[id];U.deployed=true;U.tokens.suppression=2;U.tokens.aim=0;U.upgrades=[cfg,baron];U.upx={};U.pend=null;S.pend=[];
  const shMax=AT.shMax(D,U);if(shMax)U.sh=0;U.upx={};const rc=rcOf(U);const ev=[];
  try{fn(S,id,ev)}catch(e){chk('B '+nm+' lanza '+e.message.slice(0,60),false);continue}
  const pend=(S.pend||[]).filter(p=>p&&p.data&&p.data.uid===id);
  chk('B '+nm+': Baron Rudor +1 Aim tras Recover',U.tokens.aim===1);
  chk('B '+nm+': Reconfigure ofrece voltear',pend.some(p=>p.eff==='upFlip'));
  chk('B '+nm+': Supresión: elige cuántas (recoverN) o queda 0 con elección',pend.some(p=>p.eff==='recoverN')||U.tokens.suppression===0);
  if(shMax&&rc)chk('B '+nm+': Recharge '+rc+' endereza Shield (sh='+U.sh+')',U.sh===Math.min(shMax,rc));
  else unv.push(nm+': unidad sin Shield/Recharge (no verificado Recharge)')}
}
console.log('ORÁCULO 400 (rutas de Recover action unificadas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: '+(unv.length+2)+' (la acción básica del jugador (state.js recover) se verifica por js/rules tests, no aquí; Independent: Recover sin unidad con ese keyword en los datos; '+unv.join(';')+')');
