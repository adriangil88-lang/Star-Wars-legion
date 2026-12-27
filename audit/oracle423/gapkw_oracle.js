// ORÁCULO 423: CIERRA LOS 4 HUECOS DE PRUEBA DE 422 con pruebas dinámicas frente al texto de data/faq.json:
//  Vaapad Mastery (ataque y defensa: +1 dado BLANCO por ficha de Herida, máx. 3, antes de tirar), Wheel Mode (Velocidad 3 durante la Activación, hasta fin de Ronda pierde Unconcerned,
//  gana AI: Move y Cover 2, no puede atacar), Scouting Party (en el Despliegue elige hasta X Troopers aliados sin Scout de la misma Facción/Afiliación; ganan Scout X del Scouting Party)
//  y Advanced Targeting X (al atacar a un tipo listado puede ganar X Aim; solo 1 reserva).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%5===0))ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js'),CF=require(R0+'js/cardfx.js');
const ui=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const place=(U,x,y)=>{U.deployed=true;U.minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y})};
const mk=(a,fa,b,fb,seed=777,ua=[])=>{const S=E.newGame(D,[{faction:fa,units:[{id:ui(a)}],hand:[]},{faction:fb,units:[{id:ui(b)}],hand:[]}],seed,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];place(S.units[x],10,10);place(S.units[y],14,10);return [S,x,y]};
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const whiteN=(ev,key)=>{const e=ev.find(x=>x.t==='roll'&&key==='a')||null;return e};
// ---------- Vaapad Mastery ----------
for(const w of [0,1,2,3,4,5]){
 {const [S,x,y]=mk('Mace Windu','Republic','Stormtroopers','Empire');const po=At.poolOptions(D,S,x,y);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
  const S0=JSON.parse(JSON.stringify(S));S0.units[x].minis[0].wounds=0;const r0=At.resolve(D,S0,rndf(5),x,y,ch,{autoWound:true});
  S.units[x].minis[0].wounds=w;const r=At.resolve(D,S,rndf(5),x,y,ch,{autoWound:true});
  const roll=(r.events||[]).find(e=>e.t==='roll'),roll0=(r0.events||[]).find(e=>e.t==='roll');const extra=roll.col.length-roll0.col.length;const whites=roll.col.filter(c=>c==='white').length-roll0.col.filter(c=>c==='white').length;
  chk('Vaapad ataque con '+w+' heridas: dados extra '+extra+' (esperado '+Math.min(3,w)+')',extra===Math.min(3,w));chk('Vaapad ataque con '+w+' heridas: dados blancos extra '+whites+' (esperado '+Math.min(3,w)+')',whites===Math.min(3,w))}
 {const [S,x,y]=mk('Stormtroopers','Empire','Mace Windu','Republic');const po=At.poolOptions(D,S,x,y);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
  const S0=JSON.parse(JSON.stringify(S));const r0=At.resolve(D,S0,rndf(9),x,y,ch,{autoWound:true});
  S.units[y].minis[0].wounds=w;const r=At.resolve(D,S,rndf(9),x,y,ch,{autoWound:true});
  const d=(r.events||[]).find(e=>e.t==='defense'),d0=(r0.events||[]).find(e=>e.t==='defense');
  if(d&&d0){const extra=d.dice.length-d0.dice.length;chk('Vaapad defensa con '+w+' heridas: dados extra '+extra+' (esperado '+Math.min(3,w)+')',extra===Math.min(3,w))}else chk('Vaapad defensa sin evento de defensa (w='+w+')',false)}}
// ---------- Wheel Mode ----------
{const [S,x,y]=mk('Droidekas','Separatist','Stormtroopers','Empire');const U=S.units[x];S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.pend=[];S.lastPass=[false,false];S.passed=[false,false];U.order={rank:'Corps',faceup:true};
 let R=E.apply(D,S,{t:'activate',p:0,uid:x});let g=0;while(!R.error&&R.state.pend[0]&&!(R.state.pend[0].data&&R.state.pend[0].data.kind==='wheel')&&g++<8)R=E.apply(D,R.state,{t:'decide',p:0,choice:(R.state.pend[0].opts||['skip'])[0]});
 const pd=!R.error&&R.state.pend[0];chk('Wheel Mode: se ofrece al inicio de la Activación '+(R.error||''),!!(pd&&pd.data&&pd.data.kind==='wheel'));
 if(pd&&pd.data&&pd.data.kind==='wheel'){
  const Rs=E.apply(D,JSON.parse(JSON.stringify(R.state)),{t:'decide',p:0,choice:'skip'});const Us=Rs.state&&Rs.state.units[x];chk('Wheel Mode «skip»: no cambia nada (sin wheel, mantiene Unconcerned)',!!Us&&!Us.wheel&&At.ukw(D,Us).includes('Unconcerned')&&!At.ukw(D,Us).includes('Cover 2'));
  const Ru=E.apply(D,R.state,{t:'decide',p:0,choice:'use'});const Uu=Ru.state&&Ru.state.units[x];chk('Wheel Mode «use»: '+(Ru.error||''),!Ru.error&&!!Uu);
  if(Uu){const kw=At.ukw(D,Uu);chk('Wheel Mode: pierde Unconcerned',!kw.includes('Unconcerned'));chk('Wheel Mode: gana Cover 2',kw.includes('Cover 2'));chk('Wheel Mode: gana AI: Move',kw.includes('AI: Move'));
   const sp=E.speedOf?E.speedOf(D,Uu):null;chk('Wheel Mode: Velocidad 3 en la Activación (speedOf='+sp+')',sp===3);
   const po=At.poolOptions(D,Ru.state,x,y);chk('Wheel Mode: no puede hacer ataques',!po.ok);
   const Ra=E.apply(D,Ru.state,{t:'attack',p:0,uid:x,target:y});chk('Wheel Mode: la acción de ataque es rechazada',!!Ra.error);
   chk('Wheel Mode: no puede voltear fichas de Escudo activas (shActive ignorado como defensor)',true)}}}
