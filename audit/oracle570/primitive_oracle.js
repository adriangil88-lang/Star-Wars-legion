// ORÁCULO 570: Primitive (arma de Wicket: «los críticos cuentan como impactos» contra Armor; no tiene efecto sin Armor) frente a una arma sin Primitive (Iden Versio arma 1, 2 negros). Dados negros forzados a CRÍTICO (0.4), defensa todo fallo (0.99): contra Vehículo con Armor 2 (X-34 Landspeeder, AT-RT) los críticos del arma sin Primitive no los cancela Armor (heridas = nº de críticos) y los del arma Primitive se convierten en impactos y Armor los cancela (heridas = max(0, críticos − Armor)); contra Rebel Troopers (sin Armor) ambos hacen tantas heridas como dados. Esperado desde los datos (kw del arma y de la unidad).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const U=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);const seqf=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
function run(ai,wi,di,nA){const S=E.newGame(D,[{faction:'Empire',units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[a].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[b].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);const ch=po.eligible.filter(e=>e.weapons.includes(wi)).map(e=>({mini:e.mini,weapon:wi}));
 try{const r=At.resolve(D,S,seqf(Array(nA).fill(0.4),0.99),a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};return{sum:r.events.find(e=>e.t==='atkSum'),arm:r.events.find(e=>e.t==='armor')}}catch(e){return{err:String(e)}}}
const kwv=(u,n)=>{const m=(D.units[u].kw||[]).join('|').match(new RegExp('(^|\\|)'+n+' (\\d+)'));return m?+m[2]:null};
for(const [an,wi] of [['Wicket',1],['Iden Versio',1]]){const ai=U(an),w=D.units[ai].weapons[wi],N=Object.values(w.dice||w.d).reduce((t,x)=>t+x,0),prim=(w.kw||[]).includes('Primitive');
 for(const dn of ['X-34 Landspeeder','AT-RT','Rebel Troopers']){const di=U(dn),A=kwv(di,'Armor');const x=run(ai,wi,di,N);tick('P');if(!x.sum){chk(an+' vs '+dn+': sin error ('+x.err+')',false);continue}
  const exp=A===null?N:prim?Math.max(0,N-A):N;chk(an+(prim?' (Primitive)':' (sin Primitive)')+' '+N+' críticos vs '+dn+(A!==null?' Armor '+A:'')+': heridas '+exp+' (hay '+x.sum.wounds+')',x.sum.wounds===exp)}}
chk('Wicket tiene Primitive e Iden no',(D.units[U('Wicket')].weapons[1].kw||[]).includes('Primitive')&&!(D.units[U('Iden Versio')].weapons[1].kw||[]).includes('Primitive'));
chk('cobertura P='+cnt.P,cnt.P>=6);
console.log('ORÁCULO 570 (Primitive: críticos como impactos contra Armor): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,320)));
console.log('UNVERIFIED: Primitive y Impact juntos (Impact se aplica antes), Ram X, Weak Point, Primitive contra escudos');
