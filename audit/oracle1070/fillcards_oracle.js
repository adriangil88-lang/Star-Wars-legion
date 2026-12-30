// ORÁCULO 1070: cartas de mando «NO UNITS» o de efecto propio (Ploy, Log Traps, Evasive Action, Yes My Master, Over the Top, Not Out of it Yet, Boring Conversation Anyway, Moment of Triumph, Never Tell Me The Odds, We Must Wait and Watch) que la IA ya no se salta como relleno: partidas IA vs IA con cada carta en la mano; la partida debe terminar sin atascos, sin errores del motor, y la carta debe poder jugarse (aparecer en los eventos o salir de la mano).
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/state.js'),AI=require(J+'/ai.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const id=(nm,fa)=>D.units.findIndex(u=>u.name===nm&&!u.dup_of&&(!fa||u.faction===fa));
const cmd=nm=>D.commands.findIndex(c=>c.name===nm);
const so=D.commands.find(c=>c.name==='Standing Orders').i;
const T=[
 ['Ploy','Mercenary',['Cad Bane','Bossk','Mandalorian Warriors'],null],
 ['Log Traps','Rebel',['Wicket','Ewok Skirmishers','Ewok Skirmishers','Ewok Slingers'],'brighttree'],
 ['Evasive Action','Republic',['Jedi Knight','Clone Trooper Infantry','Clone Trooper Infantry'],null],
 ['Yes, My Master','Separatist',['Asajj Ventress','B1 Battle Droids','B1 Battle Droids'],null],
 ['Over the Top','Empire',['Darth Vader','Stormtroopers','Stormtroopers'],'a224'],
 ['Not Out of it Yet','Rebel',['Han Solo','Luke Skywalker','Rebel Troopers'],null],
 ['Boring Conversation Anyway','Rebel',['Han & Chewie','Leia Organa','Luke Skywalker','Rebel Troopers'],null],
 ['Moment of Triumph','Empire',['Grand Moff Tarkin','Darth Vader','Stormtroopers'],null],
 ['Never Tell Me The Odds','Rebel',['Han & Chewie','Rebel Troopers','Rebel Troopers'],null],
 ['We Must Wait and Watch','Empire',['Grand Admiral Thrawn','Stormtroopers','Stormtroopers'],null]];
let limit=0;const seenBy={},selBy={};
for(const [card,fa,names,bf] of T){const ci=cmd(card);if(ci<0){chk(card+': existe',false);continue}
 const FA=fa==='Mercenary'?'MERCENARY':fa.toUpperCase();const defs=names.map(nm=>{let i=id(nm,FA);if(i<0)i=id(nm);return i}).filter(i=>i>=0);
 if(defs.length<names.length){limit++;chk(card+': unidades del ejército de prueba encontradas ('+names.join(', ')+')',defs.length>=3)}
 for(let seed=1;seed<=3;seed++){let s=seed*104729;const r=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
  let h=AI.buildHand(D,fa,r,defs,bf);if(!h.includes(ci)){const pip=D.commands[ci].handPip||D.commands[ci].pip;const k=h.findIndex(i=>i!==so&&(D.commands[i].handPip||D.commands[i].pip)===pip);if(k>=0)h[k]=ci;else h.push(ci)}
  const rival=['Rebel','Empire'].find(f=>f!==fa)||'Rebel';const rd=['Rebel Troopers','Stormtroopers','Rebel Troopers'].slice(0,3).map(x=>id(x));
  const sp=[{faction:fa,units:defs.map(i=>({id:i})),hand:h,bf:bf||undefined},{faction:rival,units:(rival==='Rebel'?['Leia Organa','Rebel Troopers','Rebel Troopers']:['Darth Vader','Stormtroopers','Stormtroopers']).map(x=>({id:id(x,rival.toUpperCase())>=0?id(x,rival.toUpperCase()):id(x)})),hand:AI.buildHand(D,rival,r)}];
  let S;try{S=E.newGame(D,sp,seed,{mission:true})}catch(e){chk(card+' semilla '+seed+': crear partida ('+e.message+')',false);continue}
  let steps=0,errs=0,stuck=false,seen=false,fatal=null,sel=false,forced=false,forcedOk=null,forcedErr=null,gone=null,played=null;const divulge=/DIVULGE:/i.test(D.commands[ci].txt||''),mustDiv=/must Divulge/i.test(D.commands[ci].txt||''),cannotSel=/cannot be selected during the Command Phase/i.test(D.commands[ci].txt||'');let rejected=null;
  try{while(S.phase!=='over'&&steps++<6000){let a=null;if(!forced&&S.phase==='command'&&S.sub==='select'&&S.round>=2&&S.players[0].played===null&&!S.pend.length){forced=true;if(divulge){gone=!S.players[0].hand.includes(ci);if(!gone&&cannotSel){const rr=E.apply(D,S,{t:'selectCard',p:0,card:ci});rejected=!!rr.error}}else if(S.players[0].hand.includes(ci)){const t0={t:'selectCard',p:0,card:ci};const rr=E.apply(D,S,t0);forcedOk=!rr.error;forcedErr=rr.error;if(!rr.error){S=rr.state;sel=true;played=S.players[0].played===ci;continue}}}
   if(!a)for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
   if(!a){stuck=true;break}
   const res=E.apply(D,S,a);if(!res.error&&a.t==='selectCard'&&a.card===ci)sel=true;if(res.error){if(++errs>60){fatal=res.error;break}const fb=S.sub==='acting'?{t:'endActivation',p:S.turn}:{t:'pass',p:S.turn};const r2=E.apply(D,S,fb);if(r2.error)break;S=r2.state;continue}
   if(!seen&&(res.events||[]).some(e=>JSON.stringify(e).includes(card)))seen=true;S=res.state}}catch(e){fatal=e.message}
  if(seen)seenBy[card]=(seenBy[card]||0)+1;if(sel)selBy[card]=(selBy[card]||0)+1;
  chk(card+' semilla '+seed+': la partida termina (sin atascos ni excepciones)'+(fatal?' ['+fatal+']':''),S.phase==='over'&&!stuck&&!fatal);
  if(divulge){if(mustDiv)chk(card+' semilla '+seed+': «You must Divulge» ⇒ ya no está en la mano al llegar la Fase de Mando',gone===true);else chk(card+' semilla '+seed+': Divulge opcional ⇒ revelada o aún en la mano, y si está en la mano no se puede elegir (cannot be selected)',gone===true||(cannotSel?rejected===true:true))}
  else{chk(card+' semilla '+seed+': elegirla en la Ronda ≥2 se acepta'+(forcedErr?' ['+forcedErr+']':''),forcedOk===true);chk(card+' semilla '+seed+': tras elegirla queda como carta jugada de la ronda',played===true)}
  chk(card+' semilla '+seed+': errores del motor ≤ 5 ('+errs+')',errs<=5)}}
console.log('ORÁCULO 1070 (cartas de mando de efecto propio con la IA): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');console.log('Cartas vistas en eventos (de 3 partidas): '+T.map(t=>t[0]+'='+(seenBy[t[0]]||0)+'/sel '+(selBy[t[0]]||0)).join(', '));console.log('LÍMITE: '+limit+' ejércitos de prueba con unidades no encontradas');
