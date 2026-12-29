// ORÁCULO 739 (cláusulas de ejército en el texto de mejoras/cartas: «may not be included in an army that contains 1 or more [X icon] units», «If you include Jyn Erso in your army, reduce this card's points by 5») + barrido estático de mejoras con efecto cuyo nombre no aparece en el motor.
const fs=require('fs');const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),AR=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=n=>D.units.findIndex(u=>u.name===n&&u.dup_of==null);const UI=n=>D.upgrades.findIndex(u=>u.name===n);
// 1. Barrido de texto: toda cláusula «army» de mejoras/cartas está en la lista conocida (si aparece una nueva, el oráculo falla para que se triage)
const KNOWN={'The Darksaber (Gar)':1,"Jyn's SE-14 Blaster":1,'Sneak Attack':1};
for(const k of ['upgrades','commands'])for(const u of D[k]){if(u.retired)continue;if(/(?:may not be included|cannot be included|army (?:that )?(?:contains|includes)|in your army)/i.test(u.txt||'')){tick('clausula');chk('cláusula de ejército nueva sin cubrir: '+u.name,!!KNOWN[u.name])}}
// 2. Darksaber (Gar): Mandalorian Clans, Gar Saxon (Clan Saxon) + Sabine Wren (Clan Wren)
const gs=ui('Gar Saxon'),sab=D.units.findIndex(u=>u.dup_of==null&&u.name==='Sabine Wren'&&u.aff==='Clan Wren'),ds=UI('The Darksaber (Gar)'),sax=D.units.findIndex(u=>u.dup_of==null&&u.aff==='Clan Saxon'&&u.id!==gs);
const val=(units)=>AR.validate(D,{faction:'Empire',format:'standard',limit:3000,battleForce:'mando',units}).errors;
const has=e=>e.some(x=>/Darksaber \(Gar\)/.test(x)&&/Clan Wren/.test(x));
tick('ds');chk('Darksaber (Gar) con una unidad Clan Wren (Sabine Wren) → error',has(val([{id:gs,upgrades:[ds]},{id:sab,upgrades:[]}])));
tick('ds');chk('Darksaber (Gar) con Clan Wren Veterans → error',has(val([{id:gs,upgrades:[ds]},{id:39,upgrades:[]}])));
tick('ds');chk('Darksaber (Gar) sin unidades Clan Wren → sin error de cláusula',!has(val([{id:gs,upgrades:[ds]}])));
tick('ds');chk('Darksaber (Gar) con otra unidad no Clan Wren → sin error de cláusula',!has(val([{id:gs,upgrades:[ds]},{id:ui('Mandalorian Warriors')>=0?ui('Mandalorian Warriors'):gs+0,upgrades:[]}].filter(Boolean))));
tick('ds');chk('Sin la Darksaber (Gar) Gar y Sabine juntos no dan error de cláusula',!has(val([{id:gs,upgrades:[]},{id:sab,upgrades:[]}])));
// Clan Wren por mejora de afiliación (Mandalorian Warriors con «Clan Wren»)
{const cw=UI('Clan Wren');const mw=D.units.findIndex(u=>u.dup_of==null&&/^Mandalorian (Warriors|Initiates)/.test(u.name)&&(u.upgrades||{}).Clan>0);if(cw>=0&&mw>=0){tick('ds');chk('Darksaber (Gar) con un Mandalorian equipado con la afiliación Clan Wren → error',has(val([{id:gs,upgrades:[ds]},{id:mw,upgrades:[cw]}])))}}
// 3. Jyn's SE-14 Blaster: −5 puntos si Jyn Erso está en el ejército
{const se=UI("Jyn's SE-14 Blaster"),k2=ui('K-2SO'),jyn=ui('Jyn Erso');const P=u=>AR.validate(D,{faction:'Rebel',format:'standard',limit:3000,units:u}).points;const base=D.units[k2].points+D.upgrades[se].points;
 tick('jyn');chk('SE-14 sin Jyn: coste completo ('+P([{id:k2,upgrades:[se]}])+' = '+base+')',P([{id:k2,upgrades:[se]}])===base);
 tick('jyn');chk('SE-14 con Jyn en el ejército: −5 puntos',P([{id:k2,upgrades:[se]},{id:jyn,upgrades:[]}])===base+D.units[jyn].points-5);
 tick('jyn');chk('Jyn sin la mejora: sin descuento',P([{id:k2,upgrades:[]},{id:jyn,upgrades:[]}])===D.units[k2].points+D.units[jyn].points)}
chk('cobertura '+JSON.stringify(cnt),cnt.clausula===3&&cnt.ds>=5&&cnt.jyn===3);
console.log('ORÁCULO 739 (cláusulas de ejército): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
