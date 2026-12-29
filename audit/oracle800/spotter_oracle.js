// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Spotter/Take Cover/Bolster/Strategize (FAQ): «chooses up to X allied units within 2. Each gains 1 Aim/Dodge/Surge (Strategize: Aim+Dodge; this unit first gains 1 Suppression)». «Allied» = otra unidad aliada.
const CASES=[[9,'Spotter','aim',1],[9,'Take Cover','dodge',1],[70,'Spotter','aim',2],[24,'Bolster','surge',2],[42,'Take Cover','dodge',2],[86,'Strategize','aim',2],[191,'Strategize','aim',1]];
for(let it=0;it<400;it++){const [id,name,tok,X]=CASES[it%CASES.length];const fac=D.units[id].faction[0]+D.units[id].faction.slice(1).toLowerCase();
 const S=E.newGame(D,[{faction:fac,units:[{id,upgrades:[]},{id:D.units.findIndex(u=>u.faction===D.units[id].faction&&u.rank==='Corps'),upgrades:[]},{id:D.units.findIndex(u=>u.faction===D.units[id].faction&&u.rank==='Special Forces'),upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});
 S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);const [uid,a1,a2]=S.players[0].units;
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=0})}
 const place=(k,x,y)=>S.units[k].minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y});place(uid,30,18);const d1=rnd()<0.5?2:3+Math.floor(rnd()*13);const d2=rnd()<0.5?5:14+rnd()*6;place(a1,30+d1+1,18);place(a2,30+d2,18);place(S.players[1].units[0],60,40);
 S.units[uid].tokens.suppression=0;S.units[uid].tokens.standby=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};S.units[uid].order={rank:'Commander',faceup:true};
 const r=E.apply(D,S,{t:'ucard',p:0,uid,name});if(r.error){chk('ucard '+name+' '+r.error,false);continue}tick(name);let st=r.state;
 if(name==='Strategize')chk('it'+it+' Strategize: 1 Supresión propia primero ('+st.units[uid].tokens.suppression+')',st.units[uid].tokens.suppression===1);
 const pd=st.pend&&st.pend[0];
 const gaps=k=>{let g=1e9;for(const m of S.units[uid].minis)for(const n of S.units[k].minis)g=Math.min(g,Math.hypot(m.x-n.x,m.y-n.y)-2*0.0);return g};
  if(!pd){chk('it'+it+' sin candidatos: ninguno a Range 2 ('+gaps(a1).toFixed(1)+','+gaps(a2).toFixed(1)+')',gaps(a1)>12&&gaps(a2)>12);tick('nocand');continue}
 chk('it'+it+' abre decisión de unidades',pd.k==='units');
 for(const k of [a1,a2,S.players[1].units[0],uid]){const inP=pd.cand.includes(k);const own=S.units[k].owner===0&&k!==uid;
  const g=gaps(k);if(own&&(g<=12-3||g>=12+1.5))chk('it'+it+' '+name+' candidato '+k+' (dist ~'+g.toFixed(1)+')',inP===(g<=12));tick('cand')}
 chk('it'+it+' '+name+' nunca se elige a sí misma ni a enemigos',!pd.cand.includes(uid)&&!pd.cand.includes(S.players[1].units[0]));
 chk('it'+it+' '+name+' máx. X='+X+' ('+pd.max+')',pd.max===Math.min(X,pd.cand.length));
 if(pd.cand.length){const pick=pd.cand.slice(0,pd.max);const b=pick.map(k=>[S.units[k].tokens.aim||0,S.units[k].tokens.dodge||0,S.units[k].tokens.surge||0]);
  const r2=E.apply(D,st,{t:'decide',p:0,uids:pick});if(r2.error){chk('dec '+r2.error,false);continue}
  pick.forEach((k,i)=>{const t=r2.state.units[k].tokens;const e=b[i].slice();if(name==='Strategize'){e[0]++;e[1]++}else e[{aim:0,dodge:1,surge:2}[tok]]++;
   chk('it'+it+' '+name+' fichas de '+k+' '+[t.aim||0,t.dodge||0,t.surge||0]+' esperado '+e,t.aim===e[0]&&(t.dodge||0)===e[1]&&(t.surge||0)===e[2])});tick('gain')}}
for(const k of ['Spotter','Take Cover','Bolster','Strategize','cand','gain'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 800 (Spotter/Take Cover/Bolster/Strategize):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
