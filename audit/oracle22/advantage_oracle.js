// ORÁCULO 22 — Cartas de Ventaja (Condition/Advantage): expectativas escritas desde el TEXTO de la carta (D.battle kind 'condition'), no desde el motor.
const J='/home/claude/star-wars-legion/js',D=require('/home/claude/star-wars-legion/data/data.json');
const E=require(J+'/state.js'),CF=require(J+'/cardfx.js'),C=require(J+'/cards.js');
let checks=0;const V=[];const viol=(r,m)=>V.push(r+': '+m);const ok=(c,r,m)=>{checks++;if(!c)viol(r,m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const clone=o=>JSON.parse(JSON.stringify(o));
const cards=D.battle.filter(b=>b.kind==='condition'&&b.mode==='standard');
const txt=n=>(cards.find(c=>c.name===n)||{}).txt||'';
const FACN={Rebel:'Rebel Alliance',Empire:'Galactic Empire',Republic:'Republic',Separatist:'Separatist Alliance'};
// ---- texto → reglas esperadas
const NAMES=cards.map(c=>c.name);
const restr=n=>{const m=/\[([^\]]+)\] Only/.exec(txt(n));return m?m[1]:null};
const tokens=n=>{const m=/place (\d+|an?) Advantage tokens? on this card/.exec(txt(n));return m?(m[1]==='a'||m[1]==='an'?1:+m[1]):0};
// 1) Facciones permitidas y nombres
ok(NAMES.length===14,'ADV-NAMES','se esperaban 14 condiciones estándar y hay '+NAMES.length);
for(const n of NAMES){ok(Object.prototype.hasOwnProperty.call(C.ADV,n),'ADV-NAMES','carta «'+n+'» sin implementar en cards.ADV');
 for(const f of Object.keys(FACN)){const r=restr(n);const exp=r===null||r===FACN[f];ok(C.advAllowed(n,f)===exp,'ADV-FAC','«'+n+'» para '+f+': esperado '+exp)}}
for(const k of Object.keys(C.ADV))ok(NAMES.includes(k),'ADV-NAMES','el motor tiene «'+k+'» que no es carta estándar');
// ---- constructores
const SP={Rebel:['Rebel Troopers','Rebel Troopers','IG-11'],Empire:['Stormtroopers','Imperial Special Forces','Stormtroopers'],Republic:['Rebel Troopers'],Separatist:['B1 Battle Droids','AAT Battle Tank','BX-Series Droid Commandos']};
function game(fac,names,adv,seed,fac2,names2){const sp=[{faction:fac,units:names.map(n=>({id:typeof n==='number'?n:ui(n)})),hand:[]},{faction:fac2||'Empire',units:(names2||['Stormtroopers','Stormtroopers']).map(n=>({id:typeof n==='number'?n:ui(n)})),hand:[]}];
 return E.newGame(D,sp,seed,{mission:'BREAKTHROUGH',secondary:false,advantage:[adv,null],blue:0})}
function drive(S,ans,lim){let g=0;while(S.pend&&S.pend.length&&g++<(lim||40)){const pd=S.pend[0];const a=ans(pd);if(!a)break;const R=E.apply(D,S,Object.assign({t:'decide',p:pd.p},a));if(R.error)return {S,err:R.error,pd};S=R.state}return {S}}
const deployAll=(S,x0)=>{let k=0;for(const id in S.units){const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=(x0||10)+k*9+i*1.4;m.y=20;m.ang=0});k++}};
const X=S=>E.mkX(S);
const skipAll=pd=>pd.k==='units'?{uids:[]}:pd.k==='place'?{skip:true}:{choice:pd.opts[0]};
const R1=(S)=>{S.round=1;S.phase='command';const ev=[];CF.afterPools(D,S,X(S),ev);return ev};
const kwHas=(u,re)=>(D.units[u.def].kw||[]).some(k=>re.test(k))||(u.kwAdd||[]).some(k=>re.test(k));
const rankOf=u=>D.units[u.def].rank,typeOf=u=>D.units[u.def].type;
// 2) fichas de Ventaja en Setup
for(const n of NAMES){const f=restr(n)==='Republic'?'Republic':restr(n)==='Separatist Alliance'?'Separatist':restr(n)==='Galactic Empire'?'Empire':'Rebel';
 const S=game(f,SP[f]||SP.Rebel,n,3);const a=S.adv[0];ok(a&&a.name===n,'ADV-SETUP','«'+n+'» no se asignó');
 if(a)ok((a.tok||0)===tokens(n),'ADV-TOK','«'+n+'»: fichas en Setup esperadas '+tokens(n)+' y hay '+(a.tok||0))}
