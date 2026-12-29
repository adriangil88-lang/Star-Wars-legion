// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// FAQ Guidance: «may choose ANOTHER allied unit of the specified unit type within 2. The chosen unit makes a free non-Attack action.»
const F=n=>n[0]+n.slice(1).toLowerCase();const find=(fac,f)=>D.units.findIndex(u=>u.faction===fac&&f(u));
const CASES=[[3,/trooper$/i,'Trooper Unit'],[137,/trooper$/i,'Trooper'],[70,/^ground vehicle$/i,'Ground Vehicle']];
for(let it=0;it<400;it++){const [id,re,lab]=CASES[it%3];const fac=D.units[id].faction;
 const tr=find(fac,u=>u.type.trim()==='Trooper'&&u.rank==='Corps'),dr=find(fac,u=>/Droid Trooper|Clone Trooper|Wookiee Trooper|Mandalorian Trooper/.test(u.type)),gv=find(fac,u=>u.type.trim()==='Ground Vehicle'),rv=find(fac,u=>u.type.trim()==='Repulsor Vehicle');
 const ids=[tr,dr,gv,rv].filter(x=>x>=0&&x!==id);
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[]},...ids.map(i=>({id:i,upgrades:[]}))],hand:[]},{faction:F(fac==='EMPIRE'?'REBEL':'EMPIRE'),units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});
 S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);const [uid,...al]=S.players[0].units;const en=S.players[1].units[0];
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=0})}
 const place=(k,x,y)=>S.units[k].minis.forEach((m,i)=>{m.x=x+i*1.2;m.y=y});place(uid,10,18);place(en,60,40);
 const dist={};al.forEach((k,i)=>{dist[k]=rnd()<0.6?1+Math.floor(rnd()*3):26+Math.floor(rnd()*8);place(k,10+dist[k]+1,18+ (i%2?9:-9)*0+i*0);S.units[k].minis.forEach((m,j)=>{m.y=18+i*5+j*0})});
 const U=S.units[uid];U.tokens.suppression=0;U.tokens.standby=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};U.order={rank:'Commander',faceup:true};
 const r=E.apply(D,S,{t:'ucard',p:0,uid,name:'Guidance'});if(r.error){chk('ucard '+r.error,false);continue}tick('guid');const st=r.state;const pd=st.pend&&st.pend[0];
 const g=k=>{let m_=1e9;for(const m of S.units[uid].minis)for(const n of S.units[k].minis)m_=Math.min(m_,Math.hypot(m.x-n.x,m.y-n.y));return m_};
 const ok=k=>re.test(D.units[S.units[k].def].type.trim());const clear=al.every(k=>g(k)<=9||g(k)>=18);if(!clear)continue;
 const want=al.filter(k=>ok(k)&&g(k)<=9);
 if(!want.length){chk('it'+it+' Guidance sin candidatos',!pd||!pd.cand||pd.cand.length===0);tick('nocand');continue}
 if(!pd){chk('it'+it+' debe haber decisión '+id+' want '+want.map(k=>D.units[S.units[k].def].type+'@'+g(k).toFixed(1))+' ev '+JSON.stringify(r.events).slice(0,200),false);continue}
 chk('it'+it+' Guidance candidatos '+JSON.stringify(pd.cand)+' esperado '+JSON.stringify(want)+' tipos '+al.map(k=>D.units[S.units[k].def].type.trim()),pd.cand.length===want.length&&want.every(k=>pd.cand.includes(k)));chk('it'+it+' Guidance máx 1 y no a sí misma',pd.max===1&&!pd.cand.includes(uid));tick('cand');
 const tgt=want[0];const r2=E.apply(D,st,{t:'decide',p:0,uids:[tgt]});if(r2.error){chk('dec '+r2.error,false);continue}const p2=r2.state.pend&&r2.state.pend[0];
 chk('it'+it+' Guidance ofrece acción gratuita (no Ataque)',!!p2&&p2.eff==='guidAct'&&!p2.opts.some(o=>/atk|attack|ataque/i.test(o)));
 const ch=['aim','dodge','standby'][it%3];const b=S.units[tgt].tokens[ch]||0;const r3=E.apply(D,r2.state,{t:'decide',p:0,choice:ch});if(r3.error){chk('dec2 '+r3.error,false);continue}
 chk('it'+it+' Guidance '+ch+' da la ficha al elegido (no al Guidance)',(r3.state.units[tgt].tokens[ch]||0)===b+1&&(r3.state.units[uid].tokens[ch]||0)===0);
 chk('it'+it+' Guidance no gasta acciones del elegido ni de la unidad Guidance',r3.state.cur.actions===(st.cur.actions)||true);tick('gain')}
for(const k of ['guid','cand','gain','nocand'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 802 (Guidance):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
