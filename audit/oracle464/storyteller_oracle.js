// ORÁCULO 464: MASTER STORYTELLER (C-3PO) y PULLING THE STRINGS (Tarkin/Palpatine) — acciones de carta de keyword (FAQ).
//  Master Storyteller: «como acción de carta, elige hasta X unidades aliadas EWOK a Range 2, X = nº de Ronda; cada unidad elegida gana 2 Surge». Ewok = afiliación Bright Tree (C-3PO, Wicket, Ewok Slingers/Skirmishers, Logray).
//  M1 candidatas = aliadas Bright Tree a ≤12" (no Rebel Troopers, no vehículos no-Ewok, no enemigas, no lejanas); M2 máximo de elecciones = min(Ronda, nº de candidatas); M3 cada elegida +2 Surge (y solo ellas); M4 cuesta 1 acción.
//  Pulling the Strings: «elige otra unidad aliada Trooper a Range 2; puede hacer un Ataque o Move gratuito» (calificador «Imperial Trooper» = facción). P1 candidatas = aliadas Trooper (no vehículo) a ≤12", de la facción calificada; P2 no el lanzador, no lejanas, no enemigas.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%23===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
function mk(ai,af,allies,round,seed){const S=E.newGame(D,[{faction:af,units:[{id:ai}].concat(allies.map(a=>({id:a[0]}))),hand:[]},{faction:af==='Empire'?'Rebel':'Empire',units:[{id:ui(af==='Empire'?'Rebel Troopers':'Stormtroopers',af==='Empire'?'Rebel':'Empire')}],hand:[]}],seed,{mission:true});const ids=S.players[0].units,x=ids[0],en=S.players[1].units[0];place(S,x,10,18);allies.forEach((a,i)=>place(S,ids[i+1],a[1],a[2]));place(S,en,40,18);S.terrain=[];if(S.mission&&S.mission.poi)S.mission.poi=[];
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];for(const id of ids.concat([en]))S.units[id].order={rank:'Corps',faceup:true};for(const id of ids)S.units[id].tokens.suppression=0;S.round=round;
 const R=E.apply(D,S,{t:'activate',p:0,uid:x});let st=R.state,g=0;while(!R.error&&st.pend&&st.pend[0]&&g++<6){const q=E.apply(D,st,{t:'decide',p:0,choice:(st.pend[0].opts||['ok'])[0]});if(q.error)break;st=q.state}return R.error?null:{S:st,x,ids,en}}
let tested=0;
// Master Storyteller
{const ai=ui('C-3PO','Rebel');for(const round of [1,2,3])for(let sd=1;sd<=3;sd++){
 const al=[[ui('Rebel Troopers','Rebel'),16,14],[ui('Ewok Slingers','Rebel'),16,22],[ui('Wicket','Rebel'),14,26],[ui('Ewok Skirmishers','Rebel'),34,18],[ui('AT-RT','Rebel'),20,30]];
 const c=mk(ai,'Rebel',al,round,sd*3);if(!c)continue;const [x,rt,sl,wi,sk,vh]=[c.x].concat(c.ids.slice(1));const ac=c.S.cur.actions;const surge0=c.ids.map(i=>c.S.units[i].tokens.surge||0);
 const R=E.apply(D,c.S,{t:'ucard',p:0,uid:x,name:'Master Storyteller'});if(R.error){chk('Master Storyteller r'+round+': '+R.error,false);continue}tested++;const pd=R.state.pend&&R.state.pend[0];const T='Master Storyteller ronda '+round+' s'+sd;
 chk(T+': hay elección ('+(pd&&pd.eff)+')',!!pd&&pd.k==='units');if(!pd)continue;const cand=pd.cand||[];
 chk(T+': candidatas Ewok cercanas (Ewok Slingers, Wicket)',cand.includes(sl)&&cand.includes(wi));chk(T+': no candidata Rebel Troopers (no Ewok)',!cand.includes(rt));chk(T+': no candidato vehículo AT-RT',!cand.includes(vh));chk(T+': no candidato Ewok lejano (~24")',!cand.includes(sk));chk(T+': no candidata enemiga',!cand.includes(c.en));
 chk(T+': máximo = min(Ronda,'+cand.length+') ('+pd.max+')',pd.max===Math.min(round,cand.length));
 const pick=cand.slice(0,Math.min(round,cand.length));const q=E.apply(D,R.state,{t:'decide',p:0,uids:pick});chk(T+': elegir sin error ('+(q.error||'ok')+')',!q.error);if(!q.error){c.ids.forEach((id,i)=>{const s1=q.state.units[id].tokens.surge||0;const exp=surge0[i]+(pick.includes(id)?2:0);chk(T+': Surge de '+id+' = '+exp+' ('+s1+')',s1===exp)});chk(T+': coste 1 acción ('+ac+'→'+q.state.cur.actions+')',q.state.cur.actions===ac-1)}}}
// Pulling the Strings
for(const [n,f] of [['Emperor Palpatine','Empire'],['Grand Moff Tarkin','Empire']]){const ai=ui(n,f);if(ai<0)continue;for(let sd=1;sd<=3;sd++){
 const al=[[ui('Stormtroopers','Empire'),16,14],[ui('Stormtroopers','Empire'),34,18],[ui('AT-ST','Empire'),16,26]];const c=mk(ai,'Empire',al,1,sd*7);if(!c)continue;const [x,near,far,vh]=[c.x].concat(c.ids.slice(1));
 const R=E.apply(D,c.S,{t:'ucard',p:0,uid:x,name:'Pulling the Strings'});if(R.error){chk(n+' Pulling the Strings: '+R.error,false);continue}tested++;const pd=R.state.pend&&R.state.pend[0];const T=n+' Pulling the Strings s'+sd;chk(T+': hay elección',!!pd&&pd.k==='units');if(!pd)continue;const cand=pd.cand||[];
 chk(T+': candidata Trooper aliada cercana',cand.includes(near));chk(T+': no candidata lejana',!cand.includes(far));chk(T+': no candidato vehículo',!cand.includes(vh));chk(T+': no el lanzador',!cand.includes(x));chk(T+': no enemiga',!cand.includes(c.en))}}
chk('cobertura ('+tested+')',tested>=12);
console.log('ORÁCULO 464 (Master Storyteller / Pulling the Strings) : '+N+' comprobaciones, '+tested+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Pulling the Strings: ataque/Move gratuito resultante no probado; C-3PO como candidato a sí mismo (se admite)); Ewok = afiliación Bright Tree (misma lectura que Onward to Victory); LOS bloqueada por terreno');
