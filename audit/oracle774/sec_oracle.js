// ORÁCULO 774 (objetivos secundarios: Bring Them to Heel, Sweep and Clear, Marked Targets)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),CS=require(J+'cardsec.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const POOL=Object.entries(D.units).filter(([i,u])=>u.faction==='EMPIRE'&&u.rank!=='Commander').map(([i])=>+i);
const army=n=>{const a=[];while(a.length<n)a.push(POOL[Math.floor(rnd()*POOL.length)]);return a};
const mkG=(name)=>{const A=army(3+Math.floor(rnd()*4)),B=army(3+Math.floor(rnd()*4));const S=E.newGame(D,[{faction:'Empire',units:A.map(id=>({id,upgrades:[]})),hand:[]},{faction:'Empire',units:B.map(id=>({id,upgrades:[]})),hand:[]}],3,{});S.format='standard';S.blue=0;S.round=2+Math.floor(rnd()*3);S.pend=[];
 S.sec={name,st:{chart:[{},{}],used:[0,0],marks:[{},{}],vpMax:{}}};for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.x=10+i;m.y=10;m.ang=0;m.dead=false})}return S};
const crg=(S,id)=>{const u=S.units[id],c=D.units[u.def].courage;return (c===null||c===undefined||c===''||c==='-')?null:c+((u.tours&&u.tours.cour)||0)+(u.cbonus||0)};
// ---- BRING THEM TO HEEL: puntuación en la Fase Final ----
for(let it=0;it<300;it++){const S=mkG('BRING THEM TO HEEL');S.round=it%7===0?1:2+(it%3);const ids=Object.keys(S.units);for(const id of ids)S.units[id].tokens.suppression=Math.floor(rnd()*5);
 const cnt=p=>ids.filter(id=>S.units[id].owner===p&&crg(S,id)!==null&&S.units[id].tokens.suppression>=crg(S,id)).length;
 const exp=[0,1].map(p=>S.round>=2&&cnt(1-p)>cnt(p)?1:0);const bef=S.vp.slice();CS.endScore(D,S,{},[]);const got=[S.vp[0]-bef[0],S.vp[1]-bef[1]];tick('heel');if(exp[0]+exp[1])tick('heel+');
 chk('Heel it'+it+' ronda '+S.round+' VP '+got+' esperado '+exp,got[0]===exp[0]&&got[1]===exp[1])}
// ---- BRING THEM TO HEEL: casillas del cuadro al ganar Supresión ----
for(let it=0;it<300;it++){const S=mkG('BRING THEM TO HEEL');const ids=Object.keys(S.units);for(const id of ids)S.units[id].tokens.suppression=Math.floor(rnd()*4);
 const uid=ids[Math.floor(rnd()*ids.length)],u=S.units[uid],p=1-u.owner;if(rnd()<0.3)S.sec.st.used[p]=S.round;if(rnd()<0.3)S.sec.st.chart[p].panic=true;if(rnd()<0.3)S.sec.st.chart[p].allsupp=true;
 const mine=S.sec.st.chart[p],used=S.sec.st.used[p]===S.round;
 const foes=ids.filter(id=>S.units[id].owner===u.owner);const canSupp=foes.filter(id=>crg(S,id)!==null&&!/Vehicle$/.test(D.units[S.units[id].def].type||''));
 const pan=foes.some(id=>{const c=crg(S,id);return c!==null&&S.units[id].tokens.suppression>=2*c});
 const exp=[];if(!used){if(!mine.panic&&pan)exp.push('panic');if(!mine.allsupp&&canSupp.length&&canSupp.every(id=>S.units[id].tokens.suppression>=1))exp.push('allsupp')}
 S.pend=[];CS.onSuppressed(D,S,uid,[]);const pd=S.pend.find(q=>q.eff==='secHeel');const got=pd?pd.opts.filter(o=>o!=='skip'):[];tick('chart');if(exp.length)tick('chart+');
 chk('Heel cuadro it'+it+' opciones '+got+' esperado '+exp,JSON.stringify(got)===JSON.stringify(exp)&&(!pd||pd.p===p))}
// ---- SWEEP AND CLEAR: casillas al derrotar ----
for(let it=0;it<300;it++){const S=mkG('SWEEP AND CLEAR');const ids=Object.keys(S.units);const a=ids.find(id=>S.units[id].owner===0),fr=rnd()<0.25,d=fr?ids.filter(id=>S.units[id].owner===0&&id!==a)[0]||ids.find(id=>S.units[id].owner===1):ids.find(id=>S.units[id].owner===1);const ua=S.units[a];
 const terr=['allied','contested','enemy'][Math.floor(rnd()*3)];const m=ua.minis[0];
 // celdas del mapa del campo: usar Mission.cell
 S.mission={t:['BBB......RRR'.repeat(1)],name:'T'};S.mission.t=[];for(let j=0;j<12;j++)S.mission.t.push('BBBBBBBB....RRRRRRRRRRRR'.slice(0,24));
 const col=terr==='allied'?'B':terr==='enemy'?'R':'.';const x=col==='B'?1.5:col==='.'?28.5:60.5;m.x=x;m.y=10;S.blue=0;
 const mk=S.sec.st.marks[0];if(rnd()<0.4)mk.any=true;if(rnd()<0.4)mk[terr]=true;if(rnd()<0.2)S.sec.st.used[0]=S.round;
 const skip=(rnd()<0.15);const by=skip?null:a;
 const used=S.sec.st.used[0]===S.round;const exp=(!by||used||S.units[d].owner===0)?[]:['any',terr].filter((x,i,arr)=>arr.indexOf(x)===i&&!mk[x]);
 S.pend=[];CS.onDefeated(D,S,d,by,[]);const pd=S.pend.find(q=>q.eff==='secSweep');const got=pd?pd.opts.filter(o=>o!=='skip'):[];tick('sweep');if(exp.length)tick('sweep+');
 chk('Sweep it'+it+' en '+terr+' opciones '+got+' esperado '+exp,JSON.stringify(got)===JSON.stringify(exp))}
// ---- MARKED TARGETS: 1 VP al rival al derrotar una unidad marcada ----
for(let it=0;it<200;it++){const S=mkG('MARKED TARGETS');const ids=Object.keys(S.units);const d=ids[Math.floor(rnd()*ids.length)];const mk=rnd()<0.5;S.units[d].marked=mk;const bef=S.vp.slice();CS.onDefeated(D,S,d,null,[]);const got=[S.vp[0]-bef[0],S.vp[1]-bef[1]];const exp=[0,0];if(mk)exp[1-S.units[d].owner]=1;tick('mark');if(mk)tick('mark+');
 chk('Marked it'+it+' VP '+got+' esperado '+exp,got[0]===exp[0]&&got[1]===exp[1])}
for(const k of ['heel','heel+','chart','chart+','sweep','sweep+','mark','mark+'])chk('cobertura '+k,(cnt[k]||0)>20);
console.log('ORÁCULO 774 (secundarios):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
