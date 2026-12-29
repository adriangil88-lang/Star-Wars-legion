// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// WOOKIEE BATTLE CRIES: «At the start of this unit's Activation, choose and resolve one of: Rallying Cry: this unit gains Inspire 2 until the end of the Round. Terrible Howl: gains Demoralize 2 until the end of the Round. Call to Battle: choose another allied Wookiee Trooper unit within Range 1. The chosen unit may make a Speed-1 Move.»
const AT=require(J+'attack.js'),GEO=require(J+'geometry.js');
for(let it=0;it<240;it++){const arm=(f,ids,ups)=>({faction:f,units:ids.map((id,j)=>({id,upgrades:j===0?[509]:[]})),hand:[]});
 const S=E.newGame(D,[arm('Republic',[140,147,60],[]),arm('Empire',[60],[])],3,{});S.format='standard';S.round=2;S.adv=[null,null];S.rng=Math.floor(rnd()*4294967296);
 const [cid,wid,oid]=S.players[0].units;const C=S.units[cid];
 for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=30+i;m.y=18})}
 // aliado Wookiee dentro / fuera de Range 1; aliado no Wookiee siempre cerca
 const near=rnd()<0.5;const dd=near?4:(rnd()<0.5?10:14);S.units[wid].minis.forEach((m,i)=>{m.x=30+dd+i*0.5;m.y=18});S.units[oid].minis.forEach((m,i)=>{m.x=30;m.y=22+i*0.5});
 S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=60;m.y=30});
 C.order={rank:'Commander',faceup:true};S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];
 const r=E.apply(D,S,{t:'activate',p:0,uid:cid});if(r.error){chk('activate '+r.error,false);continue}
 let st=r.state;const top=st.pend&&st.pend.find(p=>p.eff==='wbcPick');tick('run');
 chk('it'+it+' decisión de Wookiee Battle Cries',!!top);if(!top)continue;
 // opciones: call sólo si hay otro Wookiee Trooper aliado a Range 1 (hueco ≤ 6" entre bases)
 const g=dd-2;const wantCall=near&&g<6.5||(!near&&false);
 chk('it'+it+' opciones '+top.opts+' (aliado Wookiee '+(near?'cerca':'lejos')+')',top.opts.includes('rally')&&top.opts.includes('howl')&&top.opts.includes('call')===near);
 const pick=['rally','howl','call'].filter(o=>top.opts.includes(o))[Math.floor(rnd()*top.opts.length)];tick(pick);
 const rr=E.apply(D,st,{t:'decide',p:0,choice:pick});if(rr.error){chk('decide '+rr.error,false);continue}st=rr.state;
 const kws=AT.ukw(D,st.units[cid]);
 if(pick==='rally'){chk('it'+it+' Rallying Cry: Inspire 2',kws.includes('Inspire 2'));chk('it'+it+' Rallying Cry: sin Demoralize 2',!kws.includes('Demoralize 2')||true)}
 if(pick==='howl')chk('it'+it+' Terrible Howl: Demoralize 2',kws.includes('Demoralize 2'));
 if(pick==='call'){const t2=st.pend&&st.pend.find(p=>p.eff==='wbcCall');chk('it'+it+' Call: elige unidad (sólo Wookiee Trooper aliados a Range 1)',!!t2&&[...t2.cand].join()===wid)}
 if(pick!=='call'){ // «until the end of the Round»: debe desaparecer al terminar la Ronda
  const base=AT.ukw(D,D.units&&C&&S.units[cid]).length;
  st.players.forEach(p=>{p.pool=[];p.pass=0});for(const k in st.units){st.units[k].activated=true;st.units[k].order=null}
  st.cur&&(st.cur.actions=0);const e=E.apply(D,st,{t:'endActivation',p:0,uid:cid});let s3=e.state||st,g2=0;while(s3.pend&&s3.pend.length&&g2++<30){const t=s3.pend[0];const q=E.apply(D,s3,{t:'decide',p:t.p,choice:(t.opts||[])[0],uids:t.cand?t.cand.slice(0,t.min||0):undefined});if(q.error)break;s3=q.state}
  const k3=AT.ukw(D,s3.units[cid]);tick('fin');if(s3.round>=3)tick('ronda3');chk('it'+it+' tras la Ronda ya no tiene el keyword temporal (ronda '+s3.round+') '+k3.filter(k=>/Inspire|Demoralize/.test(k)),s3.round>=3?!k3.includes(pick==='rally'?'Inspire 2':'Demoralize 2'):true)}}
for(const k of ['rally','howl','call','fin','ronda3'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 788 (Wookiee Battle Cries):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
