// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// LIMITER OVERRIDE (234): «Remove up to 3 Suppression tokens or up to 1 Immobilize token from the chosen unit.» → «up to»: el jugador elige cuántas (1..min(3,n)); Immobilize: 1.
for(let it=0;it<300;it++){const S=E.newGame(D,[{faction:'Separatist',units:[{id:170,upgrades:[234]},{id:176,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const [lid,vid]=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.x=20+i;m.y=18})}
 const n=Math.floor(rnd()*7),im=Math.floor(rnd()*3);const V=S.units[vid];V.tokens.suppression=n;V.tokens.immobilize=im;S.phase='activation';S.sub='choose';S.turn=0;
 const ev=[];CF.effects.limOpt(D,S,{rnd},{data:{uid:vid,name:'Limiter Override'}},{choice:'supp'},ev);tick('call');
 if(n===0){chk('it'+it+' n=0 no cambia',V.tokens.suppression===0);continue}
 const m=Math.min(3,n);let st=S;const t=st.pend&&st.pend.find(p=>p.eff==='limN');
 if(m===1){chk('it'+it+' 1 ficha: se quita sin preguntar',!t&&V.tokens.suppression===n-1);continue}
 chk('it'+it+' decisión del jugador con '+n+' fichas (opts '+(t&&t.opts)+')',!!t&&t.opts.length===m&&t.opts.every((o,i)=>+o===m-i));if(!t)continue;tick('elige');
 const k=1+Math.floor(rnd()*m);const r=E.apply(D,S,{t:'decide',p:t.p,choice:String(k)});if(r.error){chk('decide '+r.error,false);continue}
 chk('it'+it+' quita exactamente '+k+' de '+n+' (quedan '+r.state.units[vid].tokens.suppression+')',r.state.units[vid].tokens.suppression===n-k&&r.state.units[vid].tokens.immobilize===im)}
for(const k of ['call','elige'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 792 (Limiter Override):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
