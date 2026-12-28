// ORÁCULO 714 (asignación de heridas por miniatura: woundOptions/woundUnit/replaceLeader, Yoda, Waxer, Counterpart, Tough)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const D={units:[{name:'U1',w:1,type:'Trooper'},{name:'U2',w:2,type:'Trooper'},{name:'U3',w:3,type:'Trooper'}],upgrades:[{name:'Yoda',txt:'Force'},{name:'Waxer',txt:''},{name:'Tough',txt:'This miniature has Tough 1'},{name:'Omega',txt:''},{name:'Wrecker',txt:''}]};
const mk=(def,spec,ups)=>({def,upgrades:ups||[],tokens:{},upx:{},minis:spec.map((s,i)=>Object.assign({x:i*3,y:0,ang:0,wounds:0,dead:false},s))});
const opts=U=>At.woundOptions(D,U).slice().sort((a,b)=>a-b).join(',');
const W=(U,n,ans)=>{const ev=[];const ask=ans?((k,L)=>{const v=ans.shift();return L.includes(String(v))?String(v):L[0]}):null;const r=At.woundUnit(D,U,n,ev,'u',ask,'');return{r,ev,dead:U.minis.map(m=>m.dead?1:0).join(''),wd:U.minis.map(m=>m.wounds||0).join(''),lead:U.minis[0].x}};
const T=(nm,got,exp)=>{tick('Q');chk(nm+': '+JSON.stringify(got)+' != '+JSON.stringify(exp),JSON.stringify(got)===JSON.stringify(exp))};
// --- woundOptions: miniaturas candidatas
T('4 minis sin heridas: no líder',opts(mk(0,[{},{},{},{}])),'1,2,3');
T('Una con 1 herida: solo esa',opts(mk(1,[{},{},{wounds:1},{}])),'2');
T('Empate de heridas: ambas',opts(mk(1,[{},{wounds:1},{wounds:1},{}])),'1,2');
T('Líder con más heridas no cuenta: otro',opts(mk(2,[{wounds:2},{wounds:1},{}])),'1');
T('Solo queda el líder: líder',opts(mk(0,[{},{dead:true},{dead:true}])),'0');
T('Líder y otra viva: la otra',opts(mk(0,[{},{dead:true},{}])),'2');
T('Muertas excluidas',opts(mk(0,[{},{dead:true},{},{}])),'2,3');
T('Mini con nc se excluye si hay otras sin nc',opts(mk(0,[{},{nc:true},{}])),'2');
T('Todas nc: todas (no líder)',opts(mk(0,[{},{nc:true},{nc:true}])),'1,2');
T('Counterpart se añade a las candidatas',opts(mk(0,[{},{},{cp:true}])),'1,2');
T('Última no-Counterpart a punto de caer: solo Counterpart',opts(mk(0,[{},{cp:true},{dead:true}])),'1');
T('Última no-cp con w=2 y 0 heridas: ambas',opts(mk(1,[{},{cp:true},{dead:true}])),'0,1');
T('Solo Counterparts vivas: solo ellas',opts(mk(0,[{dead:true},{cp:true},{cp:true}])),'1,2');
T('Tough: puede recibir aunque no tenga más heridas ni sea no líder',opts(mk(2,[{},{wounds:1},{up:2}],[2])),'1,2');
T('Tough en el líder: puede recibir',opts(mk(2,[{up:2},{wounds:1},{}],[2])),'0,1');
// --- woundUnit: aplicación
{const U=mk(0,[{},{},{}]);const x=W(U,1,null);T('1 herida (w=1) sin ask: mata la primera candidata (mini 1), no derrota',[x.r,x.dead],[false,'010'])}
{const U=mk(0,[{},{},{}]);const x=W(U,1,[2]);T('1 herida con elección: mata la mini 2',[x.r,x.dead],[false,'001'])}
{const U=mk(0,[{},{},{}]);const x=W(U,2,[2,1]);T('2 heridas elegidas 2 y 1: mueren 1 y 2, el líder vive',[x.r,x.dead],[false,'011'])}
{const U=mk(0,[{},{},{}]);const x=W(U,3,[1,2,0]);T('3 heridas: derrota la unidad',[x.r,x.dead],[true,'111'])}
{const U=mk(0,[{},{},{}]);const x=W(U,5,null);T('Heridas sobrantes tras derrotarla: se detiene (true)',[x.r,x.dead],[true,'111'])}
{const U=mk(1,[{},{},{}]);const x=W(U,1,[1]);T('w=2: 1 herida no mata (1 herida en mini 1)',[x.r,x.dead,x.wd],[false,'000','010'])}
{const U=mk(1,[{},{},{}]);const x=W(U,3,[1,1]);T('w=2: 3 heridas: mini 1 muere con 2 y la 3ª va a la mini 2',[x.dead,x.wd],['010','021'])}
{const U=mk(1,[{},{},{}]);const x=W(U,1,[1]);const y=W(U,1,null);T('w=2: la segunda herida debe ir a la que ya tiene 1 (mini 1 muere)',[y.dead,y.wd],['010','020'])}
{const U=mk(2,[{},{},{}]);const x=W(U,2,[1]);T('w=3: 2 heridas con la misma mini: mini 1 con 2',[x.dead,x.wd],['000','020'])}
// --- líder derrotado y reemplazo
{const U=mk(0,[{},{x:10},{x:4}]);U.minis[1].dead=true;const x=W(U,1,null);T('Solo líder y una viva: la herida va a la viva (2), el líder sigue',[x.r,x.dead],[false,'011'])}
{const U=mk(0,[{x:0},{x:10},{x:4}]);U.minis[1].dead=true;U.minis[2].dead=true;const x=W(U,1,null);T('Solo el líder: muere y la unidad se derrota',[x.r,x.dead],[true,'111'])}
{const U=mk(0,[{x:0},{x:10},{x:4}]);U.minis[0].wounds=0;const ev=[];const z=At.woundUnit(D,U,1,ev,'u',null,'');T('Sin líder abatido no hay evento newLeader',ev.some(e=>e.t==='newLeader'),false)}
{const U=mk(0,[{x:0,wounds:0},{x:10},{x:4}]);U.minis[0].dead=true;const ev=[];const r=At.woundUnit(D,U,0,ev,'u',null,'');T('Líder muerto (por otro efecto) y n=0: se sustituye por la más cercana (x=4) y evento newLeader',[U.minis[0].x,ev.some(e=>e.t==='newLeader')],[4,true])}
{const U=mk(0,[{x:0},{x:10},{x:4,cp:true}]);U.minis[0].dead=true;const ev=[];At.woundUnit(D,U,0,ev,'u',null,'');T('Sustituto líder: ignora Counterpart (elige x=10)',U.minis[0].x,10)}
{const U=mk(0,[{x:0},{x:10},{x:4}]);U.minis[0].dead=true;U.minis[1].dead=true;U.minis[2].dead=true;const ev=[];const r=At.woundUnit(D,U,0,ev,'u',null,'');T('Todas muertas con n=0: derrotada',[r,U.defeated],[true,true])}
// --- Counterpart toma 1 herida cada vez
{const U=mk(1,[{},{},{cp:true}]);const x=W(U,1,[2]);T('Counterpart recibe como máximo 1 herida por asignación (w=2): 1 herida',[x.dead,x.wd],['000','001'])}
{const U=mk(2,[{},{},{cp:true}]);const x=W(U,2,[1,2]);T('Con Counterpart viva cada Herida se asigna de una en una (w=3): mini 1 y la Counterpart',[x.dead,x.wd],['000','011'])}
{const U=mk(2,[{},{},{cp:true}]);const x=W(U,2,[1,1]);T('Con Counterpart: dos Heridas a la misma mini, de una en una',[x.dead,x.wd],['000','020'])}
// --- Yoda y Waxer
{const U=mk(0,[{},{},{}],[0]);U.upx.Yoda='x';const ev=[];At.woundUnit(D,U,1,ev,'u',null,'');T('Yoda se endereza al caer una miniatura',[U.upx.Yoda,ev.some(e=>e.t==='upfx'&&e.up==='Yoda')],[undefined,true])}
{const U=mk(1,[{},{},{}],[0]);U.upx.Yoda='x';const ev=[];At.woundUnit(D,U,1,ev,'u',null,'');T('Yoda no se endereza si no cae ninguna (w=2, 1 herida)',[U.upx.Yoda,ev.some(e=>e.t==='upfx'&&e.up==='Yoda')],['x',false])}
{const U=mk(0,[{},{},{}],[1]);const ev=[];At.woundUnit(D,U,1,ev,'u',null,'');T('Waxer: 1 ficha Surge al caer la primera miniatura',[U.tokens.surge,U.waxUsed],[1,true])}
{const U=mk(0,[{},{},{}],[1]);const ev=[];At.woundUnit(D,U,2,ev,'u',null,'');T('Waxer: solo 1 vez por Turno aunque caigan 2',U.tokens.surge,1)}
{const U=mk(0,[{},{},{}],[1]);U.waxUsed=true;const ev=[];At.woundUnit(D,U,1,ev,'u',null,'');T('Waxer ya usado: sin ficha',U.tokens.surge,undefined)}
{const U=mk(0,[{},{},{}],[]);const ev=[];At.woundUnit(D,U,1,ev,'u',null,'');T('Sin Waxer no hay ficha',U.tokens.surge,undefined)}
{const U=mk(0,[{},{},{}]);const ev=[];At.woundUnit(D,U,2,ev,'u',null,'');T('Eventos down por cada baja',ev.filter(e=>e.t==='down').length,2)}
{const U=mk(0,[{},{},{}]);const ev=[];At.woundUnit(D,U,3,ev,'u',null,'');T('Derrotada: evento defeated y order null',[ev.some(e=>e.t==='defeated'),U.order],[true,null])}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===41);
console.log('ORÁCULO 714 (asignación de heridas por miniatura: woundOptions, woundUnit, líder, Counterpart, Tough, Yoda, Waxer): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Focused on the Kill (sin muerte), Wrecker/Omega, Resilient/Regeneration/Danger Sense, Heavy Weapon Team, mini con wt propio (m.wt), minis con up (Add miniatura) y upHas con miniatura muerta.');
