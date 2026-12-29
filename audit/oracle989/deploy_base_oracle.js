// ORÁCULO 989: «completely within» / «within» con la PEANA entera en el despliegue (reglamento p.12 y Keywords): Infiltrate (líder y resto COMPLETAMENTE dentro del Territorio aliado) y Prepared Position (líder COMPLETAMENTE dentro; el resto, dentro = alguna parte de la peana)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=2468013;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const Geo=require(J+'geometry.js');const RB=Geo.baseShape('small',0,0,0).r,RBM=Geo.baseShape(Geo.baseKey(D.units[52]),0,0,0).r; /* radio de la peana pequeña (27 mm) */
const names=[...new Set(Object.values(D.battle).filter(b=>b.kind==='deployment'&&b.mode==='standard').map(b=>b.name.toUpperCase()))].filter(n=>D.maps[n]&&D.maps[n].W===72);
const mk=(name,blue,id)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id,upgrades:[]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:103,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.blue=blue;S.round=1;S.mission=Mission.setup(D,S,rnd,name,false);return S};
// frontera vertical entre una celda aliada (izquierda) y no aliada (derecha), lejos de POI y de las esquinas
const borders=S=>{const out=[];for(let y=7.5;y<30;y+=3)for(let x=9;x<63;x+=3){if(Mission.inAllied(S,0,x-1.5,y)&&!Mission.inAllied(S,0,x+1.5,y)&&!(S.mission.poi||[]).some(q=>Math.hypot(q.x-x,q.y-y)<5))out.push([x,y+0.5])}return out};
const mvI=(S,pos)=>{S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy','Heavy']);for(const k in S.units)S.units[k].order={faceup:k==='u1',rank:D.units[S.units[k].def].rank};const A=E.apply(D,S,{t:'activate',p:0,uid:'u1'});if(A.error)return 'activar '+A.error;return E.apply(D,A.state,{t:'move',p:0,uid:'u1',speed:2,infiltrate:true,pos:pos.map(q=>({x:q[0],y:q[1],ang:0}))}).error||null};
for(const name of names){const S0=mk(name,0,31);const bs=borders(S0);if(!bs.length)continue;for(const [bx,by] of bs.slice(0,3)){tick('borde');
 // Infiltrate: 4 miniaturas en fila a lo largo de la frontera (x constante), cada una a dist d del borde por el lado aliado
 for(const [d,ok,tag] of [[RB+0.25,true,'toda la peana dentro'],[RB-0.2,false,'una peana cruza la frontera (centro dentro)'],[1.2,true,'bien dentro']]){
  const S=mk(name,0,31);const pos=[[bx-d,by-1.1],[bx-d,by],[bx-d-1.2,by-1.1],[bx-d-1.2,by]];
  if(tag==='una peana cruza la frontera (centro dentro)'){pos[0]=[bx-0.3,by-1.1]}
  const e=mvI(S,pos);tick('inf');
  chk(name+' Infiltrate '+tag+': '+(ok?'legal':'rechazado')+' ('+e+')',ok?e===null:/COMPLETAMENTE|Territorio/.test(e||''))}
 // Prepared Position: líder (primera miniatura viva) COMPLETAMENTE dentro; el resto «alguna parte»
 const S=mk(name,0,52);S.units.u1.minis.forEach(m=>{m.dead=false});const pd={k:'place',eff:'prepDeploy',uid:'u1',p:0};
 for(const [lx,ok,tag] of [[bx-RBM-0.3,true,'líder entero dentro'],[bx-0.3,false,'líder con la peana cruzando la frontera']]){
  const e=CF.placeCheck(D,S,{},pd,{x:lx,y:by});tick('prep');
  chk(name+' Prepared Position '+tag+' ('+lx.toFixed(2)+'): '+(ok?'aceptado':'rechazado')+' ('+e+')',ok?!e||!/Territorio aliado/.test(e):/Territorio aliado/.test(e||''))}}}
console.log('ORÁCULO 989 (despliegue con peana entera): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,10).join('\n'):'SIN VIOLACIONES');
