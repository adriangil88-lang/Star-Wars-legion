// ORÁCULO 742 (comportamiento de keywords de arma/defensa con casos reales): Djem So Mastery (Anakin 157), Spray (nº de miniaturas defensoras en LDV), Anti-Personnel X (solo contra Trooper, mejora exactamente X dados), Cumbersome (peor tras mover). Arnés de 732 (audit/oracle741/atkfn.js).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs');
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
eval(fs.readFileSync(R+'audit/oracle741/atkfn.js','utf8'));
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const MW=(k,n)=>['Blade','melee','red'+(n||4),k||''];
const base={defr:0.95,nosd:true,afac:'Empire',fac:'Rebel'};
// 1. Djem So Mastery (Anakin Skywalker, id 157): solo en melee y solo si la tirada contiene algún Blank
const dj=(w,a,o)=>atk(w,0,false,Object.assign({},base,{id:157,fac:'Republic',ax:40.5,atkr:a,wname:w[0]},o||{}));
const jb=dj(MW('',4),0.99),jh=dj(MW('',4),0);
tick('djem');chk('Djem So: tirada con blancos → el atacante sufre 1 herida (aWd '+jb.aWd+')',jb.aWd===1);
tick('djem');chk('Djem So: sin blancos (todo aciertos) → el atacante no sufre herida (aWd '+jh.aWd+')',jh.aWd===0);
const jr=dj(RW('',4),0.99,{ax:30,wname:'Missile Pods'});
tick('djem');chk('Djem So: no se aplica contra ataque a distancia (aWd '+jr.aWd+')',jr.aWd===0);
const jn=atk(MW('',4),0,false,Object.assign({},base,{id:47,ax:40.5,atkr:0.99,wname:'Blade'}));
tick('djem');chk('Sin Djem So (Rebel Troopers) un ataque con blancos no hiere al atacante (aWd '+jn.aWd+')',jn.aWd===0);
// 2. Spray: dados = base × miniaturas defensoras en LDV
const sp=(k,hook)=>atk(RW(k,2),0,false,Object.assign({},base,{id:47,atkr:0,nA:99,hook}));
const nmin=D.units[47].minis||4;
const s0=sp(''),s1=sp('Spray'),s2=sp('Spray',(S)=>{S.units[S.players[1].units[0]].minis[0].dead=true}),s3=sp('Spray',(S)=>{const m=S.units[S.players[1].units[0]].minis;m[0].dead=true;m[1].dead=true});
tick('spray');chk('sin Spray: 2 dados ('+s0.roll+')',s0.roll===2);
tick('spray');chk('Spray con 4 miniaturas defensoras: 8 dados ('+s1.roll+')',s1.roll===8);
tick('spray');chk('Spray con 3 miniaturas vivas: 6 dados ('+s2.roll+')',s2.roll===6);
tick('spray');chk('Spray con 2 miniaturas vivas: 4 dados ('+s3.roll+')',s3.roll===4);
const s4=sp('Spray',(S)=>{S.terrain=[{id:'W',poly:[[36,28],[38,28],[38,31.8],[36,31.8]],h:3,type:'solid',mv:'block',cover:'heavy'}]});
tick('spray');chk('Spray con 4 miniaturas vivas pero 1 sin LDV (muro): solo cuentan las que se ven → 6 dados ('+s4.roll+')',s4.roll===6);
// 3. Anti-Personnel X: solo contra Trooper; mejora (de color de dado) exactamente X dados. Con 6 dados blancos y tirada 0.35: blanco falla, negro acierta → cada dado mejorado = +1 acierto
const WH=(k)=>['Missile Pods','2-4','white6','Fixed: Front'+(k?', '+k:'')];
const ap=(k,id,fac)=>atk(WH(k),0,false,Object.assign({},base,{id,fac,atkr:0.35,nA:6}));
const h=r=>r.hits+r.crits;
const a0=ap('',47,'Rebel'),a1=ap('Anti-Personnel 1',47,'Rebel'),a2=ap('Anti-Personnel 2',47,'Rebel'),av=ap('Anti-Personnel 2',83,'Empire'),av0=ap('',83,'Empire');
tick('ap');chk('sin Anti-Personnel: 0 aciertos ('+h(a0)+')',h(a0)===0);
tick('ap');chk('Anti-Personnel 1 vs Trooper: +1 acierto ('+h(a1)+')',h(a1)===1);
tick('ap');chk('Anti-Personnel 2 vs Trooper: +2 aciertos ('+h(a2)+')',h(a2)===2);
tick('ap');chk('Anti-Personnel 2 contra un Vehicle (AT-ST) no hace nada ('+h(av)+' = '+h(av0)+')',h(av)===h(av0));
// 4. Cumbersome: con dados rojos y tirada 0.6 (rojo acierta, negro falla) → empeorar = 0 aciertos; solo si la unidad se movió
const cu=(moved)=>atk(RW('Cumbersome',6),0,false,Object.assign({},base,{id:47,atkr:0.6,nA:6,moved:moved,fm:true}));
const c0=cu(false),c1=cu(true),c2=atk(RW('',6),0,false,Object.assign({},base,{id:47,atkr:0.6,nA:6,moved:true,fm:true}));
tick('cumb');chk('Cumbersome sin mover: 6 aciertos ('+h(c0)+')',h(c0)===6);
tick('cumb');chk('Cumbersome tras mover: cada dado empeora (rojo→negro): 0 aciertos ('+h(c1)+')',h(c1)===0);
tick('cumb');chk('sin Cumbersome moverse no empeora ('+h(c2)+')',h(c2)===6);
chk('cobertura '+JSON.stringify(cnt),cnt.djem===4&&cnt.spray===5&&cnt.ap===4&&cnt.cumb===3);
console.log('ORÁCULO 742 (keywords con comportamiento): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
