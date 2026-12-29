// ORÁCULO 772 (OUTFLANK: las unidades con Vanguard no pueden ser transportadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Mission=require(J+'mission.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Carta OUTFLANK: «each player chooses up to 3 of their non-Commander units that are not being transported. Each chosen unit gains a Vanguard token». El Vanguard se elige en el Setup de la misión (antes de elegir la unidad transportada), así que una unidad con Vanguard nunca debe poder elegirse como transportada.
const ids=[[15,47,31,47,15],[75,60,69,61,60],[97,69,60,60,73]],fac=['Rebel','Empire','Empire'];
for(let it=0;it<240;it++){const k=it%3,mk=(f,a)=>({faction:f,units:a.map(id=>({id,upgrades:[]})),hand:[]});
 const S=E.newGame(D,[mk(fac[k],ids[k]),mk('Empire',[60,69])],3,{});S.format='standard';S.blue=it%2;S.round=1;S.mission=Mission.setup(D,S,rnd,'OUTFLANK',false);S.pend=[];
 const mine=S.players[0].units;const vg=new Set();mine.forEach(id=>{if(rnd()<0.5){S.units[id].vanguard=true;vg.add(id)}});
 CF.upSetup(D,S,null);tick('setup');
 for(const pd of S.pend.filter(q=>q.eff==='transportPick'&&q.p===0)){const src=pd.data.src;
  const exp=mine.filter(x=>x!==src&&!vg.has(x)&&/Trooper$/.test((D.units[S.units[x].def].type||'').trim())).sort();tick('pick');if(exp.length!==mine.length-1-[...vg].filter(x=>x!==src).length)tick('filt');
  chk('it'+it+' fuente '+src+' candidatos '+[...pd.cand].sort()+' esperado '+exp+' (Vanguard '+[...vg]+')',JSON.stringify([...pd.cand].sort())===JSON.stringify(exp))}}
for(const k of ['setup','pick'])chk('cobertura '+k,(cnt[k]||0)>50);
console.log('ORÁCULO 772 (Vanguard y Transport):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,6).forEach(v=>console.log(v))