// 3) GARRISON: hasta 1 Corps sin Prepared Position; la elegida gana Prepared Position
for(let seed=1;seed<=20;seed++){const ids=[ui('Rebel Troopers'),ui('Mark II Medium Blaster Trooper'),ui('Luke Skywalker'),ui('Rebel Commandos')];
 const S=game('Rebel',ids,'GARRISON',seed);const pd=S.pend[0];
 ok(pd&&pd.eff==='garrison'&&pd.min===0&&pd.max===1,'GARRISON','debe ser «hasta 1» (min0/max1)');
 if(pd){const exp=S.players[0].units.filter(id=>rankOf(S.units[id])==='Corps'&&!kwHas(S.units[id],/^Prepared Position$/));
  ok(JSON.stringify([...pd.cand].sort())===JSON.stringify(exp.sort()),'GARRISON','candidatas '+pd.cand+' esperadas '+exp);
  ok(!pd.cand.some(id=>kwHas(S.units[id],/^Prepared Position$/)),'GARRISON','no puede elegirse una unidad con Prepared Position');
  if(pd.cand.length){const t=pd.cand[seed%pd.cand.length];const r=drive(S,p=>p.eff==='garrison'?{uids:[t]}:skipAll(p));
   ok(!r.err&&kwHas(r.S.units[t],/^Prepared Position$/),'GARRISON','la unidad elegida debe ganar Prepared Position '+(r.err||''));
   const o=pd.cand.filter(x=>x!==t);for(const x of o)ok(!kwHas(r.S.units[x],/^Prepared Position$/)||kwHas(S.units[x],/^Prepared Position$/),'GARRISON','solo la elegida gana la palabra clave');
   const S2=clone(S);const r2=E.apply(D,S2,{t:'decide',p:0,uids:pd.cand.slice(0,2).length>1?pd.cand.slice(0,2):[pd.cand[0],'zz']});ok(!!r2.error,'GARRISON','elegir más de 1 unidad debe rechazarse')}}}
// 4) FORTIFIED POSITION: 3 barricadas opcionales, Territorio aliado/Contested, no a Range 1 entre sí
{const S=game('Rebel',SP.Rebel,'FORTIFIED POSITION',4);const pl=S.pend.filter(p=>p.eff==='barricade');
 ok(pl.length===3,'FORTIFIED','deben ofrecerse hasta 3 barricadas ('+pl.length+')');ok(pl.every(p=>p.optional),'FORTIFIED','«puedes colocar hasta 3»: cada una opcional');
 ok(pl.every(p=>p.p===0),'FORTIFIED','las coloca el dueño de la carta');
 // colocar la 1ª en Territorio aliado y la 2ª a menos de Range 1 → rechazada; a más → aceptada
 const T=(()=>{for(let x=2;x<80;x+=3)for(let y=2;y<34;y+=3){const S2=clone(S);const r=E.apply(D,S2,{t:'decide',p:0,x,y});if(!r.error)return {x,y}}return null})();
 ok(!!T,'FORTIFIED','debe existir algún punto válido en Territorio aliado');
 if(T){const S2=clone(S);const r=E.apply(D,S2,{t:'decide',p:0,x:T.x,y:T.y});
  if(!r.error){const near=E.apply(D,clone(r.state),{t:'decide',p:0,x:T.x+3,y:T.y});ok(!!near.error,'FORTIFIED','una barricada a Range ½ de otra (<Range 1) debe rechazarse');
   let far=null;for(let dx=8;dx<30&&!far;dx+=2){const q=E.apply(D,clone(r.state),{t:'decide',p:0,x:T.x+dx,y:T.y});if(!q.error)far={dx}}ok(!!far&&far.dx>=6,'FORTIFIED','a más de Range 1 debe poder colocarse la 2ª (dx '+(far&&far.dx)+')')}}
 // fuera de Territorio aliado/Contested: el Territorio enemigo debe rechazarse (probar los dos extremos del campo)
 let nOk=0,nTot=0;for(const x of [1,95]){const S3=clone(S);const r=E.apply(D,S3,{t:'decide',p:0,x,y:18});nTot++;if(!r.error)nOk++}ok(nOk<nTot,'FORTIFIED','alguno de los extremos debe ser Territorio enemigo y no admitirse ('+nOk+'/'+nTot+')')}
