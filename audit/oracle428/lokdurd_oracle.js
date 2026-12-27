// ORÁCULO 428: Lok Durd (Pilot, «AAT Battle Tank Only. Pierde AI: Attack. [agotar][acción gratuita] Las armas de esta unidad ganan Suppressive hasta el final de su Activación»).
//  Se comprueba: (1) la mejora solo es equipable en AAT Battle Tank, (2) tras activarla la unidad ofrece la acción gratuita «Lok Durd» y NO cuesta acción (S.cur.actions igual),
//  (3) al usarla se agota la carta y no se puede repetir, (4) el ataque posterior de esa activación mete «Suppressive» en la reserva (y sin usarla no), (5) la palabra no se arrastra a la
//  siguiente activación/ronda, (6) pierde AI: Attack (no hay aiList forzada con AI: Attack).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%4===0))ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);const upi=n=>D.upgrades.findIndex(u=>u.name===n);
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const ld=upi('Lok Durd'),aat=ui('AAT Battle Tank');chk('Lok Durd y AAT existen',ld>=0&&aat>=0);
const op=Array.prototype.push;let cnt=0;
const mk=(withUp)=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:aat,upgrades:withUp?[ld]:[]}],hand:[]},{faction:'Rebel',units:[{id:ui('Rebel Troopers')}],hand:[]}],515,{mission:true});
 const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];X.deployed=true;X.minis.forEach((m,i)=>{m.x=20;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*0.3;m.y=18;m.dead=false});
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];X.order={rank:'Corps',faceup:true};return [S,x,y]};
const drive=(S,p)=>{let g=0;while(S.pend&&S.pend[0]&&g++<10){const pd=S.pend[0];const r=E.apply(D,S,{t:'decide',p:pd.p,choice:(pd.opts||['skip'])[pd.opts&&pd.opts.includes('skip')?pd.opts.indexOf('skip'):0]});if(r.error)break;S=r.state}return S};
const spyRes=(S,x,y)=>{const po=At.poolOptions(D,S,x,y);if(!po.ok)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));cnt=0;Array.prototype.push=function(...a){for(let i=0;i<a.length;i++)if(a[i]==='Suppressive')cnt++;return op.apply(this,a)};try{At.resolve(D,JSON.parse(JSON.stringify(S)),rndf(3),x,y,ch,{autoWound:true})}finally{Array.prototype.push=op}return cnt};
// (1) restricción
chk('Lok Durd con restr solo AAT Battle Tank',JSON.stringify(D.upgrades[ld].restr).includes('AAT Battle Tank'));
for(const use of [false,true]){
 let [S,x,y]=mk(true);let R=E.apply(D,S,{t:'activate',p:0,uid:x});if(R.error){chk('activar AAT: '+R.error,false);continue}S=drive(R.state,0);
 const acts0=S.cur.actions;const offered=E.ucardActions(D,S,x).some(o=>o.name==='Lok Durd'&&o.free);chk('Lok Durd ofrecida como acción gratuita',offered);
 const noAI=!(S.cur.aiList&&S.cur.aiList.includes('attack'));chk('AAT con Lok Durd pierde AI: Attack (aiList sin attack)',noAI);
 const base=spyRes(S,x,y);if(base===null){chk('hay ataque posible (preparación)',false);continue}chk('control: sin usar Lok Durd no entra Suppressive ('+base+')',base===0);
 if(use){const r=E.apply(D,S,{t:'ucard',p:0,uid:x,name:'Lok Durd'});chk('usar Lok Durd no da error '+(r.error||''),!r.error);if(r.error)continue;S=drive(r.state,0);
  chk('la acción gratuita no gasta acciones ('+S.cur.actions+' vs '+acts0+')',S.cur.actions===acts0);
  chk('la carta queda agotada: no se vuelve a ofrecer',!E.ucardActions(D,S,x).some(o=>o.name==='Lok Durd'));
  const w=spyRes(S,x,y);chk('tras usarla el ataque mete Suppressive ('+w+')',w>=1);
  // fin de la activación: pasar a otra activación/ronda no debe arrastrar la palabra
  const S2=JSON.parse(JSON.stringify(S));chk('S.cur.wkw presente durante la activación',!!(S2.cur&&S2.cur.wkw&&S2.cur.wkw.includes('Suppressive')));
  let r2=E.apply(D,S2,{t:'endActivation',p:0,uid:x});if(r2.error)r2=E.apply(D,S2,{t:'pass',p:0});
  if(!r2.error){const T=drive(r2.state,0);chk('al terminar la activación no queda wkw ('+JSON.stringify(T.cur&&T.cur.wkw)+')',!(T.cur&&T.cur.uid===x&&T.cur.wkw&&T.cur.wkw.length))}}}
// sin la mejora no hay acción
{let [S,x]=mk(false);let R=E.apply(D,S,{t:'activate',p:0,uid:x});if(!R.error){chk('sin la mejora no se ofrece Lok Durd',!E.ucardActions(D,drive(R.state,0),x).some(o=>o.name==='Lok Durd'))}}
console.log('ORÁCULO 428 (Lok Durd) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 2 (solo se prueba con 1 AAT contra Rebel Troopers y 1 semilla; el efecto de Suppressive sobre la Supresión del defensor no se comprueba aquí; «Bounty» Programming está retirada y no se prueba)');
