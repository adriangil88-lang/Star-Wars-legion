// ORÁCULO 469: WHEEL MODE (Droidekas) — FAQ de keywords.
//  «Al inicio de su Activación, puede cambiar su Velocidad a 3 hasta el final de esa Activación. Si lo hace, hasta el final de la Ronda pierde Unconcerned, gana AI: Move y Cover 2, y no puede hacer ataques ni voltear sus fichas de Escudo activas.»
//  W1 al activar se ofrece usar/saltar; W2 sin usar: Velocidad 1, Unconcerned, puede atacar, sin Cover 2; W3 usado: Velocidad 3 (mueve >3" ok; sin usar no); W4 usado: sin Unconcerned, con AI: Move y Cover 2, sin ataques (pool no ok, acción de ataque error);
//  W5 usado: no usa escudos al defender (sin pregunta de escudo); W6 al acabar la activación la Velocidad vuelve a 1 pero el modo persiste hasta fin de Ronda; W7 fin de Ronda: se restablece todo.
global.window=global;const R0=require('path').join(__dirname,'../../');const fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%11===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
fs.writeFileSync(R0+'js/_t469.js',fs.readFileSync(R0+'js/state.js','utf8').replace('const API={','const API={endPhase3,'));
const D=require(R0+'data/data.json'),E=require(R0+'js/_t469.js'),At=require(R0+'js/attack.js');fs.unlinkSync(R0+'js/_t469.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const dk=ui('Droidekas','Separatist'),st=ui('Rebel Troopers','Rebel');chk('unidades existen',dk>=0&&st>=0);
function mk(sd){const S=E.newGame(D,[{faction:'Separatist',units:[{id:dk}],hand:[]},{faction:'Rebel',units:[{id:st}],hand:[]}],sd);S.pend=[];const a=S.players[0].units[0],b=S.players[1].units[0];
 S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*1.5;m.y=18;m.dead=false;m.ang=0});S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=22+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0});
 S.adv=S.adv||[null,null];S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];S.units[a].order={rank:'Corps',faceup:true};S.units[b].order={rank:'Corps',faceup:true};return {S,a,b}}
function act(c,use){let R=E.apply(D,c.S,{t:'activate',p:0,uid:c.a});if(R.error)return {err:R.error};let st=R.state,g=0,offered=false,used=false;
 while(st.pend&&st.pend[0]&&g++<8){const pd=st.pend[0];let ch=(pd.opts||['skip'])[0];if(pd.data&&pd.data.kind==='wheel'){offered=true;ch=use?'use':'skip';if(use)used=true}else if(pd.opts&&pd.opts.includes('skip'))ch='skip';const q=E.apply(D,st,{t:'decide',p:0,choice:ch});if(q.error)break;st=q.state}
 return {st,offered}}