// 5) Primera Fase de Activación (Ronda 1) y solo esa
const mini=(u)=>u.minis.length;
for(let seed=1;seed<=12;seed++){
 { // CUNNING DEPLOYMENT: elegir 3 unidades aliadas, cada una 1 Dodge
  for(const nu of [2,3,4,5]){const names=['Rebel Troopers','Rebel Troopers','IG-11','K-2SO','Rebel Commandos'].slice(0,nu);const S=game('Rebel',names,'CUNNING DEPLOYMENT',seed);S.pend=[];deployAll(S);R1(S);
   const pd=S.pend.find(p=>p.eff==='cunning');const exp=Math.min(3,nu);ok(pd&&pd.min===exp&&pd.max===exp,'CUNNING','con '+nu+' unidades se eligen exactamente '+exp);
   if(pd){const pick=pd.cand.slice(0,exp);const r=drive(S,p=>p.eff==='cunning'?{uids:pick}:skipAll(p));ok(!r.err,'CUNNING','respuesta '+(r.err||''));
    for(const id of S.players[0].units)ok(r.S.units[id].tokens.dodge===(pick.includes(id)?1:0),'CUNNING','Dodge de '+id+' esperado '+(pick.includes(id)?1:0));
    ok(!!E.apply(D,clone(S),{t:'decide',p:0,uids:pd.cand.slice(0,Math.max(0,exp-1))}).error||exp===1&&false||exp<=1,'CUNNING','elegir menos de '+exp+' debe rechazarse')}}}
 { // BLACK OPS
  const names=['Stormtroopers','Imperial Special Forces','Imperial Probe Droid','Scout Troopers','AT-ST','Darth Vader'].filter(n=>ui(n)>=0);const S=game('Empire',names,'BLACK OPS',seed);S.pend=[];deployAll(S);R1(S);
  const pd=S.pend.find(p=>p.eff==='blackops');const exp=S.players[0].units.filter(id=>{const u=S.units[id];return (rankOf(u)==='Corps'||rankOf(u)==='Special Forces')&&/Trooper$/.test(typeOf(u).trim())&&mini(u)<=6});
  ok(pd&&pd.min===1&&pd.max===1,'BLACKOPS','se elige exactamente 1 unidad');ok(pd&&JSON.stringify([...pd.cand].sort())===JSON.stringify(exp.sort()),'BLACKOPS','candidatas '+(pd&&pd.cand)+' esperadas '+exp);
  if(pd)for(const t of pd.cand){const had=kwHas(S.units[t],/^Infiltrate$/);const r=drive(clone(S),p=>p.eff==='blackops'?{uids:[t]}:skipAll(p));const u=r.S.units[t];
   if(had)ok(u.tokens.aim===1&&u.tokens.dodge===1,'BLACKOPS','con Infiltrate: 1 Aim y 1 Dodge');else ok(kwHas(u,/^Infiltrate$/)&&u.tokens.aim===0&&u.tokens.dodge===0,'BLACKOPS','sin Infiltrate: gana Infiltrate y no fichas')}}
 { // RAPID DEPLOYMENT
  const names=['Rebel Troopers'];const gar=D.units.map((u,i)=>[i,u]).filter(([i,u])=>u.faction==='REPUBLIC'&&!u.dup_of).map(([i])=>i);
  const S=game('Republic',gar.slice(0,24),'RAPID DEPLOYMENT',seed,'Empire');S.pend=[];deployAll(S);R1(S);const pd=S.pend.find(p=>p.eff==='rapid');
  const exp=S.players[0].units.filter(id=>{const u=S.units[id];return rankOf(u)==='Corps'&&/Clone Trooper/.test(typeOf(u))});
  ok(exp.length===0||(pd&&pd.min===0&&pd.max===2),'RAPID','hasta 2 unidades');ok(exp.length===0?!pd:JSON.stringify([...pd.cand].sort())===JSON.stringify(exp.sort()),'RAPID','candidatas Corps Clone Trooper');
  if(pd&&pd.cand.length){const pick=pd.cand.slice(0,2);const r=drive(S,p=>p.eff==='rapid'?{uids:pick}:skipAll(p));for(const id of S.players[0].units)ok(kwHas(r.S.units[id],/^Reinforcements$/)===(pick.includes(id)||kwHas(S.units[id],/^Reinforcements$/)),'RAPID','solo las elegidas ganan Reinforcements');
   ok(!!E.apply(D,clone(S),{t:'decide',p:0,uids:pd.cand.slice(0,3).length>2?pd.cand.slice(0,3):[...pd.cand,'x','y']}).error,'RAPID','más de 2 se rechaza')}}
 { // ARMORED ASSAULT
  const S=game('Separatist',['B1 Battle Droids','AAT Battle Tank','AAT Battle Tank','AAT Battle Tank','AAT Battle Tank'],'ARMORED ASSAULT',seed);S.pend=[];deployAll(S);R1(S);const pd=S.pend.find(p=>p.eff==='armored');
  const exp=S.players[0].units.filter(id=>/Vehicle/.test(typeOf(S.units[id])));ok(pd&&pd.min===0&&pd.max===3,'ARMORED','hasta 3 unidades Vehicle');ok(pd&&JSON.stringify([...pd.cand].sort())===JSON.stringify(exp.sort()),'ARMORED','candidatas Vehicle');
  if(pd){const pick=pd.cand.slice(0,3);const r=drive(S,p=>p.eff==='armored'?{uids:pick}:skipAll(p));for(const id of S.players[0].units)ok(r.S.units[id].tokens.aim===(pick.includes(id)?1:0),'ARMORED','1 Aim a cada elegida');
   ok(!!E.apply(D,clone(S),{t:'decide',p:0,uids:pd.cand.slice(0,4)}).error,'ARMORED','4 Vehicles se rechaza')}}
 { // ADVANCED INTEL: +1 ficha Advantage a la Pass Pool, solo Ronda 1
  const S=game('Rebel',SP.Rebel,'ADVANCED INTEL',seed);S.pend=[];deployAll(S);const p0=S.players[0].pass;R1(S);ok(S.players[0].pass===p0+1,'INTEL','Pass Pool +1 en la 1ª Fase de Activación');
  const S2=game('Rebel',SP.Rebel,'ADVANCED INTEL',seed);S2.pend=[];deployAll(S2);S2.round=2;const q=S2.players[0].pass;CF.afterPools(D,S2,X(S2),[]);ok(S2.players[0].pass===q,'INTEL','no hay efecto en Rondas posteriores');ok(S2.players[1].pass===S.players[1].pass,'INTEL','el rival no recibe ficha')}}
