// ORÁCULO 166: Vengeful Strike (Rook Kast): al inicio de la Fase de Activación, Rook y otra unidad [Clan Saxon] aliada a Range 2 ganan 1 Standby; esta Ronda, al gastar/retirar Standby ganan 1 Aim y 1 Dodge
const path=require('path'),fs=require('fs');const J=path.join(__dirname,'../../js/');const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));
const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js'),CF=require(J+'cardfx.js');
let V=[],N=0;const so=D.commands.find(x=>x.name==='Standing Orders').i,vs=D.commands.find(x=>x.name==='Vengeful Strike');
if(!/each gain 1 Standby token/.test(vs.txt)||!/they gain 1 Aim token and 1 Dodge token/.test(vs.txt))V.push('TXT cambió');
const ui=(n,a)=>D.units.findIndex(u=>u.name===n&&(!a||u.aff===a)&&!u.dup_of);
function scene(card,dx){const S=E.newGame(D,[{faction:'Mercenary',units:[{id:ui('Rook Kast')},{id:ui('Gar Saxon','Clan Saxon')}],hand:[card,so],battleForce:'mando'},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[so]}],4,{format:'standard'});
 const [rk,gs]=S.players[0].units;for(const id of Object.keys(S.units))S.units[id].deployed=true;S.units[rk].minis.forEach(x=>{x.x=20;x.y=20});S.units[gs].minis.forEach(x=>{x.x=20+dx;x.y=20});
 S.players[0].played=card;S.cmdRound=[];CC.onReveal(D,S,{rnd:()=>0.5},[]);return {S,rk,gs}}
for(const [card,dx,want] of [[vs.i,6,true],[vs.i,20,false],[so,6,false]]){N++;const {S,rk,gs}=scene(card,dx);S.pend=[];const ev=[];CC.actStart(D,S,{rnd:()=>0.5},ev);
 const sbR=S.units[rk].tokens.standby||0;const pk=(S.pend||[]).find(q=>q.eff==='vsPick');
 if(card===vs.i){if(sbR!==1)V.push('Rook debe ganar 1 Standby (dx '+dx+'), tiene '+sbR);
  if(want&&!pk)V.push('no ofrece elegir unidad [Clan Saxon] a Range 2 (dx '+dx+')');if(!want&&pk)V.push('ofrece unidad fuera de Range 2 (dx '+dx+')');
  if(pk){CF.effects.vsPick(D,S,{rnd:()=>0.5},pk,{uids:[gs]},[]);let g=S.units[gs].tokens.standby||0;if(process.env.MUT==='v')g=0;if(g!==1)V.push('la unidad elegida debe ganar 1 Standby, tiene '+g);
   const S0=JSON.parse(JSON.stringify(S));S.units[gs].tokens.standby=0;const a0=S.units[gs].tokens.aim||0,d0=S.units[gs].tokens.dodge||0;CC.tokWatch(D,S0,S,[]);
   if((S.units[gs].tokens.aim||0)-a0!==1||(S.units[gs].tokens.dodge||0)-d0!==1)V.push('al gastar Standby no gana 1 Aim y 1 Dodge');
   const S1=JSON.parse(JSON.stringify(S));const aR=S.units[rk].tokens.aim||0;CC.tokWatch(D,S1,S,[]);if((S.units[rk].tokens.aim||0)!==aR)V.push('Aim sin haber gastado Standby')}}
 else if(sbR||pk)V.push('sin la carta no debe haber efecto')}
console.log('ORÁCULO 166 (Vengeful Strike): '+N+' escenas');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: 1 (la ganancia de Aim/Dodge se evalúa por acción: varias retiradas de Standby en la misma acción cuentan una vez)');
