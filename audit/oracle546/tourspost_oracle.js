// ORÁCULO 546: secuencia post-batalla de Tours of Duty (Tours.awardSP / awardXP / endArc / reinforcementBonus). Fuente: D.tours.post_battle_rolls (SP: «2 SP por jugar; 1 dado rojo de defensa: BLOCK => +1 SP; SURGE => +1 SP solo si ganó»; Exp: «+1 Exp por participar, +1 por Contesting/objetivo, +3 Most Feared Rival»), tabla Exp→VR (0-4:0, 5-12:1, 13-24:2, 25-39:3, 40-49:4, 50+:5), VR máx por rango (Commander 5, Operative 4, resto 3, +Special Training, tope 5), Story Arc (reputación +1; las 3 agendas cumplidas: +1 Rep y +3 SP), refuerzos «+50 pts por cada punto de Reputación que el rival tiene de más» (rulebook_delta / Reputación), Spread Thin −1 SP.
// SP: 6 caras del dado rojo (índices 0-2 BLOCK, 3 SURGE, 4-5 blanco) × ganar/perder × Spread Thin; XP: combinaciones de participación/objetivo/feared sobre unidades con XP en los bordes de VR, tope de XP en VR máx, lista de unidades que suben de VR; Arc: agendas 0/1/2/3 cumplidas; refuerzos: rep propia/rival 0-4.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs'),vm=require('vm');
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const ctx=vm.createContext({Army,console});ctx.root=ctx;vm.runInContext(fs.readFileSync(J+'tours.js','utf8'),ctx);const T=ctx.Tours;
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||11)===0)ok=!ok;if(!ok)viol.push(m)};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const VRX=xp=>xp>=50?5:xp>=40?4:xp>=25?3:xp>=13?2:xp>=5?1:0;const THR=[0,5,13,25,40,50];
const MAXR={Commander:5,Operative:4,Corps:3,'Special Forces':3,Support:3,Heavy:3};
const face=i=>()=>(i+0.5)/6; // i 0-2 block, 3 surge, 4-5 blank
const nm=['block','block','block','surge','blank','blank'];
const reg=()=>{const Rg=T.newRegister('t','REBEL');Rg.cp=99999;return Rg};
const unit=(rk)=>D.units.findIndex(u=>u.faction==='REBEL'&&u.rank===rk&&!u.retired&&!u.old&&u.dup_of==null&&!(u.bul>=1)&&u.img&&!(u.kw||[]).some(k=>/Detachment|Mercenary/.test(k)));
// SP
for(const won of [true,false])for(const st of [false,true])for(let i=0;i<6;i++){const Rg=reg();T.addUnit(D,Rg,unit('Commander'),'P',{});if(st)Rg.dossiers[0].trait='Story Arc Defining Trait: Spread Thin';Rg.sp=0;
 let g=2;if(nm[i]==='block')g++;else if(nm[i]==='surge'&&won)g++;if(st)g=Math.max(0,g-1);
 const r=T.awardSP(Rg,face(i),won);tick('SP');chk('SP cara '+i+' ('+nm[i]+') '+(won?'ganó':'perdió')+(st?' Spread Thin':'')+': +'+g+' (motor '+Rg.sp+')',Rg.sp===g&&r.gain===g)}
// refuerzos
for(let a=0;a<5;a++)for(let b=0;b<5;b++){tick('RB');chk('refuerzos propio '+a+' rival '+b+' = '+Math.max(0,b-a)*50,T.reinforcementBonus({rep:a},{rep:b})===Math.max(0,b-a)*50)}
// Arc
for(let n=0;n<=3;n++){const Rg=reg();Rg.sp=1;Rg.rep=2;Rg.arc={name:'x',agendas:[0,1,2].map(k=>({name:'a'+k,need:2,prog:k<n?2:1}))};const r=T.endArc(Rg);tick('ARC');
 const all=n===3;chk('endArc '+n+'/3 agendas: Rep '+(2+1+(all?1:0))+' SP '+(1+(all?3:0))+' (motor '+Rg.rep+'/'+Rg.sp+')',Rg.rep===2+1+(all?1:0)&&Rg.sp===1+(all?3:0)&&r.allThree===all&&Rg.arc.agendas.every(a=>a.prog===0))}
// XP
for(const rk of ['Corps','Commander','Operative']){const uid=unit(rk);if(uid<0)continue;const mx=MAXR[rk];
 for(const xp0 of [0,4,5,12,13,24,25,39,40,49,50]){for(const [lbl,part,obj,fear] of [['part',1,0,0],['part+obj',1,1,0],['part+obj+fear',1,1,1],['fear',0,0,1],['ninguno',0,0,0]]){
  const Rg=reg();const o=T.addUnit(D,Rg,uid,'N',{});const d=o.dossier;d.xp=xp0;d.vrEarned=Math.min(mx,VRX(xp0));
  const vr0=Math.min(mx,VRX(xp0));const capped=vr0>=mx&&xp0>=THR[mx];let gain=0;if(!capped){if(part)gain+=1;if(obj)gain+=1;if(fear)gain+=3}
  // añadir: el tope se evalúa por cada incremento (el motor suma uno a uno), por tanto con XP justo bajo el umbral de VR máx el 2.º/3.º incremento puede quedar bloqueado: calcularlo en el orden participar, objetivo, feared
  let x=xp0,v=vr0;const incs=[];if(part)incs.push(1);if(obj)incs.push(1);if(fear)incs.push(3);for(const n of incs){if(Math.min(mx,VRX(x))>=mx&&x>=THR[mx])continue;x+=n}
  const ups=T.awardXP(D,Rg,part?[d.id]:[],obj?[d.id]:[],fear?d.id:null,{});tick('XP');
  const vr1=Math.min(mx,VRX(x));chk(rk+' XP '+xp0+' '+lbl+': XP final '+x+' (motor '+d.xp+')',d.xp===x);chk(rk+' XP '+xp0+' '+lbl+': sube de VR '+(vr1>vr0)+' (motor '+ups.includes(d.id)+')',ups.includes(d.id)===(vr1>vr0));chk(rk+' XP '+xp0+' '+lbl+': vrEarned '+vr1,d.vrEarned===Math.max(Math.min(mx,VRX(xp0)),vr1))}}}
// varias unidades: solo participantes ganan
{const Rg=reg();const a=T.addUnit(D,Rg,unit('Commander'),'P',{}).dossier,b=T.addUnit(D,Rg,unit('Corps'),'',{}).dossier;T.awardXP(D,Rg,[a.id],[],null,{});tick('XP2');chk('XP: solo participantes ganan (a=1,b=0)',a.xp===1&&b.xp===0);T.awardXP(D,Rg,[a.id,b.id],[b.id],a.id,{});chk('XP: a +1+3, b +1+1 → a=5,b=2',a.xp===5&&b.xp===2)}
for(const k of ['SP','RB','ARC','XP','XP2'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=1);
console.log('ORÁCULO 546 (Tours of Duty: secuencia post-batalla — awardSP, awardXP, endArc, reinforcementBonus): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: el tope de XP en VR máximo no consta literal en data (se espera por la tabla Exp→VR); bonus de Paragon Command Cards (opts.bonus) y Played Out; reputación al ganar/perder; Special Training con XP');