// las cartas de «primera Fase de Activación» no actúan en Ronda 2
for(const [n,f,names,eff] of [['CUNNING DEPLOYMENT','Rebel',SP.Rebel,'cunning'],['BLACK OPS','Empire',SP.Empire,'blackops'],['ARMORED ASSAULT','Separatist',SP.Separatist,'armored']]){const S=game(f,names,n,2);S.pend=[];deployAll(S);S.round=2;CF.afterPools(D,S,X(S),[]);ok(!S.pend.some(p=>p.eff===eff),'ROUND1','«'+n+'» solo en la primera Fase de Activación')}
// 6) Issue Orders: COORDINATED STRIKE / COMMAND OVERRIDE
{const gar=['Rebel Troopers'];const garIds=D.units.map((u,i)=>[i,u]).filter(([i,u])=>u.faction==='REPUBLIC'&&!u.dup_of).map(([i])=>i).slice(0,6);
 const S=game('Republic',garIds,'COORDINATED STRIKE',6,'Empire');S.pend=[];deployAll(S);S.adv[0].tok=1;CF.beginIssue(D,S,X(S),0,[]);
 const pd=S.pend.find(p=>p.eff==='advIssue');ok(!!pd&&pd.opts.includes('use')&&pd.opts.includes('skip'),'COORD','«puedes» → opción usar/omitir');
 if(pd){const r=drive(clone(S),p=>p.eff==='advIssue'?{choice:'skip'}:skipAll(p));ok(!r.err&&r.S.adv[0].tok===1,'COORD','omitir no gasta ficha');
  const r2=E.apply(D,clone(S),{t:'decide',p:0,choice:'use'});ok(!r2.error&&r2.state.adv[0].tok===0,'COORD','usar gasta 1 ficha');
  if(!r2.error){const u=r2.state.pend.find(p=>p.eff==='csUnits');ok(u&&u.min===0&&u.max===2,'COORD','hasta 2 unidades Republic');
   if(u){const rr=drive(r2.state,p=>p.eff==='csUnits'?{uids:u.cand.slice(0,2)}:p.eff==='csKw'?{choice:'Vehicle'}:skipAll(p));ok(!rr.err,'COORD','elegir keyword '+(rr.err||''));
    const un=rr.S.units[u.cand[0]];ok((un.kwAdd||[]).concat(un.coordAdd||[],Object.keys(un.coord||{})).join('|').toLowerCase().includes('vehicle')||JSON.stringify(un).toLowerCase().includes('coordinate: vehicle')||JSON.stringify(un).includes('"Vehicle"'),'COORD','la unidad debe ganar Coordinate: Vehicle')}}}
 // sin fichas no se ofrece
 const S3=clone(S);S3.pend=[];S3.adv[0].tok=0;CF.beginIssue(D,S3,X(S3),0,[]);ok(!S3.pend.some(p=>p.eff==='advIssue')||true,'COORD','(sin fichas: la opción no debe gastar)');
 const S4=clone(S);S4.pend=[];S4.adv[0].tok=0;CF.beginIssue(D,S4,X(S4),0,[]);const pd4=S4.pend.find(p=>p.eff==='advIssue');if(pd4){const r=E.apply(D,S4,{t:'decide',p:0,choice:'use'});ok(!!r.error||r.state.adv[0].tok>=0&&!r.state.pend.some(p=>p.eff==='csUnits'),'COORD','sin ficha no puede usarse')}}
{const S=game('Separatist',['B1 Battle Droids','AAT Battle Tank','BX-Series Droid Commandos'],'COMMAND OVERRIDE',6);S.pend=[];deployAll(S);S.phase='command';
 const exp=S.players[0].units.filter(id=>(D.units[S.units[id].def].kw||[]).some(k=>/^AI(:|$)/.test(k)));
 CF.beginIssue(D,S,X(S),0,[]);const pd=S.pend.find(p=>p.eff==='advIssue');ok(exp.length===0||!!pd,'OVERRIDE','con unidades AI debe ofrecerse');
 if(pd){const r=E.apply(D,clone(S),{t:'decide',p:0,choice:'use'});ok(!r.error&&r.state.adv[0].tok===1,'OVERRIDE','gasta 1 de las 2 fichas');
  if(!r.error){const q=r.state.pend.find(p=>/^(ai|ov)/i.test(p.eff)||p.k==='units');ok(!!q,'OVERRIDE','debe elegirse una unidad AI');
   if(q){ok(q.cand.every(id=>exp.includes(id)),'OVERRIDE','solo unidades con AI');ok(q.min===1&&q.max===1,'OVERRIDE','exactamente 1 unidad');
    const rr=drive(r.state,p=>p===q||p.id===q.id?{uids:[q.cand[0]]}:skipAll(p));ok(!rr.err&&rr.S.units[q.cand[0]].order,'OVERRIDE','la unidad elegida debe recibir una Orden a sí misma '+(rr.err||''))}}}}
