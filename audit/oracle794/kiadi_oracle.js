// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// KI-ADI-MUNDI (49): «Choose another allied unit within Range 1. This unit and the chosen unit may each remove up to 1 Suppression token. For each Suppression token removed in this way, this unit gains 1 Surge token.»
for(let it=0;it<300;it++){const S=E.newGame(D,[{faction:'Republic',units:[{id:244,upgrades:[49]},{id:245,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const [kid,tid]=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.x=20+i;m.y=18})}
 const K=S.units[kid],T=S.units[tid];const a=Math.floor(rnd()*3),b=Math.floor(rnd()*3),s0=Math.floor(rnd()*2);K.tokens.suppression=a;T.tokens.suppression=b;K.tokens.surge=s0;
 S.phase='activation';S.sub='choose';S.turn=0;const ev=[];
 CF.effects.upAct(D,S,{rnd},{p:0,data:{name:'Ki-Adi-Mundi',ef:'kiadi',uid:kid}},{uids:[tid]},ev);tick('call');
 const t=S.pend&&S.pend.find(p=>p.eff==='kiN');
 if(a===0&&b===0){chk('it'+it+' sin Supresión: sin decisión',!t);continue}
 chk('it'+it+' decisión del jugador (a='+a+',b='+b+')',!!t);if(!t)continue;
 const exp=['both','me','tgt','none'].filter(o=>o==='none'||(o==='both'?a>0&&b>0:o==='me'?a>0:b>0));
 chk('it'+it+' opciones '+t.opts+' = '+exp,JSON.stringify(t.opts.slice().sort())===JSON.stringify(exp.slice().sort()));
 const ch=t.opts[Math.floor(rnd()*t.opts.length)];tick(ch);const r=E.apply(D,S,{t:'decide',p:t.p,choice:ch});if(r.error){chk('decide '+r.error,false);continue}
 const rk=(ch==='both'||ch==='me')?1:0,rt=(ch==='both'||ch==='tgt')?1:0;const st=r.state;
 chk('it'+it+' '+ch+': Ki '+a+'→'+st.units[kid].tokens.suppression,st.units[kid].tokens.suppression===a-rk);
 chk('it'+it+' '+ch+': objetivo '+b+'→'+st.units[tid].tokens.suppression,st.units[tid].tokens.suppression===b-rt);
 chk('it'+it+' '+ch+': Surge '+s0+'→'+st.units[kid].tokens.surge+' (+'+(rk+rt)+')',st.units[kid].tokens.surge===s0+rk+rt)}
for(const k of ['call','both','me','tgt','none'])chk('cobertura '+k,(cnt[k]||0)>5);
console.log('ORÁCULO 794 (Ki-Adi-Mundi):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
