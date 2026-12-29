// ORÁCULO 741 (comportamiento de Weak Point X: arco Rear/Sides/Front, Impact X sumado, solo con Armor). Arnés de 732 (función atk).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs');
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
eval(fs.readFileSync(R+'audit/oracle741/atkfn.js','utf8'));
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
// El atacante está en x=30 y el defensor en x=42. tang=0: el defensor mira hacia +x (de espaldas al atacante → el atacante ve su Rear); tang=π: de frente al atacante; ±π/2: de lado.
const run=(id,fac,tang,kw,w)=>atk(w||RW('',6),'',false,{id,fac,afac:fac==='Empire'?'Rebel':'Empire',tang,atkr:0,defr:0.95,nosd:true,dkw:kw,hook:(S)=>{S.units[S.players[1].units[0]].cbonus=9}});
const ATST=83,TX=67,SABER=145;
// AT-ST: Weak Point 1: Rear
const front=run(ATST,'Empire',Math.PI),rear=run(ATST,'Empire',0),side=run(ATST,'Empire',Math.PI/2);
tick('arco');chk('AT-ST atacado de frente: Weak Point no suma (impact '+front.imp+')',front.imp===0);
tick('arco');chk('AT-ST atacado por la espalda: Weak Point 1 suma Impact 1 (impact '+rear.imp+')',rear.imp===1);
tick('arco');chk('AT-ST atacado de lado: sin bonus (Weak Point solo Rear) (impact '+side.imp+')',side.imp===0);
// TX-225: Weak Point 1: Sides
const txS=run(TX,'Empire',Math.PI/2),txF=run(TX,'Empire',Math.PI),txR=run(TX,'Empire',0);
tick('arco');chk('TX-225 de lado suma 1',txS.imp===1);tick('arco');chk('TX-225 de frente no suma',txF.imp===0);tick('arco');chk('TX-225 por la espalda no suma (solo Sides)',txR.imp===0);
// Saber-Class: Weak Point 1: Rear, Sides
const sbF=run(SABER,'Republic',Math.PI),sbR=run(SABER,'Republic',0),sbS=run(SABER,'Republic',Math.PI/2);
tick('arco');chk('Saber de frente 0',sbF.imp===0);tick('arco');chk('Saber por la espalda 1',sbR.imp===1);tick('arco');chk('Saber de lado 1',sbS.imp===1);
// Weak Point 2 (A-A5 Speeder Truck id 15): Impact +2 por la espalda; se acumula con Impact del arma
const aaR=run(15,'Rebel',0),aaF=run(15,'Rebel',Math.PI);
tick('x');chk('A-A5 Weak Point 2 por la espalda: impact 2 (impact '+aaR.imp+')',aaR.imp===2);tick('x');chk('A-A5 de frente: 0',aaF.imp===0);
const aaRi=run(15,'Rebel',0,undefined,RW('Impact 1',6));
tick('x');chk('Impact 1 del arma + Weak Point 2 = 3 (impact '+aaRi.imp+')',aaRi.imp===3);
const frI=run(ATST,'Empire',Math.PI,undefined,RW('Impact 1',6));
tick('x');chk('Impact 1 del arma sin Weak Point (de frente) = 1',frI.imp===1);
// el bonus no excede los impactos disponibles
const few=run(15,'Rebel',0,undefined,RW('',1));
tick('tope');chk('con 1 solo acierto el Impact total es ≤1 (impact '+few.imp+')',few.imp<=1);
// sin Armor no hay Weak Point (la unidad pierde la armadura por kw temporal ignorada): ataque a un Trooper sin Armor
const NO=atk(RW('',6),0,false,{id:1,fac:'Rebel',afac:'Empire',tang:Math.PI,atkr:0,defr:0.95,nosd:true,dkw:['Weak Point 1: Rear'],hook:(S)=>{S.units[S.players[1].units[0]].cbonus=9}});
tick('tope');chk('sin Armor no hay fase de Armor ni Impact (cut '+NO.cut+')',NO.cut===undefined);
const mqR=run(71,'Empire',0),mqF=run(71,'Empire',Math.PI),mqS=run(71,'Empire',Math.PI/2);
tick('marq');chk('Major Marquand («Weak Point: Rear 1», formato invertido) por la espalda suma 1',mqR.imp===1);tick('marq');chk('Marquand de frente 0',mqF.imp===0);tick('marq');chk('Marquand de lado 0',mqS.imp===0);
chk('cobertura '+JSON.stringify(cnt),cnt.arco===9&&cnt.x===4&&cnt.tope===2&&cnt.marq===3);
console.log('ORÁCULO 741 (Weak Point): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