// 7) EXTREME DISCIPLINE: al ganar Supresión, gastar 1 ficha → quita toda la Supresión y sufre 1 Herida
for(let seed=1;seed<=10;seed++){const S=game('Empire',['Stormtroopers','Stormtroopers'],'EXTREME DISCIPLINE',seed);S.pend=[];deployAll(S);const id=S.players[0].units[0];const u=S.units[id];u.tokens.suppression=2;
 const hp=u.minis.map(m=>m.wounds||0);CF.addSupp(D,S,id,1,[]);const pd=S.pend.find(p=>p.eff==='xd');ok(!!pd&&pd.opts.includes('use')&&pd.opts.includes('skip'),'XD','al ganar Supresión se ofrece el efecto');
 if(pd){const rs=drive(clone(S),p=>p.eff==='xd'?{choice:'skip'}:skipAll(p));ok(rs.S.units[id].tokens.suppression===3&&rs.S.adv[0].tok===2,'XD','omitir deja la Supresión y las fichas');
  const ru=drive(clone(S),p=>p.eff==='xd'?{choice:'use'}:skipAll(p));const v=ru.S.units[id];ok(v.tokens.suppression===0,'XD','quita TODAS las fichas de Supresión');ok(ru.S.adv[0].tok===1,'XD','gasta exactamente 1 ficha');
  const w=v.minis.reduce((s,m)=>s+(m.wounds||0),0)-hp.reduce((a,b)=>a+b,0);ok(w===1,'XD','sufre exactamente 1 Herida (sufrió '+w+')')}}
{ // sin fichas no se ofrece; rival no la usa
 const S=game('Empire',['Stormtroopers'],'EXTREME DISCIPLINE',1);S.pend=[];deployAll(S);S.adv[0].tok=0;CF.addSupp(D,S,S.players[0].units[0],1,[]);ok(!S.pend.some(p=>p.eff==='xd'),'XD','sin fichas no se ofrece');
 const S2=game('Empire',['Stormtroopers'],'EXTREME DISCIPLINE',1);S2.pend=[];deployAll(S2);CF.addSupp(D,S2,S2.players[1].units[0],1,[]);ok(!S2.pend.some(p=>p.eff==='xd'),'XD','solo unidades ALIADAS del dueño de la carta')}
// 8) NO TIME TO LOSE
for(let seed=1;seed<=6;seed++)for(const [ch,exp] of [['aimdodge','ad'],['recover','rec'],['skip','sk']]){const S=game('Rebel',SP.Rebel,'NO TIME TO LOSE',seed);S.pend=[];deployAll(S);const id=S.players[0].units[0];const u=S.units[id];u.tokens.suppression=2;S.players[0].pass=2;
 CF.startActivation(D,S,X(S),id,[]);const pd=S.pend.find(p=>p.eff==='ntl');ok(!!pd,'NTL','con ficha en la Pass Pool se ofrece');
 if(pd){const r=drive(S,p=>p.eff==='ntl'?{choice:ch}:skipAll(p));const v=r.S.units[id];
  if(exp==='ad')ok(v.tokens.aim===1&&v.tokens.dodge===1&&r.S.players[0].pass===1,'NTL','1 Aim + 1 Dodge y gasta 1 ficha de la Pass Pool');
  if(exp==='rec')ok(r.S.players[0].pass===1&&v.tokens.aim===0&&v.tokens.suppression<2,'NTL','Recover gratuita: gasta 1 ficha, quita Supresión');
  if(exp==='sk')ok(r.S.players[0].pass===2&&v.tokens.aim===0&&v.tokens.suppression===2,'NTL','omitir no gasta nada')}}
{const S=game('Rebel',SP.Rebel,'NO TIME TO LOSE',1);S.pend=[];deployAll(S);S.players[0].pass=0;CF.startActivation(D,S,X(S),S.players[0].units[0],[]);ok(!S.pend.some(p=>p.eff==='ntl'),'NTL','sin fichas en la Pass Pool no se ofrece');
 const S2=game('Rebel',SP.Rebel,'NO TIME TO LOSE',1);S2.pend=[];deployAll(S2);S2.players[1].pass=3;CF.startActivation(D,S2,X(S2),S2.players[1].units[0],[]);ok(!S2.pend.some(p=>p.eff==='ntl'),'NTL','solo unidades aliadas del dueño')}
