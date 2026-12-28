// ORÁCULO 601: Anti-Personnel X / Anti-Materiel X de las mejoras de un solo uso «Overcharged Blaster Packs» (Anti-Personnel 2 + Overwhelm) y «Tank Hunting Munitions» (Anti-Materiel 2 + Impact 2): Anti-Personnel X mejora X dados (blanco→negro, luego negro→rojo) solo contra Trooper; Anti-Materiel X solo contra Vehicle; los dados mejorados primero son los que más ganan (blancos antes que negros); con respuesta «no» no hay mejora; la carta se gasta (upx). Se comprueba el color de la reserva (evento roll).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f,pred)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of&&(!pred||pred(u)));
function run(ai,di,wname,up,ans,gap){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];
 S.units[b].minis.forEach((m,i)=>{m.x=30+i*.003;m.y=30;m.ang=0});S.units[a].minis.forEach((m,i)=>{m.x=30+(gap||5)+i*.003;m.y=30;m.ang=Math.PI});S.units[a].upgrades=up?[up]:[];S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const e=po.eligible[0];const wi=e.weapons.find(i=>W[i].n===wname);if(wi===undefined)return{err:'sin arma '+wname};
 S.atkAns=new Proxy({},{get:(t,k)=>typeof k==='string'&&k.startsWith('upExp')?ans:undefined});
 const r=At.resolve(D,S,()=>0.99,a,b,[{mini:e.mini,weapon:wi}],{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const rl=r.events.find(x=>x.t==='roll');
 return{cols:rl.col.slice().sort().join(','),upx:(S.units[a].upx||{})}}
const CH=D.units.findIndex(u=>u.name==='Chewbacca'&&u.faction==='REPUBLIC'&&u.img&&!u.dup_of),IV=idx('Iden Versio','EMPIRE'),DK=idx('Count Dooku','SEPARATIST'),RT=idx('Rebel Troopers','REBEL'),ST=idx('Stormtroopers','EMPIRE'),AT=idx('AT-ST','EMPIRE');
const OC=D.upgrades.findIndex(x=>x.name==='Overcharged Blaster Packs'),TH=D.upgrades.findIndex(x=>x.name==='Tank Hunting Munitions');
const sorted=a=>a.slice().sort().join(',');
if([CH,IV,DK,RT,ST,AT,OC,TH].some(x=>x<0))chk('datos '+[CH,IV,DK,RT,ST,AT,OC,TH],false);else{
 const BW="Chewbacca's Bowcaster",TL="Iden's TL-50 Repeater",FL='Force Lightning';
 const cases=[
  ['Overcharged (Anti-Personnel 2) «use» vs Trooper: 2 blancos → negros',CH,RT,BW,OC,'use',['red','red','black','black']],
  ['Overcharged «no» vs Trooper: sin mejora',CH,RT,BW,OC,'no',['red','red','white','white']],
  ['Overcharged «use» vs Vehículo (AT-ST): Anti-Personnel no aplica',CH,AT,BW,OC,'use',['red','red','white','white']],
  ['Tank Hunting (Anti-Materiel 2) «use» vs Vehículo: 2 blancos → negros',CH,AT,BW,TH,'use',['red','red','black','black']],
  ['Tank Hunting «use» vs Trooper: Anti-Materiel no aplica',CH,RT,BW,TH,'use',['red','red','white','white']],
  ['Overcharged «use» con Iden TL-50 (2 rojo, 2 blanco, 1 negro) vs Trooper: blancos primero',IV,RT,TL,OC,'use',['red','red','black','black','black']],
  ['Overcharged «use» con Dooku Force Lightning (6 negros) vs Trooper: 2 negros → rojos',DK,ST,FL,OC,'use',['red','red','black','black','black','black']],
  ['sin mejora equipada: reserva original',CH,RT,BW,null,'use',['red','red','white','white']]];
 for(const[nm,ai,di,w,up,ans,exp] of cases){const x=run(ai,di,w,up,ans);tick('A');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': dados '+sorted(exp)+' (motor '+x.cols+')',x.cols===sorted(exp))}
 const y=run(CH,RT,BW,OC,'use');tick('U');chk('la carta se gasta (upx) tras «use»: '+JSON.stringify(y.upx),y.upx&&y.upx['Overcharged Blaster Packs']!==undefined&&y.upx['Overcharged Blaster Packs']!==false);
 const z=run(CH,RT,BW,OC,'no');tick('U');chk('la carta NO se gasta con «no»: '+JSON.stringify(z.upx),!z.upx['Overcharged Blaster Packs'])}
chk('cobertura '+JSON.stringify(cnt),cnt.A===8&&cnt.U===2);
console.log('ORÁCULO 601 (Anti-Personnel / Anti-Materiel): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Impact 2 de Tank Hunting contra Armor, Overwhelm de Overcharged con Aim, Special Munitions (Tours, Anti-Materiel 2/Impact 1), Anti-X como palabra clave de arma base (ningún arma), un solo uso por partida, Anti-Materiel contra Vehículos con Cover');
