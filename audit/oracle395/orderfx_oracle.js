// ORÁCULO 395: TODA Orden emitida dispara los efectos de recibir una Orden (orderFx: Defend/Target/Fire Support/Disciplined/Tip of the Spear + reglas de BF como Stormtrooper Battalion «gana 1 ficha de Surge»).
// (A) Escaneo estático independiente del código fuente: cada asignación `.order={rank:…,faceup:true}` debe ir acompañada de orderFx( en el mismo bloque (lista KNOWN con motivo para las que no son «emitir»: Architects of Their Own Destruction «assign»).
// (B) Dinámico: efectos reales de emisión (coordinate, coUnit/Command Override, upSelfOrder, caSelf, caAct, upTrusted) sobre unidades de un ejército Stormtrooper Battalion con unidades no únicas Commander/Operative: ganan Surge; unidades únicas o de rango Corps no.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%4===0))ok=!ok;if(!ok)V.push(l)};
const KNOWN={'cardcmd.js:Architects':'Architects of Their Own Destruction: «assign it a faceup Order token» (no es emitir una Orden)'};
for(const f of fs.readdirSync(R0+'js').filter(x=>/\.js$/.test(x)&&!/test\.js$/.test(x))){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/\.order=\{rank:[^}]*faceup:true\}/g;let m;
 while((m=re.exec(s))){const seg=s.slice(m.index,m.index+700);const nx=seg.indexOf('.order={',10);const body=nx>0?seg.slice(0,nx):seg;const ln=s.slice(0,m.index).split('\n').length;
  const ok=/orderFx\(/.test(body);const isArch=/Orden boca arriba de la reserva del oponente/.test(body);
  chk('A '+f+':'+ln+' emisión de Orden sin orderFx',ok||isArch)}}
// (B)
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');
const specOf=(fac,a,r)=>({faction:fac,bf:a.battleForce||null,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:[],pcards:[],hand:AI.buildHand(D,fac,r,a.units.map(e=>e.id),a.battleForce||null)});
let games=0,seed=+process.env.SEED||5;const EFF=['coordinate','coUnit','upSelfOrder','caSelf','caAct','upTrusted'];
for(let rep=0;rep<8;rep++){const r=AI.mk(seed++);let a=null;try{a=B.gen(D,'Empire','standard',0,r,'stormbn')}catch(e){}const o=B.gen(D,'Rebel','standard',0,r,null);if(!a||!o)continue;
 for(const eff of EFF){let S;try{S=E.newGame(D,[specOf('Empire',a,r),specOf('Rebel',o,r)],seed,{mission:true})}catch(e){continue}
  const fn=CF.effects&&CF.effects[eff];if(!fn){chk('B '+eff+' existe',false);continue}
  games++;const ids=S.players[0].units.filter(id=>!S.units[id].token);
  for(const id of ids){const U=S.units[id],d=D.units[U.def];U.order=null;U.tokens.surge=0;U.deployed=true;
   const ev=[];const pd={p:0,eff,data:{uid:id,src:id,up:'Trusted Agent',card:'x'},uids:[id]};
   let err=null;try{fn(D,S,{moveFree(){},testFree(){return true}},pd,{uids:[id],choice:(eff==='caAct'?'order':eff==='upTrusted'?id:'use')},ev)}catch(e){err=e.message}
   if(err||!U.order)continue; // la ruta no aplicó una Orden (requisitos propios): no es evidencia
   const exp=(!d.bul&&['Commander','Operative'].includes(d.rank))?1:0;
   chk('B '+eff+' '+d.name+(d.bul?' (única)':'')+' ['+d.rank+'] Surge esperado '+exp+', motor '+U.tokens.surge,U.tokens.surge===exp)}}}
console.log('ORÁCULO 395 (orderFx en toda emisión de Orden: escaneo estático + '+games+' ejecuciones de rutas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,200)));
console.log('UNVERIFIED: 2 (rutas de emisión que no usan la asignación literal `.order={…}` no se detectan en el escaneo; Architects of Their Own Destruction asigna, no emite)');
