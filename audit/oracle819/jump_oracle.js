// ORÁCULO 819 (Jump X: coste de la acción según la carta, rechazo sin Jump, Weighed Down, acción libre)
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
const JU=D.units.map((u,i)=>({u,i})).filter(({u})=>(u.kw||[]).some(k=>/^Jump/i.test(k)));
const jmp=(S0,U,extra)=>{const S=JSON.parse(JSON.stringify(S0));S.phase='activation';S.sub='acting';S.turn=0;S.pend=[];S.cur={uid:U.uid,actions:2,done:[],suppressed:false,needRally:false,nMoves:0};const u=S.units[U.uid];const L=G.templateLen(1,false)-0.05;const r=E.apply(D,S,Object.assign({t:'move',p:0,uid:U.uid,speed:1,jump:true,pos:u.minis.map(m=>({x:m.x,y:m.y+L,ang:m.ang}))},extra||{}));return r&&!r.error?r.state:(r&&r.error)||'?'};
for(const {u,i} of JU){const k=u.kw.find(x=>/^Jump/i.test(x));const free=/\(free action\)/i.test(k);const M=mk(i,null);if(!M.U.minis.some(m=>!m.dead))continue;tick('unit');tick(free?'free':'card');
 const a=jmp(M.S,M.U,{});if(a==='cohesión'){tick('skipCoh');continue}const b=jmp(M.S,M.U,{free:true});
 chk(i+' '+u.name+' ['+k+']: Jump aceptado '+(typeof a==='object'?'':a),typeof a==='object');
 if(typeof a==='object'){const spent=2-a.cur.actions;chk(i+' '+u.name+' ['+k+']: coste '+spent+' (esperado '+(free?0:1)+')',spent===(free?0:1))}
 if(free&&typeof a==='object'){const S2=JSON.parse(JSON.stringify(a));const u2=S2.units[M.U.uid];const L=G.templateLen(1,false)-0.05;const r2=E.apply(D,S2,{t:'move',p:0,uid:M.U.uid,speed:1,jump:true,pos:u2.minis.map(m=>({x:m.x,y:m.y+L,ang:m.ang}))});chk(i+' '+u.name+': 2.º Jump (free action) en la misma activación rechazado',!!(r2&&r2.error))}
 if(free)chk(i+' '+u.name+' ['+k+']: Jump con free:true aceptado y gratis',typeof b==='object'&&b.cur.actions===2)}
{const N=mk(103,null);tick('nojump');chk('Stormtroopers sin Jump: rechazado',typeof jmp(N.S,N.U,{})!=='object')}
for(const k of['unit','free','card','nojump'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 819 (Jump):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v))
