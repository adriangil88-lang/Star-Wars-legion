// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// COMMAND OVERRIDE: «[Separatist Alliance] Only. 2 Advantage tokens. During Issue Orders you may remove 1: choose an allied unit with the AI keyword. The chosen unit issues an Order to itself.»
// Un Scrambler enemigo a Range 1 impide emitir Órdenes a la unidad (también a sí misma).
const rb=27/2/25.4;
const mk=()=>{const arm=(f,ids)=>({faction:f,units:ids.map(id=>({id,upgrades:[]})),hand:[]});const S=E.newGame(D,[arm('Separatist',[182,176,181,159,160,162]),arm('Rebel',[60,60,60])],3,{});S.format='standard';S.round=2;S.adv=[{name:'COMMAND OVERRIDE',tok:2},null];return S};
for(let it=0;it<250;it++){const S=mk();const ids=S.players[0].units;
 const sx=20+rnd()*20,sy=10+rnd()*15;S.objs=[{id:'sc1',name:'Comms Scrambler',kind:'adv',owner:1,x:sx,y:sy,r:0.5}];
 const exp=[];
 ids.forEach((k,i)=>{const u=S.units[k];u.deployed=true;u.defeated=false;u.order=null;const near=rnd()<0.5;const d=near?[1,3,5][Math.floor(rnd()*3)]:[8,11,15][Math.floor(rnd()*3)];const ang=rnd()*6.28;u.minis.forEach((m,j)=>{m.dead=false;m.x=sx+Math.cos(ang)*(d+rb+0.5)+j*0.3;m.y=sy+Math.sin(ang)*(d+rb+0.5);m.ang=0});
  if(rnd()<0.2)u.order={rank:'Corps',faceup:true};
  const ai=(D.units[u.def].kw||[]).some(x=>/^AI(:|$)/.test(typeof x==='string'?x:(x.name||x.k||JSON.stringify(x))));
  const blocked=near;tick(near?'cerca':'lejos');
  if(!u.order&&ai&&!blocked)exp.push(k)});
 S.pend=[];const ev=[];CF.beginIssue(D,S,{rnd},0,ev);
 const top=S.pend&&S.pend[0];
 if(!exp.length){chk('it'+it+' sin candidatos: no se ofrece ('+(top&&top.eff)+')',!top||top.eff!=='advIssue');tick('vacío');continue}
 chk('it'+it+' se ofrece advIssue',!!top&&top.eff==='advIssue');if(!top||top.eff!=='advIssue')continue;
 S.turn=0;const r=E.apply(D,S,{t:'decide',p:0,choice:'use'});if(r.error){chk('use error '+r.error,false);continue}
 const t2=r.state.pend&&r.state.pend[0];chk('it'+it+' pide unidad',!!t2&&t2.eff==='coUnit');if(!t2||t2.eff!=='coUnit')continue;tick('cand');
 chk('it'+it+' candidatos '+t2.cand+' esperados '+exp,[...t2.cand].sort().join()===[...exp].sort().join());
 chk('it'+it+' 1 ficha gastada ('+r.state.adv[0].tok+')',r.state.adv[0].tok===1);
 const r2=E.apply(D,r.state,{t:'decide',p:0,uids:[exp[0]]});chk('it'+it+' orden a sí misma sin error '+r2.error,!r2.error);if(!r2.error)chk('it'+it+' unidad con orden',!!r2.state.units[exp[0]].order)}
for(const k of ['cerca','lejos','vacío','cand'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 777 (Command Override):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
