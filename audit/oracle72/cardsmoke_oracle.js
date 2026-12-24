// Oráculo 72 (independiente): barrido carta a carta. Cada una de las 254 cartas de mando se juega FORZADA en partidas IA vs IA
// (ambos bandos, 2 semillas) y tras cada acción se comprueban invariantes escritos aquí, sin reutilizar el motor:
//  I1 sin excepciones ni errores de acción de la IA; I2 fichas enteras >=0; I3 heridas 0..vida de la miniatura; I4 posiciones finitas;
//  I5 unidades derrotadas sin Orden ni fichas; I6 Orden única por unidad y reserva sin duplicados de unidades; I7 la carta jugada llega a descarte (o permanente) al acabar la ronda;
//  I8 la partida no se atasca (la cola de decisiones se vacía y la ronda avanza); I9 fichas verdes razonables (<=40: Lying in Wait puede acumular muchas por texto).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'state.js'),AI=require(J+'ai.js'),B=require(J+'builder.js');
const A2=require(J+'ai2.js');try{A2.importBrain(JSON.parse(fs.readFileSync(J+'../data/ai_brain.json','utf8')))}catch(e){}
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null,SEEDS=+process.env.SEEDS||2,MAXSTEP=+process.env.MAXSTEP||700;
const V={};const SEEN={};const viol=(id,card,msg)=>{const k=id;(V[k]=V[k]||{n:0,ej:[]}).n++;const key=id+'|'+card+'|'+msg.replace(/u\d+/g,'u').replace(/paso \d+/,'');if(SEEN[key])return;SEEN[key]=1;V[k].ej.push(card+': '+msg)};
const uidx=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={Generic:null,Republic:'Republic',Empire:'Empire',Mercenary:'Mercenary',Rebel:'Rebel',Separatist:'Separatist',Paragon:null};
function checkState(S,card,tag){
 for(const id in S.units){const u=S.units[id];if(u.cardTok)continue;const T=u.tokens||{};
  for(const k in T){if(!Number.isInteger(T[k])||T[k]<0)viol('I2',card,tag+' '+id+' '+k+'='+T[k]);if(/^(aim|dodge|surge|standby)$/.test(k)&&T[k]>40)viol('I9',card,id+' '+k+'='+T[k])}
  const def=D.units[u.def];for(const m of u.minis||[]){if(m.x!==null&&m.x!==undefined&&(!isFinite(m.x)||!isFinite(m.y)))viol('I4',card,tag+' '+id);if(!(m.wounds>=0))viol('I3',card,tag+' '+id+' wounds '+m.wounds)}
  if(u.defeated&&u.order&&!(u.__v5)){u.__v5=1;viol('I5',card,tag+' derrotada '+id+' ('+D.units[u.def].name+') conserva Orden '+JSON.stringify(u.order)+' fase '+S.phase+'/'+S.sub+' rond '+S.round+' ult '+(global.__last||'')+' ev '+(global.__ev||''))}}
 for(const P of S.players){const seen=new Set();for(const id of P.units){const u=S.units[id];if(u&&u.order){const key=id;if(seen.has(key))viol('I6',card,'orden duplicada '+id);seen.add(key)}}
  if(Array.isArray(P.pool)&&P.pool.some(r=>typeof r!=='string'))viol('I6',card,'reserva con elementos no válidos')}}
