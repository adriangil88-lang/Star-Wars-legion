/* Oráculo 1082: borde exacto de «within Range 1» (6") de Frontline Commander: Dauntless se concede con hueco ≤ 6" (5.9, 5.999, 6.0) y NO con 6.05/6.5; y Hondo «Independent: Dodge X» con X = pips (1..3). */
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const Atk=require(J+'/attack.js');const Geo=require(J+'/geometry.js');const St=require(J+'/state.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||2)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);const FC=D.upgrades.findIndex(u=>u.name==='Frontline Commander');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const gapOf=(S,a,o)=>{const A=S.units[a],O=S.units[o];let g=1e9;A.minis.forEach((m,i)=>{if(m.dead)return;O.minis.forEach((q,j)=>{if(q.dead)return;g=Math.min(g,Geo.gap(Atk.miniShape(D,A,i).shape,Atk.miniShape(D,O,j).shape))})});return g};
const TR=ui('Rebel Troopers'),OFF=ui('Rebel Officer');
for(const target of [5.5,5.99,6.0,6.0005,6.05,6.5]){
 const sp=[{faction:'Rebel',units:[{id:TR},{id:OFF,upgrades:[FC]}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}];
 const S=E.newGame(D,sp,1,{});const a=S.players[0].units[0],o=S.players[0].units[1],e=S.players[1].units[0];
 place(S,a,10,10);place(S,e,10,60);S.units[e].order={rank:'Corps',faceup:true};S.units[o].order={rank:'Commander',faceup:true};
 let x=30,lo=12,hi=60;/* bisecar x de la Officer hasta que el hueco sea target */
 for(let k=0;k<60;k++){place(S,o,x,10);const g=gapOf(S,a,o);if(Math.abs(g-target)<1e-5)break;if(g>target)hi=x;else lo=x;x=(lo+hi)/2}
 const g=gapOf(S,a,o);
 S.units[a].tokens.suppression=D.units[TR].courage;
 S.phase='activation';S.turn=0;S.sub='choose';S.units[a].order={rank:'Corps',faceup:true};S.pend=[];S.cur=null;S.lastPass=[false,false];S.drawn=null;
 const r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error){chk('activar '+r.error,false);continue}
 let st=r.state;{let k=0;while(st.pend&&st.pend.length&&st.pend[0].eff==='inconsp'&&k++<3){const pp=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:pp.p,choice:pp.opts[0]});if(rr.error)break;st=rr.state}}
 const q=(st.pend||[]).find(p=>p.eff==='dauntless');const exp=target<=6.0005;
 chk(`hueco ${g.toFixed(4)}" (objetivo ${target}): Dauntless ${exp?'se ofrece':'no se ofrece'} (motor ${!!q})`,!!q===exp)}
/* Hondo: Independent: Dodge X con X = pips de la carta revelada */
const h=ui('Hondo Ohnaka');
for(const x of [1,2,3]){const S=E.newGame(D,[{faction:'Rebel',units:[{id:h}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],7,{});
 const u=Object.values(S.units).find(q=>q.owner===0);u.deployed=true;u.minis.forEach(m=>{m.x=20;m.y=20;m.ang=0;m.dead=false});u.order=null;u.xval=x;S.pend=[];St.independentStart(D,S,[]);
 chk(`Hondo X=${x}: Independent: Dodge X da ${x} fichas Dodge (motor ${u.tokens.dodge})`,u.tokens.dodge===x)}
console.log('ORÁCULO 1082 (borde 6" Frontline Commander y Hondo X): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
