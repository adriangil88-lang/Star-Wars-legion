// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Fin de Activación — FAQ Regenerate X: «tira 1 dado blanco de defensa por cada Herida que tenga, hasta X. Por cada resultado de Block o Surge, quita 1 Herida.»
// Poison: al terminar su Activación sufre 1 Herida por ficha de Poison y retira todas (también Ion/Inmovilizar se retiran).
const AT=require(J+'attack.js');
const mk=()=>{const arm=(f,ids)=>({faction:f,units:ids.map(id=>({id,upgrades:[]})),hand:[]});const S=E.newGame(D,[arm('Rebel',[3,3]),arm('Empire',[60])],3,{});S.format='standard';S.round=2;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.wounds=0;m.x=10+i*1.2;m.y=10})}return S};
let dice=0,succ=0;
for(let it=0;it<900;it++){const S=mk();S.rng=Math.floor(rnd()*4294967296);const uid=S.players[0].units[0];const U=S.units[uid];const X=1+Math.floor(rnd()*3);const regen=rnd()<0.6;
 if(regen)U.kwAdd=['Regenerate '+X];
 const pois=rnd()<0.5?Math.floor(rnd()*3):0;U.tokens.poison=pois;U.tokens.ion=rnd()<0.5?1:0;U.tokens.immobilize=rnd()<0.5?1:0;
 // heridas: sólo 1 miniatura puede tener >0 si el umbral lo permite; Clone Trooper 1 Herida/mini → usamos minis vivas sin heridas; ponemos Heridas en el líder sólo si umbral>1
 const thr=AT.wThr(D,U,0);const w0=thr>1?Math.floor(rnd()*(thr-1)):0;U.minis[0].wounds=w0;
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:0,done:[],suppressed:false,needRally:false};
 const alive0=U.minis.filter(m=>!m.dead).length;const W0=AT.woundsOn(U);
 const r=E.apply(D,S,{t:'endActivation',p:0,uid});if(r.error){chk('error '+r.error,false);continue}
 let st=r.state,g=0;while(st.pend&&st.pend.length&&g++<20){const t=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:t.p,choice:(t.opts||[])[0]});if(rr.error){chk('decide error '+rr.error,false);break}st=rr.state}
 const U2=st.units[uid];tick('run');
 // Poison primero o Regenerate primero? el motor: Regenerate antes que Poison (líneas 388/394)
 chk('it'+it+' poison retirado',(U2.tokens.poison||0)===0);chk('it'+it+' ion e immobilize retirados',(U2.tokens.ion||0)===0&&(U2.tokens.immobilize||0)===0);
 if(!pois&&!regen){chk('it'+it+' sin efectos: heridas sin cambio '+AT.woundsOn(U2)+' vs '+W0,AT.woundsOn(U2)===W0||U2.defeated);}
 if(regen){const ev=(r.events||[]).find(e=>e.t==='regen');const nd=Math.min(X,W0);tick(W0>0?'regen-con-heridas':'regen-sin');
  if(W0===0)chk('it'+it+' sin Heridas: no tira dados',!ev);
  else{chk('it'+it+' tira dados (evento regen)',!!ev);if(ev){chk('it'+it+' quitadas ≤ min(X,heridas)',ev.n>=0&&ev.n<=nd);dice+=nd;succ+=ev.n}}}
 {const ev=(r.events||[]).find(e=>e.t==='regen');const n=regen&&ev?ev.n:0;const expW=W0-n+pois;
  if(U2.defeated||U2.minis[0].dead)chk('it'+it+' murió con '+expW+' ≥ umbral '+thr,expW>=thr);else chk('it'+it+' Heridas finales '+AT.woundsOn(U2)+' esperado '+expW+' (W0 '+W0+' regen '+n+' poison '+pois+')',AT.woundsOn(U2)===expW);if(pois)tick('pois');if(pois&&regen)tick('pois+regen')}}
// Block o Surge: 2/6 por dado
const p=succ/dice;chk('proporción de éxitos Regenerate '+p.toFixed(3)+' ≈ 0.333 (n='+dice+')',dice<30||Math.abs(p-1/3)<0.12);
for(const k of ['run','regen-con-heridas','regen-sin','pois'])chk('cobertura '+k,(cnt[k]||0)>5);
console.log('ORÁCULO 781 (Fin de Activación: Regenerate/Poison):',nchk,'comprobaciones',JSON.stringify(cnt),'dados',dice,'éxitos',succ);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
