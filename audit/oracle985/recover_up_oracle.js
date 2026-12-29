// Oráculo de mejoras (upgrades) con efecto propio: expectativas escritas a mano desde el TEXTO de la carta (D.upgrades[].txt), nunca desde el código del motor.
// Cada caso se prueba por mutación. Los límites sin verificar van en UNVERIFIED (dentro del oráculo). LIST=1 muestra los pendientes.
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));
const E=require(J+'/testprio.js')(require(J+'/state.js')),At=require(J+'/attack.js');
const ui=(n,t)=>D.units.findIndex(u=>u.name===n&&(t===undefined||u.title===t)&&!u.dup_of&&u.img);const upi=n=>{let i=D.upgrades.findIndex(x=>x.name===n&&!x.retired);if(i<0){i=D.upgrades.findIndex(x=>x.name===n);if(i>=0)D.upgrades[i].retired=false} /* cartas retiradas por la Errata 12.2026 (oráculo 27): se prueba su efecto histórico */return i};
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const viol=[];const V=(c,m)=>viol.push('«'+c+'»: '+m);let cases=0;
// Partida: unidad 0 del jugador 0 con la mejora; objetivos del jugador 1 colocados a la distancia pedida (centro a centro en pulgadas, y=10)
function mk(fac,holder,up,foes,opts){opts=opts||{};const S=E.newGame(D,[{faction:fac,units:[{id:ui(holder),upgrades:[upi(up)]}].concat((opts.allies||[]).map(f=>({id:ui(f[0])}))),hand:[so]},{faction:'Rebel',units:foes.map(f=>({id:ui(f[0])})),hand:[so]}],3,{});
 for(const i of Object.keys(S.units))S.units[i].deployed=true;const h=S.players[0].units[0];S.units[h].minis.forEach((m,k)=>{m.x=10+k*1.3;m.y=10;m.ang=0});
 const fo=S.players[1].units;foes.forEach((f,i)=>S.units[fo[i]].minis.forEach((m,k)=>{const a=(f[2]||0)*Math.PI/180;m.x=10+f[1]*Math.cos(a)+k*1.3;m.y=10+f[1]*Math.sin(a);m.ang=0}));
 (opts.allies||[]).forEach((f,i)=>S.units[S.players[0].units[i+1]].minis.forEach((m,k)=>{const a=(f[2]||0)*Math.PI/180;m.x=10+f[1]*Math.cos(a)+k*1.3;m.y=10+f[1]*Math.sin(a);m.ang=0}));
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:h,actions:2,done:[],moved:false,nMoves:0};S.pend=[];S.players[0].played=null;S.players[1].played=null;return [S,h,fo]}
const tok=(S,i,k)=>(S.units[i].tokens[k]||0);
const act=(S,h,up)=>E.apply(D,S,{t:'ucard',p:0,uid:h,name:up});
const pick=(R,ids)=>{const pd=R.state.pend&&R.state.pend[0];if(!pd)return R;return E.apply(D,R.state,{t:'decide',p:pd.p,uids:ids})};
// ORÁCULO 985: Recover «readies any number of exhausted Upgrade Cards» (reglamento): el jugador elige cuáles se preparan; las gastadas (expend) no se tocan
const MUT=process.env.MUT,MOD=+process.env.MOD||3;let nchk=0;const chk=(m,ok)=>{nchk++;if(MUT==='a'&&nchk%MOD===0)ok=!ok;if(!ok)V('985',m)};
const base=()=>{const [S,h]=mk('Rebel','Luke Skywalker','Force Reflexes',[['Stormtroopers',60]]);S.units[h].order={faceup:true,rank:'Commander'};S.cur={uid:h,actions:2,done:[],moved:false,nMoves:0};return [S,h]};
for(const [st,nm] of [['x','agotada'],['X','gastada'],[undefined,'lista']]){const [S,h]=base();if(st)S.units[h].upx={'Force Reflexes':st};else S.units[h].upx={};
 const R=E.apply(D,S,{t:'recover',p:0,uid:h});if(R.error){V('985','recover: '+R.error);continue}
 const pd=(R.state.pend||[]).find(q=>q.eff==='recoverUp');
 chk('mejora '+nm+(st==='x'?': se ofrece elegir si se prepara':': no se ofrece nada'),st==='x'?!!pd:!pd);
 if(st==='x'&&pd){chk('opciones preparar/dejar ('+pd.opts+')',pd.opts.join()==='ready,keep');
  const K=E.apply(D,JSON.parse(JSON.stringify(R.state)),{t:'decide',p:pd.p,choice:'keep'});chk('dejar agotada: sigue agotada',!K.error&&K.state.units[h].upx['Force Reflexes']==='x'&&!At.upReady(D,K.state.units[h],'Force Reflexes'));
  const Y=E.apply(D,JSON.parse(JSON.stringify(R.state)),{t:'decide',p:pd.p,choice:'ready'});chk('preparar: queda lista',!Y.error&&At.upReady(D,Y.state.units[h],'Force Reflexes'));
  chk('antes de decidir sigue agotada (el motor no elige por el jugador)',R.state.units[h].upx['Force Reflexes']==='x')}
 if(st==='X'){chk('gastada sigue gastada tras Recover',R.state.units[h].upx['Force Reflexes']==='X')}}
console.log('ORÁCULO 985 (Recover: elegir qué mejoras agotadas se preparan): '+nchk+' comprobaciones');
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,8).join('\n'):'SIN VIOLACIONES');