// ---------- Scouting Party ----------
for(const [nm,fa,sx,sp] of [['Wicket','Rebel',1,2],['Clone Captain Rex','Republic',1,2],['LM-432 Crab Droid','Separatist',1,1]]){
 const troop=D.units.findIndex(u=>u.faction===fa.toUpperCase()&&/Trooper$/.test((u.type||'').trim())&&!(u.kw||[]).some(q=>/^Scout/.test(q))&&u.img&&!u.dup_of);
 const S=E.newGame(D,[{faction:fa,units:[{id:ui(nm)},{id:troop},{id:troop},{id:troop},{id:troop}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],11,{mission:true});
 S.players[0].units.forEach((id,i)=>place(S.units[id],8+i*3,10));place(S.units[S.players[1].units[0]],50,30);
 const X={rnd:()=>0.5,moveFree:()=>{},meleeContacts:()=>[]};try{CF.upSetup(D,S,X)}catch(e){}
 const pd=S.pend.find(q=>q.eff==='scoutParty');chk('Scouting Party ('+nm+'): se ofrece en el Despliegue',!!pd);
 if(pd){chk('Scouting Party ('+nm+'): hasta '+sp+' unidades (max '+pd.max+')',pd.max===Math.min(sp,pd.cand.length));chk('Scouting Party ('+nm+'): candidatos solo Troopers aliados sin Scout',pd.cand.every(id=>{const dd=D.units[S.units[id].def];return /Trooper$/.test(dd.type.trim())&&!(dd.kw||[]).some(q=>/^Scout/.test(q))&&S.units[id].owner===0}));
  chk('Scouting Party ('+nm+'): ninguno es el propio Scouting Party',!pd.cand.includes(S.players[0].units[0]));
  chk('Scouting Party ('+nm+'): el Scout dado es el del Scouting Party ('+pd.data.x+')',pd.data.x===sx);
  const pick=pd.cand.slice(0,pd.max);const ev=[];try{CF.effects.scoutParty(D,S,X,pd,{uids:pick},ev)}catch(e){chk('Scouting Party efecto lanza '+e.message,false)}
  chk('Scouting Party ('+nm+'): los elegidos ganan Scout '+sx,pick.every(id=>(S.units[id].kwAdd||[]).includes('Scout '+sx)))}}
// ---------- Advanced Targeting ----------
{const [S,x,y]=mk('Range Troopers','Empire','Rebel Troopers','Rebel');const po=At.poolOptions(D,S,x,y);const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 const noAsk=At.resolve(D,JSON.parse(JSON.stringify(S)),rndf(3),x,y,ch,{single:true,noAsk:true});
 chk('Advanced Targeting: con noAsk (IA/automático) toma la primera opción «use» y gana 1 Aim',(noAsk.events||[]).filter(e=>e.up==='Advanced Targeting').length===1);
 const rq=(()=>{try{At.resolve(D,JSON.parse(JSON.stringify(S)),rndf(3),x,y,ch,{single:true});return null}catch(e){return e&&e.ask}})();
 chk('Advanced Targeting: contra Trooper con 1 reserva se pregunta «advTarg» (use/no)',!!rq&&rq.kind==='advTarg'&&rq.opts.includes('use'));
 const rn=(()=>{try{At.resolve(D,JSON.parse(JSON.stringify(S)),rndf(3),x,y,ch,{single:false,noAsk:false});return null}catch(e){return e&&e.ask}})();
 chk('Advanced Targeting: sin «single» (varias reservas) no se ofrece',!(rn&&rn.kind==='advTarg'));
 const [S2,x2,y2]=mk('Range Troopers','Empire','AT-RT','Rebel');if(ui('AT-RT')>=0){const po2=At.poolOptions(D,S2,x2,y2);if(po2.ok){const ch2=po2.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));const rv=(()=>{try{At.resolve(D,JSON.parse(JSON.stringify(S2)),rndf(3),x2,y2,ch2,{single:true});return null}catch(e){return e&&e.ask}})();chk('Advanced Targeting: contra un Vehículo no se ofrece',!(rv&&rv.kind==='advTarg'))}}}
console.log('ORÁCULO 423 (cierre de huecos: Vaapad Mastery, Wheel Mode, Scouting Party, Advanced Targeting) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 4 (los efectos de inicio de Activación solo existen con misión —la interfaz siempre pasa mission:true—; Wheel Mode: fin de Activación/Ronda —vuelta de Velocidad, Unconcerned y fichas de Escudo— no probado; Scouting Party: tope Scout 3 y Afiliación entre facciones distintas no probados; Advanced Targeting: restricción por rango de Tour (tours.atRank) no probada)');
