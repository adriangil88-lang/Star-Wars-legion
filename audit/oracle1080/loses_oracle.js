/* Oráculo 1080: «This unit loses X» en mejoras: la unidad equipada pierde exactamente X (keyword; «AI» = toda AI:*), conserva el resto, y «loses the A Affiliation and gains the B Affiliation». */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const A=require(J+'/attack.js');
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const slots=(u,type)=>Object.keys(u.upgrades||{}).find(x=>x.toLowerCase()===String(type).toLowerCase());
const LIM=[];
const game=(h,ups)=>E.newGame(D,[{faction:D.units[h].faction,units:[{id:h,upgrades:ups}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],3,{});
const mine=S=>S.units[Object.keys(S.units).find(x=>S.units[x].owner===0)];
D.upgrades.forEach((up,ui)=>{if(up.retired||up.dup_of)return;const t=up.txt||'';
 for(const g of t.matchAll(/(?:[Tt]his unit|\band) loses ([^.]+)\./g)){let x=g[1].trim();if(/until/i.test(x))continue;
  const only=(/^(.+?) Only\./i.exec(t)||[])[1];
  if(/Affiliation/i.test(x)){const to=/gains the \[?([A-Za-z ]+?)(?: icon)?\]? Affiliation/.exec(x);const hosts=D.units.map((u,i)=>i).filter(i=>!D.units[i].dup_of&&slots(D.units[i],up.type)&&(D.units[i].aff==='Raiders'||/Raiders/.test(JSON.stringify(D.units[i].kw))||true)&&(!only||only.split(/ or /).some(o=>D.units[i].name.toLowerCase().includes(o.trim().toLowerCase()))||/icon|Side|Vehicle/.test(o=>o)));
   const h=hosts.find(i=>D.units[i].aff==='Raiders')??hosts[0];if(h===undefined){LIM.push(up.name+' (afiliación sin anfitrión)');continue}
   const S=game(h,[ui]);const u=mine(S);if(!(u.upgrades||[]).includes(ui)){LIM.push(up.name+' (no equipa)');continue}
   if(to)chk(`${up.name} → ${D.units[h].name}: Afiliación ${to[1]} (motor ${u.aff})`,u.aff===to[1].trim());continue}
  const part=x.split(/\s+and gains\s/)[0].trim();const isAI=part==='AI';
  const hostsAll=D.units.map((u,i)=>i).filter(i=>!D.units[i].dup_of&&slots(D.units[i],up.type)&&(D.units[i].kw||[]).some(kw=>isAI?/^AI(: |$)/.test(kw):kw===part)&&(!only||only.split(/ or /).some(o=>D.units[i].name.toLowerCase().includes(o.trim().toLowerCase().replace(/ unit$/,'')))||/icon|Side|Vehicle|Droid|Trooper/.test(only)));
  if(!hostsAll.length){LIM.push(`${up.name} (sin unidad que tenga «${part}»)`);continue}
  const h=hostsAll[0];const S0=game(h,[]),S1=game(h,[ui]);const u0=mine(S0),u1=mine(S1);if(!(u1.upgrades||[]).includes(ui)){LIM.push(up.name+' (no equipa)');continue}
  const k0=A.ukw(D,u0),k1=A.ukw(D,u1);const has=(arr)=>arr.some(kw=>isAI?/^AI(: |$)/.test(kw):kw===part);
  chk(`${up.name} → ${D.units[h].name}: antes tiene «${part}»`,has(k0));
  chk(`${up.name} → ${D.units[h].name}: pierde «${part}»`,!has(k1));
  /* el resto de keywords no relacionadas se conserva */
  const others0=k0.filter(kw=>!(isAI?/^AI(: |$)/.test(kw):kw===part));chk(`${up.name} → ${D.units[h].name}: conserva el resto de keywords`,others0.every(kw=>k1.includes(kw)))}});

/* Leader. y Sidearm en la miniatura añadida por la mejora */
D.upgrades.forEach((up,ui)=>{if(up.retired||up.dup_of)return;const t=up.txt||'';if(!/Add \d+ /.test(t))return;const ld=/(^|\s)Leader\./.test(t),sd=/Sidearm: ([A-Za-z, ]+?)(?:\.|\s*\()/.exec(t);if(!ld&&!sd)return;
 const only=(/^(.+?) Only\./i.exec(t)||[])[1];
 const h=D.units.findIndex(u=>!u.dup_of&&slots(u,up.type)&&(!only||only.split(/ or /).some(o=>u.name.toLowerCase().includes(o.trim().toLowerCase().replace(/ unit$/,'')))||/icon|Side|Vehicle|Droid|Trooper/.test(only)));
 if(h<0){LIM.push(up.name+' (Leader/Sidearm sin anfitrión)');return}
 const u=mine(game(h,[ui]));if(!(u.upgrades||[]).includes(ui)){LIM.push(up.name+' (no equipa)');return}
 const mi=u.minis.map((m,i)=>m.up===ui?i:-1).filter(i=>i>=0);if(!mi.length){LIM.push(up.name+' (sin mini propia)');return}
 if(ld)chk(`${up.name}: «Leader.» → su miniatura es la 0`,mi[0]===0||u.minis[0].up===ui);
 if(sd)chk(`${up.name}: Sidearm «${sd[1]}» en la mini añadida`,u.minis[mi[0]].sidearm===sd[1].toLowerCase())});
console.log(`ORÁCULO 1080 (loses X, Leader y Sidearm en mejoras): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');if(LIM.length)console.log('LÍMITE:',LIM.join(' | '));
