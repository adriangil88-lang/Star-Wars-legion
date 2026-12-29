// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// THAT'S JUST GOOD BUSINESS (cmd): «The first time Hondo moves into melee with an enemy unit this Round, after the Move: Hondo removes all Suppression tokens on him, and THAT enemy unit gains the tokens removed. Then, that enemy unit removes all green tokens, and Hondo gains them.» (si hay varias unidades en melee, elige el jugador)
const GEO=require(J+'geometry.js'),CC=require(J+'cardcmd.js');const GRN=['aim','dodge','surge','standby'];
for(let it=0;it<300;it++){const S=E.newGame(D,[{faction:'Mercenary',units:[{id:227,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]},{id:103,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const hid=S.players[0].units[0],[e1,e2]=S.players[1].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=50+i*3;m.y=30+(k===e2?10:0)})}
 const H=S.units[hid];const key=GEO.baseKey(D.units[H.def]);H.minis[0].x=20;H.minis[0].y=18;
 const two=rnd()<0.5;const rH=GEO.baseShape(key,0,0,0).r||0.5;
 const put=(id,ang)=>{const U=S.units[id],k2=GEO.baseKey(D.units[U.def]),r2=GEO.baseShape(k2,0,0,0).r||0.5;U.minis[0].x=20+Math.cos(ang)*(rH+r2);U.minis[0].y=18+Math.sin(ang)*(rH+r2)};
 put(e1,0);if(two)put(e2,Math.PI);
 const sup=Math.floor(rnd()*4);H.tokens.suppression=sup;for(const t of GRN){S.units[e1].tokens[t]=Math.floor(rnd()*3);S.units[e2].tokens[t]=Math.floor(rnd()*3);H.tokens[t]=Math.floor(rnd()*2)}
 const tk1={...S.units[e1].tokens},tk2={...S.units[e2].tokens},hk={...H.tokens};const s1=S.units[e1].tokens.suppression||0,s2=S.units[e2].tokens.suppression||0;
 S.cmdRound=[{p:0,card:"That's Just Good Business",tjgb:true}];S.phase='activation';S.sub='choose';S.turn=0;const ev=[];
 CC.tjgbMelee(D,S,hid,ev);tick('call');
 let st=S,tgt=e1;const t=st.pend&&st.pend.find(p=>p.eff==='tjgbPick');
 if(two){chk('it'+it+' dos enemigos en melee: decisión del jugador',!!t&&t.cand.length===2);if(!t)continue;tick('elige');tgt=t.cand[Math.floor(rnd()*2)];const r=E.apply(D,st,{t:'decide',p:t.p,uids:[tgt]});if(r.error){chk('decide '+r.error,false);continue}st=r.state}
 else{chk('it'+it+' un solo enemigo: sin decisión',!t)}
 const T=st.units[tgt],Hn=st.units[hid],oth=tgt===e1?e2:e1;const base=tgt===e1?tk1:tk2;
 chk('it'+it+' Hondo sin Supresión',(Hn.tokens.suppression||0)===0);
 chk('it'+it+' el enemigo elegido gana la Supresión (si puede) ('+(base.suppression||0)+'+'+sup+'→'+(T.tokens.suppression||0)+')',(T.tokens.suppression||0)>=(base.suppression||0));
 for(const g of GRN){chk('it'+it+' '+g+': enemigo elegido 0',(T.tokens[g]||0)===0);chk('it'+it+' '+g+': Hondo '+(hk[g]||0)+'+'+(base[g]||0)+' got '+(Hn.tokens[g]||0),(Hn.tokens[g]||0)===(hk[g]||0)+((g==='standby'&&sup>0&&(T.tokens.suppression||0)>(base.suppression||0))?0:(base[g]||0)))}
 if(two){const o=st.units[oth],ob=oth===e1?tk1:tk2;for(const g of GRN)chk('it'+it+' el otro enemigo no pierde '+g,(o.tokens[g]||0)===(ob[g]||0))}}
for(const k of ['call','elige'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 796 (That\'s Just Good Business):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
