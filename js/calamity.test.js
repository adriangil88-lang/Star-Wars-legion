const D=require('../data/data.json'),E=require('./state.js'),C=require('./calamity.js'),assert=require('assert');
const f=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const sp=()=>[{faction:'Empire',units:[{id:f('Stormtroopers')},{id:f('Stormtroopers')}],hand:[]},{faction:'Rebel',units:[{id:f('Rebel Troopers')},{id:f('Rebel Troopers')}],hand:[]}];
let S=E.newGame(D,sp(),7,{mission:'PAYLOAD',blue:0,calamity:'weather'});
assert.ok(S.cal&&S.cal.key==='weather','init');
const pl=S.pend.filter(p=>p.eff==='calPlace');assert.strictEqual(pl.length,4,'4 fichas');assert.deepStrictEqual(pl.map(p=>p.p),[0,1,0,1],'azul primero, alterna');
const dec=(p,x,y)=>{const r=E.apply(D,S,{t:'decide',p,x,y});if(!r.error)S=r.state;return r};
let r=dec(0,3,20);assert.ok(r.error,'borde R2');
r=dec(0,30,18);assert.ok(!r.error,'ok1 '+r.error);
console.log(JSON.stringify(S.cal.toks));console.log(S.pend.map(p=>p.eff+':'+p.p).join(' '));r=dec(1,36,18);assert.ok(r.error,'R2 de otra ficha');
r=dec(1,60,18);assert.ok(!r.error,'ok2 '+r.error);
r=dec(0,15,18);assert.ok(!r.error,'ok3 '+r.error);r=dec(1,45,18);assert.ok(!r.error,'ok4 '+r.error);
assert.strictEqual(S.cal.toks.length,4);
console.log('setup ok; pend:',S.pend.map(p=>p.eff),'phase',S.phase,'round',S.round);
// tirada forzada + popup informativo previo
const CF=require('./cardfx.js');
for(const [key,res,eff] of [['weather','block','Flying Debris'],['fauna','block','Apex Predator']]){
 let T=JSON.parse(JSON.stringify(S));T.pend=[];T.cal.key=key;T.cal.toks=[{x:30,y:18,owner:0},{x:60,y:18,owner:1}];T.phase='command';
 for(const id in T.units){T.units[id].deployed=true;T.units[id].minis.forEach((m,i)=>{m.x=10+i;m.y=10;m.ang=0})}
 const ids=Object.keys(T.units);T.units[ids[0]].minis.forEach((m,i)=>{m.x=30+i;m.y=18});
 const ev=[];C.roundStart(D,T,ev,{rollRedDef:()=>res,push:CF.push,addSupp:CF.addSupp});
 assert.strictEqual(T.pend[0].eff,'calAck','popup previo');assert.ok(ev.some(e=>e.t==='calamity'&&e.eff===eff),'evento '+eff);
 const before={};ids.forEach(id=>before[id]=T.units[id].tokens.suppression||0);
 const r=E.apply(D,T,{t:'decide',p:T.pend[0].p,choice:'ok'});assert.ok(!r.error,r.error);
 const after=r.state.units;
 if(eff==='Flying Debris')ids.forEach(id=>{if(id!==ids[0])assert.ok((after[id].tokens.suppression||0)>=1||D.units[after[id].def].courage==='-','lejos de ficha: +1 supp '+id)});
 if(eff==='Apex Predator'){assert.ok((after[ids[0]].tokens.suppression||0)>=1,'cerca de ficha: supp');ids.slice(1).forEach(id=>assert.strictEqual(after[id].tokens.suppression||0,before[id],'lejos: nada'))}
 console.log(eff,'ok')}
