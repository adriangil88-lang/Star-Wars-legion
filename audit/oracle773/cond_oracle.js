// ORÁCULO 773 (cartas de Condición: Black Ops, Cunning Deployment, Rapid Deployment, Armored Assault)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js'),Attack=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const byF=f=>Object.entries(D.units).filter(([i,u])=>u.faction===f&&!u.dup_of&&!/Commander/.test(u.rank)||0).map(([i])=>+i);
const FAC={'BLACK OPS':['Empire','EMPIRE'],'CUNNING DEPLOYMENT':['Empire','EMPIRE'],'RAPID DEPLOYMENT':['Republic','REPUBLIC'],'ARMORED ASSAULT':['Separatist','SEPARATIST']};
const pickArmy=(F,n)=>{const pool=Object.entries(D.units).filter(([i,u])=>u.faction===F&&u.rank!=='Commander').map(([i])=>+i);const out=[];while(out.length<n)out.push(pool[Math.floor(rnd()*pool.length)]);return out};
const hasKwU=(S,u,re)=>Attack.hasK(D,u,re);
for(const name of Object.keys(FAC)){const [fa,FA]=FAC[name];for(let it=0;it<120;it++){
 const ids=pickArmy(FA,2+Math.floor(rnd()*5));const S=E.newGame(D,[{faction:fa,units:ids.map(id=>({id,upgrades:[]})),hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]}],hand:[]}],3,{});
 S.round=1;S.adv=[{name},null];S.pend=[];const mine=S.players[0].units;
 // minis muertas aleatorias (el recuento de la carta es de miniaturas actuales)
 mine.forEach(id=>{const u=S.units[id];const t=1+Math.floor(rnd()*9);while(u.minis.filter(m=>!m.dead).length<t)u.minis.push(Object.assign({},u.minis[0],{up:99,dead:false}));let k=u.minis.length-1;while(u.minis.filter(m=>!m.dead).length>t&&k>=0){u.minis[k].dead=true;k--}if(rnd()<0.3&&u.minis.length>8)u.minis.length=8})
 CF.afterPools(D,S,{},[]);const pd=S.pend.find(q=>q.p===0&&q.k==='units');tick(name);
 const D_=id=>D.units[S.units[id].def],alive=id=>S.units[id].minis.filter(m=>!m.dead).length,tr=id=>/Trooper$/.test((D_(id).type||'').trim()),veh=id=>/Vehicle/.test(D_(id).type||'');
 let exp,min,max;
 if(name==='BLACK OPS'){exp=mine.filter(id=>tr(id)&&['Corps','Special Forces'].includes(D_(id).rank)&&alive(id)<=6);min=1;max=1}
 if(name==='CUNNING DEPLOYMENT'){exp=mine.slice();min=Math.min(3,mine.length);max=min}
 if(name==='RAPID DEPLOYMENT'){exp=mine.filter(id=>D_(id).rank==='Corps'&&/Clone Trooper/.test(D_(id).type));min=0;max=2}
 if(name==='ARMORED ASSAULT'){exp=mine.filter(id=>veh(id));min=0;max=3}
 if(!exp.length){chk(name+' it'+it+' sin candidatas: sin decisión',!pd);continue}
 tick('pos');chk(name+' it'+it+' candidatas '+(pd&&pd.cand)+' min'+(pd&&pd.min)+' max'+(pd&&pd.max)+' esperado '+exp+' min'+Math.min(min,exp.length)+' max'+Math.min(max,exp.length),!!pd&&JSON.stringify([...pd.cand].sort())===JSON.stringify([...exp].sort())&&pd.min===Math.min(min,exp.length)&&pd.max>=Math.min(max,exp.length)&&pd.max<=max);
 if(!pd)continue;
 const n=pd.min+Math.floor(rnd()*(pd.max-pd.min+1));const sel=[...pd.cand].sort(()=>rnd()-0.5).slice(0,n);
 const before=sel.map(id=>({a:S.units[id].tokens.aim,d:S.units[id].tokens.dodge,inf:hasKwU(S,S.units[id],/^Infiltrate$/),rf:hasKwU(S,S.units[id],/^Reinforcements/)}));
 const others=mine.filter(id=>!sel.includes(id)).map(id=>[S.units[id].tokens.aim,S.units[id].tokens.dodge]);
 const r=E.apply(D,S,{t:'decide',p:0,uids:sel});if(r.error){chk(name+' it'+it+' decidir: '+r.error,false);continue}const S2=r.state||S;
 sel.forEach((id,k)=>{const u=S2.units[id],b=before[k];let ok=true;
  if(name==='BLACK OPS'){ok=b.inf?(u.tokens.aim===b.a+1&&u.tokens.dodge===b.d+1):(hasKwU(S2,u,/^Infiltrate$/)&&u.tokens.aim===b.a&&u.tokens.dodge===b.d)}
  if(name==='CUNNING DEPLOYMENT')ok=u.tokens.dodge===b.d+1&&u.tokens.aim===b.a;
  if(name==='RAPID DEPLOYMENT')ok=hasKwU(S2,u,/^Reinforcements/);
  if(name==='ARMORED ASSAULT')ok=u.tokens.aim===b.a+1&&u.tokens.dodge===b.d;
  tick('app');chk(name+' it'+it+' aplicación en '+id+' (Infiltrate previo '+b.inf+', aim '+u.tokens.aim+', dodge '+u.tokens.dodge+')',ok)});
 mine.filter(id=>!sel.includes(id)).forEach((id,k)=>{const u=S2.units[id];tick('no');chk(name+' it'+it+' no elegida '+id+' sin cambios',u.tokens.aim===others[k][0]&&u.tokens.dodge===others[k][1])})}}
for(const k of ['pos','app','no'])chk('cobertura '+k,(cnt[k]||0)>50);
console.log('ORÁCULO 773 (Condiciones):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
