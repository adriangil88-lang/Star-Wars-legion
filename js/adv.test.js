const D=require('../data/data.json'),E=require('./state.js'),CF=require('./cardfx.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FALLO',m)}};
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of);
const mk=(bf,fac,ids)=>E.newGame(D,[{faction:fac,bf,units:ids.map(id=>({id})),hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
const pl=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+i*1.3;m.y=y;m.ang=0})};
// RIF: Heavy Droid/Vehicle empiezan con 1 Advantage; AAT sí, Droidekas (Support) no
{const S=mk('rrf','Separatist',[ui('AAT Battle Tank'),ui('Droidekas'),ui('B2 Super Battle Droids')]);const [a,b]=S.players[0].units;ok(S.units[a].adv===1,'RIF: AAT con Advantage');ok(!S.units[b].adv,'RIF: Support sin Advantage');
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:a,actions:2,done:[],moved:false,nMoves:0};S.pend=[];pl(S,a,20,20);
 const R=E.apply(D,S,{t:'ucard',p:0,uid:a,name:'Advantage'});ok(!R.error,'RIF: acción Advantage '+(R.error||''));
 if(!R.error){const p=R.state.pend[0];ok(p&&p.eff==='advFx','RIF: pregunta de efecto');const R2=E.apply(D,R.state,{t:'decide',p:0,choice:'dodge'});ok(!R2.error&&R2.state.units[a].tokens.dodge===1&&R2.state.units[a].adv===0,'RIF: Dodge y ficha gastada '+(R2.error||''))}}
// Experimental Droids: fichas en Commander, unidad AI a Range 3 gasta
{const S=mk('expdroids','Separatist',[ui('Count Dooku'),ui('B1 Battle Droids')]);const [c,b]=S.players[0].units;
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:b,actions:2,done:[],moved:false,nMoves:0};S.pend=[];pl(S,c,20,20);pl(S,b,26,20);S.units[c].adv=3;S.units[b].tokens.suppression=3;
 const R=E.apply(D,S,{t:'ucard',p:0,uid:b,name:'Advantage'});ok(!R.error,'ED: acción '+(R.error||''));
 if(!R.error){const R2=E.apply(D,R.state,{t:'decide',p:0,choice:'supp'});ok(!R2.error&&R2.state.units[b].tokens.suppression===1&&R2.state.units[c].adv===2,'ED: quita 2 Supresión y gasta 1 '+(R2.error||''))}
 const S2=JSON.parse(JSON.stringify(S));pl(S2,b,60,20);ok(E.apply(D,S2,{t:'ucard',p:0,uid:b,name:'Advantage'}).error,'ED: fuera de Range 3 no puede')}
console.log(fails?'FALLO':'ok');process.exit(fails?1:0)
