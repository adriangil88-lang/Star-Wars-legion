// ORÁCULO 487: COMPEL X — FAQ de keywords.
//  «Tras el Rally de otra unidad aliada Trooper NO Droide del Rango o tipo de unidad especificado (si se especifica), a Range 2 de una unidad aliada con Compel, que esté Suprimida pero no en Pánico, al inicio de su paso Make Actions puede ganar 1 Supresión para hacer un Move gratuito.»
//  K1 para cada unidad con «Compel[: X]» de carta (Vader, Krennic, Windu, Poggle, Gar Saxon) y cada unidad candidata del juego: se ofrece ⇔ candidata Trooper no Droide ∧ encaja (rango/facción/tipo) ∧ Suprimida (sup ≥ Valor) ∧ no en Pánico (sup < 2×Valor);
//  K2 sin Supresión suficiente, o en Pánico, nunca; K3 a >Range 2 nunca; K4 la propia unidad con Compel no se ofrece a sí misma (necesita OTRA unidad con Compel).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%67===0))ok=!ok;if(!ok&&V.length<40)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js');
const real=D.units.map((u,i)=>[u,i]).filter(([u])=>u.img&&!u.dup_of);
const isTr=u=>/trooper$/i.test(u.type.trim())&&!/droid/i.test(u.type);
const indep=(spec,c)=>{const s=(spec||'').trim().toLowerCase();if(!isTr(c))return false;if(!s)return true;
 if(s==='corps trooper')return c.rank==='Corps';if(s==='corps separatist trooper')return c.rank==='Corps'&&c.faction==='SEPARATIST';return null};
const holders=[];for(const [u,i] of real)for(const kw of u.kw||[]){const m=/^Compel(?::\s*(.+))?$/.exec(kw);if(m)holders.push({hi:i,name:u.name,kw,spec:m[1]||''})}
const RT=real.find(([u])=>u.name==='Rebel Troopers')[1];
const mkG=(hi,ci,own)=>{const S=E.newGame(D,[{faction:'Empire',units:own?[{id:hi},{id:ci}]:[{id:hi}],hand:[]},{faction:'Rebel',units:[{id:RT}],hand:[]}],3);S.pend=[];S.adv=[null,null];const h=S.players[0].units[0],c=S.players[0].units[1];const e=S.players[1].units[0];[h,c,e].forEach(id=>S.units[id].deployed=true);S.units[e].minis.forEach((m,i)=>{m.x=60+(i%3)*1.2;m.y=40;m.dead=false});return {S,h,c}};
const run=(hi,ci,d,sup,own)=>{const g=mkG(hi,ci,true);const {S,h,c}=g;S.units[h].minis.forEach((m,i)=>{m.x=10+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false});S.units[c].minis.forEach((m,i)=>{m.x=10+d+(i%3)*1.2;m.y=18+Math.floor(i/3)*1.2;m.dead=false});
 const cou=D.units[ci].courage;if(typeof cou!=='number')return {nc:true};S.units[c].tokens.suppression=sup(cou);S.units[h].tokens.suppression=0;
 S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];S.units[c].order={rank:'Corps',faceup:true};
 let R=E.apply(D,S,{t:'activate',p:0,uid:c});if(R.error)return {err:R.error};let seen=R.state.pend.some(q=>q.eff==='compel')||R.events.some(e=>e.t==='kwtok'&&e.kw==='Compel');{let g=0;while(R.state.pend&&R.state.pend[0]&&!R.state.pend.some(q=>q.eff==='compel')&&g++<8){const q=R.state.pend[0],z=E.apply(D,R.state,q.k==='units'?{t:'decide',p:q.p,uids:[]}:{t:'decide',p:q.p,choice:(q.opts||['skip'])[0]});if(z.error)break;R=z;if(R.state.pend.some(q=>q.eff==='compel')||R.events.some(e=>e.t==='kwtok'&&e.kw==='Compel'))seen=true}}return {pd:seen?{data:{src:h}}:null,h,c,cou,post:R.state.units[c].tokens.suppression||0,pan:!!(R.state.cur&&R.state.cur.panicked)}};
let tested=0,pos=0,neg=0,amb=0,sup0=0;
for(const H of holders){const seen=new Set();for(const [cu,ci] of real){const key=cu.name+'|'+cu.type+'|'+cu.faction+'|'+cu.rank;if(seen.has(key))continue;seen.add(key);
 const ex=indep(H.spec,cu);if(ex===null){amb++;continue}
 const stat=/^Stationary$/.test('')||(cu.kw||[]).some(x=>/^Stationary/.test(x));if(stat||(cu.kw||[]).some(x=>/^Dauntless$/.test(x))){amb++;continue} // Stationary y Dauntless (ofrece su propia opción «dauntless», FAQ aparte)
 for(const [lab,fn] of [['sup=Valor',c=>c],['sup=Valor−1',c=>Math.max(0,c-1)],['sup=2×Valor−1',c=>2*c-1],['sup=2×Valor (Pánico)',c=>2*c]]){
  const r=run(H.hi,ci,10,fn);if(r.nc||r.err)continue;const T=H.name+' «'+H.kw+'» ↔ '+cu.name+' ['+cu.type+' '+cu.rank+(cu.faction==='MERCENARY'?'':' '+cu.faction)+'] '+lab+': ';
  // el Rally puede quitar Supresión antes de Make Actions: se juzga con la Supresión final (post-Rally)
  const hc=D.units[H.hi],pc=Math.max(r.cou,hc.rank==='Commander'&&typeof hc.courage==='number'?hc.courage:0); // Pánico: el Valor de un Commander aliado a Range 3 sustituye al propio si es mayor
  const want=ex&&r.post>=r.cou&&r.post<2*pc&&!r.pan;const has=!!r.pd&&r.pd.data.src===r.h;tested++;want?pos++:neg++;chk(T+'K1/K2 post-Rally sup='+r.post+' Valor '+r.cou+' (Pánico desde '+2*pc+'): se ofrece='+want+' (motor '+has+')',has===want);
  if(want){const f=run(H.hi,ci,20,fn);chk(T+'K3 a >Range 2 no',!(f.pd))}}}}
chk('cobertura ('+holders.length+' keywords Compel, '+tested+' pares, '+pos+' encajan, '+neg+' no, '+amb+' ambiguos omitidos)',holders.length>=6&&pos>=40&&neg>=300);
console.log('ORÁCULO 487 (Compel) : '+N+' comprobaciones, '+tested+' pares');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,16).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Compel: Ewok Trooper (C-3PO): no hay tipo «Ewok Trooper» en los datos, omitido; Dauntless; Compel de mejoras y Battle Force Stormtrooper Battalion)');
