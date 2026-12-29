// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Velocidad temporal de mejoras: Turbo-Charge (3), Ryder Azadi (±1), Imperial March (+1 en el 2º Move). Se sondea qué Velocidades (1..3) acepta el motor.
const G=require(J+'geometry.js'),AT=require(J+'attack.js');
const mk=(id,up)=>{const S=E.newGame(D,[{faction:D.units[id].faction==='EMPIRE'?'Empire':D.units[id].faction==='REBEL'?'Rebel':'Separatist',units:[{id,upgrades:up?[up]:[]}],hand:[]},{faction:'Rebel',units:[{id:7}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];const U=S.units[S.players[0].units[0]];U.minis.forEach((m,i)=>{m.x=30+i*(/Vehicle/.test(D.units[id].type)?3:1.15);m.y=20;m.ang=Math.PI/2;m.dead=false});U.deployed=true;const V=S.units[S.players[1].units[0]];V.minis.forEach((m,i)=>{m.x=60+i;m.y=5;m.dead=false});V.deployed=true;return {S,U}};
const probe=(S0,U,s,extra,nMoves)=>{const S=JSON.parse(JSON.stringify(S0));S.phase='activation';S.sub='acting';S.turn=0;S.pend=[];S.cur={uid:U.uid,actions:2,done:[],suppressed:false,needRally:false,nMoves:nMoves||0};const notched=G.BASES&&false;const L=G.templateLen(s,/Vehicle/.test(D.units[U.def].type))-0.05;const u=S.units[U.uid];const r=E.apply(D,S,Object.assign({t:'move',p:0,uid:U.uid,speed:s,pos:u.minis.map(m=>({x:m.x,y:m.y+L,ang:m.ang}))},extra||{}));return r&&!r.error?r.state:null};
const okSet=(S0,U,extra,n)=>[1,2,3].filter(s=>probe(S0,U,s,extra,n));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const UP=n=>D.upgrades.find(x=>x.name===n).i;
{ // Imperial March
 const {S,U}=mk(103,UP('Imperial March'));tick('march');
 chk('March: 1er Move velocidad máx 2 '+okSet(S,U,{},0),eq(okSet(S,U,{},0),[1,2]));
 chk('March: 2º Move velocidad máx 3 '+okSet(S,U,{},1),eq(okSet(S,U,{},1),[1,2,3]));
 const st=probe(S,U,2,{march:true},0);chk('March: expend → Charge hasta fin de activación',!!st&&AT.ukw(D,st.units[U.uid]).some(k=>/^Charge$/i.test(k)));
 chk('March: la mejora queda agotada tras usarla',!!st&&!AT.upReady(D,st.units[U.uid],'Imperial March'));
 const S2=mk(103,null);chk('Sin March: 2º Move sigue máx 2',eq(okSet(S2.S,S2.U,{},1),[1,2]));}
{ // Turbo-Charge
 const {S,U}=mk(166,UP('Turbo-Charge'));tick('turbo');
 chk('Turbo: sin usar máx 2 '+okSet(S,U,{},0),eq(okSet(S,U,{},0),[1,2]));
 chk('Turbo: turbo:true permite 3 '+okSet(S,U,{turbo:true},0),okSet(S,U,{turbo:true},0).includes(3));
 const st=probe(S,U,3,{turbo:true},0);chk('Turbo: se gasta (agotada)',!!st&&!AT.upReady(D,st.units[U.uid],'Turbo-Charge'));
 if(st){const S3=JSON.parse(JSON.stringify(st));S3.cur.actions=2;S3.cur.done=[];const u=S3.units[U.uid];const r=E.apply(D,S3,{t:'move',p:0,uid:U.uid,speed:3,turbo:true,pos:u.minis.map(m=>({x:m.x,y:m.y+G.templateLen(3,true)-0.05,ang:m.ang}))});chk('Turbo: agotada no puede reutilizarse',!!(r&&r.error))}
 const N=mk(166,null);chk('Sin Turbo: turbo:true rechazado',!probe(N.S,N.U,3,{turbo:true},0))}
{ // Ryder Azadi
 const {S,U}=mk(25,UP('Ryder Azadi'));tick('ryder');
 chk('Ryder: base máx 2 '+okSet(S,U,{},0),eq(okSet(S,U,{},0),[1,2]));
 chk('Ryder +1: máx 3 '+okSet(S,U,{ryder:1},0),eq(okSet(S,U,{ryder:1},0),[1,2,3]));
 const dn=okSet(S,U,{ryder:-1},0);chk('Ryder -1: máx 1 '+dn,eq(dn,[1]));
 chk('Ryder: valor 2 rechazado',!probe(S,U,2,{ryder:2},0));
 const st=probe(S,U,3,{ryder:1},0);chk('Ryder: se agota',!!st&&!AT.upReady(D,st.units[U.uid],'Ryder Azadi'));
 const N=mk(25,null);chk('Sin Ryder: ryder rechazado',!probe(N.S,N.U,3,{ryder:1},0))}
for(const k of['march','turbo','ryder'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 816 (Velocidad temporal):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,20).forEach(v=>console.log(v))
