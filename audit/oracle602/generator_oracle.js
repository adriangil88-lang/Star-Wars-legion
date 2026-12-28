// ORÁCULO 602: mejoras Generator «Barrage Generator» (106: arma a distancia con Fixed → agotar: +2 dados blancos y la reserva gana Suppressive) y «Overcharged Generator» (323: +1 dado negro e Impact 1). Solo con arma A DISTANCIA con Fixed (no melee, no arma sin Fixed), carta lista (no agotada), la respuesta «no» no cambia nada, la carta queda AGOTADA ('x', no gastada) y no se vuelve a preguntar. Suppressive da 1 ficha de Supresión extra al defensor tras un impacto a distancia; Impact 1 convierte 1 impacto en crítico contra Armor.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const fac=f=>({REPUBLIC:'Republic',REBEL:'Rebel',EMPIRE:'Empire',SEPARATIST:'Separatist'})[f];
const idx=(n,f)=>D.units.findIndex(u=>u.name===n&&u.faction===f&&u.img&&!u.dup_of);
function run(ai,di,wname,ups,ans,o){o=o||{};const S=E.newGame(D,[{faction:fac(D.units[ai].faction),units:[{id:ai}],hand:[]},{faction:fac(D.units[di].faction),units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);[a,b].forEach(i=>S.units[i].deployed=true);S.terrain=[];S.units[b].minis.forEach((m,i)=>{m.x=30+i*.003;m.y=30;m.ang=0});
 const f=x=>S.units[a].minis.forEach((m,i)=>{m.x=30+x+i*.003;m.y=30;m.ang=Math.PI});let lo=o.mel?0.2:2.5,hi=60;for(let it=0;it<60;it++){const x=(lo+hi)/2;f(x);const gp=Geo.gap(At.miniShape(D,S.units[a],0).shape,At.miniShape(D,S.units[b],0).shape);if(gp<(o.mel?0.001:3))lo=x;else hi=x}f(lo);
 S.units[b].cbonus=20;S.units[a].upgrades=ups;if(o.upx)S.units[a].upx=Object.assign({},o.upx);S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);if(!po.ok||!po.eligible.length)return{err:'pool '+po.reason};const W=At.weaponsOf(D,S.units[a]);const e=po.eligible[0];const wi=e.weapons.find(i=>W[i].n===wname);if(wi===undefined)return{err:'sin arma '+wname};
 const asked=new Set();S.atkAns=new Proxy({},{get:(t,k)=>{if(typeof k==='string'&&k.startsWith('upGen')){asked.add(k.replace(/\d+$/,''));return ans}return undefined}});
 const nd=Object.values(W[wi].dice).reduce((s,x)=>s+x,0)+(o.extra||0);let c=0;const rnd=()=>{c++;return c<=nd?0.1:(o.blk?0.01:0.99)};
 const r=At.resolve(D,S,rnd,a,b,[{mini:e.mini,weapon:wi}],{noAsk:true,autoWound:true});if(r.error)return{err:r.error};const rl=r.events.find(x=>x.t==='roll'),sm=r.events.find(x=>x.t==='atkSum'),ar=r.events.find(x=>x.t==='armor');
 return{cols:rl.col.slice().sort().join(','),supp:S.units[b].tokens.suppression,asked:[...asked].sort().join(''),upx:S.units[a].upx||{},crits:sm.crits,wounds:sm.wounds,imp:ar?ar.impact:null}}
const WL=idx('WLO-5 Speeder Tank','REBEL'),AT=idx('AT-ST','EMPIRE'),RT=idx('Rebel Troopers','REBEL'),CH=D.units.findIndex(u=>u.name==='Chewbacca'&&u.faction==='REBEL'&&u.type.trim()==='Ground Vehicle'&&u.img&&!u.dup_of);
const BG=D.upgrades.findIndex(x=>x.name==='Barrage Generator'),OG=D.upgrades.findIndex(x=>x.name==='Overcharged Generator');
const s=a=>a.slice().sort().join(',');
const AP='Anti-Personnel Lasers',HL='Heavy Laser Cannon';
if([WL,AT,RT,CH,BG,OG].some(x=>x<0))chk('datos '+[WL,AT,RT,CH,BG,OG],false);else{
 const T=(k,nm,x,exp)=>{tick(k);if(x.err){chk(nm+' '+x.err,false);return}for(const p in exp)chk(nm+' ['+p+'] esperado '+JSON.stringify(exp[p])+' motor '+JSON.stringify(x[p]),JSON.stringify(x[p])===JSON.stringify(exp[p]))};
 const base=['black','black','black','white','white'];
 T('B','Barrage «use», arma Fixed (Anti-Personnel Lasers 2B+3N) vs Rebel Troopers: +2 blancos, Suppressive (2 fichas de Supresión), carta agotada',run(WL,RT,AP,[BG],'use',{extra:2,blk:1}),{cols:s(base.concat(['white','white'])),supp:2,asked:'upGenB',upx:{'Barrage Generator':'x'}});
 T('B','Barrage «no»: sin cambio (1 ficha), carta lista',run(WL,RT,AP,[BG],'no',{blk:1}),{cols:s(base),supp:1,upx:{}});
 T('B','Barrage con arma SIN Fixed (Heavy Laser Cannon): no se ofrece, sin cambios',run(WL,RT,HL,[BG],'use',{blk:1}),{asked:'',supp:1});
 T('B','Barrage con carta ya agotada: no se ofrece ni añade dados',run(WL,RT,AP,[BG],'use',{upx:{'Barrage Generator':'x'},blk:1}),{asked:'',cols:s(base),supp:1});
 T('O','Overcharged «use» vs Rebel Troopers: +1 negro',run(WL,RT,AP,[OG],'use',{extra:1,blk:1}),{cols:s(base.concat(['black'])),asked:'upGenO',upx:{'Overcharged Generator':'x'},supp:1});
 T('O','Overcharged «no»: sin cambio',run(WL,RT,AP,[OG],'no',{blk:1}),{cols:s(base),upx:{}});
 T('O','Overcharged «use» vs AT-ST (Armor 5): 6 impactos, Armor cancela 5 con Impact 1: 1 crítico, 1 herida',run(WL,AT,AP,[OG],'use',{extra:1}),{crits:1,wounds:1,imp:1});
 T('O','sin Overcharged: 5 impactos, Armor 5 los cancela, 0 heridas',run(WL,AT,AP,[],'use'),{crits:0,wounds:0,imp:0});
 T('O','Overcharged con arma sin Fixed (Heavy Laser Cannon): no se ofrece',run(WL,RT,HL,[OG],'use'),{asked:''});
 T('X','Barrage + Overcharged «use»: +2 blancos +1 negro, Suppressive, ambas agotadas',run(WL,RT,AP,[BG,OG],'use',{extra:3,blk:1}),{cols:s(base.concat(['white','white','black'])),supp:2,asked:'upGenBupGenO',upx:{'Barrage Generator':'x','Overcharged Generator':'x'}});
 T('M','Overcharged con arma Fixed en MELEE (Chewbacca-AT-ST 88i Twin Light Blaster melee-3, Fixed: Front): no se ofrece (solo armas a distancia)',run(CH,RT,'88i Twin Light Blaster',[OG],'use',{mel:true}),{asked:''})}
chk('cobertura '+JSON.stringify(cnt),cnt.B===4&&cnt.O===5&&cnt.X===1&&cnt.M===1);
console.log('ORÁCULO 602 (Barrage / Overcharged Generator): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Impact acumulado con un arma que ya tiene Impact X (se suma?), Suppressive acumulado, Fixed arco frontal/trasero, Generator con arma Fixed en Arsenal, un solo uso por activación frente a por ataque, orden de las dos cartas');
