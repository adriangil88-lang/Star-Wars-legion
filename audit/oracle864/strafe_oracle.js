// ORÁCULO 864 (FAQ Strafe Move + Hover Reverse): movimiento lateral de unidades Hover con peana con muescas
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),GEO=require(J+'geometry.js'),AT=require(J+'attack.js'),AI=require(J+'ai.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const mk=(name,ang)=>{const S=E.newGame(D,[{faction:({EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'})[String(D.units[nm(name)].faction).toUpperCase()],units:[{id:nm(name)}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]}],7,{});S.format='standard';S.round=2;for(const id in S.units)S.units[id].deployed=true;S.adv=[null,null];
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30;m.y=30;m.ang=ang;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60;m.y=60+i*1.2;m.dead=false});
 S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};S.units[Z].order={rank:'Corps',faceup:true};
 let r=E.apply(D,S,{t:'activate',p:0,uid:X});let g=0;while(r&&r.state&&r.state.pend&&r.state.pend.length&&g++<6){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts&&pd.opts[0]})}
 return {S:r.state||S,X}};
const mv=(S,X,o)=>{const u=S.units[X];const m=u.minis[0];return E.apply(D,S,Object.assign({t:'move',p:0,uid:X,speed:o.speed,pos:u.minis.map((mm,i)=>({x:m.x+o.dx+(mm.x-m.x),y:m.y+o.dy+(mm.y-m.y),ang:o.ang}))},o.extra||{}))};
const name='Infantry Support Platform';const sp=D.units[nm(name)].speed;
// 1) Strafe recto hacia +x con el frente mirando +y (ang=π/2): desplazamiento perpendicular al frente, mismo frente
{const {S,X}=mk(name,Math.PI/2);const L=GEO.templateLen(Math.max(1,sp-1),true);
 const r=mv(S,X,{speed:Math.max(1,sp-1),dx:L*0.9,dy:0,ang:Math.PI/2,extra:{strafe:-1}});const r2=mv(S,X,{speed:Math.max(1,sp-1),dx:L*0.9,dy:0,ang:Math.PI/2,extra:{strafe:1}});
 chk('Strafe lateral recto (frente +y, avance +x) legal con algún lado',!(r.error&&r2.error));tick('side');
 const r3=mv(S,X,{speed:sp,dx:0,dy:L*0.9,ang:Math.PI/2,extra:{}});chk('el mismo desplazamiento sin Strafe hacia el costado NO es legal',!!mv(S,X,{speed:sp,dx:L*0.9,dy:0,ang:Math.PI/2,extra:{}}).error);tick('nostr');
 const r4=mv(S,X,{speed:Math.max(1,sp-1),dx:0,dy:L*0.9,ang:Math.PI/2,extra:{strafe:1}});chk('Strafe hacia delante (eje de muesca perpendicular al avance): rechazado',!!r4.error);tick('fwd')}
// 2) Strafe reduce la Velocidad en 1 (mín 1): no se puede usar la plantilla completa
{const {S,X}=mk(name,Math.PI/2);const Lfull=GEO.templateLen(sp,true),Lm=GEO.templateLen(Math.max(1,sp-1),true);
 if(Lfull>Lm+0.05){const r=mv(S,X,{speed:sp,dx:Lfull*0.95,dy:0,ang:Math.PI/2,extra:{strafe:1}}),r2=mv(S,X,{speed:sp,dx:Lfull*0.95,dy:0,ang:Math.PI/2,extra:{strafe:-1}});chk('Strafe a Velocidad completa: rechazado',!!r.error&&!!r2.error);tick('speed')}}
// 3) solo Hover: unidad sin Hover (AT-ST) rechazada
{const {S,X}=mk('AT-ST',Math.PI/2);const L=GEO.templateLen(1,true);const r=mv(S,X,{speed:1,dx:L*0.8,dy:0,ang:Math.PI/2,extra:{strafe:1}}),rb=mv(S,X,{speed:1,dx:L*0.8,dy:0,ang:Math.PI/2,extra:{strafe:-1}});chk('sin Hover no puede hacer Strafe Move',!!r.error&&!!rb.error);tick('nohover')}
// 4) lado inválido y sin desplazamiento
{const {S,X}=mk(name,Math.PI/2);const L=GEO.templateLen(Math.max(1,sp-1),true);const r=mv(S,X,{speed:Math.max(1,sp-1),dx:L*0.9,dy:0,ang:Math.PI/2,extra:{strafe:'1'}}),r1=mv(S,X,{speed:Math.max(1,sp-1),dx:L*0.9,dy:0,ang:Math.PI/2,extra:{strafe:'-1'}});chk('lado de Strafe no numérico (±1) rechazado',!!r.error&&!!r1.error);tick('bad');
 const r0=mv(S,X,{speed:1,dx:0,dy:0,ang:Math.PI/2,extra:{strafe:1}});chk('Strafe sin desplazarse rechazado',!!r0.error);tick('still')}
// 5) Reverse de Hover desde la IA/UI: AI.moveTo hacia atrás con un Hover produce Reverse
{const {S,X}=mk(name,Math.PI/2);const a=AI.moveTo(D,S,0,X,30,30-3);chk('Hover: destino detrás -> Reverse (FAQ Hover)',!!a&&(a.reverse===true));tick('rev')}
// 6) la IA/UI con strafe:true produce un Strafe hacia un costado
{const {S,X}=mk(name,Math.PI/2);const a=AI.moveTo(D,S,0,X,30+3,30,{strafe:true});chk('moveTo con strafe hacia un costado genera acción strafe',!!a&&(a.strafe===1||a.strafe===-1));tick('uiStr')}
console.log('ORÁCULO 864 (Strafe Move / Hover Reverse) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
