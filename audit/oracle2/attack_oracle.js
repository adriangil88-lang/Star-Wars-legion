// Oráculo 2 — ataque diferencial con dados fijos/aleatorios.
// Recalcula, desde el REGLAMENTO (secuencia de ataque p.33-37) y los datos de carta, el resultado de un ataque
// y lo compara con At.resolve. NO usa funciones del motor para calcular lo esperado: solo lee los dados que salieron (eventos).
// Uso: node attack_oracle.js [n] [semilla]
const path='/home/claude/star-wars-legion/';const D=require(path+'data/data.json'),E=require(path+'js/state.js'),At=require(path+'js/attack.js'),Dice=require(path+'js/dice.js');
const N=+process.argv[2]||2000;let seed=+process.argv[3]||1;const rnd0=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// ---- Dados según el reglamento (caras) ----
const ATKF={red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}};
const DEFF={red:{block:3,surge:1,blank:2},white:{block:1,surge:1,blank:4}};
const viol={};const V=(id,m,x)=>{(viol[id]=viol[id]||[]).push({m,x})};
// distribución de los dados del motor == reglamento
for(const c in ATKF){const c2={};Dice.ATK[c].forEach(f=>c2[f]=(c2[f]||0)+1);for(const f of new Set([...Object.keys(ATKF[c]),...Object.keys(c2)]))if((ATKF[c][f]||0)!==(c2[f]||0))V('DICE','atk '+c+' '+f+': libro '+(ATKF[c][f]||0)+' motor '+(c2[f]||0))}
for(const c in DEFF){const c2={};Dice.DEF[c].forEach(f=>c2[f]=(c2[f]||0)+1);for(const f of new Set([...Object.keys(DEFF[c]),...Object.keys(c2)]))if((DEFF[c][f]||0)!==(c2[f]||0))V('DICE','def '+c+' '+f+': libro '+(DEFF[c][f]||0)+' motor '+(c2[f]||0))}
// ---- palabras clave que NO modelamos: si aparecen se descarta el escenario (no hay oráculo para ellas aquí) ----
const ATKAFF=/^(Precise|Marksman|Gunslinger|Jedi Hunter|Duelist|.*Mastery|Barrage|Vicious|Weak Point|Tactical|Ruthless|Relentless|Tempted|Master of the Force|Unhindered|Outmaneuver|Dauntless|Teamwork|Enrage|Swashbuckler|Target|Coordinate|Fire Support|Smoke|Poison|Ion|Complete the Mission|Self-Preservation|Divine|Weighed Down|Override|Reliable|Uncanny Luck|Steady|Indomitable|Disciplined|Inspire|Agile)\b/;
const DEFAFF=/^(Weak Point|Enrage|Low Profile|Cover|Deflect|Impervious|Shielded|Block|Danger Sense|Nimble|Outmaneuver|Defend|Hold the Line|Indomitable|Disciplined|Steady|Uncanny Luck|Reliable|Divine|Master of the Force|.*Mastery|Agile|Teamwork|Unstoppable|Guardian|Incognito|Wound|Weighed Down|Self-Preservation|Override|Smoke|Dauntless|Inspire)\b/;
const BADW=k=>!/^(Pierce|Impact|Fixed|Long Shot|Versatile|Cumbersome|High Velocity|Overrun|Ram|Primitive)\b/.test(k);
const f=(n,t)=>D.units.filter(u=>u.img&&!u.dup_of);
const POOL=D.units.filter(u=>u.img&&!u.dup_of&&u.weapons&&u.weapons.length&&u.defense&&(u.rank!=='Heavy'||true));
const CA=POOL.filter(u=>!(u.kw||[]).some(k=>ATKAFF.test(k))),CD=POOL.filter(u=>!(u.kw||[]).some(k=>DEFAFF.test(k)));
const pick=a=>a[Math.floor(rnd0()*a.length)];
const X=(k,re)=>{const m=re.exec(k);return m?+m[1]:null};
const SK={};const skip=(w)=>{SK[w]=(SK[w]||0)+1;skipped++};let capB_=0,raw_=0;let tested=0,skipped=0,ranged=0,melee=0;const forced=[0,1,2,3,4,5,6,7];
for(let t=0;t<N;t++){
  const ua=pick(CA),ub=pick(CD);
  if((ua.kw||[]).some(k=>ATKAFF.test(k))||(ub.kw||[]).some(k=>DEFAFF.test(k))){skip('s0');continue}
  const S=E.newGame(D,[{faction:'Empire',units:[{id:D.units.indexOf(ua)}],hand:[]},{faction:'Rebel',units:[{id:D.units.indexOf(ub)}],hand:[]}],1+t);
  const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;
  const gap=rnd0()<.25?0.0:3+Math.floor(rnd0()*8);
  S.units[a].minis.forEach((m,i)=>{m.x=10+(i%4)*1.1;m.y=10+Math.floor(i/4)*1.1});
  S.units[b].minis.forEach((m,i)=>{m.x=14+gap+(i%4)*1.1;m.y=10+Math.floor(i/4)*1.1});
  if(rnd0()<.3)S.units[b].tokens.dodge=1+Math.floor(rnd0()*2);
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){skip('s1');continue}
  if(!po||!po.ok){skip('s2');continue}
  const W=ua.weapons;const wi=po.eligible.map(e=>({mini:e.mini,w:e.weapons.filter(w=>!(W[w].kw||[]).some(BADW))})).filter(x=>x.w.length);
  if(!wi.length){skip('s3');continue}
  // una sola arma por miniatura (la misma «clase»: todas melee o todas a distancia, ya lo exige el motor)
  const isMel=w=>/^melee/.test(W[w].rng);const kind=pick(wi.flatMap(x=>x.w).map(isMel));
  const choices=wi.map(x=>({mini:x.mini,weapon:x.w.filter(w=>isMel(w)===kind)[0]})).filter(c=>c.weapon!==undefined);
  if(!choices.length){skip('s4');continue}
  // elegir un subconjunto aleatorio de minis
  const ch=choices.filter(()=>rnd0()<.8);if(!ch.length)ch.push(choices[0]);
  // dados: aleatorios o forzados (todas las caras con el mismo índice)
  const fx=rnd0()<.4?forced[Math.floor(rnd0()*8)]:null;const rnd=fx===null?rnd0:(()=>{let k=0;return()=>(fx+.5)/8})();
  const dodge0=S.units[b].tokens.dodge||0;const wBefore=S.units[b].minis.map(m=>m.wounds||0);
  let r;try{r=At.resolve(D,S,rnd,a,b,ch,{autoWound:true,noAsk:true})}catch(e){if(e&&e.ask){skip('s5');continue}throw e}
  if(r.error){skip('s6');continue}
  tested++;kind?melee++:ranged++;
  const ev=r.events;const roll=ev.find(e=>e.t==='roll');const def=ev.find(e=>e.t==='defense');const sum=ev.find(e=>e.t==='atkSum');
  const tag=ua.name+(ua.title?' «'+ua.title+'»':'')+' → '+ub.name+(ub.title?' «'+ub.title+'»':'');
  if(!roll||!sum){V('EVT','sin evento roll/atkSum',tag);continue}
  // 1) reserva = suma de dados de las armas elegidas
  const want={};ch.forEach(c=>{const d=W[c.weapon].dice;for(const col in d)want[col]=(want[col]||0)+d[col]});
  const got={};roll.col.forEach(c=>got[c]=(got[c]||0)+1);
  if(JSON.stringify(Object.keys(want).sort().map(k=>[k,want[k]]))!==JSON.stringify(Object.keys(got).sort().map(k=>[k,got[k]])))V('POOL','reserva '+JSON.stringify(got)+' ≠ armas '+JSON.stringify(want),tag);
  // 2) caras válidas para su color y dado forzado coherente
  roll.dice.forEach((fc,i)=>{if(!ATKF[roll.col[i]]||!ATKF[roll.col[i]][fc]&&fc!=='hit'&&fc!=='crit'&&fc!=='blank'&&fc!=='surge')V('FACE','cara ataque imposible '+roll.col[i]+':'+fc,tag)});
  // 3) conversión de surge de ataque y recuento
  const sa=ua.atk_surge;let h=0,c=0;roll.dice.forEach(fc=>{let x=fc;if(x==='surge')x=sa==='hit'?'hit':sa==='crit'?'crit':'blank';if(x==='hit')h++;if(x==='crit')c++});
  const as=ev.find(e=>e.t==='afterSurge');
  if(as&&(as.hits!==h||as.crits!==c))V('SURGE','tras surge hits/crits motor '+as.hits+'/'+as.crits+' libro '+h+'/'+c+' (surge='+sa+')',tag);
  const r0=W[ch[0].weapon].rng;const rangedA=r0==='melee'?false:/^melee-/.test(r0)?!po.melee:true; // 'melee-N' = melee Y a distancia: el jugador elige; se acepta lo que decida el motor
  // 4) esquiva (cancela 1 impacto por ficha, solo a distancia) y modificadores de dados (Impact→Armor)
  let hits=h,crits=c;const cover=ev.find(e=>e.t==='cover');
  const dodgeUsed=r.dodgeSpent||0;
  
  if(dodgeUsed>dodge0)V('DODGE','gasta más esquivas ('+dodgeUsed+') de las que tiene ('+dodge0+')',tag);
  // 5) Impact X (suma de armas) y Armor X del defensor
  let imp=0,pier=0;const immP=(ub.kw||[]).some(k=>/^Immune: Pierce/.test(k));ch.forEach(cc=>(W[cc.weapon].kw||[]).forEach(k=>{imp+=X(k,/^Impact (\d+)/)||0;pier+=X(k,/^Pierce (\d+)/)||0}));
  const arm=(ub.kw||[]).map(k=>X(k,/^Armor (\d+)/)).filter(x=>x!==null).reduce((s,x)=>s+x,0);
  let hitsAfterDodge=Math.max(0,hits-dodgeUsed);
  // el libro: Impact solo si el defensor tiene Armor; Armor cancela hasta X impactos
  let hitsAfterMod=hitsAfterDodge,critsAfterMod=crits;
  if(arm>0&&imp>0){const k=Math.min(imp,hitsAfterMod);hitsAfterMod-=k;critsAfterMod+=k}
  if(arm>0){hitsAfterMod-=Math.min(arm,hitsAfterMod)}
  // 6) dados de defensa = impactos+críticos restantes (cobertura 'none' en campo abierto)
  const nDef=hitsAfterMod+critsAfterMod;const nDefMax=hitsAfterDodge+crits;const dd=def?def.dice.length:0;
  const cvv=cover&&cover.cover;
  if(cvv==='none'||cvv===undefined){
    if(dd!==nDef&&!(def===undefined&&nDef===0)){
      // el motor puede dejar el dodge en modo automático: tolerar solo si la diferencia es exactamente por esquivas/aim opcionales
      V('DEFDICE','EV '+JSON.stringify(ev).slice(0,500)+' dados de defensa motor '+dd+' libro '+nDef+' (h'+hits+' c'+crits+' esq'+dodgeUsed+' imp'+imp+' arm'+arm+')',tag)}}
  if(def){const dc=ub.defense;def.col.forEach(x=>{if(x!==dc)V('DEFCOL','color defensa '+x+' ≠ carta '+dc,tag)});
   // 7) defensa: surge → ub.surge_def, block, Pierce X
   let bl=0;def.dice.forEach(fc=>{let y=fc;if(y==='surge')y=ub.surge_def==='block'?'block':'blank';if(y==='block')bl++});
   const blk=Math.max(0,bl-(immP?0:pier));
   if(cvv==='none'||cvv===undefined){const capB=wBefore.length*(ub.w||1)-wBefore.reduce((a,x)=>a+x,0);const raw=Math.max(0,dd-blk);const wantW=Math.min(raw,capB);capB_=capB;raw_=raw;const applied=S.units[b].minis.reduce((a,m)=>a+(m.wounds||0),0)-wBefore.reduce((a,x)=>a+x,0);if(applied!==wantW)V('APPLIED','heridas aplicadas a minis '+applied+' libro '+wantW+' (cap '+capB+')',tag);if(r.wounds!==wantW&&r.wounds!==raw)V('WOUND','heridas motor '+r.wounds+' libro '+wantW+' cap '+capB+' minisAntes '+JSON.stringify(wBefore)+' w '+(ub.w)+' minisDespues '+JSON.stringify(S.units[b].minis.map(m=>m.wounds))+' (dados def '+nDef+', bloq '+bl+', pierce '+pier+')',tag)}}
  else if(nDef===0&&r.wounds!==0)V('WOUND','sin dados de defensa pero heridas '+r.wounds,tag);
  // 8) las heridas se aplican a las miniaturas: ninguna recibe más que su umbral; el jefe solo si es la única
  const th=ub.w||1;const S_b=S.units[b];let tot=0;S_b.minis.forEach((m,i)=>{tot+=(m.wounds||0)});
  const cap=S_b.minis.length*th;
  // 9) supresión: ataque a distancia con algún impacto/crítico en la reserva y defensor vivo
  const supBefore=0,supAfter=S_b.tokens.suppression||0,anyHC=(h+c)>0;
  const wipedB=raw_>=capB_&&capB_>0;const noSupp=/Vehicle/.test(ub.type)||ub.courage===null||ub.courage==='-';if(rangedA&&anyHC&&!S_b.defeated&&!wipedB&&!noSupp&&supAfter<1)V('SUPP','a distancia con impactos y el defensor vivo no gana Supresión '+JSON.stringify({band:po.band,melee:po.melee,gapL:po.gapLeader,rng:ch.map(c=>W[c.weapon].rng),defeated:S_b.defeated,minis:S_b.minis.map(m=>m.wounds),w:ub.w,raw:raw_,cap:capB_,ev:ev.map(e=>e.t).join(',')}),tag);
  if((!rangedA||noSupp)&&supAfter>0)V('SUPP','cuerpo a cuerpo no debe dar Supresión ('+supAfter+') '+JSON.stringify({band:po.band,melee:po.melee,rng:ch.map(c=>W[c.weapon].rng),sup0:noSupp}),tag);
  if(rangedA&&!anyHC&&supAfter>0)V('SUPP','sin impactos en la reserva y gana Supresión',tag);
  if(r.wounds>0&&!S_b.minis.some(m=>(m.wounds||0)>0)&&!ev.some(e=>e.t==='down'))V('ASSIGN','hay heridas ('+r.wounds+') pero ninguna miniatura recibió/murió',tag);
}
console.log('escenarios',N,'comprobados',tested,'(a distancia '+ranged+', cuerpo a cuerpo '+melee+') descartados',skipped,JSON.stringify(SK));
let n=0;for(const k in viol){console.log(k,viol[k].length);viol[k].slice(0,4).forEach(v=>console.log('   ',v.m,'|',v.x));n+=viol[k].length}
console.log(n?'VIOLACIONES '+n:'SIN VIOLACIONES');
