// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// UNSTABLE ASTROMECH: «At the end of this unit's Activation, you may expend this card. If you do, this unit may make an attack or Move. Then, after the effect is resolved, roll 3 black attack dice. This unit suffers 1 Wound for each crit and hit result rolled.»
// Dado negro de ataque: 1 crítico, 3 impactos, 1 surge, 3 blancos (8 caras).
const AT=require(J+'attack.js');
const faceOf=k=>k<3?'hit':k===3?'crit':k===4?'surge':'blank'; // k=cara 0..7
const mk=()=>{const arm=(f,ids,ups)=>({faction:f,units:ids.map(id=>({id,upgrades:ups})),hand:[]});const S=E.newGame(D,[arm('Rebel',[15],[70]),arm('Empire',[60],[])],3,{});S.format='standard';S.round=2;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.wounds=0;m.x=10+i;m.y=10+(+k.slice(1))*3})}return S};
for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){const S=mk();const uid=S.players[0].units[0],U=S.units[uid];const ks=[a,b,c];let i=0;const X={rnd:()=>(ks[i++%3]+0.5)/8};
 const exp=ks.filter(k=>faceOf(k)==='hit'||faceOf(k)==='crit').length;const ev=[];
 CF.effects.upAstroRoll(D,S,X,{p:0,data:{uid}},{},ev);
 // resolver heridas pendientes (elección de miniatura) si las hubiera
 let st=S,g=0;while(st.pend&&st.pend.length&&g++<10){const t=st.pend[0];const r=E.apply(D,st,{t:'decide',p:t.p,choice:(t.opts||[])[0]});if(r.error)break;st=r.state}
 const got=AT.woundsOn(st.units[uid]);tick('c'+exp);chk('dados '+ks.map(faceOf)+' Heridas '+got+' esperado '+exp,got===exp)}
// Frecuencia con el generador del motor y sin generador: sólo hit/crit hieren (4/8 por dado)
for(const n of [0,1,2,3])chk('cobertura '+n+' heridas',(cnt['c'+n]||0)>0);
console.log('ORÁCULO 786 (Unstable Astromech: 3 dados negros):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
