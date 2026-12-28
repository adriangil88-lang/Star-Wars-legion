// ORÁCULO 604: Death From Above (FAQ/Reglas): el defensor no puede usar Cobertura para cancelar impactos si el líder de la unidad atacante solapa una pieza de terreno que NO sea de área de mayor altura que cualquier terreno que solape el líder defensor. Atacante Geonosian Warriors (Sonic Blasters, 2 dados), control Stormtroopers/Rebel Troopers sin la palabra clave, defensor con 1 Humo (Cobertura ligera). Solo cuentan líder (mini 0) y piezas no de área; h 0 no es mayor que nada.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const sq=(x,y,r)=>[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]];
// ter: lista de {who:'a0'|'a1'|'d0'|'d1',h,type}; la pieza cubre solo la miniatura indicada
function run(ai,di,wname,ter){const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30;m.y=30+i*3;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x;m.y=30+i*3;m.ang=Math.PI});let lo=2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<3)lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[b].noSurgeDef=true;S.units[a].tokens.aim=0;S.smoke=[];const bm=S.units[b].minis[0];S.smoke.push({x:bm.x,y:bm.y,r:3});
 ter.forEach((t,k)=>{const m=S.units[t.who[0]==='a'?a:b].minis[+t.who[1]];S.terrain.push({id:'t'+k,poly:sq(m.x,m.y,0.3),h:t.h,type:t.type||'scatter',mv:'open',cover:'none'})});
 S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(process.env.DBG)console.log(JSON.stringify(po.eligible),po.ok,po.reason);if(!po.ok)return{err:po.reason};const W=At.weaponsOf(D,S.units[a]);const ch=[];let na=0;po.eligible.forEach(e=>{const wi=e.weapons.find(i=>W[i].n===wname);if(wi!==undefined&&!ch.length){ch.push({mini:e.mini,weapon:wi});na+=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)}});if(!ch.length)return{err:'sin arma '+wname};
 let c=0;const rnd=()=>{c++;return c<=na?0.1:c<=2*na?0.01:0.99};
 const r=At.resolve(D,S,rnd,a,b,ch,{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const sm=r.events.find(e=>e.t==='atkSum');
 return{hits:sm.hits,cov:(r.events.find(e=>e.t==='cover')||{}).cover,dfx:r.events.some(e=>e.t==='upfx'&&e.up==='Death From Above'),na}}
const GW=D.units.findIndex(u=>u.name==='Geonosian Warriors'&&u.faction==='SEPARATIST'&&u.img&&!u.dup_of&&(u.kw||[]).includes('Death From Above')),SL=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.faction==='EMPIRE'&&u.img&&!u.dup_of),RT=47;
if(GW<0||SL<0)chk('datos',false);else{
 const SB='Sonic Blasters',EB='E-11 Blaster Rifle';
 const cases=[
  ['control: DFA sin terreno: Cobertura ligera (dado 0.01 = bloqueo) cancela el impacto',GW,SB,[],'light',0],
  ['DFA líder en terreno h3, defensor sin terreno: sin Cobertura, 2 impactos',GW,SB,[{who:'a0',h:3}],'none',2],
  ['DFA líder en h3, defensor líder en h3: no es mayor, Cobertura se mantiene',GW,SB,[{who:'a0',h:3},{who:'d0',h:3}],'light',0],
  ['DFA líder en h3, defensor líder en h1: mayor, sin Cobertura',GW,SB,[{who:'a0',h:3},{who:'d0',h:1}],'none',2],
  ['DFA líder en h1, defensor líder en h3: Cobertura se mantiene',GW,SB,[{who:'a0',h:1},{who:'d0',h:3}],'light',0],
  ['DFA líder en pieza de ÁREA h3: no cuenta, Cobertura se mantiene',GW,SB,[{who:'a0',h:3,type:'area'}],'light',0],
  ['DFA líder en pieza h0: no es mayor que nada, Cobertura se mantiene',GW,SB,[{who:'a0',h:0}],'light',0],
  ['DFA, solo una miniatura NO líder en h3: Cobertura se mantiene',GW,SB,[{who:'a1',h:3}],'light',0],
  ['DFA líder h3, defensor: solo mini NO líder en h5: el líder defensor no solapa nada → sin Cobertura',GW,SB,[{who:'a0',h:3},{who:'d1',h:5}],'none',2],
  ['DFA líder h3, defensor líder en pieza de ÁREA h5: el área no cuenta → sin Cobertura',GW,SB,[{who:'a0',h:3},{who:'d0',h:5,type:'area'}],'none',2],
  ['sin DFA (Stormtroopers) en h3 vs defensor sin terreno: Cobertura se mantiene',SL,EB,[{who:'a0',h:3}],'light',0]];
 for(const[nm,ai,w,ter,ecov,ehits] of cases){const di=ai===SL?RT:SL;const x=run(ai,di,w,ter);tick('D');if(x.err){chk(nm+' '+x.err,false);continue}
  chk(nm+': cobertura '+ecov+' (motor '+x.cov+'), impactos '+ehits+' (motor '+x.hits+')',x.cov===ecov&&x.hits===ehits)}}
chk('cobertura '+JSON.stringify(cnt),cnt.D===11);
console.log('ORÁCULO 604 (Death From Above): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Death From Above con Cobertura pesada, atacante que NO es Trooper, defensor líder reemplazado (el líder es siempre la mini 0 viva), terreno con h en segmentos de Range Tool, DFA concedida por mejoras/cartas');
