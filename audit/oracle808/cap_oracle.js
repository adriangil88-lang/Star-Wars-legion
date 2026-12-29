// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Repair/Treat X: Capacity Y (mejoras y cartas de unidad): acción disponible, libre/de carta según el texto, y como máximo Y usos.
const AT=require(J+'attack.js');const Army=require(J+'army.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const SRC=[];D.upgrades.forEach((up,ui)=>{if(up.retired)return;const m=/((?:\[(free|card) action\]\s*)?)(Repair|Treat) (\d): Capacity (\d)/.exec(up.txt||'');if(m)SRC.push({up:ui,name:up.name,free:m[2]!=='card',kind:m[3],x:+m[4],cap:+m[5]})});
D.units.forEach((u,i)=>{for(const k of u.kw||[]){const g=/^(Repair|Treat) (\d): Capacity (\d)(?: \((free )?action\))?$/.exec(k);if(g&&!SRC.some(s=>s.unit===i&&s.name===k))SRC.push({unit:i,name:k,free:!!g[4],kind:g[1],x:+g[2],cap:+g[3]})}});
chk('fuentes de Capacity encontradas',SRC.length>=12);
for(const s of SRC){let id=s.unit;if(id===undefined)id=D.units.findIndex((u,i)=>{const r=Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[s.up]}]});return !(r.errors||r.errs||[]).some(e=>/no permitida|retirada/.test(e))});
 if(id<0){chk('unidad para '+s.name,false);continue}const fac=D.units[id].faction;
 const tgtDef=D.units.findIndex((u,i)=>u.faction===fac&&i!==id&&(s.kind==='Repair'?/Droid Trooper$|Vehicle$/.test(u.type.trim()):(/Trooper$/.test(u.type.trim())&&!/Droid/.test(u.type))));
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:s.up!==undefined?[s.up]:[]},...(tgtDef>=0?[{id:tgtDef,upgrades:[]}]:[])],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=1;S.adv=[null,null];
 const [uid,tg]=S.players[0].units;const tgt=tg||uid;for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=10+i*1.4+(k===tgt&&tgt!==uid?5:0);m.y=18})}S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=60+i;m.y=40});
 const U=S.units[uid];U.tokens.suppression=0;U.tokens.standby=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};U.order={rank:'Corps',faceup:true};
 const unc=AT.hasK(D,S.units[tgt],/^Unconcerned$/);
 const cap=(U.caps||[]).find(c=>c.name===s.name);tick('src');
 chk(s.name+': registrada en u.caps con kind '+s.kind+', X='+s.x+', cap='+s.cap+' ('+JSON.stringify(cap&&{k:cap.kind,x:cap.x,c:cap.cap})+')',!!cap&&cap.kind===s.kind&&cap.x===s.x&&cap.cap===s.cap);
 // herir al objetivo (2*cap heridas imposible: heridas en minis)
 const T=S.units[tgt];T.minis.forEach(m=>{m.wounds=0});if(!(s.kind==='Repair'&&unc)){const nm=T.minis.filter(m=>!m.dead).length;const w=(D.units[T.def].w)||2;if(w>1)T.minis[0].wounds=w-1;else if(T.minis.length>1)T.minis[T.minis.length-1].dead=true}
 const aname=s.kind+' '+s.x+' ('+s.name+')';
 const a0=S.cur.actions;const r=E.apply(D,S,{t:'ucard',p:0,uid,name:aname});
 if(r.error){chk(s.name+': acción '+aname+' disponible ('+r.error+') [obj '+D.units[T.def].name+', herida '+T.minis[0].wounds+']',/herid|no hay|objetivo/i.test(r.error)&&false);continue}
 tick('act');let st=r.state;let g=0;while(st.pend&&st.pend.length&&g++<8){const p=st.pend[0];const rr=E.apply(D,st,p.k==='units'?{t:'decide',p:p.p,uids:[p.cand[0]]}:{t:'decide',p:p.p,choice:p.opts[0]});if(rr.error)break;st=rr.state}
 const spent=a0-st.cur.actions;
 {let uses=1,cur=st;for(let k=0;k<s.cap+2;k++){const T2=cur.units[tgt];T2.minis.forEach((m,i)=>{if(!m.dead||m.old===undefined){}});const w=(D.units[T2.def].w)||2;if(w>1)T2.minis[0].wounds=w-1;else if(T2.minis.length>1){const lm=T2.minis.filter(m=>m.dead&&!m.old).length;if(!lm)T2.minis[T2.minis.length-1].dead=true}
  const rep=E.apply(D,cur,{t:'ucard',p:0,uid,name:aname});if(k===0)chk(s.name+': misma acción una sola vez por activación',!!rep.error);cur.cur.done=[];cur.cur.actions=2;cur.phase='activation';cur.sub='acting';const rr=E.apply(D,cur,{t:'ucard',p:0,uid,name:aname});if(rr.error)break;let c2=rr.state,g2=0;while(c2.pend&&c2.pend.length&&g2++<8){const p=c2.pend[0];const r3=E.apply(D,c2,p.k==='units'?{t:'decide',p:p.p,uids:[p.cand[0]]}:{t:'decide',p:p.p,choice:p.opts[0]});if(r3.error)break;c2=r3.state}cur=c2;uses++}
  chk(s.name+': usos totales (Capacity = máx. Heridas en la carta, FAQ) '+uses+' (Capacity '+s.cap+')',uses===s.cap||uses===1&&s.cap>1&&false);tick('uses')}
 chk(s.name+': coste '+spent+' acciones (texto: '+(s.free?'free':'card')+' action)',s.free?spent===0:spent===1)}
chk('cobertura acciones',(cnt.act||0)>=8);
console.log('ORÁCULO 808 (Repair/Treat Capacity):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(v=>console.log(v))
