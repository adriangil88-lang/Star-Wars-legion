/* Oráculo 1078: «Cache: X N[, | and ] Y M» en mejoras (glosario): la unidad empieza con esas fichas (y se conservan en la carta). Esperado calculado del texto de CADA mejora con Cache. */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);
const slots=(u,type)=>Object.keys(u.upgrades||{}).find(x=>x.toLowerCase()===String(type).toLowerCase());
const LIM=[];
D.upgrades.forEach((up,ui)=>{if(up.retired||up.dup_of)return;const t=up.txt||'';const m=/Cache: ([^.]+)\./.exec(t);if(!m)return;
 const exp={aim:0,dodge:0,surge:0};for(const g of m[1].matchAll(/(Aim|Dodge|Surge) (\d)/g))exp[g[1].toLowerCase()]+=+g[2];
 const only=(/^(.+?) Only\./i.exec(t)||[])[1];
 const host=D.units.findIndex(u=>!u.dup_of&&slots(u,up.type)&&(!only||only.split(/ or /).some(o=>u.name.toLowerCase().includes(o.trim().toLowerCase().replace(/ unit$/,''))||/icon|Side|Vehicle/.test(o))));
 if(host<0){LIM.push(up.name);return}
 const S=E.newGame(D,[{faction:D.units[host].faction,units:[{id:host,upgrades:[ui]}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],3,{});
 const id=Object.keys(S.units).find(x=>S.units[x].owner===0);const u=S.units[id];
 /* fichas base de la unidad: sin mejora */
 const S0=E.newGame(D,[{faction:D.units[host].faction,units:[{id:host,upgrades:[]}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],3,{});
 const u0=S0.units[Object.keys(S0.units).find(x=>S0.units[x].owner===0)];
 for(const t of ['aim','dodge','surge']){const got=(u.tokens[t]||0)-(u0.tokens[t]||0);chk(`${up.name} → ${D.units[host].name}: Cache ${t} +${exp[t]} (motor +${got})`,got===exp[t]);chk(`${up.name}: cache[${t}] registrado ${exp[t]}`,((u.cache||{})[t]||0)===exp[t])}});
console.log(`ORÁCULO 1078 (Cache en mejoras): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');if(LIM.length)console.log('LÍMITE sin anfitrión:',LIM.join(', '));
