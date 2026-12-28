// ORÁCULO 566: Pierce X contra bloqueos (reglamento: «Pierce X: cancela hasta X resultados de bloqueo»). Atacantes con arma Pierce: Han Solo (Pierce 2, 2 rojos), Moff Gideon (Pierce 1, 1 rojo+2 negros), Iden Versio (Pierce 1, 2 negros) contra Rebel Troopers sin terreno. Dados de ataque forzados a hit (0.1), de defensa forzados a bloqueo (0.1) o fallo (0.99): bloqueos = nº de impactos+críticos (un dado de defensa por impacto), heridas = max(0, impactos − max(0, bloqueos − Pierce)); el evento atkSum lleva pierce, blocks y wounds. Independiente del motor: el esperado sale de los datos (weapons[].kw y dados).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||4)===0)ok=!ok;if(!ok)viol.push(m)};
const U=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of),RT=U('Rebel Troopers');
const seqf=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
function run(ai,wi,nA,defRnd){const S=E.newGame(D,[{faction:'Empire',units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[a].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[b].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);const ch=po.eligible.filter(e=>e.weapons.includes(wi)).map(e=>({mini:e.mini,weapon:wi}));
 try{const r=At.resolve(D,S,seqf(Array(nA).fill(0.1),defRnd),a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};return{sum:r.events.find(e=>e.t==='atkSum'),n:r.events.find(e=>e.t==='roll').dice.length}}catch(e){return{err:String(e)}}}
for(const [name,wi] of [['Han Solo',1],['Moff Gideon',1],['Iden Versio',1]]){const ai=U(name);if(ai<0){chk(name+' existe',false);continue}
 const w=D.units[ai].weapons[wi];const P=+(((w.kw||[]).join().match(/Pierce (\d+)/)||[])[1]||0);const N=Object.values(w.dice||w.d).reduce((t,x)=>t+x,0);
 for(const [mode,dr] of [['bloqueos',0.1],['fallos',0.99]]){const x=run(ai,wi,N,dr);tick('P');if(!x.sum){chk(name+' '+mode+': sin error ('+x.err+')',false);continue}
  const hits=N,blocks=mode==='bloqueos'?hits:0;const exp=Math.max(0,hits-Math.max(0,blocks-P));
  chk(name+' (Pierce '+P+', '+N+' dados) '+mode+': heridas '+exp+' (hay '+x.sum.wounds+'; blocks '+x.sum.blocks+' pierce '+x.sum.pierce+')',x.n===N&&x.sum.hits===hits&&x.sum.wounds===exp&&x.sum.pierce===P)}}
chk('cobertura P='+cnt.P,cnt.P>=6);
console.log('ORÁCULO 566 (Pierce X cancela bloqueos): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Pierce con Impervious/Immune: Pierce, Pierce por Lethal (Aim), Pierce de Duelist; surge de defensa; Cobertura; Armor/Impact (siguiente oráculo)');
