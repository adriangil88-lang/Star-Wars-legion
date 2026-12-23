function mkX(kw,over,dx){D.units.length=BASEN;const sc=scene(0,dx||(30+2*R_SMALL),{token:0});const {T,X,EN,f}=sc;const ia=synthA({},Object.assign({kw:kw||[]},over||{}));T.units[X].def=ia;T.units[X].tokens.suppression=0;return sc}
const pos0=(S,id)=>{const m=S.units[id].minis.find(q=>!q.dead);return [m.x,m.y]};
const mvA=(sc,S,d,sp)=>({t:'move',p:sc.f,uid:sc.X,speed:sp||2,pos:S.units[sc.X].minis.map(q=>({x:q.x-d,y:q.y,ang:q.ang||0}))});
// ===== U1 Ready X: tras Standby gana X Aim =====
for(const X of [0,1,2,3]){const sc=mkX(X?['Ready '+X]:[]);sc.T.units[sc.X].tokens.aim=1;const r=ap(sc.T,{t:'standby',p:sc.f,uid:sc.X});if(r.error){V('READY','standby error '+r.error);continue}
 chk('READY',r.state.units[sc.X].tokens.aim===1+X&&r.state.units[sc.X].tokens.standby===1,'Ready '+X+': Aim '+r.state.units[sc.X].tokens.aim+' (esperado '+(1+X)+')')}
// Ready no se da con otras acciones (Aim/Dodge/Recover)
{const sc=mkX(['Ready 2']);const r=ap(sc.T,{t:'dodge',p:sc.f,uid:sc.X});chk('READY',!r.error&&r.state.units[sc.X].tokens.aim===0,'Ready no debe dar Aim tras una acción de Dodge')}
// ===== U2 Plodding: solo 1 acción de Movimiento por Activación =====
for(const pl of [true,false]){const sc=mkX(pl?['Plodding']:[]);let r=ap(sc.T,mvA(sc,sc.T,2));if(r.error){V('PLODDING','1er Move: '+r.error);continue}
 const r2=ap(r.state,mvA(sc,r.state,2));chk('PLODDING',pl?!!r2.error:!r2.error,'Plodding='+pl+': 2º Move '+(r2.error?'rechazado':'permitido'))}
// ===== U3 Mobile: Move obligatorio gratuito; si no se hizo, se hace al terminar; sin Reverse =====
for(const mob of [true,false]){const sc=mkX(mob?['Mobile']:[]);const p0=pos0(sc.T,sc.X);const r=ap(sc.T,{t:'endActivation',p:sc.f,uid:sc.X});if(r.error){V('MOBILE','endActivation '+r.error);continue}
 const p1=pos0(r.state,sc.X);const d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);chk('MOBILE',mob?(d>0.5&&d<=D.units[r.state.units[sc.X].def].speed*6+0.01):d<0.001,'Mobile='+mob+': desplazamiento obligatorio '+d.toFixed(2)+'"')}
{const sc=mkX(['Mobile']);const r=ap(sc.T,Object.assign(mvA(sc,sc.T,2),{reverse:true}));chk('MOBILE',!!r.error,'Mobile no puede hacer Reverse Moves')}
// ===== U4 Reliable X: X fichas de Surge al empezar la Fase de Activación =====
for(const X of [0,1,2,3]){D.units.length=BASEN;const ia=synthA({},{kw:X?['Reliable '+X]:[]});const S0=cmdGame('Rebel',[ia,'Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,5);
 let T=settle(play(S0,34,47).state);for(const p of [T.turn,1-T.turn]){T=settle(T);const us=ids(T,p).filter(id=>!T.units[id].defeated);const nom=us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us[0];T=settle(ap(T,{t:'nominate',p,uid:nom}).state)}
 for(let g=0;g<2;g++){const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);T=settle(ap(T,{t:'issue',p,uids:fr.slice(0,cnt)}).state)}
 const uid=ids(T,0).find(id=>T.units[id].def===ia);if(!uid){V('RELIABLE','unidad sin crear');continue}
 chk('RELIABLE',(T.units[uid].tokens.surge||0)===X,'Reliable '+X+': Surge al empezar la fase de Activación '+T.units[uid].tokens.surge+' (fase '+T.phase+')')}
