// ===== B Beam X y Gunslinger: defensores adicionales (p.33, glosario) =====
function multi(o){D.units.length=BASEN;const sc=scene(0,6+2*R_SMALL,{token:0});if(!sc)return null;const {T,X,EN,f}=sc;
 const ia=synthA(o.w||{dice:{red:2},kw:[]},Object.assign({kw:o.akw||[]},{}));T.units[X].def=ia;T.units[X].minis.forEach((m,j)=>{if(j>0)m.dead=true});T.units[X].tokens.aim=0;
 const es=ids(T,1-f).filter(id=>id!==EN);const ex=[];
 const base=T.units[EN].minis[0];
 // enemigos extra colocados en cadena: cada uno a la distancia indicada del anterior (centro a centro, en y)
 let px=base.x,py=base.y+3.45;
 (o.chain||[]).forEach((d,i)=>{const id=es[i];const U=T.units[id];U.deployed=true;U.defeated=false;U.minis.forEach((m,j)=>{m.dead=j>0;m.x=px+(d.dx||0);m.y=py+(d.dy||0)});px=U.minis[0].x;py=U.minis[0].y;ex.push(id);if(d.type)D.units[U.def].type=d.type});
 QA=BL(60);QD=BL(60);
 return {T,X,EN,f,ex}}
const tryAtk=(m,extra)=>{const act={t:'attack',p:m.f,uid:m.X,target:m.EN,choices:[{mini:0,weapon:1}],extra};const r=ap(m.T,act);return r};
const W1=(kw)=>({dice:{red:2},kw:kw.slice(),rng:'1-3'});
// Beam X: hasta X ataques adicionales con el arma Beam, contra defensores distintos cada uno a Range 1 del anterior, con LOS y sin alcance máximo
for(const X of [1,2,3])for(const nExtra of [1,2,3,4]){
 const m=multi({w:W1(['Beam '+X]),chain:[{dx:0,dy:0},{dx:0,dy:0},{dx:0,dy:0},{dx:0,dy:0}].map((c,i)=>({dx:0,dy:2.5}))});if(!m||m.ex.length<nExtra){continue}
 const extra=m.ex.slice(0,nExtra).map(id=>({target:id,choices:[{mini:0,weapon:1}],beam:true}));
 const r=tryAtk(m,extra);const want=nExtra<=X;
 chk('BEAM',!r.error===want,'Beam '+X+' con '+nExtra+' ataques adicionales: debe '+(want?'permitirse':'rechazarse')+', motor '+(r.error?'rechaza («'+r.error+'»)':'permite'))}
// Beam: el nuevo defensor debe estar a Range 1 del anterior; no necesita estar al alcance del arma
for(const gap of [2,5,8,14]){const m=multi({w:W1(['Beam 1']),chain:[{dx:0,dy:gap}]});if(!m)continue;const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],beam:true}]);
 // la 1ª defensora ocupa y=base+8; la distancia entre peanas es gap-ish (centros): usamos centros
 const dctr=gap;const bgap=dctr-2*R_SMALL*0; const want=(dctr-2*R_SMALL)<=6.001;chk('BEAM',!r.error===want,'Beam: 2º defensor a '+dctr+'" de centro a centro del 1º (hueco '+(dctr-2*R_SMALL).toFixed(2)+'): debe '+(want?'permitirse':'rechazarse')+', motor '+(r.error?'rechaza («'+r.error+'»)':'permite'))}