// Radiation Storm / Storm Shelter / Magnetic Field
{let T=JSON.parse(JSON.stringify(S));T.pend=[];T.cal.toks=[{x:30,y:18,owner:0}];T.round=1;
 const ids=Object.keys(T.units);const a=ids[0],b=ids[1];
 T.units[a].minis.forEach((m,i)=>{m.x=30+i;m.y=18;m.ang=0});T.units[b].minis.forEach((m,i)=>{m.x=60+i;m.y=10;m.ang=0});
 T.units[a].deployed=T.units[b].deployed=true;
 T.cal.res='blank';T.cal.rd=1;T.cal.key='fusion';
 assert.ok(C.nearTok(D,T,a,1)&&!C.nearTok(D,T,b,1),'near');
 let ev=[];const w0=T.units[b].minis.filter(m=>m.wounds).length;C.actEnd(D,T,b,ev);assert.ok(ev.some(e=>e.card==='Radiation Storm'),'radiación lejos');
 ev=[];C.actEnd(D,T,a,ev);assert.ok(!ev.length,'cerca: nada');
 T.cal.res='block';assert.ok(C.orderOk(D,T,a)&&!C.orderOk(D,T,b),'Magnetic');
 T.cal.key='weather';T.cal.res='surge';T.units[a].tokens.suppression=2;ev=[];C.actStart(D,T,a,ev,CF.push);assert.strictEqual(T.units[a].tokens.suppression,1,'Storm Shelter quita 1');
 console.log('hooks 1 ok')}
{let T=JSON.parse(JSON.stringify(S));T.pend=[];T.cal.key='fauna';T.cal.res='surge';T.cal.rd=T.round;T.cal.toks=[{x:30,y:18,owner:0},{x:60,y:18,owner:1}];
 C.endRound(D,T,[],CF.push);assert.strictEqual(T.pend.length,1,'popup herd azul');
 let r=E.apply(D,T,{t:'decide',p:T.pend[0].p,choice:'0'});assert.ok(!r.error,r.error);T=r.state;
 let q=E.apply(D,T,{t:'decide',p:T.pend[0].p,x:50,y:18});assert.ok(q.error,'>R1 inválido');
 q=E.apply(D,T,{t:'decide',p:T.pend[0].p,x:34,y:18});assert.ok(!q.error,q.error);T=q.state;assert.strictEqual(T.cal.toks[0].x,34);console.log(JSON.stringify(T.pend.map(p=>[p.eff,p.p,p.opts])));
 r=E.apply(D,T,{t:'decide',p:T.pend[0].p,choice:'0'});assert.ok(!r.error);T=r.state;assert.strictEqual(T.cal.toks[0].x,34,'segunda vez misma ficha: no se mueve');
 console.log('herd ok',T.pend.map(p=>p.eff))}
{let T=JSON.parse(JSON.stringify(S));T.pend=[];T.cal.key='base';T.cal.res='block';T.cal.rd=T.round;T.cal.used={};T.cal.toks=[{x:30,y:18,owner:0}];
 const id=Object.keys(T.units)[0];T.units[id].deployed=true;T.units[id].minis.forEach((m,i)=>{m.x=60+i;m.y=10;m.ang=0});
 const st=C.moveStart(D,T,T.units[id],id,'Trooper');const ev=[];C.moveEnd(D,T,id,st,ev,CF.push,()=>'block');assert.ok(T.pend.some(p=>p.eff==='calBuckleMove'&&p.p===1-T.units[id].owner),'rival mueve');
 const n=T.pend.length;C.moveEnd(D,T,id,st,ev,CF.push,()=>'block');assert.strictEqual(T.pend.length,n,'una vez por ronda');
 // Transit / Stampede / Glass
 T.cal.key='base';T.cal.res='surge';T.units[id].minis.forEach((m,i)=>{m.x=30+i;m.y=18});C.refresh(D,T);assert.deepStrictEqual(T.units[id].calKw,['Jump 2']);
 assert.strictEqual(C.moveStart(D,T,T.units[id],id,'Trooper').set,3);
 T.cal.key='fauna';T.cal.res='blank';assert.strictEqual(C.moveStart(D,T,T.units[id],id,'Trooper').dec,1);
 T.cal.key='fusion';T.cal.res='surge';T.units[id].minis.forEach((m,i)=>{m.x=60+i;m.y=10});assert.ok(C.moveStart(D,T,T.units[id],id,'Trooper').glass);
 console.log('move hooks ok')}
