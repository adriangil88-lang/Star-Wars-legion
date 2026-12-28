// ORÁCULO 555: rasgos/cartas de Tours al emitir Órdenes y tras atacar (js/tfx.js onIssue / losingFaith / afterAttack) contra D.tours.arc_effects: Weight of Responsibility («si NO se emite Orden a sí misma, cada aliada con Orden gana 1 Supresión»), Unsure (dado rojo una vez por Ronda: BLOQUEO → las aliadas con Orden de carta ganan 1 Supresión), Losing Faith («a Range 2 de tu Paragon quita 1 ficha de Supresión menos»), carta «Enemy Down!» (+2 Aim a las unidades con Orden, y +2 Experience si derrotan a una enemiga esa Ronda).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),TFX=require(J+'tfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||13)===0)ok=!ok;if(!ok)viol.push(m)};
const AE=D.tours.arc_effects;
chk('texto Weight',/does not issue an Order to itself[^.]*1 Suppression/.test(AE['Weight of Responsibility']));
{const su=[].concat(...Object.values(D.tours).filter(Array.isArray)).find(x=>x&&x.name==='Unsure');chk('texto Unsure: dado rojo, BLOCK, 1 Supresión',!!su&&/dado rojo/.test(su.effect)&&/BLOCK/.test(su.effect)&&/1 Supresión/.test(su.effect))}
chk('texto Losing Faith',/within Range 2 of your Paragon[^.]*1 fewer Suppression/.test(AE['Losing Faith']));
const storm=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of),reb=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const ids=S=>Object.keys(S.units);const own=(S,p)=>ids(S).filter(k=>S.units[k].owner===p);
const place=(S,id,x,y)=>{S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=x+(i%3)*1.1;m.y=y+Math.floor(i/3)*1.1;m.ang=0})};
const game=(a,b)=>{const S=E.newGame(D,[{faction:'Empire',units:a,hand:[]},{faction:'Rebel',units:b,hand:[]}],9);S.terrain=[];S.round=2;return S};
// 1) Losing Faith: Range 2 (12") del Paragon
for(const [dist,exp] of [[4,true],[8,true],[16,false],[22,false]]){const S=game([{id:storm,tours:{paragon:true,comm:[]}},{id:storm,tours:{sb:['Losing Faith'],comm:[]}}],[{id:reb}]);const[par,u]=own(S,0);place(S,par,10,10);place(S,u,10+dist,10);place(S,own(S,1)[0],10,40);tick('L');chk('Losing Faith a '+dist+'" del Paragon → '+exp,TFX.losingFaith(D,S,u)===exp);chk('Losing Faith: el Paragon sin rasgo no se afecta',TFX.losingFaith(D,S,par)===false)}
{const S=game([{id:storm,tours:{paragon:true,sb:['Losing Faith'],comm:[]}}],[{id:reb}]);const[par]=own(S,0);place(S,par,10,10);tick('L');chk('Losing Faith: el propio Paragon no cuenta como «otro»',TFX.losingFaith(D,S,par)===false)}
{const S=game([{id:storm,tours:{paragon:true,comm:[]}},{id:storm,tours:{sb:['Losing Faith'],comm:[]}}],[{id:reb}]);const[par,u]=own(S,0);place(S,par,10,10);place(S,u,14,10);S.units[par].defeated=true;tick('L');chk('Losing Faith: Paragon derrotado no cuenta',TFX.losingFaith(D,S,u)===false)}
{const S=game([{id:storm,tours:{comm:[]}},{id:storm,tours:{sb:['Losing Faith'],comm:[]}}],[{id:reb}]);const[o,u]=own(S,0);place(S,o,10,10);place(S,u,14,10);tick('L');chk('Losing Faith: una aliada sin ser Paragon no cuenta',TFX.losingFaith(D,S,u)===false)}
// 2) Weight of Responsibility al emitir Órdenes
for(const self of [false,true])for(const n of [1,2]){const S=game([{id:storm,tours:{sb:['Weight of Responsibility'],comm:[]}},{id:storm},{id:storm}],[{id:reb}]);const[c,a,b]=own(S,0);own(S,0).forEach((k,i)=>place(S,k,10,10+i*8));place(S,own(S,1)[0],40,10);S.players[0].commander=c;
 const tgt=(n===1?[a]:[a,b]).concat(self?[c]:[]);const s0=tgt.map(k=>S.units[k].tokens.suppression);TFX.onIssue(D,S,0,{name:'Fire Support'},tgt,[]);tick('O');
 tgt.forEach((k,i)=>{const exp=self?0:1;chk('Weight (autoemitida='+self+', '+n+' objetivos): +'+exp+' Supresión (hay +'+(S.units[k].tokens.suppression-s0[i])+')',S.units[k].tokens.suppression-s0[i]===exp)})}
{const S=game([{id:storm},{id:storm}],[{id:reb}]);const[c,a]=own(S,0);own(S,0).forEach((k,i)=>place(S,k,10,10+i*8));place(S,own(S,1)[0],40,10);S.players[0].commander=c;const s0=S.units[a].tokens.suppression;TFX.onIssue(D,S,0,{name:'Fire Support'},[a],[]);tick('O');chk('Sin Weight no hay Supresión al emitir',S.units[a].tokens.suppression===s0)}
// 3) Unsure: un dado rojo por Ronda
for(const seed of [1,2,3,4,5,6,7,8,9,10]){const S=game([{id:storm,tours:{sb:['Unsure'],comm:[]}},{id:storm},{id:storm}],[{id:reb}]);const[c,a,b]=own(S,0);own(S,0).forEach((k,i)=>place(S,k,10,10+i*8));place(S,own(S,1)[0],40,10);S.players[0].commander=c;S.rng=seed*7919;
 const s0=[a,b].map(k=>S.units[k].tokens.suppression);const r0=(()=>{let t=(S.rng+0x6D2B79F5);t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296})();const expBlk=Math.floor(r0*6)<3;TFX.onIssue(D,S,0,{name:'Fire Support'},[a],[]);const blk=S.players[0].unsure.block;tick('U');chk('Unsure seed '+seed+': dado rojo '+(expBlk?'BLOQUEO':'sin bloqueo')+' (3 de 6 caras bloquean)',blk===expBlk);
 chk('Unsure seed '+seed+': '+(blk?'BLOQUEO → +1':'sin efecto → +0')+' (hay +'+(S.units[a].tokens.suppression-s0[0])+')',S.units[a].tokens.suppression-s0[0]===(blk?1:0));chk('Unsure: unidad sin Orden no se ve afectada',S.units[b].tokens.suppression===s0[1]);
 const rng1=S.rng;TFX.onIssue(D,S,0,{name:'Fire Support'},[b],[]);chk('Unsure: segunda emisión misma Ronda no vuelve a tirar (mismo resultado)',S.players[0].unsure.block===blk&&S.rng===rng1);chk('Unsure: segunda emisión '+(blk?'+1':'+0'),S.units[b].tokens.suppression-s0[1]===(blk?1:0));
 S.round++;TFX.onIssue(D,S,0,{name:'Fire Support'},[a],[]);chk('Unsure: nueva Ronda → nueva tirada (rng avanzó)',S.rng!==rng1)}
