// ===== K8 fichas de estado por arma: Poison X, Immobilize X, Ion X, (glosario p.51-52) =====
const TY={trooper:'Trooper',droid:'Droid Trooper',veh:'Ground Vehicle'};
const tokOf=(r,k)=>r?(r.defU.tokens[k]||0):-1;
for(const [kwn,key,okTypes] of [['Poison','poison',['trooper']],['Immobilize','immobilize',['trooper','droid','veh']],['Ion','ion',['droid','veh']]])
 for(const X of [1,2,3])for(const ty of ['trooper','droid','veh'])for(const pre of [0,1])for(const wounded of [true,false]){
  const r=shoot({w:{dice:{red:2},kw:[kwn+' '+X]},atk:['hit','hit'],dtype:TY[ty],dcol:'red',def:wounded?[]:['block','block'],pre:(T,X_,EN)=>{if(pre)T.units[EN].tokens[key]=pre}});
  if(!r||!r.sum){V(kwn.toUpperCase(),'sin resultado '+ty);continue}
  const gain=(wounded&&okTypes.includes(ty))?X:0;
  chk(kwn.toUpperCase(),tokOf(r,key)===pre+gain&&wd(r)===(wounded?2:0),kwn+' '+X+' vs '+TY[ty]+' previo '+pre+' '+(wounded?'con':'sin')+' heridas: esperado '+(pre+gain)+' fichas, motor '+tokOf(r,key)+' (heridas '+wd(r)+')')}
// el arma SIN la palabra clave no pone fichas; las fichas de otro tipo no se mezclan
{const r=shoot({w:{dice:{red:2},kw:['Poison 2']},atk:['hit','hit'],dtype:TY.trooper,dcol:'red'});chk('POISON',tokOf(r,'ion')===0&&tokOf(r,'immobilize')===0,'Poison no debe dar Ion/Immobilize')}
{const r=shoot({w:{dice:{red:2},kw:[]},atk:['hit','hit'],dtype:TY.trooper,dcol:'red'});chk('POISON',tokOf(r,'poison')===0&&tokOf(r,'ion')===0&&tokOf(r,'immobilize')===0,'sin palabra clave no hay fichas')}

// ===== K9 efectos de las fichas al activarse / terminar la Activación =====
function endAct(o){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0});const {T,X,f}=sc;const ia=synthA({},{});T.units[X].def=ia;Object.assign(T.units[X].tokens,o.tok||{});T.units[X].tokens.suppression=0;T.units[X].actions;if(o.type)D.units[ia].type=o.type;if(o.pre)o.pre(T,X);
 const r=ap(T,{t:'endActivation',p:f,uid:X});if(r.error)return {err:r.error};let S=r.state,g=0;while(S.pend&&S.pend[0]&&g++<20){const q=S.pend[0];const a=ap(S,q.k==='place'?{t:'decide',p:q.p,skip:true}:{t:'decide',p:q.p,choice:q.opts&&(q.opts.find(x=>x!=='skip'&&x!=='no')||q.opts[0])});if(a.error)break;S=a.state}
 return {S,u:S.units[X],wnd:S.units[X].minis.filter(m=>m.dead).length}}
// Poison: sufre 1 herida por ficha al terminar la Activación y se quitan todas
for(const n of [0,1,2,3]){const r=endAct({tok:{poison:n}});if(r.err){V('POISON','endActivation error '+r.err);continue}
 const dead0=0;chk('POISON',(r.u.tokens.poison||0)===0,'Poison '+n+': fichas tras la Activación '+(r.u.tokens.poison)+' (esperado 0)');
 const w1=D.units[r.u.def].wounds||1,nm0=D.units[r.u.def].nmini||1;const lost=r.u.minis.reduce((t,m)=>t+(m.wounds||0),0)+r.wnd*w1;chk('POISON',r.wnd===Math.min(n,nm0)||lost===Math.min(n,nm0*w1),'Poison '+n+': heridas recibidas '+lost+' (minis caídas '+r.wnd+'), esperado '+Math.min(n,nm0*w1))}
// Immobilize e Ion se retiran al terminar; las fichas no persisten
for(const k of ['immobilize','ion']){const r=endAct({tok:{[k]:2}});chk(k.toUpperCase(),!r.err&&(r.u.tokens[k]||0)===0,k+': no se retira al terminar la Activación: '+(r.u&&r.u.tokens[k]))}
// Immobilize: la Velocidad baja 1 por ficha; con 0 no puede Moverse (p.52)
function moveTry(spd,imm){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0});const {T,X,f}=sc;const ia=synthA({},{speed:spd});T.units[X].def=ia;T.units[X].tokens.immobilize=imm;T.units[X].tokens.suppression=0;
 const m0=T.units[X].minis[0];const out={};for(const d of [0.5,1.5,2.5,3.5,4.5]){const r=ap(T,{t:'move',p:f,uid:X,speed:spd-imm>0?spd-imm:1,pos:T.units[X].minis.map((m,j)=>({x:m.x,y:m.y-(j>0?0:0)-d*0+0,ang:0}))});out[d]=r.error?'err':'ok'}return out}
// la prueba directa: pedir un Move de Velocidad s con Immobilize i: debe fallar si s <= i  (p.52)
for(const s of [1,2,3])for(const i of [0,1,2,3]){D.units.length=BASEN;const sc=scene(0,30+2*R_SMALL,{token:0});const {T,X,f}=sc;const ia=synthA({},{speed:s});T.units[X].def=ia;T.units[X].tokens.immobilize=i;T.units[X].tokens.suppression=0;
 const eff=s-i;const m=T.units[X].minis;const goal=Math.max(1,eff);const mk_=(sp)=>({t:'move',p:f,uid:X,speed:sp,pos:m.map((q,j)=>({x:q.x-(j===0?0:0),y:q.y,ang:0}))});
 // mover la columna entera una distancia recta de (eff*6-0.2)" hacia -x (dentro de la Velocidad permitida) y otra de (eff*6+1)" (fuera)
 const mv=(d)=>({t:'move',p:f,uid:X,speed:Math.max(1,Math.min(3,s)),pos:m.map(q=>({x:q.x-d,y:q.y,ang:0}))});
 const rIn=eff>=1?ap(T,mv(eff*6-0.3)):null,rOut=ap(T,mv(Math.max(eff,0)*6+Math.min(1.5,6)));
 if(eff>=1)chk('IMMOB','dentro Speed '+s+' Immobilize '+i,!rIn.error||/cohesi|cohes/i.test(rIn.error||''));
 chk('IMMOB',!!rOut.error,'Speed '+s+' Immobilize '+i+': un Move de '+(Math.max(eff,0)*6+1.5)+'" (> Velocidad efectiva '+eff+') no debería permitirse')}