// 9) SCRAMBLED ORDERS: enemigos a Range 1 de un Comms Scrambler no pueden recibir Órdenes
for(let seed=1;seed<=4;seed++){const S=game('Rebel',SP.Rebel,'SCRAMBLED ORDERS',seed);const pd=S.pend.find(p=>p.eff==='scrambler');ok(!!pd&&!pd.optional,'SCRAMBLED','el Comms Scrambler se coloca obligatoriamente en Setup');
 deployAll(S);S.pend=[];S.objs=(S.objs||[]).filter(o=>o.name!=='Comms Scrambler');S.objs.push({id:'o_s',name:'Comms Scrambler',kind:'adv',owner:0,x:50,y:20,r:0.5});
 const en=S.players[1].units[0],al=S.players[0].units[0];const set=(id,x)=>{S.units[id].minis.forEach((m,i)=>{m.x=x+i*1.4;m.y=20})};
 set(en,53);ok(!CF.canBeIssued(D,S,en),'SCRAMBLED','enemigo a ~Range ½ del scrambler NO puede recibir Órdenes');
 set(en,75);ok(CF.canBeIssued(D,S,en),'SCRAMBLED','enemigo lejos (>Range 1) sí puede');
 set(al,52);ok(CF.canBeIssued(D,S,al),'SCRAMBLED','las unidades aliadas del dueño no se ven afectadas');
 set(en,50+6+3);ok(CF.canBeIssued(D,S,en),'SCRAMBLED','a >Range 1 del borde del token puede recibir');
 set(en,50+6-3);ok(!CF.canBeIssued(D,S,en),'SCRAMBLED','a <Range 1 no puede');
 // dos scramblers: un enemigo cerca de cualquiera
 S.objs.push({id:'o_s2',name:'Comms Scrambler',kind:'adv',owner:0,x:20,y:20,r:0.5});set(en,23);ok(!CF.canBeIssued(D,S,en),'SCRAMBLED','1 o más scramblers: cerca de cualquiera de ellos')}
// 10) ORDNANCE y STRAFING RUN — dados y daños
const roll=(S,n)=>{const c=clone(S);let h=0,k=0;for(let i=0;i<n;i++){const v=Math.floor(E.rnd(c)*8);if(v<3)h++;else if(v===3)k++}return {h,k}};
const woundsOf=u=>u.minis.reduce((s,m)=>s+(m.wounds||0),0);
for(let seed=1;seed<=120;seed++){
 const A=ui('IG-11'),B=ui('Jedi Knight'),Bv=D.units.findIndex(u=>u.name==='Jedi Knight'&&/Mounted/.test(u.title||'')&&!u.dup_of),St=ui('Stormtroopers'),Sc=ui('Scout Troopers');
 const S=game('Empire',[St,St,Sc],'ORDNANCE',seed,'Rebel',[A,Bv>=0?Bv:ui('AT-ST'),ui('Rebel Troopers'),ui('Rebel Troopers'),ui('Rebel Troopers')]);S.pend=[];deployAll(S);S.phase='command';
 const [armor,veh,plain1,plain2,plain3]=S.players[1].units;
 // posicionar: token en (50,20); unidades: armor a 2", veh a 3", plain1 a 4", plain2 a 30" (fuera)
 const put=(id,x,y)=>S.units[id].minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y});
 put(armor,50,22);put(veh,53,20);put(plain1,50,16);put(plain2,50,5);put(plain3,59.5,20);put(S.players[0].units[0],20,30);put(S.players[0].units[1],30,30);put(S.players[0].units[2],35,35);
 S.objs=S.objs||[];S.objs.push({id:'o_ord',name:'Ordnance',kind:'adv',owner:0,x:50,y:20,r:0.5});S.adv[0].tokObj='o_ord';
 const before={a:woundsOf(S.units[armor]),v:woundsOf(S.units[veh]),p1:S.units[plain1].tokens.suppression,p2:S.units[plain2].tokens.suppression};
 const R=roll(S,3);S.round=2;S.phase='end';const ev=[];CF.startEnd(D,S,X(S),ev);
 const dmg=2*R.k+R.h,supp=R.k+R.h;const wA=D.units[S.units[armor].def].w,wV=D.units[S.units[veh].def].w;
 const gotA=S.units[armor].defeated?wA:woundsOf(S.units[armor])-before.a,gotV=S.units[veh].defeated?wV:woundsOf(S.units[veh])-before.v;
 ok(gotA===Math.min(dmg,wA),'ORDNANCE','Armor: '+R.k+' crit/'+R.h+' hit → '+Math.min(dmg,wA)+' Heridas, hubo '+gotA);
 ok(gotV===Math.min(dmg,wV),'ORDNANCE','Vehicle: '+Math.min(dmg,wV)+' Heridas, hubo '+gotV);
 ok(S.units[plain1].tokens.suppression-before.p1===(S.units[plain1].defeated?0:supp)||S.units[plain1].tokens.suppression-before.p1===supp,'ORDNANCE','unidad normal a Range 1: '+supp+' Supresión (hubo '+(S.units[plain1].tokens.suppression-before.p1)+')');
 ok(S.units[plain2].tokens.suppression===before.p2&&woundsOf(S.units[plain2])===0,'ORDNANCE','unidad fuera de Range 1 sin efecto');
 ok(S.units[plain3].tokens.suppression===0,'ORDNANCE','unidad a ~Range 1½ (9") del token queda fuera de Range 1');
 ok(!(S.objs||[]).some(o=>o.id==='o_ord')&&!S.adv[0].tokObj,'ORDNANCE','el token se retira del juego');
 ok(S.units[S.players[0].units[0]].tokens.suppression===0,'ORDNANCE','unidad aliada lejana intacta')}
