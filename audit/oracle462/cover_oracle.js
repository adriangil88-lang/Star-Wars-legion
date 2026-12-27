// ORÁCULO 462: COBERTURA (p.12, FAQ Cover X / Sharpshooter X): el valor de Cobertura del terreno (ninguna 0 / ligera 1 / pesada 2) +X de Cover X del defensor, tope 2 ANTES de reducir, −X de Sharpshooter X del atacante, mínimo 0 («los efectos que mejoran la Cobertura se resuelven antes que los que la reducen»).
//  Sin Suppression, sin Smoke, sin Dodge. Evento cover = ['none','light','heavy'][max(0,min(2,v0+CoverX)−SharpX)].
//  C1 cobertura final por (terreno × Cover X × Sharpshooter X); C2 coverCancel ≤ impactos tras cambiar (afterSurge.hits) y =0 si no hay cobertura; C3 con Cobertura 'none' ningún impacto se cancela por Cobertura; C4 sin Sharpshooter ni Cover X el evento coincide con el terreno.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%43===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
const NAME=['none','light','heavy'];let tested=0;
const A0=ui('Rebel Troopers','Rebel'),D0=ui('Stormtroopers','Empire');
for(const terr of [null,'light','heavy'])for(const cx of [0,1,2])for(const sx of [0,1,2])for(let sd=1;sd<=3;sd++){
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:A0}],hand:[]},{faction:'Empire',units:[{id:D0}],hand:[]}],sd*11,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];place(S,x,10,18);place(S,y,20,18);
 S.terrain=terr?[{id:'t1',poly:[[16,10],[17,10],[17,28],[16,28]],h:1,type:'obstacle',mv:'open',cover:terr}]:[];if(S.mission&&S.mission.poi)S.mission.poi=[];
 const Ux=S.units[x],Uy=S.units[y];Ux.tokens.suppression=0;Uy.tokens.suppression=0;for(const t of ['dodge','aim','surge','observation','shield','jink'])Uy.tokens[t]=0;
 if(cx)Uy.kwAdd=['Cover '+cx];if(sx)Ux.kwAdd=['Sharpshooter '+sx];
 const po=At.poolOptions(D,S,x,y,false);if(!po.ok)continue;At.ASK.seq=0;S.atkAns={};const r=At.resolve(D,S,rndf(sd*29+cx*3+sx),x,y,po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]})),{autoWound:true,noAsk:true});if(r.error)continue;
 const ev=r.events,cv=ev.find(e=>e.t==='cover'),cc=ev.find(e=>e.t==='coverCancel'),as=ev.find(e=>e.t==='afterSurge');if(!cv||!as)continue;tested++;
 const v0=terr==='light'?1:terr==='heavy'?2:0;const exp=NAME[Math.max(0,Math.min(2,v0+cx)-sx)];const T=(terr||'sin terreno')+' Cover '+cx+' Sharpshooter '+sx+' s'+sd;
 chk(T+': cobertura '+cv.cover+' = '+exp,cv.cover===exp);
 if(cc){chk(T+': coverCancel '+cc.n+' ≤ impactos '+as.hits,cc.n<=as.hits);if(exp==='none')chk(T+': sin cobertura no se cancela nada ('+cc.n+')',cc.n===0)}else chk(T+': sin evento coverCancel solo si cobertura none ('+exp+')',exp==='none')}
// Blast: «el defensor no puede usar Cobertura para cancelar impactos» (salvo Immune: Blast)
for(const [an,af] of [['Darth Vader','Empire'],['Mace Windu','Republic'],['Yoda','Republic']])for(const terr of ['light','heavy'])for(const imm of [false,true])for(let sd=1;sd<=3;sd++){
 const ai=D.units.findIndex(u=>u.name===an&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===af.toUpperCase()&&(u.weapons||[]).some(w=>(w.kw||[]).includes('Blast')&&!/melee/.test(w.rng)));const di=ui('Rebel Troopers','Rebel');if(ai<0)continue;
 for(const useBlast of [true,false]){const S=E.newGame(D,[{faction:af,units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:di}],hand:[]}],sd*7,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];place(S,x,10,18);place(S,y,20,18);S.terrain=[{id:'t1',poly:[[16,10],[17,10],[17,28],[16,28]],h:1,type:'obstacle',mv:'open',cover:terr}];if(S.mission&&S.mission.poi)S.mission.poi=[];
  const Uy=S.units[y];Uy.tokens.suppression=0;for(const t of ['dodge','aim','surge','observation','shield','jink'])Uy.tokens[t]=0;if(imm)Uy.kwAdd=['Immune: Blast'];
  const W=At.weaponsOf(D,S.units[x]);const po=At.poolOptions(D,S,x,y,false);if(!po.ok)continue;const ch=[];po.eligible.forEach(e=>{const w=e.weapons.find(i=>!/melee/.test(W[i].rng)&&((W[i].kw||[]).includes('Blast'))===useBlast);if(w!==undefined)ch.push({mini:e.mini,weapon:w})});if(!ch.length)continue;
  At.ASK.seq=0;S.atkAns={};const r=At.resolve(D,S,rndf(sd*5),x,y,ch,{autoWound:true,noAsk:true});if(r.error)continue;tested++;const cv=r.events.find(e=>e.t==='cover'),cc=r.events.find(e=>e.t==='coverCancel');const T=an+' '+(useBlast?'arma Blast':'arma sin Blast')+' '+terr+(imm?' Immune: Blast':'')+' s'+sd;
  if(useBlast&&!imm){chk(T+': Blast ignora la Cobertura (sin evento cover)',!cv&&(!cc||cc.n===0))}else chk(T+': hay evento de Cobertura '+terr+' ('+(cv&&cv.cover)+')',!!cv&&cv.cover===terr)}}
chk('cobertura de pruebas ('+tested+')',tested>=70);
console.log('ORÁCULO 462 (Cobertura / Cover X / Sharpshooter X) : '+N+' comprobaciones, '+tested+' ataques');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 4 (obscurecimiento parcial de miniaturas (cobertura solo si ≥ la mitad); Low Profile/Jink/Dug In/Smoke y Suppression ≥ Coraje (+1); dados de la reserva de Cobertura (blancos/rojos, surge en pesada) no verificados; Blast con armas de área desde Charge/Advantage token)');
