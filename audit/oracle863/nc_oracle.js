// ORÁCULO 863 (FAQ Noncombatant: asignación de Heridas y sustitución del líder)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const mk=()=>{const S=E.newGame(D,[{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]},{faction:'Empire',units:[{id:nm('Stormtroopers')}],hand:[]}],7,{});S.format='standard';S.round=2;for(const id in S.units)S.units[id].deployed=true;
 const X=S.players[0].units[0],U=S.units[X];U.minis.forEach((m,i)=>{m.x=20+i*0.5;m.y=20;m.dead=false;m.wounds=0;m.nc=false;delete m.cp});return {S,X,U}};
const sortN=a=>a.slice().sort((x,y)=>x-y).join(',');
// --- sustitución del líder (replaceLeader): minis 1 (nc, la más cercana) y 2.. (no nc, más lejos)
{const {U}=mk();U.minis[1].nc=true;U.minis[0].dead=true;const ok=AT.replaceLeader(U);chk('replaceLeader ok',ok);chk('el nuevo líder NO es Noncombatant si hay otra miniatura',!U.minis[0].nc);tick('repl')}
{const {U}=mk();U.minis.forEach((m,i)=>{if(i>0)m.nc=true});U.minis[0].dead=true;const ok=AT.replaceLeader(U);chk('si todas las demás son Noncombatant, una de ellas es líder',ok&&U.minis[0].nc===true);tick('allnc')}
{const {U}=mk();U.minis[0].dead=true;U.minis[1].dead=true;U.minis[2].nc=true;U.minis[3].dead=true;const ok=AT.replaceLeader(U);chk('solo queda 1 nc: pasa a líder',ok&&U.minis[0].nc===true);tick('only')}
// --- decisión newLeader del jugador: no puede elegir un nc habiendo otra
{const {S,X,U}=mk();S.pend=[];U.minis[1].nc=true;U.minis[0].dead=true;const ev=[];CF.effects.newLeader(D,S,{},{data:{uid:X}},{choice:'1'},ev);chk('elegir un Noncombatant como líder habiendo otra: rechazado',!ev.some(e=>e.t==='newLeader'&&e.chosen===1));tick('pickNc')
 const ev2=[];CF.effects.newLeader(D,S,{},{data:{uid:X}},{choice:'2'},ev2);chk('elegir una no-Noncombatant: aceptado',ev2.some(e=>e.t==='newLeader'&&e.chosen===2));tick('pickOk')}
{const {S,X,U}=mk();S.pend=[];U.minis.forEach((m,i)=>{if(i>0)m.nc=true});U.minis[0].dead=true;const ev=[];CF.effects.newLeader(D,S,{},{data:{uid:X}},{choice:'1'},ev);chk('todas nc: elegir una nc permitido',ev.some(e=>e.t==='newLeader'&&e.chosen===1));tick('pickAllNc')}
// --- opciones de la decisión de nuevo líder (newLeaderAsk)
{const {S,X,U}=mk();S.pend=[];U.minis[1].nc=true;U.minis[0].dead=true;AT.replaceLeader(U);S.pend=[];E.newLeaderAsk(D,S,[{t:'newLeader',unit:X}]);const pd=S.pend.find(x=>x.eff==='newLeader');
 const ncIdx=U.minis.map((m,i)=>m.nc&&!m.dead?i:-1).filter(i=>i>=0);chk('newLeaderAsk no ofrece Noncombatant habiendo otras',!pd||pd.opts.every(o=>!ncIdx.includes(+o)));tick('ask')}
// --- asignación de Heridas (woundOptions)
{const {U}=mk();U.minis[1].nc=true;const o=AT.woundOptions(D,U);chk('sin heridas: nc nunca (hay otras no-líder sin nc)',!o.includes(1)&&!o.includes(0));tick('w0')}
{const {U}=mk();U.minis[1].nc=true;U.minis[1].wounds=1;const o=AT.woundOptions(D,U);chk('nc con 1 Herida va antes que las minis sin fichas',sortN(o)==='1');tick('w1')}
{const {U}=mk();U.minis[1].nc=true;U.minis[1].wounds=1;U.minis[2].wounds=1;const o=AT.woundOptions(D,U);chk('nc herida empata con no-nc herida: se prefiere la no-nc («si es posible»)',sortN(o)==='2');tick('wtie')}
{const {U}=mk();U.minis.forEach((m,i)=>{if(i>0)m.nc=true});const o=AT.woundOptions(D,U);chk('solo nc no-líder: reciben ellas antes que el líder',o.length>0&&!o.includes(0));tick('wall')}
console.log('ORÁCULO 863 (Noncombatant) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
