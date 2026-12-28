// ORÁCULO 715 (Focused on the Kill: umbral wt=999 + focusWt, focusEnd, focusLock; Wrecker/Omega; wt propio)
const J='/home/claude/star-wars-legion/js/';global.window=global;
const At=require(J+'attack.js'),CC=require(J+'cardcmd.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const D={units:[{name:'IG-88',w:1,type:'Trooper'},{name:'Bad Batch',w:2,type:'Trooper'},{name:'Foe',w:1,type:'Trooper'}],upgrades:[{name:'Wrecker',txt:''},{name:'Omega',txt:''},{name:'Tough',txt:'This miniature has Tough 1'}],commands:[{name:'Focused on the Kill'},{name:'Other'}]};
const mk=(def,spec,ups)=>({def,owner:0,upgrades:ups||[],tokens:{},upx:{},minis:spec.map((s,i)=>Object.assign({x:i*3,y:0,ang:0,wounds:0,dead:false},s))});
const T=(nm,got,exp)=>{tick('Q');chk(nm+': '+JSON.stringify(got)+' != '+JSON.stringify(exp),JSON.stringify(got)===JSON.stringify(exp))};
const opts=U=>At.woundOptions(D,U).slice().sort((a,b)=>a-b).join(',');
// Wrecker / Omega
T('Wrecker vivo: Omega no puede recibir Heridas',opts(mk(1,[{},{up:0},{up:1,cp:true}],[0,1])),'1');
T('Sin Wrecker: Omega sí',opts(mk(1,[{},{},{up:1,cp:true}],[1])),'1,2');
T('Wrecker muerto: Omega vuelve a poder',opts(mk(1,[{},{up:0,dead:true},{up:1,cp:true}],[0,1])),'0,2');
T('Counterpart no Omega con Wrecker: sí puede',opts(mk(1,[{},{up:0},{cp:true}],[0])),'1,2');
T('Wrecker sin miniatura en campo (no hay up:0): Omega puede',opts(mk(1,[{},{up:1,cp:true}],[1,0])),'0,1');T('Wrecker vivo con Omega y líder: solo el líder',opts(mk(1,[{},{up:0,wounds:1},{up:1,cp:true}],[0,1])),'1');
// wt propio
{const U=mk(0,[{},{wt:3},{}]);const ev=[];At.woundUnit(D,U,2,ev,'u',null,'');T('Mini con wt=3 (Counterpart de carta): 2 heridas no la matan si es la elegida',[At.wThr(D,U,1),U.minis[1].dead],[3,false]);T('wt propio sobre w de la unidad',At.wThr(D,mk(0,[{},{}]),1),1)}
// Focused on the Kill: IG-88 con wt=999
{const U=mk(0,[{wt:999}]);const ev=[];At.woundUnit(D,U,5,ev,'u',null,'');T('Líder con wt 999: acumula 5 heridas sin morir',[U.minis[0].dead,U.minis[0].wounds,U.defeated],[false,5,undefined])}
T('focusEnd exportada',typeof CC.focusEnd,'function');
for(const [w,exp] of [[4,false],[5,true],[7,true]]){const U=mk(0,[{wt:999,wounds:w},{wt:999,dead:true,wounds:9}]);U.focusWt=5;const S={units:{a:U},players:[{perm:[0]}]};const ev=[];CC.focusEnd(D,S,ev);T('focusEnd con '+w+' heridas y umbral 5',[!!U.defeated,U.minis[0].dead],[exp,exp])}
{const U=mk(0,[{wt:999,wounds:9}]);const S={units:{a:U},players:[{perm:[0]}]};CC.focusEnd(D,S,[]);T('Sin focusWt no se derrota',!!U.defeated,false)}
{const U=mk(0,[{wt:999,wounds:9}]);U.focusWt=5;U.defeated=true;U.order=3;const S={units:{a:U},players:[{perm:[0]}]};CC.focusEnd(D,S,[]);T('Ya derrotada: no se toca',U.order,3)}
{const U=mk(0,[{wt:999,wounds:3},{wt:999,wounds:3}]);U.focusWt=5;const S={units:{a:U},players:[{perm:[0]}]};CC.focusEnd(D,S,[]);T('Suma de heridas de minis vivas (6≥5)',!!U.defeated,true)}
{const U=mk(0,[{wt:999,wounds:3},{wt:999,wounds:3,dead:true}]);U.focusWt=5;const S={units:{a:U},players:[{perm:[0]}]};CC.focusEnd(D,S,[]);T('Heridas de minis muertas no cuentan (3<5)',!!U.defeated,false)}
const FL=(bounty,fw,perm,unit)=>{const A=mk(0,[{}]);if(fw)A.focusWt=fw;const B=mk(2,[{}]);B.tokens.bounty=bounty;const S={units:{a:A,b:B},players:[{perm:perm}]};return CC.focusLock(D,S,'a','b')};
T('focusLock con Bounty, focusWt y carta permanente',FL(1,5,[0]),true);
T('focusLock sin Bounty',FL(0,5,[0]),false);
T('focusLock sin focusWt',FL(1,0,[0]),false);
T('focusLock sin la carta permanente',FL(1,5,[1]),false);
T('focusLock sin perm',FL(1,5,[]),false);
chk('cobertura '+JSON.stringify(cnt),cnt.Q===22);
console.log('ORÁCULO 715 (Wrecker/Omega, wt propio, Focused on the Kill): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: focusEnd en Fase Final real');