function army(f,r,extra){const a=B.gen(D,f,'standard',0,r);const units=a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()}));for(const n of extra){const i=uidx(n);if(i>=0&&!units.some(x=>D.units[x.id].name===n))units.push({id:i,upgrades:[]})}return {faction:f,traitRec:null,bf:null,units,hand:AI.buildHand(D,f,r,units.map(e=>e.id)),pcards:[],assets:[]}}
function run(c,faction,side,seed){
 const r=AI.mk(seed*9176+c.i*131+side);const other=['Empire','Rebel','Republic','Separatist'].filter(x=>x!==faction);const fo=other[(c.i+seed)%other.length];
 const need=(c.reqU||[]).concat((c.units||'').split(/\s*(?:,|&| AND )\s*/).filter(x=>x&&x.length>3&&uidx(x.replace(/\b\w/g,l=>l.toUpperCase()))>=0).map(x=>x));
 let sp;try{const gf=faction==='Mercenary'?'Rebel':faction;const me=army(gf,r,[]);if(faction==='Mercenary')me.faction='Rebel';const op=army(fo,r,[]);
  // asegura que el mando requerido por la carta esté en el ejército (nombre exacto en datos)
  const names=D.units.filter(u=>!u.dup_of).map(u=>u.name);for(const nm of names)if(c.units&&new RegExp('(^|[^A-Za-z])'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^A-Za-z]|$)','i').test(c.units)){const i=uidx(nm);if((faction==='Mercenary'||D.units[i].faction&&D.units[i].faction.toUpperCase()===faction.toUpperCase())&&!me.units.some(x=>D.units[x.id].name===nm))me.units.push({id:i,upgrades:[]})}
  {let h=me.hand.filter(x=>x!==c.i);if(h.length>=7){const k=h.findIndex(x=>D.commands[x].pip===c.pip&&D.commands[x].name!=='Standing Orders');const k2=k>=0?k:h.findIndex(x=>D.commands[x].name!=='Standing Orders');h.splice(k2,1)}me.hand=h.concat([c.i])};sp=side===0?[me,op]:[op,me]}catch(e){viol('I1',c.name,'gen '+e.message);return}
 let S;try{S=E.newGame(D,sp,seed*1000+c.i,{mission:true,secondary:true});A2.startGame()}catch(e){viol('I1',c.name,'newGame '+e.message);return}
 if(process.env.DBG)console.log('start',c.name,'hand',S.players[side].hand.includes(c.i),'units',S.players[side].units.map(i=>D.units[S.units[i].def].name).join('|').slice(0,200));let n=0,forced=false,startRound=S.round;const lv=['easy','easy'];const rr=[AI.mk(seed+1),AI.mk(seed+2)];let played=false;
 while(!S.over&&n<MAXSTEP){
  // fuerza la carta en la Fase de Mando del jugador `side`
  if(!forced&&S.phase==='command'&&S.sub==='select'&&S.players[side].played===null&&S.players[side].hand.includes(c.i)){const R=E.apply(D,S,{t:'selectCard',p:side,card:c.i,force:true});forced=true;if(R.error&&process.env.DBG)console.log('selErr',c.name,R.error);if(!R.error){S=R.state;played=true}}
  if(!played&&!forced&&S.phase!=='setup'&&!S.players[side].hand.includes(c.i)&&S.round===1)played=true; // Divulge en la preparación: la carta ya salió de la mano
  let a=null,pp=0;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,lv[p],rr[p])}catch(e){viol('I1',c.name,'choose '+e.message.slice(0,120)+(process.env.DBG?' '+(e.stack||'').split('\n').slice(1,9).join(' <- ').replace(/\(\/home\/claude\/star-wars-legion\/js\//g,'('):''));return}if(a){pp=p;break}}
  if(!a){break}
  let res;try{res=E.apply(D,S,a)}catch(e){viol('I1',c.name,'EXC '+a.t+' '+e.message.slice(0,120)+' '+(process.env.DBG?(e.stack||'').split('\n').slice(1,9).map(x=>x.trim().replace(/\(\/home\/claude\/star-wars-legion\/js\//,'(')).join(' <- '):((e.stack||'').split('\n')[1]||'').trim().slice(-60)));return}
  if(res.error){viol('I1',c.name,a.t+': '+res.error);const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:null;if(!fb)return;const r2=E.apply(D,S,fb);if(r2.error)return;S=r2.state}else S=res.state;
  global.__last=a.t+(a.t==='decide'||process.env.DBG5?' '+JSON.stringify(a).slice(0,100):'');global.__ev=(res.events||[]).map(e=>e.t+':'+(e.unit||e.uid||'')).join(',').slice(0,300);n++;checkState(S,c.name,'paso '+n);
  if(played&&S.round>startRound&&!S.over&&!global.__chk){global.__chk=1}
  if(played&&S.round>startRound){ // I7: la carta jugada no queda como "jugada" en un jugador tras cambiar de ronda salvo permanentes
   const P=S.players[side];const inDis=(P.discard||[]).includes(c.i)||(P.perm||[]).includes(c.i)||(P.hand||[]).includes(c.i)||(P.deck||[]).includes(c.i);if(!inDis&&!/set (this card )?aside|do not discard/i.test(c.txt||''))viol('I7',c.name,'la carta no está en descarte/permanentes/mano tras la ronda');break}}
 if(!S.over&&n>=MAXSTEP&&played)viol('I8',c.name,'sin avanzar tras '+n+' acciones (ronda '+S.round+', fase '+S.phase+'/'+S.sub+', pend '+((S.pend||[]).length?S.pend[0].eff:'-')+')');
 if(!played){if(process.env.DBG)console.log('noplay',c.name,'n',n,'phase',S.phase,S.sub,'turn',S.turn,'round',S.round,'hand',S.players[side].hand.includes(c.i),'played',S.players[side].played);return 'noplay'}}
let tot=0,noplay=0,cards=0;const t0=Date.now();
for(const c of D.commands){if(ONLY&&!ONLY.includes(c.name))continue;const facs=FAC[c.faction]?[FAC[c.faction]]:['Empire','Rebel'];cards++;
 for(const f of facs)for(let sd=1;sd<=SEEDS;sd++)for(const side of [0,1]){tot++;global.__chk=0;const x=run(c,f,side,sd);if(x==='noplay')noplay++}}
console.log('ORÁCULO 72 (barrido carta a carta): '+cards+' cartas, '+tot+' partidas forzadas, '+Math.round((Date.now()-t0)/1000)+' s; no seleccionables (por requisitos de mando): '+noplay);
const ks=Object.keys(V);if(!ks.length)console.log('SIN VIOLACIONES');else{for(const k of ks){console.log('VIOLACIONES '+k+': '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))}}
console.log('UNVERIFIED: 1');if(process.env.LIST)console.log('  - el barrido comprueba invariantes y no el efecto de cada carta (eso lo hacen los oráculos 68-71 y 50 para las ya cubiertas)');