for(let sd=1;sd<=4;sd++){
 // skip
 {const c=mk(sd);const r=act(c,false);if(r.err){chk('activar: '+r.err,false);continue}const U=r.st.units[c.a];const kws=At.ukw(D,U);
  chk('W1 se ofrece Wheel Mode',r.offered);chk('W2 sin usar: no wheel',!U.wheel);chk('W2 conserva Unconcerned',kws.includes('Unconcerned'));chk('W2 sin Cover 2',!kws.includes('Cover 2'));
  const po=At.poolOptions(D,r.st,c.a,c.b,false);chk('W2 puede atacar (pool ok)',!!po.ok);
  const M=E.apply(D,JSON.parse(JSON.stringify(r.st)),{t:'move',p:0,uid:c.a,speed:3,pos:[{x:18,y:18,ang:0},{x:18,y:20.5,ang:0}]});chk('W3 sin usar: Velocidad 3 rechazada ('+(M.error||'')+')',!!M.error&&!/posiciones/.test(M.error))}
 // use
 {const c=mk(sd);const r=act(c,true);if(r.err){chk('activar: '+r.err,false);continue}const U=r.st.units[c.a];const kws=At.ukw(D,U);
  chk('W3 usado: wheel',!!U.wheel);chk('W4 sin Unconcerned',!kws.includes('Unconcerned'));chk('W4 con AI: Move',kws.includes('AI: Move'));chk('W4 con Cover 2',kws.includes('Cover 2'));chk('W4 conserva Wheel Mode',kws.includes('Wheel Mode'));
  const po=At.poolOptions(D,r.st,c.a,c.b,false);chk('W4 pool de ataque no ok',!po.ok);
  const A=E.apply(D,JSON.parse(JSON.stringify(r.st)),{t:'attack',p:0,uid:c.a,target:c.b,choices:[]});chk('W4 acción de ataque rechazada',!!A.error);
  const M=E.apply(D,JSON.parse(JSON.stringify(r.st)),{t:'move',p:0,uid:c.a,speed:3,pos:[{x:18.5,y:18,ang:0},{x:18.5,y:20.5,ang:0}]});chk('W3 usado: mueve ~8" a Velocidad 3 ('+(M.error||'ok')+')',!M.error);
  {const M2=E.apply(D,JSON.parse(JSON.stringify(r.st)),{t:'move',p:0,uid:c.a,speed:3,pos:[{x:10,y:27.5,ang:0},{x:11.5,y:27.5,ang:0}]});chk('W3 usado: 15" excede Velocidad 3 ('+(M2.error||'')+')',!!M2.error&&!/posiciones|solape/.test(M2.error));}
  {const M5=E.apply(D,JSON.parse(JSON.stringify(r.st)),{t:'move',p:0,uid:c.a,speed:4,pos:[{x:10,y:27.5,ang:0},{x:11.5,y:27.5,ang:0}]});chk('W3 usado: declarar Velocidad 4 rechazado ('+(M5.error||'')+')',M5.error==='velocidad')}
  // W5 escudos: ataque enemigo contra el Droidekas
  const mkShield=wheel=>{const S2=JSON.parse(JSON.stringify(r.st));S2.units[c.a].wheel=wheel;S2.units[c.a].sh=undefined;return S2};
  const RR=S=>{let s=sd*13+1;return ()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}};
  const asks=wheel=>{const S2=mkShield(wheel);const po2=At.poolOptions(D,S2,c.b,c.a,false);if(!po2.ok)return null;const choices=po2.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));const kinds=[];S2.atkAns={};for(let i=0;i<12;i++){try{At.resolve(D,S2,RR(),c.b,c.a,choices,{});return kinds}catch(e){if(!e||!e.ask)throw e;kinds.push(e.ask.kind);S2.atkAns[e.ask.key]=e.ask.opts[0]}}return kinds};
  const k0=asks(false),k1=asks(true);if(k0&&k1){chk('W5 control: sin Wheel se pregunta por escudos ('+k0.join(',')+')',k0.includes('shield'));chk('W5 con Wheel NO se pregunta por escudos ('+k1.join(',')+')',!k1.includes('shield'))}else chk('W5 pool del atacante no ok',false)
  // W6 fin de activación
  const F=E.apply(D,JSON.parse(JSON.stringify(r.st)),{t:'endActivation',p:0,uid:c.a});if(!F.error){const U2=F.state.units[F.state.players[0].units[0]];chk('W6 tras la activación: sigue wheel',!!U2.wheel);chk('W6 Velocidad vuelve a base (speedAdd 0 o ausente)',!(U2.speedAdd||0));chk('W6 sigue sin Unconcerned',!At.ukw(D,U2).includes('Unconcerned'))}else chk('endActivation '+F.error,false)
  // W7 fin de Ronda
  try{const S3=JSON.parse(JSON.stringify(F.state));S3.phase='end3';const ev3=[];E.endPhase3(S3,D,ev3);const U3=S3.units[c.a];chk('W7 fin de Ronda: wheel=false',!U3.wheel);chk('W7 recupera Unconcerned',At.ukw(D,U3).includes('Unconcerned'));chk('W7 sin Cover 2 ni AI: Move',!At.ukw(D,U3).includes('Cover 2')&&!At.ukw(D,U3).includes('AI: Move'))}catch(e){chk('W7 endPhase3 lanzó '+e.message,false)}}
}
console.log('ORÁCULO 469 (Wheel Mode: Droidekas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Cover 2 efectivo contra terreno; AI: Move forzado en la activación siguiente; ficha Wheel Mode vs miniaturas esfera (solo visual))');