// Beam: solo con el arma que tiene Beam; sin Beam X no se permite el ataque adicional con beam:true
{const m=multi({w:W1([]),chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],beam:true}]);chk('BEAM',!!r.error,'un arma sin Beam X no puede hacer ataques adicionales de Beam')}
// Beam X y Gunslinger no pueden usarse en el mismo ataque
{const m=multi({w:W1(['Beam 2']),akw:['Gunslinger'],chain:[{dx:0,dy:2.5},{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],beam:true},{target:m.ex[1],choices:[{mini:0,weapon:1}],gun:true}]);chk('BEAM',!!r.error,'Beam y Gunslinger en el mismo ataque deben rechazarse')}
// Gunslinger: 1 vez por ataque, reserva con 1 sola arma a distancia ya aportada a otra reserva
{const m=multi({w:W1([]),akw:['Gunslinger'],chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!r.error,'Gunslinger: defensor adicional con el arma ya usada debe permitirse («'+r.error+'»)')}
{const m=multi({w:W1([]),chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!!r.error,'sin Gunslinger no se puede declarar defensor adicional con un arma ya usada')}
{const m=multi({w:W1([]),akw:['Gunslinger'],chain:[{dx:0,dy:2.5},{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true},{target:m.ex[1],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!!r.error,'Gunslinger solo una vez por ataque')}
{const m=multi({w:{dice:{red:2},kw:[],rng:'melee'},akw:['Gunslinger'],chain:[{dx:0,dy:2.5}]});const r=tryAtk(m,[{target:m.ex[0],choices:[{mini:0,weapon:1}],gun:true}]);chk('GUNSL',!!r.error,'Gunslinger: la reserva adicional debe ser un arma a distancia')}
// ===== T Teamwork: si una de las dos unidades gana Aim/Dodge a Range 2 de la otra, la otra gana 1 ficha del mismo tipo =====
for(const tok of ['aim','dodge'])for(const dist of [4,11,13,20])for(const dir of ['holder','named']){
 D.units.length=BASEN;const sc=scene(0,10,{token:0});if(!sc)continue;const {T,X,EN,f}=sc;const Y=ids(T,f).find(id=>id!==X&&!T.units[id].defeated);
 const nameY='O10Y';const iy=synthD({kw:dir==='holder'?[]:['Teamwork: O10A'],defense:'white'});D.units[iy].name=nameY;const ix=synthA({},{kw:dir==='holder'?['Teamwork: '+nameY]:[]});
 T.units[X].def=ix;T.units[Y].def=iy;T.units[Y].deployed=true;T.units[Y].minis.forEach((m,j)=>{m.dead=false;m.x=10+dist+2*R_SMALL;m.y=14+j*1.15});T.units[Y].tokens.aim=0;T.units[Y].tokens.dodge=0;T.units[X].tokens.aim=0;T.units[X].tokens.dodge=0;
 const r=ap(T,{t:tok,p:f,uid:X});if(r.error){V('TEAMWORK',r.error);continue}const S=settle(r.state);
 const want=dist<=12?1:0;chk('TEAMWORK',S.units[Y].tokens[tok]===want&&S.units[X].tokens[tok]===1,'Teamwork ('+dir+') '+tok+' con aliada a '+dist+'" (hueco '+dist+'): esperado '+want+' ficha para la otra y 1 para la activa, motor '+S.units[Y].tokens[tok]+'/'+S.units[X].tokens[tok])}
// ===== O Target X / Defend X / Disciplined X tras recibir una Orden =====
function orderGame(kw,sup,seed){D.units.length=BASEN;const S0=cmdGame('Rebel',['Rebel Troopers','Rebel Troopers','Rebel Veterans','Luke Skywalker','AT-RT','Rebel Commandos'],'Empire',['Stormtroopers','Stormtroopers','Scout Troopers','Darth Vader','AT-ST','Snowtroopers'],GEN,GEN,seed||5);
 let T=settle(play(S0,34,47).state);const NOM=p=>{const us=ids(T,p).filter(id=>!T.units[id].defeated);return us.find(id=>rankOf(T,id)==='Commander')||us.find(id=>rankOf(T,id)==='Operative')||us.find(id=>/Trooper/.test(D.units[T.units[id].def].type))};
 for(const p of [T.turn,1-T.turn]){T=settle(T);T=settle(ap(T,{t:'nominate',p,uid:NOM(p)}).state)}
 const p=T.turn;const cnt=+/^(\d+)/.exec(D.commands[T.players[p].played].units)[1];const fr=ids(T,p).filter(id=>!T.units[id].defeated&&!T.units[id].order&&!D.units[T.units[id].def].aff);
 const U=fr[0];const base=D.units[T.units[U].def];const sd=clone(base);sd.name='O14T';sd.kw=(base.kw||[]).concat(kw);D.units.push(sd);T.units[U].def=D.units.length-1;T.units[U].tokens.suppression=sup;T.units[U].tokens.aim=0;T.units[U].tokens.dodge=0;
 const r=ap(T,{t:'issue',p,uids:fr.slice(0,cnt)});return {r,U,p}}
for(const [k,X] of [['Target',1],['Target',2],['Defend',1],['Defend',2]])for(const sd of [0]){const g=orderGame([k+' '+X],0);if(g.r.error){V('ORDER',k+': '+g.r.error);continue}const S=settle(g.r.state);const tk=k==='Target'?'aim':'dodge';chk('ORDER',S.units[g.U].tokens[tk]===X,k+' '+X+' tras recibir una Orden: esperado '+X+' ficha(s) de '+tk+', motor '+S.units[g.U].tokens[tk])}
for(const X of [1,2,3])for(const sup of [0,1,2,4]){const g=orderGame(['Disciplined '+X],sup);if(g.r.error){V('ORDER','Disciplined: '+g.r.error);continue}const q=(g.r.state.pend||[]).find(x=>x.eff==='disciplined');const mx=Math.min(X,sup);
 if(mx===0){chk('ORDER',!q,'Disciplined '+X+' sin Supresión no debe preguntar');continue}
 const want=[];for(let n=mx;n>=0;n--)want.push(String(n));chk('ORDER',q&&q.opts.join()===want.join(),'Disciplined '+X+' con '+sup+' Supresión: opciones esperadas '+want.join('/')+', motor '+(q&&q.opts.join('/')));
 if(q){const S1=settle(ap(g.r.state,{t:'decide',p:g.p,choice:String(mx)}).state);chk('ORDER',S1.units[g.U].tokens.suppression===sup-mx,'Disciplined: quitar '+mx+' deja '+(sup-mx)+', motor '+S1.units[g.U].tokens.suppression);
  const S0=settle(ap(g.r.state,{t:'decide',p:g.p,choice:'0'}).state);chk('ORDER',S0.units[g.U].tokens.suppression===sup,'Disciplined: elegir 0 conserva todas ('+sup+'), motor '+S0.units[g.U].tokens.suppression)}}
// Beam: cada ataque adicional usa solo el arma Beam (sus dados) aunque el defensor esté fuera del alcance máximo del arma (más de 3 de Range)
{const m=multi({w:W1(['Beam 3']),chain:[{dx:0,dy:6.5},{dx:0,dy:6.5},{dx:0,dy:6.5}]});if(m){const r=tryAtk(m,m.ex.map(id=>({target:id,choices:[{mini:0,weapon:1}],beam:true})));
 const far=m.T.units[m.ex[2]].minis[0];const dist=Math.hypot(far.x-m.T.units[m.X].minis[0].x,far.y-m.T.units[m.X].minis[0].y);
 chk('BEAM',!r.error&&dist>18,'Beam fuera del alcance máximo del arma ('+dist.toFixed(1)+'" > 18"): debe permitirse («'+r.error+'»)');
 if(!r.error){const pools=r.events.filter(e=>e.t==='extraPool').length;const rolls=r.events.filter(e=>e.t==='roll');chk('BEAM',pools===3&&rolls.length===4&&rolls.every(x=>x.dice.length===2),'Beam 3: esperado 3 reservas adicionales y 4 tiradas de 2 dados, motor '+pools+' reservas y '+rolls.length+' tiradas ('+rolls.map(x=>x.dice.length).join(',')+')')}}}
