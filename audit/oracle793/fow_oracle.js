// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// FORCE OF WILL (cmd 220): «each chosen unit may remove up to 2 Suppression tokens. Then, for each Suppression token removed in this way, Ki-Adi-Mundi gains 1 Suppression token» → cada unidad elegida decide cuántas (0..min(2,n)); Ki-Adi gana 1 por ficha quitada.
for(let it=0;it<300;it++){const S=E.newGame(D,[{faction:'Republic',units:[{id:244,upgrades:[]},{id:245,upgrades:[]},{id:244,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const ids=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.x=20+i;m.y=18})}
 const [kid,a,b]=ids;const ns=[Math.floor(rnd()*4),Math.floor(rnd()*4)];S.units[a].tokens.suppression=ns[0];S.units[b].tokens.suppression=ns[1];const k0=S.units[kid].tokens.suppression||0;
 S.phase='activation';S.sub='choose';S.turn=0;const ev=[];
 const ch=[a,b].filter((_,i)=>rnd()<0.8);CF.effects.fowPick(D,S,{rnd},{p:0,data:{uid:kid,card:'Force of Will'}},{uids:ch},ev);tick('call');
 const want=ch.filter(id=>S.units[id].tokens.suppression>0);
 let st=S,exp=0,g=0,asked=0;
 while(st.pend&&st.pend.length&&g++<10){const t=st.pend[0];if(t.eff!=='fowN'){chk('pend inesperado '+t.eff,false);break}asked++;const v=t.data.tgt,n=st.units[v].tokens.suppression,mx=Math.min(2,n);
  chk('it'+it+' opciones 0..'+mx+' ('+t.opts+')',t.opts.length===mx+1&&t.opts.every((o,i)=>+o===mx-i));const k=Math.floor(rnd()*(mx+1));tick('elige');exp+=k;
  const r=E.apply(D,st,{t:'decide',p:t.p,choice:String(k)});if(r.error){chk('decide '+r.error,false);break}const before=n;st=r.state;chk('it'+it+' '+v+' quita '+k+' ('+before+'→'+st.units[v].tokens.suppression+')',st.units[v].tokens.suppression===before-k)}
 chk('it'+it+' pregunta por cada unidad elegida con Supresión ('+asked+'/'+want.length+')',asked===want.length);
 const gain=Math.min(exp,99);chk('it'+it+' Ki-Adi gana '+exp+' Supresión (de '+k0+' a '+st.units[kid].tokens.suppression+')',want.length===0||st.units[kid].tokens.suppression===k0+exp||st.units[kid].tokens.suppression===Math.min(k0+exp,D.units[st.units[kid].def].courage*2+5))}
for(const k of ['call','elige'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 793 (Force of Will):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
