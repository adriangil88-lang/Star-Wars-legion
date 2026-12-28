// ORÁCULO 567: Armor X e Impact X (reglamento: Impact X convierte hasta X impactos en críticos si el defensor tiene Armor; Armor X cancela hasta X impactos —no críticos—). Atacantes con arma de Impact: Iden Versio arma 2 (Impact 1, 5 dados) y Han Solo arma 1 (sin Impact, Pierce 2, 2 dados) contra X-34 Landspeeder y AT-RT (Armor 2, 1 miniatura) y contra Rebel Troopers (sin Armor). Dados de ataque todo hit (0.1) y defensa todo fallo (0.99): el esperado sale de datos: imp=min(Impact,N) si hay Armor; cut=min(Armor,N−imp); heridas = (N−imp−cut)+imp (crits) — sin Armor: heridas = N y no hay evento armor; el evento armor lleva cut e impact.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||4)===0)ok=!ok;if(!ok)viol.push(m)};
const U=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);
const seqf=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
function run(ai,wi,di,nA){const S=E.newGame(D,[{faction:'Empire',units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[a].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[b].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);const ch=po.eligible.filter(e=>e.weapons.includes(wi)).map(e=>({mini:e.mini,weapon:wi}));
 try{const r=At.resolve(D,S,seqf(Array(nA).fill(0.1),0.99),a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};return{sum:r.events.find(e=>e.t==='atkSum'),arm:r.events.find(e=>e.t==='armor'),n:r.events.find(e=>e.t==='roll').dice.length}}catch(e){return{err:String(e)}}}
const kwv=(u,n)=>{const m=(D.units[u].kw||[]).join('|').match(new RegExp('(^|\\|)'+n+' (\\d+)'));return m?+m[2]:null};
for(const [an,wi] of [['Iden Versio',2],['Han Solo',1]]){const ai=U(an);const w=D.units[ai].weapons[wi];const N=Object.values(w.dice||w.d).reduce((t,x)=>t+x,0);const I=+(((w.kw||[]).join().match(/Impact (\d+)/)||[])[1]||0);
 for(const dn of ['X-34 Landspeeder','AT-RT','Rebel Troopers']){const di=U(dn);if(ai<0||di<0){chk(an+'/'+dn+' existen',false);continue}const A=kwv(di,'Armor');const x=run(ai,wi,di,N);tick('A');if(!x.sum){chk(an+' vs '+dn+': sin error ('+x.err+')',false);continue}
  let imp=0,cut=0;if(A!==null){imp=Math.min(I,N);cut=Math.min(A,N-imp)}const exp=N-cut;
  chk(an+' (Impact '+I+', '+N+' dados) vs '+dn+' (Armor '+A+'): impact '+imp+' cut '+cut+' heridas '+exp+' (hay '+JSON.stringify(x.arm)+' wounds '+x.sum.wounds+')',x.n===N&&x.sum.wounds===exp&&(A===null?!x.arm:(x.arm&&x.arm.cut===cut&&x.arm.impact===imp)))}}
chk('cobertura A='+cnt.A,cnt.A>=6);
console.log('ORÁCULO 567 (Armor X cancela impactos, Impact X los convierte en críticos): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: Weak Point, Primitive, Ram, Ion/escudos, Immune: Pierce/Impervious, surge de defensa del Vehículo (block con surge), Armor con críticos y bloqueos combinados');
