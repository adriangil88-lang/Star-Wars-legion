// ORÁCULO 735 (palabras clave de construcción de ejército: «Programmed», «Heavy Weapon Team», «Flexible Response X», «Special Issue», «Equip: nombres»). Texto: data/kw_es.json (glosario). Validación = AR.validate.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),AR=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const FAC={SEPARATIST:'Separatist',EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic'};
const val=(u,ups,extra)=>{const fac=FAC[D.units[u].faction]||'Separatist';return AR.validate(D,{faction:fac,format:'standard',limit:3000,units:[{id:u,upgrades:ups||[]}].concat(extra||[])}).errors};
const has=(errs,re)=>errs.some(e=>re.test(e));
// 1. Programmed: todas las unidades con la keyword (4 droides)
const progU=D.units.map((u,i)=>[u,i]).filter(([u])=>u.dup_of==null&&(u.kw||[]).some(k=>/^Programmed$/i.test(k))).map(x=>x[1]);
chk('hay unidades Programmed en los datos ('+progU.length+')',progU.length>=4);
for(const i of progU){const u=D.units[i];const ups=D.upgrades.map((x,j)=>[x,j]).filter(([x,j])=>x.type==='Programming'&&!x.retired&&AR.upgradeAllowed(x,u));
 const e0=val(i,[]);tick('prog');chk(u.name+' ('+i+'): sin Programación → error Programmed',has(e0,/Programmed/));
 if(ups.length){const e1=val(i,[ups[0][1]]);tick('prog');chk(u.name+' ('+i+'): con mejora de Programación («'+ups[0][0].name+'») → sin error Programmed',!has(e1,/Programmed/))}
 const ot=D.upgrades.findIndex(x=>x.type!=='Programming'&&x.type!=='Comms'&&!x.retired&&AR.upgradeAllowed(x,u));if(ot>=0){tick('prog');chk(u.name+': una mejora de otro tipo («'+D.upgrades[ot].type+'») no cumple Programmed',has(val(i,[ot]),/Programmed/))}
 const cm=D.upgrades.findIndex(x=>x.type==='Comms'&&!x.retired&&AR.upgradeAllowed(x,u));if(cm>=0){const e2=val(i,[cm]);tick('prog');chk(u.name+': una mejora de otro tipo (Comms) no cumple Programmed',has(e2,/Programmed/))}}
// 2. Heavy Weapon Team
const hwt=D.units.map((u,i)=>[u,i]).filter(([u])=>u.dup_of==null&&(u.kw||[]).some(k=>/^Heavy Weapon Team$/i.test(k))).map(x=>x[1]);
chk('hay unidades Heavy Weapon Team ('+hwt.length+')',hwt.length>=1);
for(const i of hwt.slice(0,6)){const u=D.units[i];const hw=D.upgrades.findIndex(x=>x.type==='Heavy Weapon'&&!x.retired&&AR.upgradeAllowed(x,u));tick('hwt');chk(u.name+': sin Heavy Weapon → error',has(val(i,[]),/Heavy Weapon Team/));if(hw>=0){tick('hwt');chk(u.name+': con Heavy Weapon → sin error',!has(val(i,[hw]),/Heavy Weapon Team/))}}
// 3. Flexible Response X
const fr=[43,78,240];for(const i of fr){const u=D.units[i];const k=(u.kw||[]).find(k=>/^Flexible Response/i.test(k));const x=+(/(\d+)/.exec(k)||[])[1];tick('fr');chk(u.name+' ('+i+'): 0 mejoras con '+k+' → error',has(val(i,[]),/Flexible Response/));
 const cand=D.upgrades.map((q,j)=>[q,j]).filter(([q,j])=>!q.retired&&AR.upgradeAllowed(q,u)).map(q=>q[1]);const types={};const pick=[];for(const j of cand){const t=D.upgrades[j].type;if((types[t]||0)<1){types[t]=1;pick.push(j)}if(pick.length>=x)break}
 if(pick.length>=x){tick('fr');chk(u.name+': con '+x+' mejoras (tipos distintos) → sin error Flexible Response',!has(val(i,pick),/Flexible Response/))}}
// 4. Special Issue: sin la Battle Force indicada → error
for(const i of [71,78,140,143,174,184,197,234,235,236,240]){const u=D.units[i];tick('si');chk(u.name+' ('+i+'): Special Issue sin Battle Force → error',has(val(i,[]),/Special Issue/))}
// 5. Equip: nombres (no «N slots»)
for(const i of [10,36,44,49,54,66,80,94,100,110,125,133,167,241]){const u=D.units[i];tick('eq');chk(u.name+' ('+i+'): Equip sin las mejoras indicadas → error',has(val(i,[]),/Equip/))}
for(const i of [29,50,59,79,119,151,170,192,232]){const u=D.units[i];tick('eq');chk(u.name+' ('+i+'): «Equip: N slots» no exige mejoras concretas',!has(val(i,[]),/Equip,/))}
chk('cobertura '+JSON.stringify(cnt),cnt.prog>=12&&cnt.hwt>=2&&cnt.fr>=3&&cnt.si===11&&cnt.eq===23);
console.log('ORÁCULO 735 (keywords de construcción de ejército): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
