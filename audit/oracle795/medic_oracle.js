// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// BACKWORLD MEDIC (199): «Remove 1 Wound or Poison token from or restore 1 defeated miniature» (jugador elige Herida o Veneno). HERBAL MEDICINE (194): «Remove 1 Wound from or restore 1 defeated miniature» (nunca Veneno).
const W=u=>u.minis.reduce((a,m)=>a+(m.dead?0:(m.wounds||0)),0);
for(let it=0;it<400;it++){const herb=it%2===1;const nm=herb?'Herbal Medicine':'Backworld Medic';
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:herb?32:15,upgrades:[herb?194:199]},{id:herb?56:3,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const [mid,tid]=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.x=20+i;m.y=18})}
 const T=S.units[tid];const w0=Math.floor(rnd()*3),p0=Math.floor(rnd()*3);T.minis[0].wounds=w0;T.tokens.poison=p0;const sup0=T.tokens.suppression||0;
 S.phase='activation';S.sub='choose';S.turn=0;const ev=[];
 CF.effects.upAct(D,S,{rnd},{p:0,data:{name:nm,ef:'medic',uid:mid}},{uids:[tid]},ev);tick('call');
 let st=S,g=0,asked=null;
 while(st.pend&&st.pend.length&&g++<5){const t=st.pend[0];if(t.eff==='capPk'){asked=t;tick('pk');const k=+t.opts[Math.floor(rnd()*t.opts.length)];t.k=k;const r=E.apply(D,st,{t:'decide',p:t.p,choice:String(k)});if(r.error){chk('decide '+r.error,false);break}st=r.state;asked.k=k}else{chk('pend inesperado '+t.eff,false);break}}
 const w1=W(st.units[tid]),p1=st.units[tid].tokens.poison||0;
 if(herb){chk('it'+it+' Herbal: nunca quita Veneno ('+p0+'→'+p1+')',p1===p0);chk('it'+it+' Herbal: sin decisión',!asked);chk('it'+it+' Herbal: quita 1 Herida si hay ('+w0+'→'+w1+')',w1===Math.max(0,w0-1))}
 else{if(w0>0&&p0>0){chk('it'+it+' Backworld: decisión Herida/Veneno (w'+w0+' p'+p0+')',!!asked&&asked.opts.sort().join()==='0,1');if(asked){const k=asked.k;chk('it'+it+' elige '+k+' Veneno: p '+p0+'→'+p1+', w '+w0+'→'+w1,p1===p0-k&&w1===w0-(1-k))}}
  else{chk('it'+it+' Backworld: sin decisión si sólo hay un tipo',!asked);chk('it'+it+' Backworld: quita 1 de lo que haya (w'+w0+' p'+p0+'→ w'+w1+' p'+p1+')',(w0+p0===0)?(w1===0&&p1===0):(w1+p1===w0+p0-1))}}
 const sup1=st.units[tid].tokens.suppression||0;chk('it'+it+' Supresión sube 0..2 (una sola tirada de 2 dados): '+sup0+'→'+sup1,sup1>=sup0&&sup1-sup0<=2)}
for(const k of ['call','pk'])chk('cobertura '+k,(cnt[k]||0)>20);
console.log('ORÁCULO 795 (Backworld Medic / Herbal Medicine):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
