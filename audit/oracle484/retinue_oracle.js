// ORÁCULO 484: RETINUE — FAQ de keywords.
//  «Al inicio de cada Fase de Activación, si esta unidad está a Range 2 de 1 o más de las unidades aliadas especificadas, puede ganar 1 Aim o 1 Dodge. Además ignora el requisito de Rango Corps para dar Backup a una unidad especificada.»
//  R1 para cada unidad con «Retinue: X» de carta y cada unidad candidata del juego: si la candidata encaja con X (nombre exacto; «Y unit» = facción; «A icon + B icon» = ambos iconos [tipo Mandalorian Trooper y rango]), aliada y a ≤Range 2 → se ofrece Aim/Dodge (un pend upActOpt por la keyword); si no encaja, está enemiga o a >Range 2 → nada;
//  R2 solo aliadas (propietario distinto nunca); R3 desplegadas y vivas (derrotada o sin desplegar no cuenta); R4 la opción son exactamente aim y dodge.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%53===0))ok=!ok;if(!ok&&V.length<40)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js');CF.setD(D);
const real=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
const holders=real.filter(([u])=>(u.kw||[]).some(x=>/^Retinue:/.test(x)));
const indep=(spec,c)=>{const s=spec.trim().toLowerCase();let m;
 if(m=/^(\w+) unit$/.exec(s))return String(c.faction).toLowerCase()===m[1];
 if(m=/^(.+) icon \+ (.+) icon$/.exec(s)){const f=x=>x==='commander'?String(c.rank).toLowerCase()==='commander':x==='mandalorian'?/Mandalorian/.test(c.type):false;return f(m[1])&&f(m[2])}
 return String(c.name).toLowerCase()===s};
let tested=0,pos=0,neg=0,holdersSeen=0;
for(const [hu,hi] of holders){for(const kw of hu.kw.filter(x=>/^Retinue:/.test(x))){const spec=kw.replace(/^Retinue:\s*/,'');holdersSeen++;
 const seen=new Set();
 for(const [cu,ci] of real){const key=cu.name+'|'+cu.faction+'|'+cu.rank+'|'+cu.type;if(seen.has(key))continue;seen.add(key);
  const S=E.newGame(D,[{faction:'Rebel',units:[{id:hi},{id:ci}],hand:[]},{faction:'Empire',units:[],hand:[]}],3);S.pend=[];
  const [h,c]=S.players[0].units;if(!h||!c)continue;[h,c].forEach(id=>S.units[id].deployed=true);
  const place=(dist,own)=>{S.units[h].minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false});S.units[c].minis.forEach((m,i)=>{m.x=10+dist+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false});S.units[c].owner=own};
  const probe=()=>{S.pend=[];CF.retinue(D,S,[]);return S.pend.filter(p=>p.eff==='upActOpt'&&p.data.uid===h&&p.data.name===kw).length};
  const want=indep(spec,cu)&&ci!==hi||indep(spec,cu)&&ci===hi&&false;const T='«'+kw+'» ('+hu.name+') con '+cu.name+' ['+cu.rank+']: ';
  place(5,0);const n=probe();tested++;want?pos++:neg++;chk(T+'R1 encaja='+want+' a ≤Range 2 → '+(want?'1 pend':'ninguno')+' (motor '+n+')',n===(want?1:0));
  if(want){place(10,0);chk(T+'R1 a ~Range 2 (hueco ≈8–10") sí',probe()===1);place(30,0);chk(T+'R1 a >Range 2 nada',probe()===0);{const S2=E.newGame(D,[{faction:'Rebel',units:[{id:hi}],hand:[]},{faction:'Empire',units:[{id:ci}],hand:[]}],3);S2.pend=[];const [h2]=S2.players[0].units,[c2]=S2.players[1].units;[h2,c2].forEach(id=>S2.units[id].deployed=true);S2.units[h2].minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18;m.dead=false});S2.units[c2].minis.forEach((m,i)=>{m.x=15+(i%3)*1.2;m.y=18;m.dead=false});CF.retinue(D,S2,[]);chk(T+'R2 enemiga nada',!S2.pend.some(p=>p.data&&p.data.uid===h2))}place(5,0);S.units[c].defeated=true;chk(T+'R3 derrotada nada',probe()===0);S.units[c].defeated=false;S.units[c].deployed=false;chk(T+'R3 sin desplegar nada',probe()===0);S.units[c].deployed=true;
   place(5,0);S.pend=[];CF.retinue(D,S,[]);const pd=S.pend.find(p=>p.data&&p.data.uid===h);chk(T+'R4 opciones aim/dodge',!!pd&&pd.opts.join()==='aim,dodge')}}}}
// Retinue de mejoras (kwAdd): rango y rango+facción/afiliación
{const st=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of);const SP=[['Commander',c=>String(c.rank)==='Commander'],['Imperial Commander',c=>c.faction==='EMPIRE'&&c.rank==='Commander'],['Clan Saxon Commander',c=>c.aff==='Clan Saxon'&&c.rank==='Commander']];
 for(const [spec,f] of SP){const seen=new Set();let p_=0,n_=0;for(const [cu,ci] of real){const key=cu.name+'|'+cu.faction+'|'+cu.rank+'|'+cu.aff;if(seen.has(key)||ci===st)continue;seen.add(key);
  const S=E.newGame(D,[{faction:'Empire',units:[{id:st},{id:ci}],hand:[]},{faction:'Rebel',units:[],hand:[]}],3);S.pend=[];const [h,c]=S.players[0].units;[h,c].forEach(id=>S.units[id].deployed=true);S.units[h].kwAdd=['Retinue: '+spec];
  S.units[h].minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18;m.dead=false});S.units[c].minis.forEach((m,i)=>{m.x=15+(i%3)*1.2;m.y=18;m.dead=false});CF.retinue(D,S,[]);const n=S.pend.filter(p=>p.data&&p.data.uid===h).length;const want=f(cu);tested++;want?p_++:n_++;
  chk('Retinue: '+spec+' (mejora) con '+cu.name+' ['+cu.rank+(cu.aff?'/'+cu.aff:'')+' '+cu.faction+']: '+(want?'1 pend':'ninguno')+' (motor '+n+')',n===(want?1:0))}
 chk('cobertura mejora '+spec+' ('+p_+' encajan, '+n_+' no)',p_>=1&&n_>=50)}}
chk('cobertura ('+holdersSeen+' keywords Retinue, '+tested+' pares, '+pos+' encajan, '+neg+' no)',holdersSeen>=8&&pos>=8&&neg>=100);
console.log('ORÁCULO 484 (Retinue) : '+N+' comprobaciones, '+tested+' pares');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,16).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (lectura de «Mandalorian icon + Commander icon» como ambos iconos; «Retinue: Commander»/«Retinue: Imperial Agent» de mejoras; ignorar Corps para Backup)');
