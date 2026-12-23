const BL=n=>Array(n).fill('blank');
// ===== I1 Inspire X: al terminar su activación quita hasta X fichas de Supresión en total de OTRAS unidades aliadas a Range 2 =====
function inspire(X,supps,gaps,pickAll){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)return null;const {T,X:Xu,EN,f}=sc;T.units[Xu].def=synthA({},{kw:X?['Inspire '+X]:[]});T.units[Xu].tokens.suppression=3;
 const al=ids(T,f).filter(id=>id!==Xu&&!T.units[id].defeated);supps.forEach((s,i)=>{const U=T.units[al[i]];U.deployed=true;U.tokens.suppression=s;const lead=T.units[Xu].minis[0];U.minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+gaps[i]+2*R_SMALL;m.y=lead.y-0.0+i*3})});
 // las demás unidades aliadas lejos
 al.slice(supps.length).forEach((id,i)=>{T.units[id].minis.forEach((m,j)=>{m.x=60+i*3;m.y=50+j})});
 let r=ap(T,{t:'endActivation',p:f,uid:Xu});if(r.error)return {err:r.error};let S=r.state,g=0;
 while(S.pend&&S.pend[0]&&S.pend[0].eff==='inspire'&&g++<20){const q=S.pend[0];const c=q.opts.find(o=>o!=='skip')||'skip';const r2=ap(S,{t:'decide',p:q.p,choice:pickAll===false?'skip':c});if(r2.error)return {err:r2.error};S=r2.state}
 return {S,Xu,al}}
for(const X of [0,1,2,3])for(const [supps,gaps] of [[[2,2],[3,5]],[[1,0,2],[3,6,2]],[[3],[11.9]],[[3],[12.5]],[[2,2],[3,20]],[[0,0],[3,4]]]){
 const r=inspire(X,supps,gaps);if(!r||r.err){V('INSPIRE','sin resultado '+(r&&r.err));continue}
 let el=0;supps.forEach((s,i)=>{if(gaps[i]<=12.001)el+=s});const want=Math.min(X,el);let rem=0;supps.forEach((s,i)=>{rem+=s-r.S.units[r.al[i]].tokens.suppression});
 chk('INSPIRE',rem===want,'Inspire '+X+' aliadas con '+supps.join(',')+' Supresión a '+gaps.join(',')+'": esperado quitar '+want+', motor '+rem);
 chk('INSPIRE',r.S.units[r.Xu].tokens.suppression===3,'Inspire no quita Supresión a la propia unidad')}
{const r=inspire(2,[2,2],[3,5],false);chk('INSPIRE',r&&r.S&&r.S.units[r.al[0]].tokens.suppression===2,'Inspire: «hasta X» permite no quitar ninguna')}
// ===== P1 Primitive: contra Armor X, tras Impact X, todos los críticos pasan a impactos =====
for(const prim of [false,true])for(const A of [0,1,2,5])for(const atk of [['crit','crit','hit'],['crit','hit','hit','hit'],['hit','hit']])for(const Imp of [0,1,2]){
 const r=rng({atk,dkw:A?['Armor '+A]:[],dtype:'Ground Vehicle',def:BL(10),w:{dice:{red:atk.length},kw:(prim?['Primitive']:[]).concat(Imp?['Impact '+Imp]:[])}});if(!r||!r.sum){V('PRIMIT','sin resultado');continue}
 let h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;
 if(A){const k=Math.min(Imp,h);h-=k;c+=k;if(prim){h+=c;c=0}const cn=Math.min(A,h);h-=cn}
 chk('PRIMIT',wd(r)===h+c&&r.sum.crits===c,'Primitive='+prim+' Armor '+A+' Impact '+Imp+' dados '+atk.join(',')+': esperado '+h+' impactos y '+c+' críticos, motor '+r.sum.hits+'/'+r.sum.crits)}
