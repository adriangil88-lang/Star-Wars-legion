// ORÁCULO 734 (código muerto): comprobaciones `a.t==='X'` dentro de un `case` del reductor que nunca puede tener a.t==='X'.
const fs=require('fs');const R='/home/claude/star-wars-legion/js/';
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const src=fs.readFileSync(R+'state.js','utf8');
// reductor: desde "switch(a.t)" principal; cada case de nivel 1 marcado por /^ case '...'/ al inicio de línea con 1 espacio
const lines=src.split('\n');const blocks=[];let cur=null;
lines.forEach((l,i)=>{const m=/^ (case '[A-Za-z]+':(?:case '[A-Za-z]+':)*)/.exec(l);if(m){cur={labels:[...m[1].matchAll(/'([A-Za-z]+)'/g)].map(x=>x[1]),start:i+1,end:i+1};blocks.push(cur)}else if(cur&&/^ default:|^ \}/.test(l)){cur.end=i;cur=null}else if(cur)cur.end=i+1});
let tested=0;const found=[];
for(const b of blocks){for(let i=b.start-1;i<b.end;i++){const body=i===b.start-1?lines[i].replace(/^ (case '[A-Za-z]+':)+/,''):lines[i];
 for(const m of body.matchAll(/a\.t==='([A-Za-z]+)'/g)){tested++;if(!b.labels.includes(m[1]))found.push({k:b.labels.join('|')+'>'+m[1],txt:`state.js:${i+1} dentro de case ${b.labels.join('|')} menciona a.t==='${m[1]}' (inalcanzable)`})}}}
// Equivalentes documentados: (1) Withdraw+ataque/standby en endActivation es duplicado de doAction (que sí lo aplica); (2) smoke: excepción de card m: nunca aplica y sin efecto (con 0 acciones se rechaza igual)
const EQ={'endActivation>attack':/no puede combinar Withdraw con ataque o Standby/,'endActivation>standby':/no puede combinar Withdraw/,'smoke>card':/sin acciones/};
for(const f of found){const eq=EQ[f.k];if(eq){chk('equivalente documentado '+f.k+': la regla vive también en doAction',(src.match(/no puede combinar Withdraw con ataque o Standby/g)||[]).length>=2||f.k==='smoke>card')}else chk(f.txt,false)}
chk('se analizaron bloques '+blocks.length+' y comprobaciones '+tested,blocks.length>10&&tested>0);
// --- Parte 2: flags escritos y nunca leídos (specops.js): Brash Tactics «Each Ordered unit may make a speed 3 move. If they do, they gain an observation token.»
{const SO=require(R+'specops.js');const mkS=()=>{const u={id:'a',owner:0,x:10,y:10,done:[],dead:false,sb:false,name:'t',ckw:{}};return{units:{a:u},terrain:[],tokens:[[],[]],cards:[[],[]],players:[{},{}]}};
 const mv=(o,dash,dist)=>{const S=mkS();const u=S.units.a;Object.assign(u,o);const r=SO.move(S,'a',10+(dist===undefined?SO.moveLen(3)*0.9:dist),10,1,dash);return{r,u}};
 const t1=mv({spd3:true,obsOnMove:true});chk('Brash Tactics: Move a velocidad 3 con la carta → +1 Observación '+JSON.stringify(t1.r).slice(0,80)+' obs='+t1.u.obs,!t1.r.error&&t1.u.obs===1);
 const t2=mv({spd3:true,obsOnMove:true},true,SO.moveLen(1)*0.5);chk('Brash Tactics: un Dash no da Observación (no es move action)',!t2.r.error&&!t2.u.obs);
 const t3=mv({},false,SO.moveLen(1)*0.5);chk('Sin la carta un Move no da Observación',!t3.r.error&&!t3.u.obs);
 const t4=mv({spd3:true,obsOnMove:true});chk('La ficha se gana una sola vez (obsOnMove se consume)',t4.u.obsOnMove===false);
 const t6=mv({spd3:false,obsOnMove:true},false,SO.moveLen(1)*0.5);chk('Move a velocidad normal (p. ej. Call the Hunt, spd3 apagado) con obsOnMove pendiente → sin Observación',!t6.r.error&&!t6.u.obs);
 const t5=mv({spd3:true});chk('Velocidad 3 sin Brash Tactics (They\'re in the TREES) → sin Observación',!t5.r.error&&!t5.u.obs);
}

console.log('ORÁCULO 734 (código muerto en el reductor): '+nchk+' comprobaciones {"bloques":'+blocks.length+',"cond":'+tested+'}');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x));
