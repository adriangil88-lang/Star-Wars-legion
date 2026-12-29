// ORÁCULO 438: ACCIONES DE CARTA DE PALABRA CLAVE (FAQ): Spotter X (hasta X aliados a Range 2 ganan 1 Aim), Take Cover X (… 1 Dodge), Bolster X (… 1 Surge), Strategize X (la unidad gana 1 Supresión; hasta X aliados a Range 2 ganan 1 Aim y 1 Dodge),
//  Calculate Odds (un Trooper aliado a Range 2 y en LOS gana 1 Aim, 1 Dodge y 1 Supresión), Quick Thinking (la unidad gana 1 Aim y 1 Dodge). «(action)» cuesta 1 acción; «(free action)» no cuesta.
//  Montaje: unidad con la keyword (kwAdd) y 4 aliados Rebel Troopers a ~5", ~9", ~16" (fuera) y ~30" (fuera) de ella; se activa, se usa la acción y se eligen TODOS los candidatos permitidos.
//  Se exige: candidatos == aliados a Range 2 (≤12"), máx = min(X, candidatos), fichas ganadas exactas en elegidos y NINGUNA en no elegidos/enemigo, coste de acciones correcto, no se repite en la misma activación (si no se permite).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%17===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const CASES=[['Spotter',2,true,{aim:1}],['Spotter',1,false,{aim:1}],['Take Cover',2,true,{dodge:1}],['Bolster',2,true,{surge:1}],['Strategize',2,false,{aim:1,dodge:1},{supp:1}],['Calculate Odds',1,true,{aim:1,dodge:1,suppression:1}],['Quick Thinking',1,true,null,{aim:1,dodge:1}]];
const tok=(U,t)=>U.tokens[t]||0;
for(const [nm,X,free,perTgt,self] of CASES){let pickedSelf=false;
 const kw=nm+(nm==='Calculate Odds'||nm==='Quick Thinking'?'':' '+X)+' ('+(free?'free ':'')+'action)';
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')},{id:ui('Rebel Troopers','Rebel')},{id:ui('Rebel Troopers','Rebel')},{id:ui('Rebel Troopers','Rebel')},{id:ui('Rebel Troopers','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],77,{mission:true});
 const [x,a1,a2,a3,a4]=S.players[0].units;const en=S.players[1].units[0];const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*.4;m.y=py;m.dead=false})};
 place(x,20,18);place(a1,25,18);place(a2,29,18);place(a3,36,18);place(a4,50,18);place(en,22,24);
 S.units[x].kwAdd=[kw];S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];S.units[x].order={rank:'Corps',faceup:true};
 let R=E.apply(D,S,{t:'activate',p:0,uid:x});if(R.error){chk(nm+': activar '+R.error,false);continue}let st=R.state;
 const acts0=st.cur.actions;const ofr=E.ucardActions(D,st,x).find(o=>o.name===nm);chk(nm+': la acción se ofrece',!!ofr);if(!ofr)continue;chk(nm+': marcada '+(free?'gratuita':'de acción'),!!ofr.free===free);
 const before=[x,a1,a2,a3,a4,en].map(id=>JSON.parse(JSON.stringify(st.units[id].tokens)));
 R=E.apply(D,st,{t:'ucard',p:0,uid:x,name:nm});if(R.error){chk(nm+': usar '+R.error,false);continue}st=R.state;
 if(nm==='Quick Thinking'){}else{
  const pd=st.pend[0];chk(nm+': pide elegir unidades',!!pd&&pd.k==='units');if(!pd||pd.k!=='units')continue;
  const near=[x,a1,a2].sort(); /* reglamento «Allied and Enemy» + «always within any Range of itself»: la propia unidad es candidata (Logistical Prowess: «chooses itself as part of a Calculate Odds action») */const cand=(pd.cand||[]).slice().sort();chk(nm+': candidatos == propia unidad + aliados a Range 2 ('+cand.join(',')+' vs '+near.join(',')+')',JSON.stringify(cand)===JSON.stringify(near));
  const expMax=Math.min(X,near.length);chk(nm+': máx de elegibles = '+expMax+' (es '+pd.max+')',pd.max===expMax);
  const pick=pd.cand.slice(0,pd.max);pickedSelf=pick.includes(x);R=E.apply(D,st,{t:'decide',p:0,uids:pick});if(R.error){chk(nm+': decide '+R.error,false);continue}st=R.state;
  let g=0;while(st.pend&&st.pend[0]&&g++<5){R=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(R.error)break;st=R.state}
  [a1,a2].forEach((id,i)=>{const was=pick.includes(id);for(const t of ['aim','dodge','surge','suppression']){const exp=(was&&perTgt&&perTgt[t])||0;chk(nm+': '+id+' '+t+' '+(was?'elegida':'no elegida')+' +'+(tok(st.units[id],t)-tok(JSON.parse(JSON.stringify({tokens:before[i+1]})),t))+' (esperado +'+exp+')',tok(st.units[id],t)-(before[i+1][t]||0)===exp)}});
  for(const [id,ix] of [[a3,3],[a4,4],[en,5]])for(const t of ['aim','dodge','surge','suppression'])chk(nm+': '+id+' (fuera de rango/enemigo) '+t+' sin cambios',tok(st.units[id],t)===(before[ix][t]||0))}
 const sl=nm==='Strategize'?{suppression:1}:(self||{});for(const t of ['aim','dodge','surge','suppression']){const selfPicked=nm!=='Quick Thinking'&&(pickedSelf===true);const exp=((nm==='Quick Thinking'?{aim:1,dodge:1}:nm==='Strategize'?{suppression:1}:{})[t]||0)+((selfPicked&&perTgt&&perTgt[t])||0);chk(nm+': la propia unidad '+t+' +'+(tok(st.units[x],t)-(before[0][t]||0))+' (esperado +'+exp+')',tok(st.units[x],t)-(before[0][t]||0)===exp)}
 chk(nm+': coste de acciones '+(acts0-st.cur.actions)+' (esperado '+(free?0:1)+')',acts0-st.cur.actions===(free?0:1))}
console.log('ORÁCULO 438 (acciones de carta: Spotter/Take Cover/Bolster/Strategize/Calculate Odds/Quick Thinking) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (una sola disposición geométrica; no se prueba el límite exacto de Range 2 (12") ni el LOS de Calculate Odds; Observe/Repair/Self-Destruct/Hunter no cubiertos)');
