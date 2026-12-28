// ORÁCULO 573: «Fixed: Front» (74-Z Speeder Bikes, TSMEU-6 Wheel Bikes, STAP Riders): el arma solo puede atacar a un defensor dentro del arco frontal del vehículo. Para cada arma con keyword Fixed: Front y cada orientación (ang 0/90/180/270; ang 0 = +x, 90 = +y), defensor (Rebel Troopers) a 7″ de la unidad en cada ángulo: con el centro dentro de ±30° del frente el arma es elegible para TODAS las miniaturas; fuera de ±75° (lados y trasera) no lo es para ninguna; las armas sin Fixed: Front (ranged) son elegibles en todos los ángulos. Los umbrales ±30°/±75° dejan margen a la geometría del arco (peana del defensor, notch).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const RT=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const norm=a=>((a%360)+540)%360-180;
function elig(ai,ang,th){const S=E.newGame(D,[{faction:'Empire',units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[a].minis.forEach((m,i)=>{m.x=20+i*0.05;m.y=20;m.ang=ang*Math.PI/180});const r=Math.PI*th/180;S.units[b].minis.forEach((m,i)=>{m.x=20+7*Math.cos(r)+i*0.05;m.y=20+7*Math.sin(r);m.ang=0});S.round=1;S.cur={uid:a,actions:2,done:[]};
 try{const po=At.poolOptions(D,S,a,b);return po.ok?po.eligible:null}catch(e){return null}}
for(const ai of [89,166,187]){const u=D.units[ai];u.weapons.forEach((w,wi)=>{const fixed=(w.kw||[]).includes('Fixed: Front');if(w.rng==='melee')return;
 for(const ang of [0,90,180,270]){for(const th of [0,15,30,45,60,75,90,135,180,225,270,285,300,315,330,345]){const rel=Math.abs(norm(th-ang));const e=elig(ai,ang,(th));tick('F');
  const all=e&&e.length>0&&e.every(x=>x.weapons.includes(wi)),any=e&&e.some(x=>x.weapons.includes(wi));
  if(!fixed){chk(u.name+' arma '+w.n+' (sin Fixed) ang '+ang+' th '+th+': elegible',!!all);continue}
  if(rel<=30)chk(u.name+' '+w.n+' (Fixed: Front) ang '+ang+' th '+th+' (rel '+rel+'°): elegible en todas las minis',!!all);
  else if(rel>=75)chk(u.name+' '+w.n+' (Fixed: Front) ang '+ang+' th '+th+' (rel '+rel+'°): no elegible',!any)}}})}
chk('cobertura F='+cnt.F,cnt.F>=150);
console.log('ORÁCULO 573 (Fixed: Front, arco frontal del vehículo): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: el ancho exacto del arco frontal (90°) y la regla de medir desde el notch (zona 30°–75° no comprobada); Fixed: Front en Overrun; ataques con parte de la peana en el arco');
