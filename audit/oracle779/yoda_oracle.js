// 
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// YODA: «When a miniature in this unit is defeated, after the effect is resolved, you may ready this card.» (agotada → lista sólo si se derrota una miniatura en ESTA resolución)
const AT=require(J+'attack.js');
const mk=()=>{const arm=(f,ids,up)=>({faction:f,units:ids.map(id=>({id,upgrades:up})),hand:[]});const S=E.newGame(D,[arm('Republic',[244,244],[504]),arm('Empire',[60],[])],3,{});for(const k in S.units){const u=S.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.wounds=0;m.x=10+i;m.y=10})}return S};
for(let it=0;it<300;it++){const S=mk();const uid=S.players[0].units[0];const U=S.units[uid];const ev=[];if(rnd()<0.5)ev.push({t:'down',unit:uid,fake:true});
 for(let step=0;step<8&&!U.defeated;step++){
  const exh=rnd()<0.6;U.upx=exh?{Yoda:'X'}:{};
  const dead0=U.minis.filter(m=>m.dead).length;const w=rnd()<0.35?0:1+Math.floor(rnd()*2);AT.woundUnit(D,U,w,ev,uid,null);
  const killed=U.minis.filter(m=>m.dead).length>dead0;const ready=!(U.upx&&U.upx.Yoda);
  const alive=!U.defeated;tick(killed?'kill':'nokill');if(exh)tick('exh');
  // si la unidad queda derrotada el estado de la carta es irrelevante
  const ym=U.minis.some(m=>m.up===504&&!m.dead);tick(ym?'ymini':'sin-ymini');
  if(alive&&ym)chk('it'+it+' paso'+step+' agotada='+exh+' derrotadas='+(U.minis.filter(m=>m.dead).length-dead0)+' lista='+ready+' esperado '+((exh&&killed)||!exh),ready===((exh&&killed)||!exh))}}
for(const k of ['kill','nokill','exh','ymini'])chk('cobertura '+k,(cnt[k]||0)>10);
console.log('ORÁCULO 779 (Yoda ready):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
