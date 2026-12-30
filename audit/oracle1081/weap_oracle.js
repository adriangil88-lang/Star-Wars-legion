/* Oráculo 1081: armas de mejoras: cada arma de data.upgrades[].weapons ([nombre,rango,dados,keywords]) equipada aparece en u.xw con los mismos dados, rango y keywords; las descartadas (dados «?» / legacy) se listan como LÍMITE con motivo. */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const slots=(u,type)=>Object.keys(u.upgrades||{}).find(x=>x.toLowerCase()===String(type).toLowerCase());
const LIM={sinHost:[],noEquip:[],descartada:[]};
const game=(h,ups)=>E.newGame(D,[{faction:D.units[h].faction,units:[{id:h,upgrades:ups}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],3,{});
const parse=s=>{if(!s||/\?/.test(s))return null;const d={};for(const p of s.split(',')){const m=/^(red|black|white)(\d)$/.exec(p.trim());if(!m)return null;d[m[1]]=(d[m[1]]||0)+ +m[2]}return d};
D.upgrades.forEach((up,ui)=>{if(up.retired||up.dup_of||!(up.weapons||[]).length)return;const t=up.txt||'';const only=(/^(.+?) Only\./i.exec(t)||[])[1];
 const h=D.units.findIndex(u=>!u.dup_of&&slots(u,up.type)&&(!only||only.split(/ or /).some(o=>u.name.toLowerCase().includes(o.trim().toLowerCase().replace(/ unit$/,'')))||/icon|Side|Vehicle|Droid|Trooper/.test(only)));
 if(h<0){LIM.sinHost.push(up.name);return}
 const S=game(h,[ui]);const u=S.units[Object.keys(S.units).find(x=>S.units[x].owner===0)];
 if(!(u.upgrades||[]).includes(ui)){LIM.noEquip.push(up.name);return}
 for(const w of up.weapons){const dice=parse(w[2]);
  if(!dice||/legacy/i.test(w[0])){LIM.descartada.push(`${up.name}/${w[0]} (${!dice?'dados «'+w[2]+'»':'legacy'})`);chk(`${up.name}/${w[0]}: arma sin dados válidos NO debe aparecer en xw`,!(u.xw||[]).some(x=>x.n===w[0]&&x.up===ui));continue}
  const x=(u.xw||[]).find(q=>q.n===w[0]&&q.up===ui);chk(`${up.name}/${w[0]}: el arma está en xw`,!!x);if(!x)continue;
  chk(`${up.name}/${w[0]}: dados ${w[2]} (motor ${JSON.stringify(x.dice)})`,JSON.stringify(Object.entries(x.dice).sort())===JSON.stringify(Object.entries(dice).sort()));
  chk(`${up.name}/${w[0]}: rango ${w[1]}`,String(x.rng)===String(w[1]));
  chk(`${up.name}/${w[0]}: keywords «${w[3]}»`,JSON.stringify(x.kw)===JSON.stringify((w[3]||'').split(/,\s*/).filter(Boolean)))}});
console.log(`ORÁCULO 1081 (armas de mejoras): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
for(const q in LIM)if(LIM[q].length)console.log(`LÍMITE ${q} (${LIM[q].length}):`,LIM[q].slice(0,20).join(' | '));