// 4) Enemy Down!
{const S=game([{id:storm},{id:storm}],[{id:reb}]);const[a,b]=own(S,0);own(S,0).forEach((k,i)=>place(S,k,10,10+i*8));place(S,own(S,1)[0],40,10);const e=own(S,1)[0];const a0=S.units[a].tokens.aim||0;
 TFX.onIssue(D,S,0,{name:'Enemy Down!'},[a],[]);tick('X');chk('Enemy Down!: +2 Aim a la unidad con Orden',(S.units[a].tokens.aim||0)-a0===2&&S.units[a].edRound===S.round);chk('Enemy Down!: otra unidad sin Orden no',(S.units[b].tokens.aim||0)===0&&S.units[b].edRound===undefined);
 const r={events:[{t:'defeated',unit:e}]};TFX.afterAttack(D,S,a,r,[]);chk('Enemy Down!: derrota enemiga → +2 Experience',S.units[a].xpBonus===2);
 TFX.afterAttack(D,S,a,{events:[{t:'defeated',unit:b}]},[]);chk('Enemy Down!: derrota de una aliada no da Experience',S.units[a].xpBonus===2);
 S.round++;TFX.afterAttack(D,S,a,r,[]);chk('Enemy Down!: otra Ronda no da Experience',S.units[a].xpBonus===2);
 TFX.afterAttack(D,S,b,r,[]);chk('Enemy Down!: unidad sin la carta no gana Experience',!S.units[b].xpBonus)}
for(const k of ['L','O','U','X'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=1);
console.log('ORÁCULO 555 (Tours: Losing Faith, Weight of Responsibility, Unsure, Enemy Down! al emitir Órdenes/atacar): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Unsure se tira al emitir la primera Orden de la Ronda (el texto dice «al ser nombrada Commander»); Weight/Unsure solo aplican al Commander como emisor (el texto dice «esta unidad emite Órdenes»); efecto de Losing Faith en el paso Remove Token (−1 ficha) en state.js; Enemy Down! y Experience en Post-Battle');
