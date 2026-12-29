// ORÁCULO 818 (Spur e Immobilize: orden FAQ «primero aumentos, luego reducciones», tope 3, Velocidad 0 = sin Move)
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
const withImm=(S0,U,n)=>{const S=JSON.parse(JSON.stringify(S0));S.units[U.uid].tokens.immobilize=n;return S};
const sup=(st,uid)=>st?st.units[uid].tokens.suppression:null;
// [id, base] → esperado por (inmovilizados n, spur)
for(const [id,base] of [[85,1],[35,2],[9,2],[87,1]]){const {S,U}=mk(id,null);
 for(const n of [0,1,2]){for(const spur of [false,true]){tick('spur');
  const exp=[1,2,3].filter(s=>s<=Math.max(0,Math.min(3,base+(spur?1:0))-n)&&Math.max(0,Math.min(3,base+(spur?1:0))-n)>=1);
  // Spur: tope 3 tras aumentos; tras reducir queda base+1-n (si ≥1)
  const got=okSet(withImm(S,U,n),U,spur?{spur:true}:{},0);
  chk(D.units[id].name+' imm='+n+' spur='+spur+' → '+got+' (esperado '+exp+')',eq(got,exp))}}
 const st=probe(withImm(S,U,0),U,1,{spur:true},0);chk(D.units[id].name+': Spur añade 1 Suppression',!!st&&sup(st,U.uid)===1);
 const st0=probe(withImm(S,U,0),U,1,{},0);chk(D.units[id].name+': sin Spur no añade Suppression',!!st0&&sup(st0,U.uid)===0)}
{const {S,U}=mk(103,null);tick('nospur');chk('Stormtroopers (sin Spur): spur rechazado',!probe(S,U,2,{spur:true},0))}
for(const k of['spur','nospur'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 818 (Spur/Immobilize):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,20).forEach(v=>console.log(v))
