// ORÁCULO 452: ACCIÓN RECOVER (reglamento p.23: «quita CUALQUIER número de fichas de Supresión y endereza las mejoras agotadas») + RECHARGE X (FAQ: al hacer Recover recupera hasta X Escudos).
//  R1 con S fichas de Supresión se ofrecen exactamente las opciones sup_S..sup_0 (el jugador elige cuántas quitar, incl. 0); R2 elegir sup_n deja S−n; sin Supresión no hay pregunta; R3 cuesta 1 acción;
//  R4 Recharge X (Droidekas, Shielded 4, sh=h): tras Recover sh=min(4,h+X); sin Recharge sh no cambia; R5 otras unidades intactas.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%31===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const mk=(name,fac,kw,sup,sh,seed)=>{const S=E.newGame(D,[{faction:fac==='Separatist'?'Separatist':'Rebel',units:[{id:ui(name,fac)},{id:ui(fac==='Separatist'?'B2 Super Battle Droids':'Rebel Troopers',fac==='Separatist'?'Separatist':'Rebel')}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],seed,{mission:true});
 const [x,al]=S.players[0].units,en=S.players[1].units[0];const place=(id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+i*.4;m.y=py;m.dead=false})};place(x,10,18);place(al,14,18);place(en,40,18);
 if(kw)S.units[x].kwAdd=[kw];S.units[x].tokens.suppression=0;if(sh!==undefined)S.units[x].sh=sh;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of [x,al,en])S.units[id].order={rank:'Corps',faceup:true};
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});if(R.error)return null;let st=R.state,g=0;while(st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}
 st.units[x].tokens.suppression=sup;if(sh!==undefined)st.units[x].sh=sh;st.units[al].tokens.suppression=2;st.units[en].tokens.suppression=1;return {S:st,x,al,en}};
let asked=0,sh_=0;
for(const sup of [0,1,2,3,4])for(let sd=1;sd<=3;sd++){
 const c0=mk('Lando Calrissian','Rebel',null,sup,undefined,sd*7);if(!c0)continue;
 const R=E.apply(D,c0.S,{t:'recover',p:0,uid:c0.x});if(R.error){chk('sup'+sup+': recover '+R.error,false);continue}const pd=R.state.pend&&R.state.pend[0];const T='Recover sup'+sup+' s'+sd;
 if(sup===0){chk(T+': sin Supresión no hay pregunta',!(pd&&pd.eff==='recoverN'));continue}
 asked++;const exp=[];for(let q=sup;q>=0;q--)exp.push('sup'+q);chk(T+': opciones '+((pd&&pd.opts)||[]).join(',')+' == '+exp.join(','),!!pd&&pd.eff==='recoverN'&&JSON.stringify(pd.opts)===JSON.stringify(exp));if(!pd)continue;
 for(const o of pd.opts){const c=mk('Lando Calrissian','Rebel',null,sup,undefined,sd*7);const a0=c.S.cur.actions;const r1=E.apply(D,c.S,{t:'recover',p:0,uid:c.x});const r2=E.apply(D,r1.state,{t:'decide',p:0,choice:o});if(r2.error){chk(T+' '+o+': '+r2.error,false);continue}const n=+o.slice(3);
  chk(T+' '+o+': Supresión final '+r2.state.units[c.x].tokens.suppression+' (esperado '+(sup-n)+')',r2.state.units[c.x].tokens.suppression===sup-n);chk(T+' '+o+': coste 1 acción',r2.state.cur.actions===a0-1);chk(T+' '+o+': otras intactas',r2.state.units[c.al].tokens.suppression===2&&r2.state.units[c.en].tokens.suppression===1)}}
for(const kw of [null,'Recharge 1','Recharge 2'])for(const h of [0,1,2,3,4]){const c=mk('Droidekas','Separatist',kw,0,h,5);if(!c)continue;const R=E.apply(D,c.S,{t:'recover',p:0,uid:c.x});if(R.error){chk('Droidekas recover '+R.error,false);continue}sh_++;const X=kw?+kw.split(' ')[1]:0;
 chk((kw||'sin Recharge')+' sh'+h+': Escudos '+R.state.units[c.x].sh+' (esperado '+Math.min(4,h+X)+')',R.state.units[c.x].sh===Math.min(4,h+X))}
chk('cobertura ('+asked+' preguntas, '+sh_+' escudos)',asked>=9&&sh_>=12);
console.log('ORÁCULO 452 (Recover / Recharge) : '+N+' comprobaciones, '+asked+' preguntas');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (enderezar mejoras agotadas no probado; Reconfigure/Baron Rudor no probados; Recover con Danger Sense/Inconspicuous)');
