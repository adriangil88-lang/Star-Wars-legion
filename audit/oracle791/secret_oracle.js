// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// SECRET INGREDIENTS (193, Logray): «At the start of each Round, put 1 Aim token or 1 Dodge token on this card.» (obligatoria; elige el jugador). Cache: las fichas no se quitan en la Fase Final.
for(let it=0;it<200;it++){const S=E.newGame(D,[{faction:'Rebel',units:[{id:32,upgrades:[193]},{id:47,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const [lid,oid]=S.players[0].units;const L=S.units[lid];const a0=Math.floor(rnd()*3),d0=Math.floor(rnd()*3);L.siCard={aim:a0,dodge:d0};L.tokens.aim=0;L.tokens.dodge=0; /* Secret Ingredients no tiene Cache: las fichas están en la carta */
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=true;u.order=null;u.minis.forEach((m,j)=>{m.dead=false;m.x=10+j;m.y=10+(+k.slice(1))*3})}
 S.players.forEach(p=>{p.pool=[];p.pass=0});S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[true,true];S.passed=[true,true];
 let r=E.apply(D,S,{t:'pass',p:0});if(r.error){chk('pass '+r.error,false);continue}let st=r.state,g=0,seen=null;
 while(st.pend&&st.pend.length&&g++<30){const t=st.pend[0];let ch=(t.opts||[])[0];if(t.eff==='siTok'){seen=t;ch=rnd()<0.5?'aim':'dodge';tick(ch)}const rr=E.apply(D,st,{t:'decide',p:t.p,choice:ch,uids:t.cand?t.cand.slice(0,t.min||0):undefined});if(rr.error)break;seen&&(seen.ch=seen.ch||ch);st=rr.state}
 chk('it'+it+' decisión de Secret Ingredients al inicio de la Ronda',!!seen);if(!seen)continue;
 chk('it'+it+' obligatoria: sólo Aim o Dodge, sin saltar',seen.opts.length===2&&seen.opts.includes('aim')&&seen.opts.includes('dodge'));
 const U=st.units[lid];const ea=a0+(seen.ch==='aim'?1:0),ed=d0+(seen.ch==='dodge'?1:0);
 chk('it'+it+' la ficha elegida ('+seen.ch+') se pone en la CARTA (no en la unidad) y las anteriores se conservan ('+U.siCard.aim+'/'+U.siCard.dodge+' vs '+ea+'/'+ed+')',U.siCard.aim===ea&&U.siCard.dodge===ed&&U.tokens.aim===0&&U.tokens.dodge===0&&st.round>=3);tick('ok')}
for(const k of ['aim','dodge','ok'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 791 (Secret Ingredients):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
