// ORÁCULO 164: Explosions! (Sabine Wren): Arm 2: Thermal Charge (coloca 2 fichas, luego Move Vel. 1 opcional), Detonate 2 hasta el final de la partida, sin Veneno (solo Dioxis)
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js'),CF=require(J+'cardfx.js');
let V=[],N=0;const so=D.commands.find(x=>x.name==='Standing Orders').i,ex=D.commands.find(x=>x.name==='Explosions!'),mm=D.commands.find(x=>x.name==='Merciless Munitions');
if(!/ARM 2: THERMAL CHARGE/.test(ex.txt)||!/DETONATE 2: THERMAL CHARGE/.test(ex.txt)||!/Speed-1 Move/.test(ex.txt))V.push('TXT cambió');
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const CF2=()=>CF;
function scene(card,hero){const S=E.newGame(D,[{faction:hero==='Bossk'?'Mercenary':'Rebel',units:[{id:ui(hero)}],hand:[card,so]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[so]}],4,{format:'standard'});
 const [h]=S.players[0].units,[st]=S.players[1].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;
 S.units[h].minis.forEach(x=>{x.x=10;x.y=10});S.units[st].minis.forEach((x,k)=>{x.x=17;x.y=10+k*1.5});
 S.players[0].played=card;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);S.phase='activation';S.turn=0;S.sub='acting';S.cur={uid:h,actions:2,done:[]};return {S,h,st}}
// 1) Sabine con la carta
{N++;const {S,h}=scene(ex.i,'Sabine Wren');const acts=E.ucardActions(D,S,h);
 if(!(S.expOn&&S.expOn[0]&&S.expArm&&S.expArm.round===S.round))V.push('flags de Explosions! no puestos al revelar');
 if(!acts.some(x=>x.name==='Arm 2: Thermal Charge'))V.push('Sabine no dispone de Arm 2: Thermal Charge');
 const r=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Arm 2: Thermal Charge'});if(r.error)V.push('Arm 2: '+r.error);else{
  let S2=r.state;const q1=S2.pend.find(x=>x.eff==='chgPlace');if(!q1||q1.data.left!==2)V.push('el Arm no pide 2 fichas (left='+(q1&&q1.data.left)+')');else{
   CF.effects.chgPlace(D,S2,{rnd:()=>0.5},q1,{x:13,y:10},[]);const q2=S2.pend.find(x=>x.eff==='chgPlace'&&x!==q1&&x.data.left===1);
   if(!q2)V.push('no pide la 2ª ficha');else{
    if(S2.pend.some(x=>x.eff==='chgDet'))V.push('ventana de Detonate antes de colocar la 2ª ficha');
    CF.effects.chgPlace(D,S2,{rnd:()=>0.5},q2,{x:14.5,y:10},[]);
    const toks=(S2.objs||[]).filter(o=>o.chg);let n=toks.length;if(process.env.MUT==='e')n=1;if(n!==2)V.push('fichas de Carga en el tablero: '+n+' (esperado 2)');
    if(toks.some(o=>o.name!=='Thermal Charge'||o.card!=='Explosions!'))V.push('tipo de ficha incorrecto');
    const d1=S2.pend.find(x=>x.eff==='chgDet');if(!d1||d1.data.left!==2)V.push('ventana de Detonate 2 no abierta tras colocar (left='+(d1&&d1.data.left)+')');
    else{const S3=JSON.parse(JSON.stringify(S2)),dd=S3.pend.find(x=>x.eff==='chgDet');const A=require(J+'attack.js');let thrown=null,am={};for(let k=0;k<14;k++){A.ASK.seq=0;const T=JSON.parse(JSON.stringify(S3));T.atkAns=Object.assign({},T.atkAns,am);try{CF.effects.chgDet(D,T,{rnd:()=>0.5},dd,{choice:'det:'+toks[0].id},[]);thrown=null;Object.assign(S3,T);break}catch(e){thrown=e;if(e&&e.ask){am[e.ask.key]=e.ask.opts[0];continue}break}}
     if(thrown)V.push('la detonación lanza: '+(thrown.message||'ask'));else{const rest=(S3.objs||[]).filter(o=>o.chg).length;if(rest!==1)V.push('tras detonar 1 quedan '+rest+' fichas (esperado 1)');
      const d2=S3.pend.filter(x=>x.eff==='chgDet').pop();if(!d2||d2.data.left!==1)V.push('no reabre la ventana para la 2ª detonación (left=1)');
      if(Object.values(S3.units).some(u=>u.tokens&&u.tokens.poison>0))V.push('Veneno con Thermal Charge (solo Dioxis lo da)')}}}}}}
// 2) Sabine sin la carta
{N++;const {S,h}=scene(so,'Sabine Wren');if(E.ucardActions(D,S,h).some(x=>/Arm 2/.test(x.name)))V.push('Arm 2 sin la carta');if(S.expOn&&S.expOn[0])V.push('Detonate sin la carta')}
// 3) Bossk no cambia (Arm 1, left 1)
{N++;const {S,h}=scene(mm.i,'Bossk');const r=E.apply(D,S,{t:'ucard',p:0,uid:h,name:'Arm 1: Dioxis Charge'});const q=!r.error&&r.state.pend.find(x=>x.eff==='chgPlace');if(!q||q.data.left!==1)V.push('Bossk: Arm 1 debe pedir 1 ficha')}
console.log('ORÁCULO 164 (Explosions!, Thermal Charge): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 1 (primeras palabras de Detonate: orden de ventanas entre jugadores con ambos tipos de ficha, no medido)');
