// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// AID (FAQ): «When this unit, IF IT IS NOT SUPPRESSED, would gain 1+ Aim/Dodge/Surge tokens, choose another allied unit that has the Affiliation or unit type listed WITHIN 2 and IN LOS of this unit. The chosen unit may gain 1 of those tokens instead. If it does, this unit gains 1 Suppression token, if able.»
const AT=require(J+'attack.js');
for(let it=0;it<300;it++){const S=E.newGame(D,[{faction:'Rebel',units:[{id:32,upgrades:[]},{id:56,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const [lid,wid]=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=30+i;m.y=18})}
 S.units[S.players[1].units[0]].minis.forEach(m=>{m.x=60;m.y=30});S.units[wid].order={rank:'Corps',faceup:true};
 const near=rnd()<0.7;S.units[wid].minis.forEach((m,i)=>{m.x=near?34+i:50+i});
 const cour=D.units[S.units[lid].def].courage;const sup=Math.floor(rnd()*(cour+2));const L=S.units[lid];L.tokens.suppression=sup;L.tokens.aim=0;L.tokens.standby=0;
 const suppressed=sup>=cour;
 S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:lid,actions:2,done:[],suppressed:false,needRally:false};L.order={rank:'Commander',faceup:true};
 const r=E.apply(D,S,{t:'aim',p:0,uid:lid});if(r.error){chk('aim '+r.error,false);continue}tick('aim');
 const t=r.state.pend&&r.state.pend.find(p=>p.eff==='aid');
 const expect=near&&!suppressed;
 chk('it'+it+' Aid ofrecida sólo si NO está Suprimida y el aliado está a Range 2 (sup '+sup+'/cour '+cour+', cerca '+near+')',!!t===expect);tick(expect?'oferta':'sin');
 if(t){const give=rnd()<0.5;const r2=E.apply(D,r.state,{t:'decide',p:0,choice:give?wid:'keep'});if(r2.error){chk('decide '+r2.error,false);continue}const st=r2.state;
  chk('it'+it+' '+(give?'cede':'se queda')+': Aim del Aid ('+st.units[lid].tokens.aim+'/'+st.units[wid].tokens.aim+')',give?(st.units[lid].tokens.aim===0&&st.units[wid].tokens.aim===1):(st.units[lid].tokens.aim===1&&st.units[wid].tokens.aim===0));
  if(give)chk('it'+it+' cede: gana 1 Supresión',st.units[lid].tokens.suppression===sup+1);tick(give?'give':'keep')}
 else chk('it'+it+' sin Aid: se queda el Aim',r.state.units[lid].tokens.aim===1)}
for(const k of ['oferta','sin','give','keep'])chk('cobertura '+k,(cnt[k]||0)>10);
// Aid: Non-Separatist Unit (Shaak Ti, 152): cualquier unidad aliada no Separatista
for(let it=0;it<100;it++){const fac=['Republic','Rebel','Empire'][it%3];const S=E.newGame(D,[{faction:'Republic',units:[{id:152,upgrades:[]},{id:fac==='Republic'?234:(fac==='Rebel'?47:60),upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 const [sid,aid_]=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=30+i;m.y=18})}
 S.units[S.players[1].units[0]].minis.forEach(m=>{m.x=60;m.y=30});S.units[aid_].minis.forEach((m,i)=>{m.x=34+i});S.units[aid_].order={rank:'Corps',faceup:true};
 const L=S.units[sid];L.tokens.suppression=0;L.tokens.aim=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid:sid,actions:2,done:[],suppressed:false,needRally:false};L.order={rank:'Commander',faceup:true};
 const r=E.apply(D,S,{t:'aim',p:0,uid:sid});if(r.error){chk('aim2 '+r.error,false);continue}tick('shaak');
 const t=r.state.pend&&r.state.pend.find(p=>p.eff==='aid');chk('it'+it+' Shaak Ti: Aid a unidad no Separatista ('+D.units[S.units[aid_].def].faction+')',!!t&&t.opts.includes(aid_))}
chk('cobertura shaak',(cnt.shaak||0)>10);
console.log('ORÁCULO 799 (Aid FAQ):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