// ===== N1 Incognito: no puede ser atacada por unidades que no estén a Range 1; pierde Incognito al atacar o defender =====
for(const dist of [3,5.9,6.5,10])for(const inc of [true,false]){
 const r=rng({atk:Array(2).fill('hit'),dkw:inc?['Incognito']:[],dx:dist+2*R_SMALL,w:{dice:{red:2},kw:[],rng:'1-3'},def:BL(6)});const ok=!!(r&&r.sum);const want=!inc||dist<=6.001;
 chk('INCOG',ok===want,'Incognito='+inc+' atacante a '+dist+'": debe '+(want?'poder':'no poder')+' atacar, motor '+(ok?'ataca':'rechaza'));
 if(ok&&inc)chk('INCOG',r.defU.incogLost===true,'Incognito: debe quedar marcada como perdida tras defender')}
for(const inc of [true]){const r=rng({atk:Array(2).fill('hit'),aover:{kw:inc?['Incognito']:[]},def:BL(6),w:{dice:{red:2},kw:[]}});if(!r||!r.sum){V('INCOG','sin resultado atacando');continue}chk('INCOG',(r.atkU.incogLost===true)===inc,'Incognito atacante='+inc+': debe '+(inc?'perderla':'no cambiar')+' al atacar, motor incogLost='+r.atkU.incogLost)}
// ===== C1 Observe X / Take Cover X / Distract: acciones de carta de keyword =====
function ucard(kw,name,pre,after){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)return null;const {T,X,EN,f}=sc;T.units[X].def=synthA({},{kw:[kw]});if(pre)pre(T,X,EN,f);
 const r=ap(T,{t:'ucard',p:f,uid:X,name});if(r.error)return {err:r.error};const q=(r.state.pend||[]).find(x=>x.eff==='ucardTgt');return {r,q,T,X,EN,f}}
const sameSet=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
for(const X of [1,2,3])for(const g of [8,17.9,18.6,30]){
 const o=ucard('Observe '+X+' (action)','Observe',(T,Xu,EN)=>{const lead=T.units[Xu].minis[0];T.units[EN].minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+g+2*R_SMALL;m.y=lead.y});});if(!o||o.err){V('OBSERVE','error '+(o&&o.err));continue}
 const want=g<=18.001;const has=!!(o.q&&o.q.cand.includes(o.EN));chk('OBSERVE',has===want,'Observe '+X+' enemigo a '+g+'": debe '+(want?'ser':'no ser')+' candidato (Range 3 y LOS), motor '+(has?'candidato':'no candidato'));
 if(has){const r2=ap(o.r.state,{t:'decide',p:o.f,uids:[o.EN]});if(r2.error){V('OBSERVE',r2.error);continue}const S=settle(r2.state);chk('OBSERVE',S.units[o.EN].tokens.observation===X,'Observe '+X+': el enemigo debe ganar '+X+' fichas de Observation, motor '+S.units[o.EN].tokens.observation)}}
for(const X of [1,2,3])for(const gaps of [[3,5,8],[3,11.5,12.5],[13,14,20]]){
 const o=ucard('Take Cover '+X+' (free action)','Take Cover',(T,Xu,EN,f)=>{const al=ids(T,f).filter(id=>id!==Xu&&!T.units[id].defeated);const lead=T.units[Xu].minis[0];gaps.forEach((g,i)=>{const U=T.units[al[i]];U.deployed=true;U.tokens.dodge=0;U.minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+g+2*R_SMALL;m.y=lead.y+4+i*2.5})});al.slice(gaps.length).forEach((id,i)=>{T.units[id].minis.forEach((m,j)=>{m.x=60+i*3;m.y=50+j})});T.__al=al});
 if(!o||o.err){V('TAKECOVER','error '+(o&&o.err));continue}const al=o.T.__al;const want=gaps.map((g,i)=>g<=12.001?al[i]:null).filter(Boolean);
 if(!want.length){chk('TAKECOVER',!o.q||!o.q.cand.length,'Take Cover sin aliadas a Range 2 no debe tener candidatas');continue}
 chk('TAKECOVER',o.q&&sameSet(o.q.cand.filter(c=>al.slice(0,gaps.length).includes(c)),want)&&o.q.max===Math.min(X,o.q.cand.length),'Take Cover '+X+' aliadas a '+gaps.join(',')+'": candidatas esperadas '+want.join(',')+' (máx '+X+'), motor '+(o.q&&o.q.cand.join(','))+' (máx '+(o.q&&o.q.max)+')');
 if(o.q){const pick=want.slice(0,X);const r2=ap(o.r.state,{t:'decide',p:o.f,uids:pick});if(r2.error){V('TAKECOVER',r2.error);continue}const S=settle(r2.state);chk('TAKECOVER',pick.every(id=>S.units[id].tokens.dodge===1)&&want.filter(id=>!pick.includes(id)).every(id=>S.units[id].tokens.dodge===0),'Take Cover '+X+': cada unidad elegida gana exactamente 1 Dodge y las demás ninguna')}}
