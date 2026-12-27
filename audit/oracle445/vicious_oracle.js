// ORÁCULO 445: VICIOUS X (FAQ): «por cada ficha de Supresión del defensor puede mejorar X dados de ataque de esa Reserva»; regla p.33: «un dado no puede mejorarse más de una vez por el mismo efecto».
//  Comparo la reserva base (sin Vicious) con la de Vicious (mismos atacantes, evento 'roll'.col): R1 ningún dado se mejora más de 1 paso; R2 nº de dados mejorados = min(dados mejorables (no rojos), X*S);
//  R3 se mejoran antes los blancos que los negros (los que más ganan); R4 sin Supresión no cambia ningún color; R5 el nº de dados no cambia.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%53===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(!f||String(u.faction).toUpperCase()===f.toUpperCase()));
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const ATT=[['Rebel Troopers','Rebel'],['Lando Calrissian','Rebel'],['Stormtroopers','Empire'],['Han Solo','Rebel'],['Wookiee Warriors','Rebel'],['Rebel Commandos','Rebel']].filter(a=>ui(a[0],a[1])>=0);
const rank={white:0,black:1,red:2};let tested=0,upg=0;
const run=(att,kw,sup,sd)=>{const S=E.newGame(D,[{faction:att[1]==='Empire'?'Empire':'Rebel',units:[{id:ui(att[0],att[1])}],hand:[]},{faction:att[1]==='Empire'?'Rebel':'Empire',units:[{id:ui(att[1]==='Empire'?'Rebel Troopers':'Stormtroopers',att[1]==='Empire'?'Rebel':'Empire')}],hand:[]}],sd*43,{mission:true});const x=S.players[0].units[0],y=S.players[1].units[0];const X=S.units[x],Y=S.units[y];
 X.deployed=true;X.minis.forEach((m,i)=>{m.x=20+i*.3;m.y=18;m.dead=false});Y.deployed=true;Y.minis.forEach((m,i)=>{m.x=26+i*.3;m.y=18;m.dead=false});Y.tokens.suppression=sup;if(kw)X.kwAdd=[kw];
 const po=At.poolOptions(D,S,x,y);if(!po.ok||po.melee)return null;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 S.atkAns={};At.ASK.seq=0;let r;try{r=At.resolve(D,S,rndf(sd*19+11),x,y,ch,{autoWound:true,noAsk:true})}catch(e){return null}if(!r||r.error)return null;
 const ro=(r.events||[]).find(e=>e.t==='roll');return ro&&ro.col?ro.col.slice():null};
for(const att of ATT)for(let sd=1;sd<=6;sd++)for(const sup of [0,1,2,3])for(const X of [1,2]){
 const b=run(att,null,sup,sd),a=run(att,'Vicious '+X,sup,sd);if(!b||!a)continue;tested++;const T=att[0]+' Vicious '+X+' sup'+sup+' s'+sd;
 chk(T+': mismo nº de dados ('+a.length+'/'+b.length+')',a.length===b.length);if(a.length!==b.length)continue;
 // ordenados por color base: comparar multiconjuntos
 const bs=b.slice().sort((p,q)=>rank[p]-rank[q]),as=a.slice().sort((p,q)=>rank[p]-rank[q]);
 const cand=b.filter(c=>c!=='red').length;const n=Math.min(cand,X*sup);
 // esperado: mejorar n dados: primero blancos (→negro), luego negros (→rojo)
 const ex=bs.slice();let left=n;for(let i=0;i<ex.length&&left>0;i++)if(ex[i]==='white'){ex[i]='black';left--}for(let i=0;i<ex.length&&left>0;i++)if(ex[i]==='black'&&bs[i]==='black'){ex[i]='red';left--}
 ex.sort((p,q)=>rank[p]-rank[q]);
 chk(T+': colores '+as.join(',')+' == esperado '+ex.join(','),JSON.stringify(as)===JSON.stringify(ex));
 const steps=as.reduce((s,c)=>s+rank[c],0)-bs.reduce((s,c)=>s+rank[c],0);chk(T+': pasos de mejora '+steps+' ≤ '+n+' (cada dado ≤1 vez)',steps<=n&&steps>=0);if(steps>0)upg++;
 if(sup===0)chk(T+': sin Supresión no cambia',JSON.stringify(as)===JSON.stringify(bs))}
chk('cobertura ('+tested+' casos, '+upg+' con mejora)',tested>=80&&upg>=30);
console.log('ORÁCULO 445 (Vicious X) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (colores de dados de reservas mixtas multi-arma no probados; Vicious por token vs por efecto: se interpreta como UN efecto (un dado una sola mejora); la elección «puede» de la mejora la hace el motor siempre)');
