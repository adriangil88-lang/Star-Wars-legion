// ORÁCULO 440: OBSERVE X (acción) — «elige 1 unidad ENEMIGA a Range 1-3 con línea de visión; gana X fichas de Observación». (Master Storyteller no se prueba aquí.)
//  Montaje: unidad Rebel con 'Observe X (action)'; enemigos (Stormtroopers) a ~8", ~16" (dentro) y ~24", ~40" (fuera) + un aliado a 6" (no elegible). Se usa la acción y se elige cada candidato.
//  R1 candidatos == enemigos a ≤18" (ninguno aliado); R2 max 1; R3 el elegido gana exactamente X Observación y nadie más; R4 cuesta 1 acción.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const mk=(kw,seed)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')},{id:ui('Rebel Troopers','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')},{id:ui('Stormtroopers','Empire')},{id:ui('Stormtroopers','Empire')},{id:ui('Stormtroopers','Empire')}],hand:[]}],seed,{mission:true});
 const [x,al]=S.players[0].units;const en=S.players[1].units;const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*.4;m.y=py;m.dead=false})};
 place(x,10,18);place(al,16,18);place(en[0],18,18);place(en[1],26,18);place(en[2],34,18);place(en[3],50,18);S.units[x].kwAdd=[kw];
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,al].concat(en))S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});return R.error?null:{S:R.state,x,al,en}};
for(const X of [1,2,3]){const kw='Observe '+X+' (action)';const c0=mk(kw,17+X);if(!c0){chk(kw+': activar',false);continue}
 const ofr=E.ucardActions(D,c0.S,c0.x).find(o=>o.name==='Observe');chk(kw+': se ofrece',!!ofr);if(!ofr)continue;chk(kw+': es acción (no gratuita)',!ofr.free);
 for(let i=0;i<c0.en.length;i++){const c=mk(kw,17+X);const a0=c.S.cur.actions;let R=E.apply(D,c.S,{t:'ucard',p:0,uid:c.x,name:'Observe'});if(R.error){chk(kw+': usar '+R.error,false);continue}let st=R.state;const pd=st.pend&&st.pend[0];
  if(!pd||!pd.cand){chk(kw+': pide objetivo',false);continue}
  if(i===0){const cs=pd.cand.slice().sort();const exp=[c.en[0],c.en[1]].sort();chk(kw+': candidatos '+cs.join(',')+' == enemigos a ≤18"',JSON.stringify(cs)===JSON.stringify(exp));chk(kw+': ningún aliado candidato',!pd.cand.includes(c.al)&&!pd.cand.includes(c.x));chk(kw+': max 1',pd.max===1)}
  if(!pd.cand.includes(c.en[i]))continue;
  R=E.apply(D,st,{t:'decide',p:0,uids:[c.en[i]]});if(R.error){chk(kw+': decide '+R.error,false);continue}st=R.state;let g=0;while(st.pend&&st.pend[0]&&g++<4){R=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(R.error)break;st=R.state}
  const ob=[c.x,c.al].concat(c.en).map(id=>st.units[id].tokens.observation||0);const exp=[c.x,c.al].concat(c.en).map(id=>id===c.en[i]?X:0);
  chk(kw+' sobre enemigo '+i+': Observación '+ob.join('')+' (esperado '+exp.join('')+')',JSON.stringify(ob)===JSON.stringify(exp));
  chk(kw+' enemigo '+i+': coste 1 acción ('+a0+'→'+st.cur.actions+')',st.cur.actions===a0-1)}}
console.log('ORÁCULO 440 (Observe X) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (línea de visión bloqueada por terreno/miniaturas no probada; límite exacto 18" no probado; efecto de las fichas de Observación al atacar no probado aquí)');
