// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// FAQ Repair: objetivo «allied Droid Trooper or Vehicle unit within 1 and LOS»; Treat: «allied non-Droid Trooper unit within 1 and LOS». Tipos y distancia.
const Army=require(J+'army.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const SRC=[['Astromech Droid','REBEL','Repair'],['2-1B Medical Droid','REBEL','Treat'],['R4 Astromech','EMPIRE','Repair'],['FX-9 Medical Droid','EMPIRE','Treat'],['Clone Engineer','REPUBLIC','Repair'],['Clone Medic','REPUBLIC','Treat']];
for(const [un,fac,kind] of SRC){const ui=D.upgrades.findIndex(x=>x&&x.name===un&&!x.retired);const id=D.units.findIndex((u,i)=>u.faction===fac&&!(Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]}).errors||[]).some(e=>/no permitida|retirada/.test(e)));
 if(id<0){chk('unidad para '+un,false);continue}
 const types=[...new Set(D.units.filter(u=>u.faction===fac).map(u=>u.type.trim()))];
 for(const ty of types){const td=D.units.findIndex((u,i)=>u.faction===fac&&u.type.trim()===ty&&i!==id);if(td<0)continue;
  for(const near of [true,false]){
   const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[ui]},{id:td,upgrades:[]}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=1;S.adv=[null,null];
   const [uid,tg]=S.players[0].units;for(const k in S.units){const u=S.units[k];u.deployed=true;u.activated=false;u.minis.forEach((m,i)=>{m.dead=false;m.ang=0;m.x=10+i*1.4+(k===tg?(near?5:20):0);m.y=18})}S.units[S.players[1].units[0]].minis.forEach((m,i)=>{m.x=60+i;m.y=40});
   const U=S.units[uid];U.tokens.suppression=0;U.tokens.standby=0;S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};U.order={rank:'Corps',faceup:true};
   const T=S.units[tg];const w=D.units[td].w||1;if(w>1)T.minis[0].wounds=w-1;else if(T.minis.length>1)T.minis[T.minis.length-1].dead=true;else{T.tokens.ion=1;T.tokens.vdmg=1;T.tokens.poison=1}
   const need=(T.minis[0].wounds||0)>0||T.minis.some(m=>m.dead)||T.tokens.ion||T.tokens.poison;if(!need)continue;
   const okT=kind==='Repair'?/Droid Trooper$|Vehicle$/.test(ty):(/Trooper$/.test(ty)&&!/Droid/.test(ty));
   const exp=okT&&near;
   // (la unidad fuente también es candidata a sí misma si cumple tipo; la miramos aparte)
   const r=E.apply(D,S,{t:'ucard',p:0,uid,name:kind+' '+(D.upgrades[ui].txt.match(new RegExp(kind+' (\\d)'))[1])+' ('+un+')'});tick(kind);
   const cand=r.error?[]:((r.state.pend&&r.state.pend[0]&&r.state.pend[0].cand)||[]);
   chk(un+' ('+kind+') sobre '+ty+(near?' cerca':' lejos')+': candidato='+cand.includes(tg)+' esperado '+exp+(r.error?' ['+r.error+']':''),cand.includes(tg)===exp)}}}
chk('cobertura Repair',(cnt.Repair||0)>10);chk('cobertura Treat',(cnt.Treat||0)>10);
console.log('ORÁCULO 809 (Repair/Treat tipos y rango):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(v=>console.log(v))