for(const [g,tp] of [[5,'Trooper'],[11.9,'Trooper'],[12.6,'Trooper'],[5,'Ground Vehicle']]){
 const o=ucard('Distract (free action)','Distract',(T,Xu,EN)=>{const lead=T.units[Xu].minis[0];T.units[EN].minis.forEach((m,j)=>{m.dead=j>0;m.x=lead.x+g+2*R_SMALL;m.y=lead.y});D.units[T.units[EN].def].type=tp});if(!o||o.err){V('DISTRACT','error '+(o&&o.err));continue}
 const want=g<=12.001&&tp==='Trooper';const has=!!(o.q&&o.q.cand.includes(o.EN));chk('DISTRACT',has===want,'Distract contra '+tp+' a '+g+'": debe '+(want?'ser':'no ser')+' candidato, motor '+(has?'candidato':'no candidato'))}
// ===== R1 Repair X: Capacity Y / Treat X: Capacity Y — quita en total hasta X fichas (Herida/Ion/Daño o Herida/Veneno) o restaura hasta X miniaturas; Range 1 y LOS; Capacity Y usos =====
const UPI=D.upgrades.findIndex(u=>!/Add \d+ /.test(u.txt||''));
function capGame(kind,Xn,cap,tgtType,wounds,ion,vdmg,poison,gap,used){D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)return null;const {T,X,f}=sc;
 T.units[X].caps=[{kind,x:Xn,cap,used:used||0,name:'Kit',up:UPI}];
 const Y=ids(T,f).find(id=>id!==X&&!T.units[id].defeated);const U=T.units[Y];const iy=synthD({type:tgtType,wounds:6,defense:'white'});U.def=iy;U.deployed=true;U.minis.forEach((m,j)=>{m.dead=j>0;if(j>0)m.old=true;m.x=T.units[X].minis[0].x+gap+2*R_SMALL;m.y=T.units[X].minis[0].y});U.minis[0].wounds=wounds;U.tokens.ion=ion;U.tokens.vdmg=vdmg;U.tokens.poison=poison;
 T.units[Y].tokens.suppression=0;ids(T,f).filter(id=>id!==X&&id!==Y).forEach((id,i)=>{T.units[id].minis.forEach((m,j)=>{m.x=60+i*3;m.y=50+j})});
 return {T,X,Y,f}}
const nTok=(U,kind)=>(U.minis[0].wounds||0)+(kind==='Repair'?(U.tokens.ion||0)+(U.tokens.vdmg||0):(U.tokens.poison||0));
for(const kind of ['Repair','Treat'])for(const Xn of [1,2,3])for(const [w,io,vd,po] of [[3,0,0,0],[1,2,0,0],[0,1,1,0],[2,0,0,2],[0,0,0,0],[0,0,0,3],[1,0,3,0]]){
 const tt=kind==='Repair'?'Ground Vehicle':'Trooper';const g=capGame(kind,Xn,2,tt,w,io,vd,po,3);if(!g)continue;
 const before=nTok(g.T.units[g.Y],kind);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:kind+' '+Xn+' (Kit)'});
 if(before===0){chk('REPAIR',!!r.error||!(r.state.pend||[]).some(q=>q.cand&&q.cand.includes(g.Y)),kind+' sin nada que quitar no debe ofrecer objetivo');continue}
 if(r.error){V('REPAIR',kind+' '+Xn+': '+r.error);continue}let S=r.state;const q=(S.pend||[]).find(x=>x.eff==='capTgt');if(!q){V('REPAIR',kind+': sin selección de objetivo');continue}
 S=settle(ap(S,{t:'decide',p:g.f,uids:[g.Y]}).state);const after=nTok(S.units[g.Y],kind);const want=Math.min(Xn,before);
 chk('REPAIR',before-after===want,kind+' '+Xn+' con '+w+' Heridas, '+io+' Ion, '+vd+' Daño, '+po+' Veneno: esperado quitar '+want+', motor '+(before-after))}
