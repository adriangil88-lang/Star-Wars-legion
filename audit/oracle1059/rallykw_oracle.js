// ORÁCULO 1059: keywords de Rally. Indomitable (FAQ): «When this unit Rallies, it rolls red defense dice instead of white defense dice» (rojo: 4/6 de éxito; blanco: 2/6). Danger Sense X (rulebook): «When a unit with Danger Sense X would remove any number of its Suppression tokens, it may choose to not remove up to X tokens, including 0.» Inconspicuous (rulebook): al hacer Rally puede elegir no quitar ninguna cantidad de fichas, incluido 0.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const FAC=d=>d.faction==='MERCENARY'?'Mercenary':d.faction[0]+d.faction.slice(1).toLowerCase();
const act=(nm,s0,seed,kw)=>{const d=D.units[ui(nm)];const S=E.newGame(D,[{faction:FAC(d),units:[{id:ui(nm)}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],seed,{});
 const [a]=S.players[0].units,[e]=S.players[1].units;place(S,a,10,10);place(S,e,10,70);S.units[e].order={rank:'Corps',faceup:true};
 if(kw)S.units[a].kwAdd=(S.units[a].kwAdd||[]).concat(kw);S.units[a].tokens.suppression=s0;
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:d.rank,faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 return {r:E.apply(D,S,{t:'activate',p:0,uid:a}),a}};
// Indomitable: media de fichas quitadas con 6 fichas (rojo 4/6 ⇒ 4; blanco 2/6 ⇒ 2)
for(const [nm,kw,expMean] of [['Rebel Troopers',null,2],['Rebel Troopers',['Indomitable'],4],['Wookiee Warriors',null,4],['Wookiee Warriors',['Danger Sense 0'],4]]){
 let tot=0,cnt=0;for(let seed=1;seed<=60;seed++){const {r,a}=act(nm,6,seed,kw);if(r.error)continue;let st=r.state;{let g=0;while(st.pend&&st.pend.length&&st.pend[0].eff==='inconsp'&&g++<3){const pp=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:pp.p,choice:pp.opts[0]});if(rr.error)break;st=rr.state}}tot+=6-st.units[a].tokens.suppression;cnt++}
 const mean=tot/cnt;chk(nm+(kw?' +'+kw:'')+': media de fichas quitadas con 6 ≈ '+expMean+' (obtenido '+mean.toFixed(2)+')',Math.abs(mean-expMean)<0.55)}
// Danger Sense X e Inconspicuous: opciones y resultado
for(const [nm,kw,X] of [['Rebel Pathfinders',null,3],['Pyke Syndicate Foot Soldiers',null,2],['R2-D2',null,Infinity],['Rebel Troopers',['Danger Sense 1'],1],['Rebel Troopers',['Inconspicuous'],Infinity],['Rebel Troopers',null,0]]){
 if(ui(nm)<0)continue;
 for(const s0 of [2,4,6])for(let seed=1;seed<=25;seed++){const {r,a}=act(nm,s0,seed,kw);if(r.error){chk(nm+': activar '+r.error,false);continue}
  const st=r.state;const p=(st.pend||[]).find(q=>q.eff==='inconsp');
  if(X===0){chk(nm+' sin keyword: no hay elección de Rally',!p);continue}
  if(!p)continue; /* Rally sin fichas quitadas (rem=0): no hay nada que elegir */
  const rem=p.data.rem;const lo=X===Infinity?0:Math.max(0,rem-X);
  const want=[];for(let k=rem;k>=lo;k--)want.push('rm'+k);
  chk(nm+(kw?' +'+kw:'')+' (sup '+s0+', Rally quita '+rem+'): opciones '+want.join('/'),JSON.stringify(p.opts)===JSON.stringify(want));
  const pick=want[want.length-1];const kq=+pick.slice(2);const r2=E.apply(D,st,{t:'decide',p:0,choice:pick});
  if(r2.error){chk(nm+': elegir '+pick+' '+r2.error,false);continue}
  chk(nm+' elige '+pick+': Supresión final = '+(s0-kq),r2.state.units[a].tokens.suppression===s0-kq)}}
console.log('ORÁCULO 1059 (Indomitable / Danger Sense / Inconspicuous en el Rally): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
