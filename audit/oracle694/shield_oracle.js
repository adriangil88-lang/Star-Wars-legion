// ORÁCULO 694: Force Enhanced Defense («Esta unidad gana Shielded 1. Al inicio de su Activación, puede voltear hasta 1 de sus fichas de Escudo inactivas»): shMax con/sin la mejora, y la decisión al inicio de la Activación (voltear 1 / no / sin fichas inactivas / sin la mejora).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UPI=D.upgrades.findIndex(u=>u.name==='Force Enhanced Defense');
function run(id,fac,withUp,sh,choice){const S=E.newGame(D,[{faction:fac,units:[{id,upgrades:withUp?[UPI]:[]}],hand:[]},{faction:fac==='Rebel'?'Empire':'Rebel',units:[{id:fac==='Rebel'?103:47}],hand:[]}],4);
 for(const k of Object.keys(S.units))S.units[k].deployed=true;const a=S.players[0].units[0];const u=S.units[a];
 u.minis.forEach((m,i)=>{m.x=30;m.y=30+i*2;m.ang=0});S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=30;m.y=90+i*2;m.ang=0});
 const mx=At.shMax(D,u);if(sh!==null)u.sh=sh;
 S.round=1;S.phase='activation';S.turn=0;S.lastPass=[false,false];S.sub='choose';u.order={rank:D.units[id].rank,faceup:true};
 let r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error)return{err:r.error};let st=r.state;
 const pd=(st.pend||[]).find(q=>q.data&&q.data.kind==='shield');const had=!!pd;
 if(pd){r=E.apply(D,st,{t:'decide',p:0,choice});if(r.error)return{err:r.error};st=r.state}
 return{mx,had,sh:st.units[a].sh}}
const cases=[
 ['Luke sin mejora: sin Shielded',22,'Rebel',false,null,'use',x=>x.mx===0&&!x.had],
 ['Luke con mejora: Shielded 1 y 0 activas → pregunta; voltear → 1',22,'Rebel',true,0,'use',x=>x.mx===1&&x.had&&x.sh===1],
 ['Luke con mejora, 0 activas, no voltear → 0',22,'Rebel',true,0,'skip',x=>x.mx===1&&x.had&&x.sh===0],
 ['Luke con mejora y ficha ya activa (1/1): no pregunta',22,'Rebel',true,1,'use',x=>x.mx===1&&!x.had&&x.sh===1],
 ['Clone Commandos (Shielded 1 propio) + mejora → Shielded 2, 0 activas: voltear solo 1',133,'Republic',true,0,'use',x=>x.mx===2&&x.had&&x.sh===1],
 ['Clone Commandos + mejora, 1 activa: voltea 1 más → 2',133,'Republic',true,1,'use',x=>x.mx===2&&x.had&&x.sh===2],
 ['Clone Commandos sin mejora, 0 activas: no pregunta (no es la mejora)',133,'Republic',false,0,'use',x=>x.mx===1&&!x.had&&x.sh===0]];
for(const[nm,id,fac,w,sh,ch,f] of cases){tick('Q');const x=run(id,fac,w,sh,ch);chk(nm+': '+JSON.stringify(x),!x.err&&f(x))}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===7);
console.log('ORÁCULO 694 (Force Enhanced Defense): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Shielded acumulado con el propio de la unidad (Shielded 1 + 1 = 2 sin fuente); la mejora solo en unidades Force.');
