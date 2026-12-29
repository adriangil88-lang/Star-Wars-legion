// ORÁCULO 755 (Engaged: sólo Withdraw; Withdraw velocidad 1, no ataque/Standby tras Withdraw; Disengage con un único enemigo).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
// Valores independientes (plantillas físicas de Legion: velocidad 1/2/3 = 75/125/175 mm; base pequeña 27 mm; campo estándar 72x36 pulgadas)
const MM=25.4,TEMPL={1:75/MM,2:125/MM,3:175/MM},BASE_S=27/MM;
const start=(id,o)=>{o=o||{};let S=E.newGame(D,[{faction:'Empire',units:[{id,upgrades:[]},{id:83,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:36,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],5,{});for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach(m=>{m.x=20;m.y=18;m.ang=0});S.units.u2.minis.forEach(m=>{m.x=10;m.y=5;m.ang=0});S.units.u3.minis.forEach((m,i)=>{m.x=60+i*1.5;m.y=30;m.ang=0});S.units.u4.minis.forEach(m=>{m.x=65;m.y=5;m.ang=0});
 if(o.mod)o.mod(S);S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy']);S.units.u1.order={faceup:true,rank:'Heavy'};
 S=E.apply(D,S,{t:'activate',p:0,uid:'u1'}).state;for(let g=0;g<4&&S.pend&&S.pend.length;g++){const q=S.pend[0];const r=E.apply(D,S,{t:'decide',p:q.p,choice:q.opts.includes('skip')?'skip':q.opts[0],uids:[]});if(r.error)break;S=r.state}
 return {get S(){return S},ap(x){const r=E.apply(D,S,x);if(r.error)return r.error;S=r.state;return null}}};
const mv=(w,dx,dy,sp,extra)=>w.ap(Object.assign({t:'move',p:0,uid:'u1',speed:sp,pos:[{x:20+dx,y:18+(dy||0),ang:0}]},extra||{}));


const eng=S=>{S.units.u3.minis.forEach((m,i)=>{m.x=20+BASE_S+(i?20:0.0);m.y=18;m.ang=0})};
const eng2=S=>{eng(S);S.units.u4.minis.forEach(m=>{m.x=20-BASE_S;m.y=18;m.ang=0})};
const wd=(w,x,y,sp)=>w.ap({t:'move',p:0,uid:'u1',speed:sp||1,withdraw:true,pos:[{x,y:y===undefined?18:y,ang:0}]});
const L1=TEMPL[1]+BASE_S;
// 1. Engaged: Move normal prohibido
{const w=start(155,{mod:eng});tick('eng');chk('Engaged: Move normal → error "Withdraw"',/Withdraw/.test(w.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:15,y:18,ang:0}]})||''));
 const w0=start(155);tick('eng');chk('sin enemigo en contacto: Move normal ok',w0.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:15,y:18,ang:0}]})===null);
 const wn=start(155,{mod:S=>{S.units.u3.minis.forEach((m,i)=>{m.x=20+BASE_S+0.5+(i?20:0);m.y=18;m.ang=0})}});tick('eng');chk('enemigo a 0,5 in (sin contacto): no Engaged → Move normal ok',wn.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:15,y:18,ang:0}]})===null)}
// 2. Withdraw: velocidad 1, sólo estando Engaged
{const w=start(155,{mod:eng});tick('wd');chk('Withdraw dentro de plantilla 1 ok',wd(w,20-(L1-0.1))===null&&w.S.cur.actions===1);
 const w2=start(155,{mod:eng});tick('wd');chk('Withdraw más allá de la plantilla de velocidad 1 → error',/plantilla/.test(wd(w2,20-(L1+0.3))||''));
 const w3=start(155,{mod:eng});tick('wd');chk('Withdraw pidiendo velocidad 2 se limita a 1 (fuera de plantilla 1 → error)',/plantilla/.test(wd(w3,20-(TEMPL[2]+BASE_S-0.2),18,2)||''));
 const w4=start(155);tick('wd');chk('Withdraw sin estar Engaged → error',/no est/.test(wd(w4,17)||''));
 const w5=start(155,{mod:eng});wd(w5,20-(L1-0.1));tick('wd');chk('tras Withdraw: Standby → error',/Withdraw/.test(w5.ap({t:'standby',p:0,uid:'u1'})||''));
 tick('wd');chk('tras Withdraw: Attack → error',/Withdraw/.test(w5.ap({t:'attack',p:0,uid:'u1',target:'u3',choices:[{mini:0,weapon:0}]})||''));
 tick('wd');chk('tras Withdraw: Aim sí permitido',w5.ap({t:'aim',p:0,uid:'u1'})===null)}
{const w=start(155,{mod:eng});w.S.cur.done.push('attack');tick('wd');chk('Attack y luego Withdraw (Trooper) → error',/Withdraw/.test(wd(w,20-(L1-0.1))||''));
 const w2=start(155,{mod:eng});w2.S.cur.done.push('standby');tick('wd');chk('Standby y luego Withdraw → error',/Withdraw/.test(wd(w2,20-(L1-0.1))||''));
 const w3=start(155,{mod:eng});w3.S.cur.done.push('aim');tick('wd');chk('Aim y luego Withdraw sí permitido',wd(w3,20-(L1-0.1))===null)}
// 3. Disengage (Cad Bane): puede mover normal si está Engaged con 1 sola unidad; con 2 no
{const w=start(80,{mod:eng});const e=w.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:20-(TEMPL[2]+BASE_S-0.2),y:18,ang:0}]});tick('dis');chk('Disengage con 1 enemigo en contacto: Move normal permitido ('+e+')',e===null);
 const w2=start(80,{mod:S=>{S.units.u3.minis.forEach((m,i)=>{m.x=20+BASE_S+(i?20:0);m.y=18;m.ang=0});S.units.u4.minis.forEach(m=>{m.x=20-BASE_S;m.y=18;m.ang=0})}});tick('dis');chk('Disengage con 2 unidades enemigas en contacto: sólo Withdraw',/Withdraw/.test(w2.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:14,y:25,ang:0}]})||''));
 const w3=start(155,{mod:eng});tick('dis');chk('sin Disengage (Chewbacca 155): Engaged con 1 enemigo → sólo Withdraw',/Withdraw/.test(w3.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:15,y:18,ang:0}]})||''))}
// 4. Pivot de Trooper (base pequeña) Engaged → error (sin muesca); Aim/Dodge/Recover siguen permitidos Engaged
{const w=start(155,{mod:eng});tick('eng');chk('Engaged: Aim permitido',w.ap({t:'aim',p:0,uid:'u1'})===null);tick('eng');chk('Engaged: Dodge permitido',w.ap({t:'dodge',p:0,uid:'u1'})===null)}
for(const k of ['eng','wd','dis'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 755 (Engaged/Withdraw/Disengage): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
