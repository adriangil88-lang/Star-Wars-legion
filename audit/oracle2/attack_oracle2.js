// Oráculo 2 (v2: cobertura de terreno/Supresión, Aim y Precise, Low Profile, Cover X, Sharpshooter, Blast, Spray, Deflect, Unconcerned) — ataque diferencial con dados fijos/aleatorios.
// Recalcula, desde el REGLAMENTO (secuencia de ataque p.33-37) y los datos de carta, el resultado de un ataque
// y lo compara con At.resolve. NO usa funciones del motor para calcular lo esperado: solo lee los dados que salieron (eventos).
// Uso: node attack_oracle.js [n] [semilla]
const path='/home/claude/star-wars-legion/';const D=require(path+'data/data.json'),E=require(path+'js/state.js'),At=require(path+'js/attack.js'),Dice=require(path+'js/dice.js');
const N=+process.argv[2]||2000;let seed=+process.argv[3]||1;const rnd0=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// ---- Dados según el reglamento (caras) ----
const ATKF={red:{hit:5,crit:1,surge:1,blank:1},black:{hit:3,crit:1,surge:1,blank:3},white:{hit:1,crit:1,surge:1,blank:5}};
const DEFF={red:{block:3,surge:1,blank:2},white:{block:1,surge:1,blank:4}};
const LOG=[];const _rd=Dice.rollDie;Dice.rollDie=(r,k,c)=>{const x=_rd(r,k,c);LOG.push({k,c,f:x.face});return x};Dice.rollPool=(r,k,cs)=>cs.map(c=>Dice.rollDie(r,k,c));
let LAST=null;const viol={};const V=(id,m,x)=>{if(process.env.DUMP&&String(x).includes(process.env.DUMP))console.log('DUMP',id,m,JSON.stringify(LAST).slice(0,1500));(viol[id]=viol[id]||[]).push({m,x})};
// distribución de los dados del motor == reglamento
for(const c in ATKF){const c2={};Dice.ATK[c].forEach(f=>c2[f]=(c2[f]||0)+1);for(const f of new Set([...Object.keys(ATKF[c]),...Object.keys(c2)]))if((ATKF[c][f]||0)!==(c2[f]||0))V('DICE','atk '+c+' '+f+': libro '+(ATKF[c][f]||0)+' motor '+(c2[f]||0))}
for(const c in DEFF){const c2={};Dice.DEF[c].forEach(f=>c2[f]=(c2[f]||0)+1);for(const f of new Set([...Object.keys(DEFF[c]),...Object.keys(c2)]))if((DEFF[c][f]||0)!==(c2[f]||0))V('DICE','def '+c+' '+f+': libro '+(DEFF[c][f]||0)+' motor '+(c2[f]||0))}
// ---- palabras clave que NO modelamos: si aparecen se descarta el escenario (no hay oráculo para ellas aquí) ----
const ATKAFF=/^(Marksman|Gunslinger|Jedi Hunter|Duelist|.*Mastery|Barrage|Vicious|Weak Point|Tactical|Ruthless|Relentless|Tempted|Master of the Force|Unhindered|Outmaneuver|Dauntless|Teamwork|Enrage|Swashbuckler|Target|Coordinate|Fire Support|Smoke|Poison|Ion|Complete the Mission|Self-Preservation|Divine|Weighed Down|Override|Reliable|Uncanny Luck|Steady|Indomitable|Disciplined|Agile)\b/;
const DEFAFF=/^(Weak Point|Enrage|Jink|Impervious|Shielded|Block|Danger Sense|Nimble|Outmaneuver|Defend|Hold the Line|Indomitable|Disciplined|Steady|Uncanny Luck|Reliable|Divine|Master of the Force|.*Mastery|Agile|Teamwork|Unstoppable|Guardian|Incognito|Wound|Weighed Down|Self-Preservation|Override|Smoke|Dauntless|Inspire)\b/;
const BADW=k=>!/^(Pierce|Impact|Fixed|Long Shot|Versatile|Cumbersome|High Velocity|Overrun|Ram|Primitive|Spray|Blast)\b/.test(k);
const f=(n,t)=>D.units.filter(u=>u.img&&!u.dup_of);
const POOL=D.units.filter(u=>u.img&&!u.dup_of&&u.weapons&&u.weapons.length&&u.defense&&(u.rank!=='Heavy'||true));
const CA=POOL.filter(u=>!(u.kw||[]).some(k=>ATKAFF.test(k))),CD=POOL.filter(u=>!(u.kw||[]).some(k=>DEFAFF.test(k)));
const SPB=CA.filter(u=>u.weapons.some(w=>(w.kw||[]).some(k=>/^(Spray|Blast)/.test(k))));const DFL=CD.filter(u=>(u.kw||[]).some(k=>/^(Deflect|Cover|Low Profile)/.test(k)));console.log('pools: spray/blast',SPB.length,'deflect/cover/lowprofile',DFL.length,'def deflect',DFL.filter(u=>u.kw.includes('Deflect')).length);
const pick=a=>a[Math.floor(rnd0()*a.length)];
const X=(k,re)=>{const m=re.exec(k);return m?+m[1]:null};
const SK={};const skip=(w)=>{SK[w]=(SK[w]||0)+1;skipped++};let capB_=0,raw_=0;const CV={terr:0,sup:0,aim:0,spray:0,blast:0,deflect:0,lowp:0,cover:0};let tested=0,skipped=0,ranged=0,melee=0;const forced=[0,1,2,3,4,5,6,7];

