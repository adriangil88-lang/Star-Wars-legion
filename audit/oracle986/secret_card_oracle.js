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
// ORÁCULO 986: Secret Ingredients (Logray; SIN Cache): «put 1 Aim/Dodge on this card… At the start of this unit's Activation, it may remove any number of tokens from this card to gain an equal number of matching tokens»
const MUT=process.env.MUT,MOD=+process.env.MOD||3;let nchk=0;const chk=(m,ok)=>{nchk++;if(MUT==='a'&&nchk%MOD===0)ok=!ok;if(!ok)V('986',m)};
const setup=(a,d)=>{const [S,h]=mk('Rebel','Logray','Secret Ingredients',[['Stormtroopers',60]]);const U=S.units[h];U.siCard={aim:a,dodge:d};U.tokens.aim=0;U.tokens.dodge=0;U.order={faceup:true,rank:'Commander'};S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];S.players[0].played=null;S.players[1].played=null;return [S,h]};
for(const [a,d] of [[2,1],[1,0],[0,2]]){const [S,h]=setup(a,d);
 chk('antes de la Activación las fichas de la carta no son de la unidad ('+S.units[h].tokens.aim+'/'+S.units[h].tokens.dodge+')',S.units[h].tokens.aim===0&&S.units[h].tokens.dodge===0);
 const R=E.apply(D,S,{t:'activate',p:0,uid:h});if(R.error){V('986','activar: '+R.error);continue}
 const ps=(R.state.pend||[]).filter(q=>q.eff==='siMove');
 chk('un popup por tipo con fichas en la carta (aim '+a+', dodge '+d+'): '+ps.length,ps.length===(a>0?1:0)+(d>0?1:0));
 const pa=ps.find(q=>q.data.t==='aim');if(a>0){chk('opciones 0..'+a+' ('+pa.opts+')',pa.opts.length===a+1&&pa.opts.includes('0')&&pa.opts.includes(String(a)))}
 // elegir quitar solo 1 de las de Aim y ninguna de Dodge
 let st=R.state;for(let g=0;g<4&&st.pend&&st.pend[0]&&st.pend[0].eff==='siMove';g++){const q=st.pend[0];const ch=q.data.t==='aim'?'1':'0';const T=E.apply(D,st,{t:'decide',p:q.p,choice:ch});if(T.error){V('986','decidir: '+T.error);break}st=T.state}
 const U=st.units[h];const ea=a>0?1:0;
 chk('quitar 1 de Aim: la unidad gana '+ea+' (tiene '+U.tokens.aim+') y la carta conserva '+(a-ea)+' ('+U.siCard.aim+')',U.tokens.aim===ea&&U.siCard.aim===a-ea);
 chk('Dodge: se deja todo en la carta ('+U.siCard.dodge+', unidad '+U.tokens.dodge+')',U.siCard.dodge===d&&U.tokens.dodge===0)}
console.log('ORÁCULO 986 (Secret Ingredients: fichas en la carta): '+nchk+' comprobaciones');
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,8).join('\n'):'SIN VIOLACIONES');