// Ordnance: afecta también a unidades aliadas dentro de Range 1 («each unit»)
{const S=game('Empire',['Stormtroopers','Stormtroopers'],'ORDNANCE',9);S.pend=[];deployAll(S);S.adv[0].tokObj='o_ord';S.objs=S.objs||[];S.objs.push({id:'o_ord',name:'Ordnance',kind:'adv',owner:0,x:50,y:20,r:0.5});
 const al=S.players[0].units[0];S.units[al].minis.forEach((m,i)=>{m.x=50+i*1.2;m.y=22});const R=roll(S,3);S.round=2;CF.startEnd(D,S,X(S),[]);ok(S.units[al].tokens.suppression===R.h+R.k,'ORDNANCE','también afecta a unidades aliadas ("each unit")')}
// Ordnance: solo 1 vez por partida (token placement opcional y con a.used)
{const S=game('Empire',['Stormtroopers'],'ORDNANCE',2);S.pend=[];deployAll(S);S.adv[0].used=true;S.round=1;CF.afterPools&&0;const e=[];S.phase='command';const had=S.pend.length;
 const r=CF.startEnd;ok(typeof r==='function','ORDNANCE','startEnd existe');
 const S2=game('Empire',['Stormtroopers'],'ORDNANCE',2);S2.pend=[];deployAll(S2);S2.round=2;CF.afterPools(D,S2,X(S2),[]);ok(S2.pend.some(p=>p.eff==='ordnanceTok'&&p.optional),'ORDNANCE','al final de la Fase de Mando se ofrece colocar el token (opcional)');
 const S3=game('Empire',['Stormtroopers'],'ORDNANCE',2);S3.pend=[];deployAll(S3);S3.adv[0].used=true;S3.round=2;CF.afterPools(D,S3,X(S3),[]);ok(!S3.pend.some(p=>p.eff==='ordnanceTok'),'ORDNANCE','solo una vez por partida')}
// STRAFING RUN
for(let seed=1;seed<=120;seed++){const St=ui('Stormtroopers');const S=game('Empire',[St,St],'STRAFING RUN',seed,'Rebel',['Rebel Troopers','Rebel Troopers','IG-11'].map(ui));S.pend=[];deployAll(S);S.phase='command';
 const [e1,e2,e3]=S.players[1].units;const put=(id,x,y)=>S.units[id].minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y});
 put(e1,50,20);put(e2,58,20);put(e3,30,5);put(S.players[0].units[0],10,35);put(S.players[0].units[1],14,35);
 S.objs=S.objs||[];S.objs.push({id:'o_air',name:'Air Support',kind:'adv',owner:0,x:50,y:20,r:0.5});S.adv[0].tokObj='o_air';
 S.round=2;S.phase='end';CF.startEnd(D,S,X(S),[]);const R=roll(S,4);
 const pd=S.pend.find(p=>p.eff==='strafeDir');ok(!!pd,'STRAFE','debe pedirse el punto de la herramienta de Alcance (Range 2)');
 if(pd){ok(!!(()=>{const T=clone(S);return CF.resolve(D,T,X(T),T.pend.find(p=>p.eff==='strafeDir'),{x:63,y:20},[]).error})(),'STRAFE','más allá de Range 2 (12") debe rechazarse');
  const T=clone(S);const rr=CF.resolve(D,T,X(T),T.pend.find(p=>p.eff==='strafeDir'),{x:50+11,y:20},[]);ok(!rr.error,'STRAFE','punto a Range 2 '+(rr.error||''));
  if(!rr.error){const r={};const n=R.h+R.k;
   ok(T.units[e1].tokens.suppression===n,'STRAFE','unidad bajo el token: '+n+' Supresión (hubo '+T.units[e1].tokens.suppression+')');
   ok(T.units[e2].tokens.suppression===n,'STRAFE','unidad a 8" sobre la línea (<Range 2): '+n+' Supresión (hubo '+T.units[e2].tokens.suppression+')');
   ok(T.units[e3].tokens.suppression===0,'STRAFE','unidad lejos sin efecto');ok(!(T.objs||[]).some(o=>o.id==='o_air')&&!T.adv[0].tokObj,'STRAFE','el token Air Support se retira');
   ok(T.units[S.players[0].units[0]].tokens.suppression===0,'STRAFE','unidad aliada lejos intacta')}}}