const BASEN=D.units.length;const expK=ks=>[].concat(...(ks||[]).map(k=>{const m=/^Immune: (.+)$/.exec(k);return m&&/,/.test(m[1])?m[1].split(/,\s*/).map(x=>'Immune: '+x.replace(/^(?:Range|ranged-icon)(?: (\d+))? Weapons$/i,(q,n)=>(n||'1')+' Weapons')):[k]}));
const nbr=x=>x===undefined||x===null?0:x;
for(let t=0;t<N;t++){
  D.units.length=BASEN;
  let ua=pick(CA),ub=pick(CD);const synth=[];const D0=D.units.length;
  if(rnd0()<.45){ua=JSON.parse(JSON.stringify(ua));ua.weapons.forEach(w=>{w.kw=(w.kw||[]).slice()});
    const wk=pick(['Spray','Blast','Pierce 1','Pierce 2','Impact 1','Impact 2']);const wi_=Math.floor(rnd0()*ua.weapons.length);ua.weapons[wi_].kw.push(wk);synth.push('arma '+ua.weapons[wi_].n+' +'+wk);
    if(rnd0()<.5){const k=pick(['Precise 1','Precise 2','Sharpshooter 1','Sharpshooter 2']);ua.kw=(ua.kw||[]).concat(k);synth.push('+'+k)}
    D.units.push(ua);ua.img=ua.img||'x'}
  if(rnd0()<.55){ub=JSON.parse(JSON.stringify(ub));const k=pick(['Deflect','Deflect','Low Profile','Cover 1','Cover 2','Armor 1','Armor 2','Unconcerned','Immune: Blast','Immune: Pierce']);ub.kw=(ub.kw||[]).concat(k);synth.push('def +'+k);D.units.push(ub)}
  if(ua.__proto__&&D.units.indexOf(ua)<0)D.units.push(ua);
  if((ua.kw||[]).some(k=>ATKAFF.test(k))||(ub.kw||[]).some(k=>DEFAFF.test(k))){skip('s0');continue}
  let ug=null,gX=0;
  if(/Trooper$/.test((ub.type||'').trim())&&!(ub.kw||[]).some(k=>/^(Armor|Guardian)/.test(k))&&rnd0()<.3){ug=JSON.parse(JSON.stringify(pick(CD.filter(u=>u.size==='small'&&u.nmini&&/Trooper$/.test((u.type||'').trim())&&!(u.kw||[]).some(k=>/^(Deflect|Armor|Cover|Immune|Backup)/.test(k)))) ));gX=1+Math.floor(rnd0()*3);ug.kw=(ug.kw||[]).concat('Guardian '+gX);D.units.push(ug);synth.push('guardián X='+gX+' '+ug.name)}
  const S=E.newGame(D,[{faction:'Empire',units:[{id:D.units.indexOf(ua)}],hand:[]},{faction:'Rebel',units:[{id:D.units.indexOf(ub)}].concat(ug?[{id:D.units.indexOf(ug)}]:[]),hand:[]}],1+t);
  const [a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;
  const gap=rnd0()<.25?0.0:3+Math.floor(rnd0()*8);
  const spB=ub.size==='small'&&rnd0()<.55?8:1.1; // separación grande: permite colocar terreno de área sobre un subconjunto exacto de miniaturas
  S.units[a].minis.forEach((m,i)=>{m.x=10+(i%4)*1.1;m.y=10+Math.floor(i/4)*1.1});
  const bx0=14+gap;if(ug){const gid=Object.keys(S.units)[2];S.units[gid].deployed=true;S.units[gid].minis.forEach((m,i)=>{m.x=bx0+(i%4)*1.1;m.y=7.9-Math.floor(i/4)*1.1})}
  S.units[b].minis.forEach((m,i)=>{m.x=bx0+(i%4)*spB;m.y=10+Math.floor(i/4)*spB});
  let ugSup=0,farShift=0;if(ug){const gid=Object.keys(S.units)[2];if(typeof ug.courage==='number'&&rnd0()<.25){ugSup=ug.courage;S.units[gid].tokens.suppression=ugSup}
    if(rnd0()<.5){farShift=6+Math.floor(rnd0()*8);S.units[a].minis.forEach(m=>{m.x-=farShift})}}
  // distancia entre centros de los líderes (mini 0): decisivo >16.5 (Range 2 = 12 + radios); ambiguo 12..16.5 se descarta
  const cdL=Math.hypot(S.units[a].minis[0].x-S.units[b].minis[0].x,S.units[a].minis[0].y-S.units[b].minis[0].y);
  if(ug&&cdL>12&&cdL<=16.5){skip('sBk');continue}
  const nB=S.units[b].minis.length;let obsN=0,terr=null;
  if(spB===8&&rnd0()<.8){const k=1+Math.floor(rnd0()*4);const kk=Math.min(k,Math.min(4,nB));const xr=bx0+(kk-0.5)*spB;const cov=rnd0()<.5?'light':'heavy';
    terr={id:'T',poly:[[bx0-1.3,0],[xr,0],[xr,60],[bx0-3,60]],h:0.5,type:'area',mv:'open',cover:cov};
    S.terrain=[terr];obsN=S.units[b].minis.filter((m,i)=>(i%4)<kk).length}
  if(rnd0()<.3)S.units[b].tokens.dodge=1+Math.floor(rnd0()*2);
  const cour=ub.courage;if(typeof cour==='number'&&rnd0()<.35)S.units[b].tokens.suppression=rnd0()<.6?cour:Math.max(0,cour-1);
  const aim0=rnd0()<.4?1+Math.floor(rnd0()*2):0;S.units[a].tokens.aim=aim0;const aimOpt=aim0?Math.floor(rnd0()*(aim0+1)):undefined;
  let po;try{po=At.poolOptions(D,S,a,b)}catch(e){skip('s1');continue}
  if(!po||!po.ok){skip('s2');continue}
  const W=ua.weapons;{const UK=expK(ub.kw);po.eligible.forEach(e=>e.weapons.forEach(w=>{const rr=W[w].rng;if(UK.includes('Immune: Melee')&&rr==='melee')V('IMMUNE','arma melee elegible contra Immune: Melee',ua.name+' → '+ub.name);if(UK.includes('Immune: 1 Weapons')&&/^(melee-1|1|1-1)$/.test(rr))V('IMMUNE','arma de alcance 1 elegible contra Immune: 1 Weapons ('+rr+')',ua.name+' → '+ub.name)}))}
  const wi=po.eligible.map(e=>({mini:e.mini,w:e.weapons.filter(w=>!(W[w].kw||[]).some(BADW))})).filter(x=>x.w.length);
  if(!wi.length){skip('s3');continue}
  const isMel=w=>/^melee/.test(W[w].rng);const kind=pick(wi.flatMap(x=>x.w).map(isMel));
  const choices=wi.map(x=>({mini:x.mini,weapon:x.w.filter(w=>isMel(w)===kind)[0]})).filter(c=>c.weapon!==undefined);
  if(!choices.length){skip('s4');continue}
  const ch=choices.filter(()=>rnd0()<.8);if(!ch.length)ch.push(choices[0]);
  const fx=rnd0()<.4?forced[Math.floor(rnd0()*8)]:null;const rnd=fx===null?rnd0:(()=>(fx+.5)/8);
  const dodge0=S.units[b].tokens.dodge||0;const wBefore=S.units[b].minis.map(m=>m.wounds||0);const wAbefore=S.units[a].minis.reduce((q,m)=>q+(m.wounds||0),0);
  const sup0=S.units[b].tokens.suppression||0;const aliveB0=S.units[b].minis.filter(m=>!m.dead).length;
  LOG.length=0;let r;try{r=At.resolve(D,S,rnd,a,b,ch,{autoWound:true,noAsk:true,aim:aimOpt})}catch(e){if(e&&e.ask){skip('s5');continue}throw e}
  if(r.error){skip('s6');continue}
  tested++;kind?melee++:ranged++;if(terr)CV.terr++;if(sup0)CV.sup++;if(aim0)CV.aim++;if(ch.some(cc=>(W[cc.weapon].kw||[]).some(k=>/^Spray/.test(k))))CV.spray++;if(ch.some(cc=>(W[cc.weapon].kw||[]).some(k=>/^Blast/.test(k))))CV.blast++;if((ub.kw||[]).includes('Deflect'))CV.deflect++;if((ub.kw||[]).includes('Low Profile'))CV.lowp++;
  LAST={ev:r.events,wounds:r.wounds,log:LOG.map(x=>x.k[0]+x.c[0]+':'+x.f).join(' ')};const ev=r.events;const roll=ev.find(e=>e.t==='roll');const def=ev.find(e=>e.t==='defense');const sum=ev.find(e=>e.t==='atkSum');
  const tag=synth.join(' ')+' | '+ua.name+(ua.title?' «'+ua.title+'»':'')+' → '+ub.name+(ub.title?' «'+ub.title+'»':'')+(terr?' [terreno '+terr.cover+' obs '+obsN+'/'+nB+']':'')+(sup0?' [sup '+sup0+']':'')+(aim0?' [aim '+aim0+'/'+aimOpt+']':'');
  if(!roll||!sum){V('EVT','sin evento roll/atkSum',tag);continue}
  // 1) reserva (Spray multiplica los dados del arma por las miniaturas defensoras en LOS; campo abierto: todas las vivas)
  const want={};ch.forEach(c=>{const w=W[c.weapon];const mul=(w.kw||[]).some(k=>/^Spray/.test(k))?aliveB0:1;for(const col in w.dice)want[col]=(want[col]||0)+w.dice[col]*mul});
  const got={};roll.col.forEach(c=>got[c]=(got[c]||0)+1);
  if(JSON.stringify(Object.keys(want).sort().map(k=>[k,want[k]]))!==JSON.stringify(Object.keys(got).sort().map(k=>[k,got[k]])))V('POOL','reserva '+JSON.stringify(got)+' ≠ armas '+JSON.stringify(want),tag);
  const N0=roll.col.length;
  const atkLog=LOG.filter(x=>x.k==='atk'),defLog=LOG.filter(x=>x.k==='def');
  // 2) Aim / Precise: relanzados <= (2+Precise) por ficha gastada; fichas gastadas <= pedidas y <= tenidas; no se gasta sin pedirlo
  const prec=(ua.kw||[]).map(k=>X(k,/^Precise (\d+)/)).filter(x=>x!==null).reduce((q,x)=>q+x,0);
  const aimSp=r.aimSpent||0;const rer=atkLog.length-N0;
  if(rer<0)V('AIM','menos tiradas que dados',tag);
  if(rer>(2+prec)*aimSp)V('AIM','relanzados '+rer+' > (2+Precise '+prec+')×Aim gastados '+aimSp,tag);
  if(aimSp>(aimOpt===undefined?aim0:aimOpt))V('AIM','gasta '+aimSp+' Aim, pedidos '+aimOpt+' (tiene '+aim0+')',tag);
  if(S.units[a].tokens.aim!==aim0-aimSp)V('AIM','fichas Aim tras el ataque '+S.units[a].tokens.aim+' ≠ '+(aim0-aimSp),tag);
  if(rer>0&&aimSp===0)V('AIM','relanza dados sin gastar Aim',tag);
  // 3) las caras finales proceden de las tiradas registradas
  {const pool=atkLog.map(x=>x.c+':'+x.f);roll.dice.forEach((fc,i)=>{const k=roll.col[i]+':'+fc;const j=pool.indexOf(k);if(j<0)V('FACE','cara '+k+' no figura en las tiradas',tag);else pool.splice(j,1)})}
  // 4) conversión de surge de ataque
  const sa=ua.atk_surge;let h=0,c=0;roll.dice.forEach(fc=>{let x=fc;if(x==='surge')x=sa==='hit'?'hit':sa==='crit'?'crit':'blank';if(x==='hit')h++;if(x==='crit')c++});
  const as=ev.find(e=>e.t==='afterSurge');
  if(aimSp>0&&as){ // con relanzamientos la reserva final no se puede reconstruir por índice: se exige factibilidad y se toma lo que dice el motor
    const cnt=(f)=>atkLog.filter(x=>f(x.f)).length;const conv=f=>f==='surge'?(sa==='hit'?'hit':sa==='crit'?'crit':'blank'):f;
    const hl=cnt(f=>conv(f)==='hit'),cl=cnt(f=>conv(f)==='crit');
    if(as.hits>hl||as.crits>cl||as.hits+as.crits>N0)V('SURGE','tras relanzar: imposible '+as.hits+'/'+as.crits+' con las tiradas',tag);
    h=as.hits;c=as.crits}
  else if(as&&(as.hits!==h||as.crits!==c))V('SURGE','tras surge hits/crits motor '+as.hits+'/'+as.crits+' libro '+h+'/'+c+' (surge='+sa+')',tag);
  const r0=W[ch[0].weapon].rng;const rangedA=r0==='melee'?false:/^melee-/.test(r0)?!po.melee:true;
  // 5) cobertura (solo a distancia): reglamento p.35
  const UBK=expK(ub.kw);const blast=ch.some(cc=>(W[cc.weapon].kw||[]).some(k=>/^Blast/.test(k)))&&!UBK.includes('Immune: Blast');
  const uncon=(ub.kw||[]).some(k=>/^Unconcerned/.test(k));
  let hits=h;const cvEv=ev.find(e=>e.t==='cover');
  let expCoverDice=0,coverCancel=0,coverVal=0;
  if(rangedA&&h>0&&!blast&&!uncon){
    const veh=/Vehicle/.test(ub.type);
    let tl=0;if(terr&&!veh&&obsN*2>=nB&&obsN>0)tl=terr.cover==='heavy'?2:1;
    coverVal=tl;if(typeof ub.courage==='number'&&sup0>=ub.courage&&coverVal<2)coverVal++;
    coverVal+=(ub.kw||[]).map(k=>X(k,/^Cover (\d+)/)).filter(x=>x!==null).reduce((q,x)=>q+x,0);
    coverVal=Math.min(2,coverVal); // p.12: las mejoras se resuelven antes que las reducciones y el valor no pasa de 2
    coverVal-=(ua.kw||[]).map(k=>X(k,/^Sharpshooter (\d+)/)).filter(x=>x!==null).reduce((q,x)=>q+x,0);
    coverVal=Math.max(0,Math.min(2,coverVal));
    const names=['none','light','heavy'];
    if(!cvEv)V('COVER','falta el evento de cobertura (libro: '+names[coverVal]+')',tag);
    else if(cvEv.cover!==names[coverVal])V('COVER','cobertura motor '+cvEv.cover+' libro '+names[coverVal]+' (terreno '+tl+', sup '+sup0+')',tag);
    if(coverVal>0){let n=h;const lp=(ub.kw||[]).includes('Low Profile');let auto=0;if(lp&&n>=1){n--;auto=1}
      expCoverDice=n;
      // las n tiradas de defensa registradas tras el ataque son la reserva de cobertura (blancas)
      const cd=defLog.slice(0,n);if(defLog.length<n)V('COVER','pocas tiradas de cobertura ('+defLog.length+' < '+n+')',tag);
      cd.forEach(x=>{if(x.c!=='white')V('COVER','dado de cobertura '+x.c+' ≠ white',tag)});
      let bl=cd.filter(x=>x.f==='block').length+(coverVal===2?cd.filter(x=>x.f==='surge').length:0)+auto;
      coverCancel=Math.min(h,bl);hits=h-coverCancel;
      const cc=ev.find(e=>e.t==='coverCancel');if(!cc)V('COVER','falta coverCancel',tag);else if(cc.n!==coverCancel)V('COVER','cancela motor '+cc.n+' libro '+coverCancel+' (cobertura '+names[coverVal]+', dados '+cd.map(x=>x.f).join(',')+', auto '+auto+')',tag)}
    else if(ev.some(e=>e.t==='coverCancel'))V('COVER','cancela por cobertura sin tener Cobertura',tag)}
  else if(cvEv&&(blast||uncon))V('COVER','hay evento de cobertura con Blast/Unconcerned',tag);
  else if(cvEv&&!rangedA)V('COVER','cobertura en ataque cuerpo a cuerpo',tag);
  // 6) esquiva, Impact→Armor
  const dodgeUsed=r.dodgeSpent||0;
  if(dodgeUsed>dodge0)V('DODGE','gasta más esquivas ('+dodgeUsed+') de las que tiene ('+dodge0+')',tag);
  let imp=0,pier=0;ch.forEach(cc=>(W[cc.weapon].kw||[]).forEach(k=>{imp+=X(k,/^Impact (\d+)/)||0;pier+=X(k,/^Pierce (\d+)/)||0}));
  const immP=(ub.kw||[]).some(k=>/^Immune: Pierce/.test(k)||(!rangedA&&/^Immune: Melee Pierce/.test(k)));
  const arm=(ub.kw||[]).map(k=>X(k,/^Armor (\d+)/)).filter(x=>x!==null).reduce((q,x)=>q+x,0);
  let hAfter=Math.max(0,hits-dodgeUsed),cAfter=c;let nG=0;const gEv=ev.find(e=>e.t==='guardian');
  let nBk=0,gPierceUsed=0;const bkEv=ev.find(e=>e.t==='backup');const ugOn=ug&&!(typeof ug.courage==='number'&&ugSup>=ug.courage);
  const bkWant=ug&&rangedA&&ugOn&&/^(commander|operative)/i.test(ub.rank||'')&&cdL>16.5&&!(ub.kw||[]).some(k=>/^Guardian/.test(k))&&hAfter>0;
  if(bkWant){const w=Math.min(2,hAfter);if(!bkEv)V('BACKUP','falta Backup (cancelaría '+w+')',tag);else{nBk=bkEv.n;if(bkEv.n!==w)V('BACKUP','cancela '+bkEv.n+' libro '+w,tag);CV.backup=(CV.backup||0)+1;hAfter-=nBk}}
  else if(bkEv)V('BACKUP','Backup sin cumplir requisitos (rango '+ub.rank+', dist '+cdL.toFixed(1)+', prov. activo '+ugOn+')',tag);
  if(ug&&rangedA){const gid=Object.keys(S.units)[2];const gmin=S.units[gid].minis.length;const wantG=ugOn?Math.min(gX,hAfter):0;
    if(wantG>0){if(!gEv)V('GUARDIAN','no actúa el Guardian X (cancelaría '+wantG+')',tag);else{nG=gEv.n;if(gEv.n!==wantG)V('GUARDIAN','cancela '+gEv.n+' libro '+wantG,tag);
      const gd=defLog.slice(expCoverDice,expCoverDice+gEv.n);if(gd.length!==gEv.n)V('GUARDIAN','dados del guardián '+gd.length+' ≠ '+gEv.n,tag);
      gd.forEach(x=>{if(x.c!==ug.defense)V('GUARDIAN','color de dado del guardián '+x.c+' ≠ '+ug.defense,tag)});
      const gpE=ev.find(e=>e.t==='gpierce');const kP=gpE?gpE.n:0;const PG=immP?0:pier;const rawBl=gd.filter(x=>x.f==='block'||(x.f==='surge'&&ug.surge_def==='block')).length;
      if(kP>Math.min(PG,rawBl))V('GPIERCE','Pierce sobre dados de Guardian '+kP+' > min(Pierce '+PG+', bloqueos '+rawBl+')',tag);
      if(!gpE&&Math.min(PG,rawBl)>0&&false)V('GPIERCE','no usa Pierce',tag);gPierceUsed=kP;if(kP)CV.gp=(CV.gp||0)+1;
      const blG=gd.filter(x=>x.f==='blank'||(x.f==='surge'&&ug.surge_def!=='block')).length+kP;/* p.34: un surge sin conversión es Blank */const gW=S.units[gid].minis.reduce((q,m)=>q+(m.wounds||0),0);const gcap=gmin*(ug.w||1);
      if(gW!==Math.min(blG,gcap))V('GUARDIAN','heridas al guardián '+gW+' libro '+Math.min(blG,gcap)+' (blancos '+blG+')',tag);
      if(S.units[gid].defeated!==undefined&&!S.units[gid].defeated&&(S.units[gid].tokens.suppression||0)<1)V('GUARDIAN','el guardián no gana Supresión',tag);
      hAfter-=nG}}
    else if(gEv)V('GUARDIAN','actúa sin impactos que cancelar',tag)}
  else if(gEv)V('GUARDIAN','Guardian X en ataque no a distancia/sin guardián',tag);
  if(arm>0&&imp>0){const k=Math.min(imp,hAfter);hAfter-=k;cAfter+=k}
  if(arm>0){hAfter-=Math.min(arm,hAfter)}
  const nDef=hAfter+cAfter;const dd=def?def.dice.length:0;
  if(dd!==nDef&&!(def===undefined&&nDef===0))V('DEFDICE','dados de defensa motor '+dd+' libro '+nDef+' (h'+h+' cov-'+coverCancel+' esq'+dodgeUsed+' imp'+imp+' arm'+arm+' c'+c+')',tag);
  let capB_=0,raw_=0,defl=0;
  if(def){const dc=ub.defense;def.col.forEach(x=>{if(x!==dc)V('DEFCOL','color defensa '+x+' ≠ carta '+dc,tag)});
   const deflect=(ub.kw||[]).includes('Deflect')&&rangedA;
   const dl=defLog.slice(expCoverDice+nG);if(dl.length!==dd)V('DEFLOG','tiradas de defensa registradas '+dl.length+' ≠ '+dd,tag);
   let bl=0,sg=0;dl.forEach(x=>{let y=x.f;if(y==='surge'){sg++;y=(ub.surge_def==='block'||deflect)?'block':'blank'}if(y==='block')bl++});
   if(deflect&&sg>0)defl=1;
   const blk=Math.max(0,bl-Math.max(0,(immP?0:pier)-gPierceUsed));
   capB_=wBefore.length*(ub.w||1)-wBefore.reduce((q,x)=>q+x,0);raw_=Math.max(0,dd-blk);const wantW=Math.min(raw_,capB_);
   const applied=S.units[b].minis.reduce((q,m)=>q+(m.wounds||0),0)-wBefore.reduce((q,x)=>q+x,0);
   if(applied!==wantW)V('APPLIED','heridas aplicadas '+applied+' libro '+wantW+' (dados def '+dd+', bloq '+bl+', pierce '+pier+', cap '+capB_+')',tag);
   if(r.wounds!==wantW&&r.wounds!==raw_)V('WOUND','heridas motor '+r.wounds+' libro '+wantW,tag)}
  else if(nDef===0&&r.wounds!==0)V('WOUND','sin dados de defensa pero heridas '+r.wounds,tag);
  // 7) Deflect: el atacante sufre 1 Herida si hay algún surge en la tirada de defensa
  {const wA=S.units[a].minis.reduce((q,m)=>q+(m.wounds||0),0)-wAbefore;if(wA!==defl&&!(S.units[a].minis.length&&defl>wA&&false))V('DEFLECT','heridas al atacante '+wA+' libro '+defl,tag)}
  // 8) supresión
  const S_b=S.units[b];const supAfter=(S_b.tokens.suppression||0)-sup0;const anyHC=(h+c)>0;
  const wipedB=raw_>=capB_&&capB_>0;const noSupp=/Vehicle/.test(ub.type)||ub.courage===null||ub.courage==='-';
  if(rangedA&&anyHC&&!S_b.defeated&&!wipedB&&!noSupp&&supAfter<1)V('SUPP','a distancia con impactos y el defensor vivo no gana Supresión',tag);
  if((!rangedA||noSupp)&&supAfter>0)V('SUPP','no debe ganar Supresión ('+supAfter+')',tag);
  if(rangedA&&!anyHC&&supAfter>0)V('SUPP','sin impactos en la reserva y gana Supresión',tag);
}
console.log('escenarios',N,'comprobados',tested,'(a distancia '+ranged+', cuerpo a cuerpo '+melee+') descartados',skipped,JSON.stringify(SK),'cobertura de terreno/supresión/aim/spray/blast/deflect/lowprofile:',JSON.stringify(CV));
let n=0;for(const k in viol){console.log(k,viol[k].length);viol[k].slice(0,4).forEach(v=>console.log('   ',v.m,'|',v.x));n+=viol[k].length}
console.log(n?'VIOLACIONES '+n:'SIN VIOLACIONES');
