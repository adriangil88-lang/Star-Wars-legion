// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// «At the start of the End Phase, ready this card» (Adaptive Combat Network, Veteran Clone Pilot/Protector: «During the End Phase, ready this card»; Imperial Probe Droid: «At the start of each End Phase, ready this card»)
// Se recorre D.upgrades buscando TODA mejora cuyo texto diga que se endereza en la Fase Final y se comprueba que el motor lo hace.
const need=[];D.upgrades.forEach((u,i)=>{const t=u.txt||'';if(/(?:At the start of (?:each|the) End Phase, ready this card|During the End Phase, ready this card|Ready this card during the End Phase)/.test(t))need.push(i)});
const unitFor=i=>{const r=D.upgrades[i].restr||{};const fac={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};const u=D.units.findIndex(x=>x.rank==='Corps'&&x.type.trim()==='Trooper'&&x.faction==='EMPIRE');return {id:u,f:'Empire'}};
chk('hay mejoras que se enderezan en la Fase Final ('+need.map(i=>D.upgrades[i].name)+')',need.length>=4);
for(const i of need){const nm=D.upgrades[i].name;
 for(let it=0;it<40;it++){const arm=(f,ids,ups)=>({faction:f,units:ids.map(id=>({id,upgrades:ups})),hand:[]});const {id,f}=unitFor(i);
  const S=E.newGame(D,[arm(f,[id,id],[i]),arm('Rebel',[3],[])],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
  const exh=[];for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=true;u.order=null;u.minis.forEach((m,j)=>{m.dead=false;m.x=10+j;m.y=10+(+k.slice(1))*3});u.upx={};if(u.owner===0&&rnd()<0.6){u.upx[nm]='x';exh.push(k)}}
  S.players.forEach(p=>{p.pool=[];p.pass=0});S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[true,true];S.passed=[true,true];
  const r=E.apply(D,S,{t:'pass',p:0});if(r.error){chk(nm+' pass error '+r.error,false);continue}
  let st=r.state,g=0;while(st.pend&&st.pend.length&&g++<20){const t=st.pend[0];const rr=E.apply(D,st,{t:'decide',p:t.p,choice:(t.opts||[])[0]});if(rr.error)break;st=rr.state}
  tick(nm);for(const k of exh)chk(nm+' it'+it+' unidad '+k+' sigue agotada tras la Fase Final ('+JSON.stringify(st.units[k].upx)+')',st.units[k].upx[nm]!=='x'&&st.round>=3)}}
for(const i of need)chk('cobertura '+D.upgrades[i].name,(cnt[D.upgrades[i].name]||0)>=30);
console.log('ORÁCULO 784 (enderezar en la Fase Final):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
