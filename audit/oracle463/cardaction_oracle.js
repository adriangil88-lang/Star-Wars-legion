// ORÁCULO 463: ACCIONES DE CARTA DE KEYWORD Quick Thinking y Calculate Odds (FAQ).
//  Quick Thinking (acción de carta o gratuita): la unidad gana 1 Aim y 1 Dodge. Calculate Odds: elige una unidad Trooper ALIADA a ≤ Range 2 (12") y con LOS; gana 1 Aim, 1 Dodge y 1 Suppression.
//  Q1 Quick Thinking: +1 Aim, +1 Dodge propios, coste 1 acción, el resto de tokens y unidades intactos; Q2 no se repite en la misma activación; C1 candidatos = solo aliadas Trooper a ≤12": aliada Trooper a ~8" sí, a ~14" no, aliada vehículo no, enemiga no; C2 el elegido gana exactamente +1 Aim +1 Dodge +1 Suppression; C3 coste 1 acción; el lanzador no cambia sus tokens.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%19===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase()&&(!pred||pred(u)));
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
const tk=(S,id)=>JSON.stringify(S.units[id].tokens);
function mk(ai,af,allies,seed){const S=E.newGame(D,[{faction:af,units:[{id:ai}].concat(allies.map(a=>({id:a[0]}))),hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers','Empire')}],hand:[]}],seed,{mission:true});const ids=S.players[0].units,x=ids[0],en=S.players[1].units[0];place(S,x,10,18);allies.forEach((a,i)=>place(S,ids[i+1],a[1],a[2]));place(S,en,40,18);S.terrain=[];if(S.mission&&S.mission.poi)S.mission.poi=[];
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of S.players[0].units.concat([en]))S.units[id].order={rank:'Corps',faceup:true};for(const id of ids)S.units[id].tokens.suppression=0;
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});let st=R.state,g=0;while(!R.error&&st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}return R.error?null:{S:st,x,ids,en}}
let tested=0;
// Quick Thinking
for(const [n,f,F] of [['Iden Versio','Empire','Empire'],['Shaak Ti','Republic','Republic']]){const ai=ui(n,f);if(ai<0)continue;for(let sd=1;sd<=4;sd++){const c=mk(ai,F,[],sd*3);if(!c)continue;const U=c.S.units[c.x];const a0=U.tokens.aim||0,d0=U.tokens.dodge||0,ac=c.S.cur.actions,en0=tk(c.S,c.en);
 const R=E.apply(D,c.S,{t:'ucard',p:0,uid:c.x,name:'Quick Thinking'});if(R.error){chk(n+' Quick Thinking: '+R.error,false);continue}tested++;let st=R.state,g=0;while(st.pend&&st.pend.length&&g++<4){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}const U2=st.units[c.x];const T=n+' Quick Thinking s'+sd;
 chk(T+': +1 Aim ('+(U2.tokens.aim||0)+')',(U2.tokens.aim||0)===a0+1);chk(T+': +1 Dodge ('+(U2.tokens.dodge||0)+')',(U2.tokens.dodge||0)===d0+1);chk(T+': coste 1 acción ('+ac+'→'+st.cur.actions+')',st.cur.actions===ac-1);chk(T+': otras unidades intactas',tk(st,c.en)===en0);
 const R2=E.apply(D,st,{t:'ucard',p:0,uid:c.x,name:'Quick Thinking'});chk(T+': no se repite en la activación ('+(R2.error||'ok')+')',!!R2.error)}}
// Calculate Odds
for(const [n,f,F] of [['K-2SO','Rebel','Rebel'],['General Tagge','Empire','Empire']]){const ai=ui(n,f);if(ai<0)continue;const trp=F==='Rebel'?ui('Rebel Troopers','Rebel'):ui('Stormtroopers','Empire');const veh=F==='Rebel'?ui('AT-RT','Rebel'):ui('AT-ST','Empire');
 for(let sd=1;sd<=4;sd++){
  // casos: near trooper (8"), far trooper (~14"), vehicle near
  const c=mk(ai,F,[[trp,18,14],[trp,26,22],[veh,16,24]],sd*5);if(!c)continue;const [x,near,far,vh]=[c.x,c.ids[1],c.ids[2],c.ids[3]];const ac=c.S.cur.actions;const t0=tk(c.S,x);
  const R=E.apply(D,c.S,{t:'ucard',p:0,uid:x,name:'Calculate Odds'});if(R.error){chk(n+' Calculate Odds: '+R.error,false);continue}tested++;const pd=R.state.pend&&R.state.pend[0];const T=n+' Calculate Odds s'+sd;
  chk(T+': hay elección de unidad ('+(pd&&pd.eff)+')',!!pd&&pd.k==='units');if(!pd)continue;const cand=pd.cand||[];
  chk(T+': candidata Trooper aliada a ~8"',cand.includes(near));chk(T+': no candidata a ~14"',!cand.includes(far));chk(T+': no candidata vehículo aliado',!cand.includes(vh));chk(T+': no candidata enemiga',!cand.includes(c.en));chk(T+': el lanzador no es candidato',!cand.includes(x));
  const before=tk(R.state,near),farB=tk(R.state,far);const q=E.apply(D,R.state,{t:'decide',p:0,uids:[near]});chk(T+': elegir sin error ('+(q.error||'ok')+')',!q.error);if(!q.error){const U=q.state.units[near];const B=JSON.parse(before);chk(T+': +1 Aim ('+(U.tokens.aim||0)+')',(U.tokens.aim||0)===(B.aim||0)+1);chk(T+': +1 Dodge ('+(U.tokens.dodge||0)+')',(U.tokens.dodge||0)===(B.dodge||0)+1);chk(T+': +1 Supresión ('+(U.tokens.suppression||0)+')',(U.tokens.suppression||0)===(B.suppression||0)+1);
   chk(T+': coste 1 acción ('+ac+'→'+q.state.cur.actions+')',q.state.cur.actions===ac-1);chk(T+': el lanzador conserva sus tokens',tk(q.state,x)===t0);chk(T+': la unidad lejana intacta',tk(q.state,far)===farB)}}}
chk('cobertura ('+tested+')',tested>=10);
console.log('ORÁCULO 463 (Quick Thinking / Calculate Odds) : '+N+' comprobaciones, '+tested+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (acciones GRATUITAS «(free action)» de mejoras; LOS bloqueada por terreno para los candidatos; Calculate Odds sobre unidades no Trooper de tipo Droid/Emplacement)');
