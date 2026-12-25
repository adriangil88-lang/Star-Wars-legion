// Oráculo 145 (independiente): cartas de mando «por cada…» al recibir Orden (texto de data.json):
//  General Kenobi: 1 Surge por cada OTRA unidad aliada a Range 1 (6″); Crush Them!: 1 Surge por cada unidad enemiga derrotada;
//  Constantly Alert: 1 Aim por cada unidad enemiga a Range 1; si no gana ninguna Aim, 1 Standby.
// Escenas aleatorias con posiciones propias (distancias entre centros muy lejos del umbral, para no depender del radio de peana):
//  <=3″ de centro => seguro a Range 1; >=12″ => seguro fuera. Mutaciones: MUT=kenobi, crush, alert.
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<8)V[id].ej.push(m.slice(0,260))};
let rs=777;const rnd=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296};
const card=n=>D.commands.find(c=>c.name===n&&!c.retired);
const txt={k:card('General Kenobi'),c:card('Crush Them!'),a:card('Constantly Alert')};
for(const k in txt)if(!txt[k])viol('DATA','carta ausente '+k);
// el texto debe seguir diciendo lo que el oráculo comprueba
const must=[[txt.k,/1 Surge token for each other allied unit within Range 1/i],[txt.c,/1 Surge token for each of your opponent's defeated units/i],[txt.a,/1 aim token for each enemy unit at Range 1.*standby token/i]];
for(const [c,r] of must)if(c&&!r.test(c.txt))viol('TXT',c.name+': el texto cambió: '+c.txt);
const ui=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);const so=D.commands.find(c=>c.name==='Standing Orders').i;
const pool=D.units.map((u,i)=>({u,i})).filter(x=>!x.u.dup_of&&x.u.faction==='EMPIRE'&&x.u.rank!=='Commander'&&x.u.rank!=='Operative');
const rpool=D.units.map((u,i)=>({u,i})).filter(x=>!x.u.dup_of&&x.u.faction==='REBEL'&&x.u.rank!=='Commander'&&x.u.rank!=='Operative');
let N=0,UNV=[];
const place=(u,x,y)=>{u.minis.forEach((m,i)=>{if(!m.dead){m.x=x+(i%3)*0.2;m.y=y+Math.floor(i/3)*0.2}});u.deployed=true};
for(let k=0;k<400;k++){
 const pick=p=>p[Math.floor(rnd()*p.length)].i;
 const mine=[pick(pool),pick(pool),pick(pool),pick(pool)],ene=[pick(rpool),pick(rpool),pick(rpool),pick(rpool)];
 let S;try{S=E.newGame(D,[{faction:'Empire',units:mine.map(i=>({id:i})),hand:[txt.k.i,txt.c.i,txt.a.i,so]},{faction:'Rebel',units:ene.map(i=>({id:i})),hand:[so]}],1+k,{})}catch(e){continue}
 const A=S.players[0].units,B=S.players[1].units;
 const tgt=A[0];const T=S.units[tgt];place(T,30,20);
 let nAlly=0,nEne=0,nDef=0;
 for(const id of A.slice(1)){const near=rnd()<.5;place(S.units[id],near?30+(rnd()*2-1)*2:30+12+rnd()*6,near?20+(rnd()*2-1)*2:20+rnd()*6);if(near){nAlly++;if(S.units[id].defeated)nAlly--}}
 for(const id of B){const U=S.units[id];const r=rnd();if(r<.25){U.defeated=true;U.minis.forEach(m=>m.dead=true);nDef++;U.deployed=false;continue}const near=r<.6;place(U,near?30+(rnd()*2-1)*2:30+12+rnd()*6,near?20+(rnd()*2-1)*2:20+rnd()*6);if(near)nEne++}
 for(const [key,c,exp] of [['kenobi',txt.k,()=>({surge:nAlly})],['crush',txt.c,()=>({surge:nDef})],['alert',txt.a,()=>nEne>0?{aim:nEne}:{standby:1}]]){
  for(const t of ['aim','dodge','surge','standby'])T.tokens[t]=0;S.pend=[];S.players[0].played=c.i;
  const ev=[];try{CC.onIssue(D,S,{rnd},0,D.commands[c.i],[tgt],ev)}catch(e){viol('CRASH',c.name+': '+e.message);continue}
  N++;
  if(process.env.MUT===key)T.tokens.surge+=1;
  const e=exp();for(const t of ['aim','dodge','surge','standby']){const want=e[t]||0;if((T.tokens[t]||0)!==want)viol(key.toUpperCase(),c.name+': '+t+' esperado '+want+' obtenido '+(T.tokens[t]||0)+' (aliados cerca '+nAlly+', enemigos cerca '+nEne+', derrotados '+nDef+')')}
 }}
const ks=Object.keys(V);
console.log('ORÁCULO 145 (cartas «por cada»: General Kenobi, Crush Them!, Constantly Alert): '+N+' comprobaciones');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
console.log('UNVERIFIED: 1');if(process.env.LIST)console.log('  - Range 1 se mide con posiciones propias lejos del umbral: el borde exacto (hueco entre peanas = 6″) lo cubren los oráculos de geometría 87-89');
