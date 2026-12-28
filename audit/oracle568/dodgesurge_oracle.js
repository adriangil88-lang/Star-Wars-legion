// ORÁCULO 568: defensa — Dodge y surge de defensa. Atacante Stormtroopers (4 dados blancos a 1-3, todo hit con 0.1); defensores Rebel Troopers (dado blanco de defensa, surge_def 'block') y Stormtroopers (dado rojo, sin surge_def). Esperado desde data: cada ficha de Dodge cancela 1 impacto antes de tirar defensa (hasta los impactos); con dados de defensa todo fallo (0.99) heridas = impactos − dodge; con dados que dan SURGE (blanco 0.25, rojo 0.55): con surge_def 'block' cada surge bloquea (heridas = max(0, impactos−dodge−dados)), sin surge_def el surge no bloquea (heridas = impactos − dodge); con bloqueo directo (0.01) todos bloquean. Rebel Troopers tienen Agile/Nimble: se anulan los tokens de partida (Dodge se fija a mano).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const U=n=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of);const seqf=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
const ST=U('Stormtroopers'),RT=U('Rebel Troopers');
function run(di,dodge,defRnd){const S=E.newGame(D,[{faction:'Empire',units:[{id:ST}],hand:[]},{faction:'Rebel',units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[a].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[b].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});S.units[b].tokens.dodge=dodge;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);const W=D.units[ST].weapons;const ch=po.eligible.filter(e=>e.weapons.length).map(e=>({mini:e.mini,weapon:e.weapons.find(w=>W[w].rng==='1-3')})).filter(c=>c.weapon!==undefined);
 try{const r=At.resolve(D,S,seqf(Array(ch.length).fill(0.1),defRnd),a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};return{sum:r.events.find(e=>e.t==='atkSum'),n:ch.length,left:S.units[b].tokens.dodge}}catch(e){return{err:String(e)}}}
const dD=di=>D.units[di].surge_def==='block';
for(const [dn,di] of [['Rebel Troopers',RT],['Stormtroopers (rojo, sin surge_def)',ST]]){
 for(const dodge of [0,1,2,5]){for(const [mode,rv] of [['fallo',0.99],['bloqueo',0.01],['surge',di===RT?0.25:0.55]]){const x=run(di,dodge,rv);tick('D');if(!x.sum){chk(dn+' dodge '+dodge+' '+mode+': sin error ('+x.err+')',false);continue}
  const N=x.n,rem=Math.max(0,N-dodge);let exp;if(mode==='fallo')exp=rem;else if(mode==='bloqueo')exp=0;else exp=dD(di)?0:rem;
  chk(dn+' Dodge '+dodge+' defensa '+mode+' ('+N+' impactos): heridas '+exp+' (hay '+x.sum.wounds+')',x.sum.wounds===exp)}}}
chk('cobertura D='+cnt.D,cnt.D>=24);
console.log('ORÁCULO 568 (Dodge y surge de defensa): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Outmaneuver (ignora Dodge), Dodge de unidades cercanas (clones), Danger Sense, Deflect, Impervious / Immune: Pierce, Cobertura, nº de fichas de Dodge restantes (la ficha se gasta al final)');