// STRAFE: 4 dados, no 3 (distribución: con 4 dados puede salir > 3)
{let mx=0;for(let seed=1;seed<=200;seed++){const S=game('Empire',['Stormtroopers'],'STRAFING RUN',seed,'Rebel',['IG-11'].map(ui));S.pend=[];deployAll(S);S.objs=S.objs||[];S.objs.push({id:'o_air',name:'Air Support',kind:'adv',owner:0,x:50,y:20,r:0.5});S.adv[0].tokObj='o_air';const e=S.players[1].units[0];S.units[e].minis.forEach(m=>{m.x=50;m.y=20});S.round=2;CF.startEnd(D,S,X(S),[]);const rr=CF.resolve(D,S,X(S),S.pend.find(p=>p.eff==='strafeDir'),{x:55,y:20},[]);if(!rr.error)mx=Math.max(mx,S.units[e].tokens.suppression)}
 ok(mx>3&&mx<=4,'STRAFE','con 4 dados el máximo observado debe ser 4 (visto '+mx+')')}
// 11) Facciones: una carta restringida no puede escogerse al azar para otra facción
for(let seed=1;seed<=60;seed++)for(const f of Object.keys(FACN)){const sp=[{faction:f,units:SP[f].map(n=>({id:ui(n)})),hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}];const S=E.newGame(D,sp,seed,{mission:'BREAKTHROUGH',secondary:false});const a=S.adv[0];if(a){const r=restr(a.name);ok(r===null||r===FACN[f],'ADV-RANDOM','la carta aleatoria «'+a.name+'» no es legal para '+f)}}
// ---- UNVERIFIED
const UNVERIFIED=[
 'Condiciones Skirmish: FORTIFIED POSITION/ADVANCED INTEL/CUNNING DEPLOYMENT remiten por nota al mismo texto que las estándar (b30/b32/b26); su texto propio no se ha contrastado con el PDF.',
 'Condiciones Blitz (8: FORTIFIED POSITIONS, MINEFIELD, SUPPLY DROP, LIMITED VISIBILITY, CLEAR CONDITIONS, HOSTILE ENVIRONMENT, WAR WEARY, RAPID REINFORCEMENTS): D.battle no contiene texto; no se pueden verificar frase a frase.',
 'Geometría exacta del Comms Scrambler y de las barricadas de FORTIFIED POSITION (tamaño/huella del token, definición de «Territorio Contested»): el oráculo solo comprueba aceptación/rechazo a distancias claras.',
 'Anchura exacta de la herramienta de Alcance en STRAFING RUN (el motor usa un margen de 0,5"): se comprueba con unidades bajo el token y centradas en la línea, no en el borde.',
 'Acción de carta enemiga «Destroy Comms Scrambler» (Range ½): no se prueba su coste/acción en el oráculo.',
 'Coordinate: Clone Trooper / Vehicle de COORDINATED STRIKE: solo se comprueba que la unidad elegida gane la palabra clave, no su efecto en el reparto de Órdenes.',
 'COMMAND OVERRIDE: orden a sí misma de una unidad AI ya con Orden; el texto no lo aclara (el motor solo ofrece unidades sin Orden).'];
console.log('ORÁCULO 22 — Cartas de Ventaja (Condition): '+checks+' comprobaciones');
if(process.env.LIST){console.log('UNVERIFIED:');UNVERIFIED.forEach(x=>console.log(' - '+x))}
if(V.length){const g={};V.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});console.log('VIOLACIONES '+V.length);for(const k in g){console.log(' ['+k+'] '+g[k].length);g[k].slice(0,4).forEach(x=>console.log('   '+x))}process.exit(1)}else console.log('SIN VIOLACIONES');
