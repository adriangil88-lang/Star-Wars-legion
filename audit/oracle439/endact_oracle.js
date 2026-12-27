// ORÁCULO 439: EFECTOS DE FIN DE ACTIVACIÓN (FAQ): Regenerate X («al terminar su Activación tira 1 dado blanco de defensa por cada ficha de Herida, hasta X; por cada bloqueo o surge quita 1 Herida»),
//  Inspire X («al terminar su Activación quita hasta X fichas de Supresión EN TOTAL de OTRAS unidades aliadas a Range 2»), Tactical X («tras un Movimiento Estándar gana X Aim»).
//  R1 Regenerate: heridas finales = heridas iniciales − n, 0 ≤ n ≤ min(X, heridas); la frecuencia de éxitos sobre muchos dados ≈ 2/6 (dado blanco: 1 bloqueo + 1 surge de 6) con tolerancia; sin Regenerate no se quita nada.
//  R2 Inspire: elegibles = aliados DISTINTOS a Range 2 con Supresión (no la propia, no enemigos, no fuera de rango); cada elección quita 1; total ≤ X; «skip» detiene; sobrantes intactos.
//  R3 Tactical X: tras un Move gana X Aim; sin Tactical no gana.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%29===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const mk=(kw,seed)=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Lando Calrissian','Rebel')},{id:ui('Rebel Troopers','Rebel')},{id:ui('Rebel Troopers','Rebel')},{id:ui('Rebel Troopers','Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],seed,{mission:true});
 const [x,a1,a2,a3]=S.players[0].units;const en=S.players[1].units[0];const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*.4;m.y=py;m.dead=false})};
 place(x,20,18);place(a1,25,18);place(a2,29,18);place(a3,40,18);place(en,22,26);if(kw)S.units[x].kwAdd=[kw];
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,a1,a2,a3,en])S.units[id].order={rank:'Corps',faceup:true};
 let R=E.apply(D,S,{t:'activate',p:0,uid:x});return R.error?null:{S:R.state,x,a1,a2,a3,en}};
// R1 Regenerate
let dice=0,succ=0,runs=0;
for(const X of [1,2,3])for(const w of [1,2,3,4])for(let sd=1;sd<=40;sd++){
 const c=mk('Regenerate '+X,sd*101+X*7+w);if(!c)continue;const U=c.S.units[c.x];U.minis[0].wounds=w;const before=At.woundsOn(U);
 const R=E.apply(D,c.S,{t:'endActivation',p:0,uid:c.x});if(R.error)continue;runs++;let st=R.state,g=0;while(st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['skip']).includes('skip')?'skip':st.pend[0].opts[0]});if(q.error)break;st=q.state}
 const after=At.woundsOn(st.units[c.x]);const rg=(R.events||[]).find(e=>e.t==='regen');const n=before-after;const nd=Math.min(X,before);
 chk('Regenerate '+X+' con '+w+' heridas s'+sd+': quita '+n+' (0..'+nd+')',n>=0&&n<=nd);chk('Regenerate '+X+' s'+sd+': evento regen consistente ('+(rg?rg.n:'-')+' vs '+n+')',!!rg&&rg.n===n);dice+=nd;succ+=n}
chk('Regenerate: frecuencia de éxitos '+(succ/dice).toFixed(3)+' ≈ 1/3 (0.27..0.40) en '+dice+' dados',dice>300&&succ/dice>0.27&&succ/dice<0.40);
{const c=mk(null,555);if(c){const U=c.S.units[c.x];U.minis[0].wounds=3;const b=At.woundsOn(U);const R=E.apply(D,c.S,{t:'endActivation',p:0,uid:c.x});chk('sin Regenerate no se quita ninguna Herida',!R.error&&At.woundsOn(R.state.units[c.x])===b)}}
// R2 Inspire
for(const X of [1,2,3])for(const mode of ['todo','skip']){
 const c=mk('Inspire '+X,321+X);if(!c)continue;const S=c.S;S.units[c.a1].tokens.suppression=2;S.units[c.a2].tokens.suppression=1;S.units[c.a3].tokens.suppression=3;S.units[c.en].tokens.suppression=2;S.units[c.x].tokens.suppression=2;
 const tot0=()=>[c.a1,c.a2,c.a3,c.en,c.x].map(id=>S.units[id].tokens.suppression);const b=tot0();
 let R=E.apply(D,S,{t:'endActivation',p:0,uid:c.x});if(R.error){chk('Inspire '+X+': fin de activación '+R.error,false);continue}let st=R.state;
 const pd=st.pend&&st.pend[0];chk('Inspire '+X+' ('+mode+'): se ofrece elegir',!!pd&&pd.eff==='inspire');if(!pd||pd.eff!=='inspire')continue;
 const opts=pd.opts.filter(o=>o!=='skip').sort();chk('Inspire '+X+': elegibles == aliados a Range 2 con Supresión ('+opts.join(',')+')',JSON.stringify(opts)===JSON.stringify([c.a1,c.a2].sort()));
 let removed=0,g=0;while(st.pend&&st.pend[0]&&st.pend[0].eff==='inspire'&&g++<8){const o=st.pend[0].opts;const ch=mode==='skip'?'skip':o.find(q=>q!=='skip')||'skip';const q=E.apply(D,st,{t:'decide',p:0,choice:ch});if(q.error){chk('Inspire decide '+q.error,false);break}st=q.state;if(ch!=='skip')removed++}
 const a=[c.a1,c.a2,c.a3,c.en,c.x].map(id=>st.units[id].tokens.suppression);const diff=b.map((v,i)=>v-a[i]);
 const exp=mode==='skip'?0:Math.min(X,3);chk('Inspire '+X+' ('+mode+'): total quitado '+diff.slice(0,2).reduce((s,v)=>s+v,0)+' (esperado '+exp+')',diff[0]+diff[1]===exp);
 chk('Inspire '+X+' ('+mode+'): fuera de rango/enemigo/propia sin cambios ('+diff.slice(2).join(',')+')',diff[2]===0&&diff[3]===0&&diff[4]===0)}
// R3 Tactical
for(const kw of [null,'Tactical 1','Tactical 2']){const c=mk(kw,909);if(!c)continue;const S=c.S;const U=S.units[c.x];const a0=U.tokens.aim||0;
 const po=U.minis.map(m=>({x:m.x+1.0,y:m.y,ang:m.ang||0}));const R=E.apply(D,S,{t:'move',p:0,uid:c.x,pos:po,speed:1});if(R.error){chk('Tactical: move '+R.error,false);continue}
 const exp=kw?+kw.split(' ')[1]:0;chk('Tactical '+(kw||'(ninguna)')+': Aim ganado '+((R.state.units[c.x].tokens.aim||0)-a0)+' (esperado '+exp+')',(R.state.units[c.x].tokens.aim||0)-a0===exp)}
console.log('ORÁCULO 439 (Regenerate / Inspire / Tactical) : '+N+' comprobaciones, '+runs+' regeneraciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Tactical solo con Movimiento Estándar corto, no con Jump/Charge/Move de carta; Inspire con una sola geometría; Regenerate no probado en unidades multi-miniatura ni con Heridas de varias miniaturas)');
