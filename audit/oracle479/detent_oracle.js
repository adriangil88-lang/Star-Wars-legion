// ORÁCULO 479: DETACHMENT y ENTOURAGE en la construcción de ejército — ejemplos de la FAQ.
//  Detachment: no cuenta contra el máximo de su Rango; solo puede incluirse si hay OTRA unidad con el nombre/tipo indicado SIN Detachment; cada Detachment necesita su propia unidad (ej.: 2 DF-90 Mortar Trooper requieren 2 Shoretroopers).
//  Entourage: por cada unidad con Entourage, 1 unidad con el nombre indicado no cuenta su Rango para el máximo (ej.: Krennic + 1 Imperial Death Troopers → hasta 3 otras Special Forces además de los Death Troopers).
//  D1 ejemplo DF-90 (sin Shoretroopers → error; con 1 → ok; 2 DF-90 con 1 → error; con 2 → ok); D2 el Detachment no cuenta para el máximo de Corps; E1 ejemplo Krennic (4 SF → ok, 5 → error de máximo; sin Krennic 4 SF → error);
//  R ejércitos aleatorios: errores «Detachment requiere» y «Rango X» coinciden con el cálculo independiente desde data.json (máximos del formato estándar).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%41===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),A=require(R0+'js/army.js');
const MAX=A.FORMATS.standard.ranks;
const f=(n,fa)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===fa.toUpperCase());
const val=(fa,ns)=>A.validate(D,{format:'standard',faction:fa,units:ns.map(n=>({id:typeof n==='number'?n:f(n,fa),upgrades:[]}))});
const det=r=>r.errors.filter(e=>/Detachment requiere/.test(e)).length,rk=(r,x)=>r.errors.some(e=>e.startsWith('Rango '+x+': ')&&/\d+>\d+/.test(e));
const C=['Stormtroopers','Stormtroopers','Stormtroopers'];
// D1 ejemplo FAQ
chk('D1 DF-90 sin Shoretroopers → error',det(val('Empire',['Darth Vader',...C,'DF-90 Mortar Trooper']))===1);
chk('D1 DF-90 con 1 Shoretroopers → ok',det(val('Empire',['Darth Vader',...C,'DF-90 Mortar Trooper','Shoretroopers']))===0);
chk('D1 2 DF-90 con 1 Shoretroopers → error (cada destacamento su propia unidad)',det(val('Empire',['Darth Vader',...C,'DF-90 Mortar Trooper','DF-90 Mortar Trooper','Shoretroopers']))===1);
chk('D1 2 DF-90 con 2 Shoretroopers → ok',det(val('Empire',['Darth Vader',...C,'DF-90 Mortar Trooper','DF-90 Mortar Trooper','Shoretroopers','Shoretroopers']))===0);
// D2: 6 Corps + DF-90 (Detachment) no pasa del máximo de Corps 6
{const r=val('Empire',['Darth Vader','Shoretroopers','Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers','DF-90 Mortar Trooper']);chk('D2 6 Corps + 1 Detachment: sin error de máximo de Corps',!rk(r,'Corps')&&det(r)===0);
 const r2=val('Empire',['Darth Vader','Shoretroopers','Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers','Stormtroopers']);chk('D2 control: 7 Corps sin Detachment → error de máximo',rk(r2,'Corps'))}
