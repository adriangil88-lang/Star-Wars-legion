// ORÁCULO 398: TODA derrota de unidad dispara los hooks de derrota (CardFx.onDefeated: Onward to Victory, objetivos secundarios, etc.). Escaneo estático de cada `.defeated=true` en js/*.js + ejecución dirigida de las rutas de derrota que no pasan por el ataque:
//  - Focused on the Kill (mejora de IG-88) al inicio de la Fase Final: heridas ≥ umbral ⇒ derrotado (state.js endPhase);
//  - Focused on the Kill (carta de mando PERMANENT) (cardcmd.focusEnd);
//  - daño por carta (cardfx addDamage) y escape (mission/cardfx) quedan en KNOWN (el escape no es una derrota: «escaped»).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
// (A) estático
const KNOWN=[{f:'mission.js',re:/m:escape/,why:'escape: la unidad abandona el tablero (escaped), no es derrotada en combate'},{f:'cardfx.js',re:/u\.escaped=true/,why:'Get to Your Transports / escape'}];
for(const f of fs.readdirSync(R0+'js').filter(x=>/\.js$/.test(x)&&!/test\.js$/.test(x))){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/\.defeated=true/g;let m;
 while((m=re.exec(s))){const ln=s.slice(0,m.index).split('\n').length;const lineStart=s.lastIndexOf('\n',m.index)+1,lineEnd=s.indexOf('\n',m.index);const line=s.slice(lineStart,lineEnd<0?undefined:lineEnd);
  const body=s.slice(m.index,m.index+500);const kn=KNOWN.find(x=>x.f===f&&x.re.test(line));
  const hook=/onDefeated\(/.test(body)||/ev\.push\(\{t:'defeated'/.test(body)&&f==='attack.js'; // attack.js devuelve true / emite evento 'defeated' que procesan los llamadores con onDefeated
  chk('A '+f+':'+ln+' derrota sin onDefeated'+(kn?' [KNOWN: '+kn.why+']':''),!!(kn||hook))}}
// (B) dinámico
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
const ig=D.units.findIndex(u=>u.name==='IG-88'&&!u.retired&&u.img);const upi=D.upgrades.findIndex(u=>u.name==='Focused on the Kill');
if(ig<0||upi<0){unv.push('IG-88/Focused no encontrados')}else{
 const mk=(ups,seed)=>{const S=E.newGame(D,[{faction:'Mercenary',bf:'ohnaka',units:[{id:ig,upgrades:ups}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img)}],hand:[]}],seed,{});return S};
 for(const ups of [[upi]]){let S;try{S=mk(ups,3)}catch(e){unv.push('newGame IG-88: '+e.message.slice(0,50));S=null}
  if(S){const id=S.players[0].units[0],U=S.units[id];U.deployed=true;U.minis.forEach(m=>{m.x=10;m.y=10;m.wounds=D.units[ig].w});S.phase='activation';S.sub='choose';S.turn=0;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const q of Object.values(S.units)){q.activated=true;q.deployed=true;q.minis.forEach(m=>{if(m.x===null){m.x=40;m.y=20}})}
   const calls=[];const orig=CF.onDefeated;CF.onDefeated=function(ctx,D_,S_,uid){calls.push(uid);return orig.apply(this,arguments)};
   let R=null;try{R=E.apply(D,S,{t:'pass',p:0})}catch(e){chk('B1 apply lanza '+e.message.slice(0,60),false)}
   if(R&&R.state)S=R.state;else if(R&&R.error)unv.push('apply pass: '+R.error.slice(0,60));
   const U2=S.units[id];
   CF.onDefeated=orig;chk('B1 Focused on the Kill (mejora): IG-88 derrotado al inicio de la Fase Final',!!U2.defeated);
   chk('B2 Focused on the Kill (mejora): derrota dispara onDefeated',calls.includes(id))}}}
console.log('ORÁCULO 398 (hooks de derrota: escaneo + rutas dirigidas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: '+(unv.length+1)+' (Focused on the Kill como carta de mando PERMANENT no se ejecuta aquí; '+unv.join(';')+')');