// alcance (Range 1 y LOS) y capacidad
for(const gap of [3,5.9,6.6,12]){const g=capGame('Treat',1,2,'Trooper',2,0,0,0,gap);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:'Treat 1 (Kit)'});const has=!r.error&&(r.state.pend||[]).some(q=>q.cand&&q.cand.includes(g.Y));chk('REPAIR',has===(gap<=6.001),'Treat con aliada a '+gap+'": debe '+(gap<=6.001?'poder':'no poder')+' elegirla, motor '+(has?'puede':'no puede'))}
for(const [cap,used] of [[2,0],[2,1],[2,2],[1,1]]){const g=capGame('Treat',1,cap,'Trooper',3,0,0,0,3,used);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:'Treat 1 (Kit)'});const can=!r.error;chk('REPAIR',can===(used<cap),'Treat Capacity '+cap+' con '+used+' usos: debe '+(used<cap?'poder':'no poder')+' usarla, motor '+(can?'puede':'no puede'))}
// los droides y vehículos no pueden recibir Treat y los Trooper no Droide no pueden recibir Repair
for(const [kind,tt] of [['Treat','Droid Trooper'],['Treat','Ground Vehicle'],['Repair','Trooper']]){const g=capGame(kind,1,2,tt,2,1,1,1,3);const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:kind+' 1 (Kit)'});const has=!r.error&&(r.state.pend||[]).some(q=>q.cand&&q.cand.includes(g.Y));chk('REPAIR',!has,kind+' no puede elegir un '+tt)}
// Restaurar hasta X miniaturas derrotadas esta Ronda
for(const kind of ['Treat','Repair'])for(const Xn of [1,2,3])for(const nd of [1,2,3]){const tt=kind==='Repair'?'Ground Vehicle':'Trooper';const g=capGame(kind,Xn,2,tt,0,0,0,0,3);if(!g)continue;const U=g.T.units[g.Y];U.minis.forEach((m,j)=>{m.dead=j>0&&j<=nd;m.old=false;if(j>nd&&j>0){m.dead=true;m.old=true}});
 const r=ap(g.T,{t:'ucard',p:g.f,uid:g.X,name:kind+' '+Xn+' (Kit)'});if(r.error){V('RESTORE',kind+': '+r.error);continue}const S=settle(ap(r.state,{t:'decide',p:g.f,uids:[g.Y]}).state);
 const alive=S.units[g.Y].minis.filter(m=>!m.dead).length;const want=1+Math.min(Xn,nd);chk('RESTORE',alive===want,kind+' '+Xn+' con '+nd+' derrotadas esta Ronda: esperado '+want+' miniaturas vivas, motor '+alive)}
UNVERIFIED.push(
 'Repair/Treat: no se prueba la Herida en la carta (que no cuenta como Herida de unidad) ni varios Repair distintos en la misma activación',
 'Observe X: solo se comprueba el candidato y las fichas ganadas, no el gasto de fichas de Observation (oráculo 15) ni su retirada en la Fase Final',
 'Distract: solo candidatos (Range 2, LOS, Trooper); no se comprueba la obligación de atacar a la unidad que usó Distract',
 'Inspire X: no se comprueba con varias unidades con Inspire a la vez ni cuando la unidad termina derrotada',
 'Incognito: solo la regla de Range 1 y la pérdida al defender; no se prueba con Flying Vehicle ni el inicio de activación voluntario',
 'Ram X, Jump X, Guidance, Entourage, Transport y Scout X: requieren movimiento completo o fase de despliegue (cubiertos en parte por los oráculos 4 y 9)'
);