// E1 ejemplo Krennic
const SF=['Imperial Royal Guards','Imperial Special Forces','Scout Troopers'];
chk('E1 Krennic + 1 Death Troopers + 3 SF → ok',!rk(val('Empire',['Director Orson Krennic',...C,...SF,'Imperial Death Troopers']),'Special Forces'));
chk('E1 Krennic + 1 Death Troopers + 4 SF → error de máximo',rk(val('Empire',['Director Orson Krennic',...C,...SF,'Imperial Royal Guards','Imperial Death Troopers']),'Special Forces'));
chk('E1 sin Krennic: 3 SF + Death Troopers → error',rk(val('Empire',['Darth Vader',...C,...SF,'Imperial Death Troopers']),'Special Forces'));
chk('E1 Krennic + 2 Death Troopers (solo 1 exento) + 3 SF → error',rk(val('Empire',['Director Orson Krennic',...C,...SF,'Imperial Death Troopers','Imperial Death Troopers']),'Special Forces'));
// R aleatorios
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let nArmies=0,nDet=0,nEnt=0;
for(const fac of ['EMPIRE','REBEL','SEPARATIST','REPUBLIC']){const pool=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of&&String(u.faction).toUpperCase()===fac&&MAX[u.rank]&&!(u.kw||[]).some(x=>/^Detachment: .*icon$/.test(x)));
 const dets=pool.filter(([u])=>(u.kw||[]).some(x=>/^Detachment: /.test(x))&&!/icon$/.test(u.kw.find(x=>/^Detachment: /.test(x)))),ents=pool.filter(([u])=>(u.kw||[]).some(x=>/^Entourage: /.test(x)));
 const rnd=mb(fac.length*977+5);const pick=a=>a[Math.floor(rnd()*a.length)];
 for(let it=0;it<120;it++){const ids=[];const n=6+Math.floor(rnd()*9);for(let i=0;i<n;i++)ids.push(pick(pool)[1]);
  // refuerza: Detachment/Entourage y sus anfitriones
  if(dets.length&&rnd()<0.7){const [u,i]=pick(dets);const t=u.kw.find(x=>/^Detachment: /.test(x)).slice(12);for(let j=0;j<1+Math.floor(rnd()*2);j++)ids.push(i);const h=pool.filter(([x])=>x.name===t&&!(x.kw||[]).some(y=>/^Detachment/.test(y)));if(h.length&&rnd()<0.6)ids.push(pick(h)[1]);if(h.length&&rnd()<0.4)ids.push(pick(h)[1])}
  if(ents.length&&rnd()<0.7){const [u,i]=pick(ents);ids.push(i);const t=u.kw.find(x=>/^Entourage: /.test(x)).slice(10);const h=pool.filter(([x])=>x.name===t);for(let j=0;j<Math.floor(rnd()*3);j++)if(h.length)ids.push(pick(h)[1])}
  const r=A.validate(D,{format:'standard',faction:fac[0]+fac.slice(1).toLowerCase(),units:ids.map(id=>({id,upgrades:[]}))});nArmies++;
  // esperado independiente
  const L=ids.map(i=>D.units[i]);const dk=u=>(u.kw||[]).filter(x=>/^Detachment: /.test(x)).map(x=>x.slice(12));
  const hosts=L.map((u,i)=>dk(u).length?null:i).filter(i=>i!==null);const used=new Set();let missing=0;const exc=[];
  L.forEach((u,i)=>{for(const t of dk(u)){const h=hosts.find(j=>!used.has(j)&&(L[j].name.toLowerCase()===t.toLowerCase()||L[j].type===t));if(h===undefined)missing++;else used.add(h);exc.push(i)}});
  const ex2=L.map(()=>false);exc.forEach(i=>ex2[i]=true);
  const cnt={};L.forEach((u,i)=>{if(!ex2[i])cnt[u.rank]=(cnt[u.rank]||0)+1});
  L.forEach((u,i)=>{for(const x of (u.kw||[])){const m=/^Entourage: (.+)$/.exec(x);if(!m)continue;const j=L.findIndex((v,q)=>q!==i&&v.name.toLowerCase()===m[1].toLowerCase()&&!ex2[q]&&!(ex2.__e&&ex2.__e.has(q)));if(j>=0){(ex2.__e=ex2.__e||new Set()).add(j);cnt[L[j].rank]--}}});
  L.forEach((u,i)=>{for(const x of (u.kw||[])){const m=/^Associate: (.+)$/.exec(x);if(m&&L.some((v,q)=>q!==i&&v.name.toLowerCase()===m[1].toLowerCase()))cnt[u.rank]--}}); // Associate (FAQ): su Rango no cuenta si el ejército incluye la unidad indicada
  if(dets.length&&exc.length)nDet++;if(L.some(u=>(u.kw||[]).some(x=>/^Entourage/.test(x))))nEnt++;
  chk(fac+' #'+it+': errores Detachment = '+missing+' (motor '+det(r)+')',det(r)===missing);
  if(process.env.DBG&&missing===0&&rk(r,'Commander')!==((cnt.Commander||0)>2))console.log(fac,it,JSON.stringify(cnt),JSON.stringify(r.errors.filter(e=>/^Rango/.test(e))),L.map(u=>u.name+'/'+u.rank).join(';'));
  if(process.env.DBG&&(det(r)!==missing||(missing===0&&Object.keys(MAX).some(x=>rk(r,x)!==((cnt[x]||0)>MAX[x][1])))))console.log(fac,it,'missing',missing,'motor',det(r),JSON.stringify(cnt),JSON.stringify(r.errors.filter(e=>/^Rango|Detach/.test(e))),L.map(u=>u.name+'/'+u.rank+(dk(u).length?'[D:'+dk(u)+']':'')).join(';'));
  if(missing===0)for(const rkn in MAX)chk(fac+' #'+it+': máximo de '+rkn+' ('+(cnt[rkn]||0)+'/'+MAX[rkn][1]+')',rk(r,rkn)===((cnt[rkn]||0)>MAX[rkn][1]))}}
chk('cobertura ('+nArmies+' ejércitos, '+nDet+' con Detachment, '+nEnt+' con Entourage)',nArmies>=400&&nDet>=40&&nEnt>=40);
console.log('ORÁCULO 479 (Detachment/Entourage) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,15).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Detachment con icono de facción «Imperial unit icon»; Entourage con unidad de la misma carta (Backup sin requisito de Corps); mejoras que añaden Detachment)');
