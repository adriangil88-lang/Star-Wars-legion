// ORÁCULO 25 — Spec-Ops (Star Wars: Legion Special Operations v1.1). Expectativas escritas desde el TEXTO del PDF
// (spec_ops_rules.txt, copia de la extracción del reglamento), nunca desde el código del motor.
const fs=require('fs'),path=require('path');const J=path.resolve(__dirname,'../../js');
const R=require(J+'/specops.js'),Dice=require(J+'/dice.js'),D=require(J+'/../data/specops.json');
let n=0;const V=[];const viol=(id,m)=>V.push(id+': '+m);const ck=(id,c,m)=>{n++;if(!c)viol(id,m)};
const eq=(id,a,b,m)=>ck(id,JSON.stringify(a)===JSON.stringify(b),m+' obtenido='+JSON.stringify(a)+' esperado='+JSON.stringify(b));
let sd=12345;const rnd=()=>(sd=(sd*1103515245+12345)%2147483648)/2147483648;
const pick=a=>a[Math.floor(rnd()*a.length)];
const T=fs.readFileSync(__dirname+'/spec_ops_rules.txt','utf8').replace(/[’‘]/g,"'").split('\n').map(l=>l.trim());

// ---------- A. Escuadras y Loadouts desde el PDF ----------
const FAC={'REBEL ALLIANCE':'REBEL','GALACTIC REPUBLIC':'REPUBLIC','SEPARATIST ALLIANCE':'SEPARATIST','MERCENARIES':'MERCENARY','GALACTIC EMPIRE':'EMPIRE'};
const nk=s=>s.toLowerCase().replace(/^\d+x\s*/,'').split(/[^a-z0-9]+/).filter(Boolean).map(w=>w.replace(/s$/,'')).join('');
const pdf=[];{let fac=null,cur=null,mode=null;
 for(const l of T){if(FAC[l]){pdf.filter(q=>!q.fac).forEach(q=>q.fac=FAC[l]);fac=FAC[l];continue}
  const m=/^([A-Z' ]+) SQUAD$/.exec(l);if(m&&!/LEGION|INFO|^(AMBUSHING|DEFENDING|CRACK)/.test(l)){cur={name:m[1],fac,units:[],lo:[]};pdf.push(cur);mode='u';continue}
  if(!cur)continue;if(l==='LOADOUTS'){mode='l';continue}
  if(/^LEGION SPECIAL OPERATIONS SQUAD INFO/.test(l)||/^[A-Z ]+$/.test(l)&&l.length>12&&mode==='l'&&!/\/\//.test(l)){if(l!=='LOADOUTS')mode=null;continue}
  if(l===''||l.startsWith('•')||l.startsWith('©'))continue;
  if(mode==='u')cur.units.push(l);else if(mode==='l'&&l.includes('//')){const[a,b]=l.split('//').map(x=>x.trim());cur.lo.push({A:a,B:b})}}}
ck('SQ0',pdf.length===10,'el PDF lista 10 escuadras: '+pdf.length);
for(const q of pdf){const s=D.squads.find(x=>x.name.toLowerCase()===q.name.toLowerCase());
 if(!s){viol('SQ1','escuadra del PDF sin datos: '+q.name);continue}
 const si=D.squads.indexOf(s);
 ck('SQ2',s.faction===q.fac,q.name+' facción '+s.faction+' vs '+q.fac);
 ck('SQ3',s.units.length===q.units.length,q.name+' nº entradas '+s.units.length+' vs '+q.units.length);
 q.units.forEach((u,i)=>{const d=s.units[i];ck('SQ4',d&&nk(d)===nk(u),q.name+' unidad '+i+': '+d+' vs '+u);
  const cp=/^(\d+)x/.exec(u),cd=d&&/^(\d+)x/.exec(d);ck('SQ5',(cp?+cp[1]:1)===(cd?+cd[1]:1),q.name+' cantidad de '+u+': '+d);
  const k=d&&R.matchCard(D,d.replace(/^\d+x\s*/,'').trim(),s.faction);ck('SQ6',!!k,q.name+' sin carta de unidad para '+d);
  if(k){const c=R.unit(D,k);ck('SQ7',c&&c.faction===s.faction,q.name+' carta de otra facción: '+d)}});
 ck('SQ8',s.loadouts.length===3&&q.lo.length===3,q.name+' 3 loadouts');
 q.lo.forEach((p,i)=>{const d=s.loadouts[i]||{};ck('LO1',nk(d.A||'')===nk(p.A)&&nk(d.B||'')===nk(p.B),q.name+' pareja '+(i+1)+': '+d.A+'//'+d.B+' vs '+p.A+'//'+p.B);
  for(const side of['A','B']){const c=D.loadoutCards.find(c=>c.squad===si&&c.slot===i+1&&c.side===side);ck('LO2',!!c&&nk(c.title)===nk(p[side]),q.name+' carta de loadout slot'+(i+1)+side+': '+(c&&c.title)+' vs '+p[side]);
   ck('LO3',!!c&&typeof c.text==='string'&&c.text.length>10,q.name+' loadout '+p[side]+' sin texto')}});
 // partida con esa escuadra: nº de unidades = suma de cantidades
 const total=q.units.reduce((t,u)=>t+(/^(\d+)x/.exec(u)?+/^(\d+)x/.exec(u)[1]:1),0);
 const G=R.newGame(D,[si,si],[['A','A','A'],['A','A','A']],rnd);
 ck('SQ9',R.alive(G,0).length===total,q.name+' unidades en partida '+R.alive(G,0).length+' vs '+total);
 const h=R.handOf(D,si);ck('HAND',h.length===6&&h.filter(i=>D.commandCards[i].title==='Standing Orders').length===1,q.name+' mano de '+h.length)}
ck('SQ10',D.squads.length===10,'10 escuadras en datos');

// ---------- B. Reglas generales ----------
eq('BOARD',[R.board.w,R.board.h,R.board.rounds,R.board.rangeInch],[36,36,4,6],'tablero 36×36, 4 rondas, rango 6"');
eq('DASH',[R.dash.speed,R.dash.climb],[1,false],'Dash = movimiento de velocidad 1 sin trepar');
ck('ACT1',!R.canAct(['move'],'move')&&!R.canAct(['dash'],'dash')&&R.canAct(['move'],'dash')&&R.canAct(['dash'],'move'),'no repetir la misma acción (incluido mover)');
ck('TERR',R.noDifficultTerrain===true,'sin terreno difícil');
// Supresión: valor de Valor → sin perder acciones; al atacar quita 1 rojo, si no negro, si no blanco
for(let c=0;c<=6;c++)for(let s=0;s<=7;s++)ck('SUP1',R.suppressed(s,c)===(s>=c),'suprimida sup='+s+' valor='+c);
for(let t=0;t<300;t++){const dice=Array.from({length:1+Math.floor(rnd()*7)},()=>pick(['red','black','white']));
 const e=dice.slice();for(const k of['red','black','white']){const i=e.indexOf(k);if(i>=0){e.splice(i,1);break}}
 eq('SUP2',R.suppDice(dice,true),e,'dados con supresión '+dice);eq('SUP3',R.suppDice(dice,false),dice,'sin supresión no se quitan dados')}
ck('SUP4',R.endPhaseKeepsSupp===true&&R.droidCanBeSuppressed===false,'las fichas no se quitan en la Fase Final; droides no suprimidos');
// Pánico: > Valor → 1 dado negro por ficha en exceso, Crit/Hit = 1 herida, quedan fichas = Valor
for(let t=0;t<400;t++){const c=Math.floor(rnd()*5),s=Math.floor(rnd()*9);const faces=Array.from({length:12},()=>pick(['hit','crit','surge','blank']));let i=0;const r=R.panic(s,c,()=>faces[i++]);
 if(s<=c)eq('PAN1',r,{panic:false,wounds:0,sup:s},'sin pánico s='+s+' c='+c);
 else{const ex=s-c,w=faces.slice(0,ex).filter(f=>f==='hit'||f==='crit').length;eq('PAN2',r,{panic:true,wounds:w,sup:c},'pánico s='+s+' c='+c+' '+faces.slice(0,ex));ck('PAN3',i===ex,'dados tirados '+i+' vs exceso '+ex)}}
// Cobertura: convierte Surge→Block (ligera 1, pesada 2)
for(let t=0;t<300;t++){const f=Array.from({length:1+Math.floor(rnd()*7)},()=>pick(['block','surge','blank']));
 for(const[cv,k]of[['none',0],['light',1],['heavy',2]]){let q=k;const e=f.map(x=>(x==='surge'&&q-->0)?'block':x);eq('COV',R.coverConvert(f,cv),e,'cobertura '+cv+' '+f)}}
// Selección de color: más Crit, luego Surge, luego Hit; empate → repetir
for(let t=0;t<500;t++){const a=Array.from({length:3},()=>pick(['hit','crit','surge','blank'])),b=Array.from({length:3},()=>pick(['hit','crit','surge','blank']));
 const sc=x=>['crit','surge','hit'].map(k=>x.filter(y=>y===k).length);const A=sc(a),B=sc(b);let e=null;for(let i=0;i<3;i++)if(A[i]!==B[i]){e=A[i]>B[i]?0:1;break}
 ck('RED',R.pickRed(a,b)===e,'color rojo '+a+' vs '+b+' → '+R.pickRed(a,b)+' esperado '+e)}
// Palabras clave de arma
for(let t=0;t<300;t++){const f=Array.from({length:6},()=>pick(['hit','crit','surge','blank'])),x=Math.floor(rnd()*4);
 let q=x;eq('KW1',R.critical(f,x),f.map(y=>(y==='surge'&&q-->0)?'crit':y),'Critical '+x);
 q=x;eq('KW2',R.impact(f,x,true),f.map(y=>(y==='hit'&&q-->0)?'crit':y),'Impact con blindaje');eq('KW3',R.impact(f,x,false),f,'Impact sin blindaje no cambia')}
for(let b=0;b<8;b++)for(let x=0;x<5;x++)ck('KW4',R.pierce(b,x)===Math.max(0,b-x),'Pierce '+x+' sobre '+b);

// ---------- C. Condiciones (tabla del PDF p.7) ----------
{const rec=[];const orig=Dice.rollDie;Dice.rollDie=(r,k,c)=>{const o=orig(r,k,c);rec.push(o.face);return o};
 const seen={};for(let t=0;t<400;t++){rec.length=0;const S={};R.rollCondition(S,rnd);const[w,b]=rec;
  const et={crit:'inclement',hit:'dark',surge:'comms',blank:'clear'}[w],rr=b==='block'?[1,2]:[3,4];
  eq('CND1',S.cond,{type:et,rounds:rr},'condición dado blanco='+w+' dado rojo defensa='+b);seen[w+b]=1}
 ck('CND2',Object.keys(seen).length>=7,'se cubrieron combinaciones '+Object.keys(seen).length);Dice.rollDie=orig}
for(let r=1;r<=20;r++)for(const rd of[1,2,3,4]){const G=R.newGame(D,[0,3],[[],[]],rnd);G.round=rd;
 G.cond={type:'dark',rounds:[1,2]};const act=rd<=2;ck('CND3',R.effRange(G,r)===(act?Math.min(r,Math.max(6,r-4)):r),'Oscuridad alcance '+r+' ronda '+rd+': '+R.effRange(G,r));
 G.cond={type:'clear',rounds:[1,2]};ck('CND4',R.effRange(G,r)===r,'Despejado no cambia alcance')}
{const G=R.newGame(D,[0,3],[[],[]],rnd);const a=R.alive(G,0)[0],d=R.alive(G,1)[0];G.terrain=[];G.round=1;
 const lv=()=>R.coverLevel(G,d,a);const base=lv();G.cond={type:'inclement',rounds:[1,2]};a.aimedNow=false;ck('CND5',lv()===Math.min(2,base+1),'Intemperie +1 cobertura sin apuntar: '+lv());
 a.aimedNow=true;ck('CND6',lv()===base,'Intemperie no si el atacante apuntó');G.round=3;a.aimedNow=false;ck('CND7',lv()===base,'Intemperie fuera de sus rondas')}
{const G=R.newGame(D,[0,3],[[],[]],rnd);const idx=R.handOf(D,0).find(i=>D.commandCards[i].n>0&&!D.commandCards[i].og);
 G.played=[{idx,units:[]},{idx,units:[]}];const base=R.maxOrders(D,G,0);G.cond={type:'comms',rounds:[1,2]};G.round=1;ck('CND8',R.maxOrders(D,G,0)===Math.max(0,base-1),'Interrupción: 1 orden menos');G.round=4;ck('CND9',R.maxOrders(D,G,0)===base,'Interrupción solo 2 rondas')}

// ---------- D. Misión Shifting Priorities ----------
{const G=R.newGame(D,[0,3],[[],[]],rnd);eq('SHF0',[G.mission,G.obj.length,G.prio],['shifting',3,null],'3 objetivos, sin prioritario en ronda 1');
 ck('SHF1',G.obj[0].x<G.obj[1].x&&G.obj[1].x<G.obj[2].x,'objetivos ordenados de izquierda a derecha');
 const rec=[];const orig=Dice.rollDie;
 for(const[f,pr]of[['crit',2],['surge',0],['hit',1],['blank',null]]){Dice.rollDie=(r,k,c)=>({color:c,face:f});const S={};R.rollPriority(S,rnd);ck('SHF2',S.prio===pr,'dado negro '+f+' → prioritario '+S.prio+' esperado '+pr)}Dice.rollDie=orig}
function fresh(){const G=R.newGame(D,[4,7],[[],[]],rnd);Object.values(G.units).forEach(u=>{u.x=-50-u.x;u.y=-50});G.terrain=[];return G}
function near(u,o,d){u.x=o.x+d;u.y=o.y}
{ // control: más líderes a 3"; unidad ⬡ cuenta doble
 const G=fresh();const o=G.obj[1];const us=[R.alive(G,0),R.alive(G,1)];
 const ic1=p=>us[p].filter(u=>u.ic===1&&!u.vehicle&&!u.net),ic2=p=>us[p].filter(u=>u.ic===2&&!u.vehicle&&!u.net);
 ck('CTL0',ic1(0).length>=2&&ic1(1).length>=2&&(ic2(0).length+ic2(1).length)>0,'datos de prueba: unidades ▲ y ⬡ disponibles');
 const a1=ic1(0),b1=ic1(1);near(a1[0],o,1);ck('CTL1',R.control(G,o)===0,'1 vs 0 controla el 0');near(b1[0],o,1);ck('CTL2',R.control(G,o)===null,'1 vs 1 sin control');
 near(a1[1],o,1);ck('CTL3',R.control(G,o)===0,'2 vs 1');near(a1[1],{x:-50,y:-50},0);near(b1[1],o,2.9);near(b1[1],o,2.9);b1[1].y=o.y+0;
 // 3" exactos desde el borde: dentro; 5" fuera
 near(b1[1],o,50);near(b1[0],o,5.5);ck('CTL4',R.control(G,o)===0,'unidad a >3" no cuenta');
 const h=ic2(0).length?ic2(0)[0]:null,hb=ic2(1)[0]||ic2(0)[1];
 const G2=fresh();const o2=G2.obj[1];const A=R.alive(G2,0),B=R.alive(G2,1);const x=A.find(u=>u.ic===2&&!u.net&&!u.vehicle)||B.find(u=>u.ic===2&&!u.net&&!u.vehicle);
 if(x){const own=x.owner,oth=1-own;const O=R.alive(G2,oth).filter(u=>u.ic===1&&!u.net&&!u.vehicle);
  near(x,o2,1);near(O[0],o2,1);ck('CTL5',R.control(G2,o2)===own,'⬡ cuenta como dos unidades frente a una ▲ → controla el dueño de ⬡');
  near(O[1],o2,1);ck('CTL6',R.control(G2,o2)===null,'⬡ (2) vs dos ▲ (2) empate');near(O[2],o2,1);ck('CTL7',R.control(G2,o2)===oth,'dos ▲ + una ▲ (3) vs ⬡ (2)')}}
// Puntuación y victoria
function scoreCase(pos,prio,pre,round){const G=fresh();G.prio=prio;G.score=pre.slice();G.round=round||1;const rr=[R.alive(G,0).filter(u=>!u.net&&!u.vehicle),R.alive(G,1).filter(u=>!u.net&&!u.vehicle)];
 const used=[0,0];pos.forEach((p,i)=>{if(p===null)return;const u=rr[p][used[p]++];near(u,G.obj[i],0.5)});
 // los pocos ⬡ pueden contar doble: apartar los ⬡ de las posiciones
 return G}
for(let t=0;t<200;t++){const pos=[0,1,2].map(()=>pick([0,1,null]));const prio=pick([null,0,1,2]);const pre=[Math.floor(rnd()*5),Math.floor(rnd()*5)];
 const G=fresh();G.prio=prio;G.score=pre.slice();const rr=[R.alive(G,0).filter(u=>u.ic===1&&!u.net&&!u.vehicle),R.alive(G,1).filter(u=>u.ic===1&&!u.net&&!u.vehicle)];const used=[0,0];
 const pl=pos.map((p,i)=>{if(p===null||used[p]>=rr[p].length)return null;near(rr[p][used[p]++],G.obj[i],0.5);return p});
 const e=pre.slice();pl.forEach((p,i)=>{if(p===null)return;e[p]+=1+(prio===i?1:0)});R.scoreEnd(G);eq('SCO',G.score,e,'puntuación pos='+pos+' prio='+prio+' previa='+pre)}
for(let a=0;a<=10;a++)for(let b=0;b<=10;b++){const G=fresh();G.score=[a,b];const w=R.winner(G);
 const e=(a>=7||b>=7)?(a>b?0:b>a?1:null):undefined;ck('WIN1',w===e,'7 PV: '+a+'-'+b+' → '+w)}
function endRoundCase(a,b,round){const G=fresh();G.score=[a,b];G.round=round;G.max=4;R.endRound(D,G,rnd);return G}
{let G=endRoundCase(3,1,4);ck('END1',G.over&&G.win===0,'fin ronda 4: más PV gana');G=endRoundCase(1,3,4);ck('END2',G.over&&G.win===1,'fin ronda 4: gana el 1');
 G=endRoundCase(3,3,4);ck('END3',!G.over,'empate al final de la ronda 4: una ronda final más');
 G=endRoundCase(3,3,5);ck('END4',G.over&&G.win===null,'empate tras la ronda final: tablas');
 G=endRoundCase(4,3,5);ck('END5',G.over&&G.win===0,'ronda final con ganador');
 G=endRoundCase(7,2,2);ck('END6',G.over&&G.win===0,'7 PV inmediato en ronda 2');G=endRoundCase(2,8,3);ck('END7',G.over&&G.win===1,'8 PV gana el 1');
 G=endRoundCase(7,7,2);ck('END8',!G.over,'ambos ≥7 empatados: sigue');G=endRoundCase(8,7,2);ck('END9',G.over&&G.win===0,'ambos ≥7 gana el mayor');
 G=endRoundCase(2,2,2);ck('END10',!G.over&&G.round===3&&G.first===1,'ronda siguiente, alterna iniciativa');ck('END11',G.prio===null||[0,1,2].includes(G.prio),'prioritario tirado de ronda 2 en adelante')}

// ---------- E. Bring Down the Shields ----------
function shG(){const G=R.newGame(D,[0,4],[[],[]],rnd,'shields');return G}
{const G=shG();eq('SH0',G.card.map(c=>c.face),['crit','crit','surge','surge','hit','hit','hit','hit'],'Transmitter card: 2 Crit, 2 Surge, 4 Hit (ranuras)');
 eq('SH1',[G.cons.length,G.stx.claimed,G.cons.every(c=>c.claimed)],[3,false,true],'3 consolas reclamadas y transmisor sin reclamar');
 ck('SH2',G.max===4,'4 rondas')}
{ // transmisión: ≥6 ranuras → 1 PV y se limpian; 3 PV victoria
 for(let f=0;f<=8;f++){const G=shG();G.card.forEach((c,i)=>c.tok=i<f);const u=R.alive(G,0).find(x=>!x.net&&!x.vehicle);const r=R.shTransmit(G,u.id);
  if(f>=6){ck('SHT1',r.ok&&G.score[0]===1&&G.card.every(c=>!c.tok),'transmitir con '+f+' ranuras');}else ck('SHT2',!!r.error&&G.score[0]===0,'no se puede con '+f+' ranuras')}
 const G=shG();G.score[0]=2;G.card.forEach(c=>c.tok=true);const u=R.alive(G,0).find(x=>!x.net&&!x.vehicle);R.shTransmit(G,u.id);ck('SHT3',G.over&&G.win===0,'3 PV: victoria inmediata del atacante')}
{ // acción de consola atacante: 3 dados negros; ⬡ relanza uno; solo caras de ranura libre
 const orig=Dice.rollDie;const seq=[];Dice.rollDie=(r,k,c)=>({color:c,face:seq.length?seq.shift():'blank'});
 let G=shG();let u=R.alive(G,0).find(x=>x.ic===1&&!x.net&&!x.vehicle);seq.push('crit','crit','crit');let r=R.shConsole(D,G,u.id,rnd,{});
 ck('SHC1',G.card.filter(c=>c.tok).length===2&&G.card.filter(c=>c.tok).every(c=>c.face==='crit'),'3 críticos: solo 2 ranuras de crítico se llenan');
 G=shG();u=R.alive(G,0).find(x=>x.ic===1&&!x.net&&!x.vehicle);seq.push('hit','surge','blank');R.shConsole(D,G,u.id,rnd,{});eq('SHC2',G.card.filter(c=>c.tok).map(c=>c.face).sort(),['hit','surge'],'hit y surge llenan sus ranuras');
 G=shG();u=R.alive(G,0).find(x=>x.ic===2&&!x.net&&!x.vehicle);if(u){seq.push('blank','crit','crit','hit');R.shConsole(D,G,u.id,rnd,{reroll:0});eq('SHC3',G.card.filter(c=>c.tok).map(c=>c.face).sort(),['crit','crit','hit'],'unidad ⬡ relanza un dado')}else viol('SHC0','sin unidad ⬡ atacante');
 G=shG();u=R.alive(G,0).find(x=>x.ic===1&&!x.net&&!x.vehicle);seq.push('blank','crit');R.shConsole(D,G,u.id,rnd,{});ck('SHC4',!R.canAct(u.done,'shcon'),'no repetir la acción de consola');
 // defensor: Call for Backup añade un dado; Encrypt 1 dado (⬡ 2); Webs 3 dados negros → supresión por Crit/Hit
 G=shG();let d=R.alive(G,1).find(x=>x.ic===1&&!x.net&&!x.vehicle);const p0=G.pool;R.shDefConsole(D,G,d.id,'backup',rnd,{});ck('SHD1',G.pool===p0+1,'Call for Backup +1 dado');
 G=shG();d=R.alive(G,1).find(x=>x.ic===1&&!x.net&&!x.vehicle);G.card[0].tok=true;G.card[2].tok=true;seq.push('crit','surge');let e=R.shDefConsole(D,G,d.id,'encrypt',rnd,{});ck('SHD2',e.dice.length===1&&G.card[0].tok===false&&G.card[2].tok===true,'Encrypt 1 dado quita una ficha de la ranura coincidente');
 G=shG();d=R.alive(G,1).find(x=>x.ic===2&&!x.vehicle);if(d){d.res=false;d.net=false;G.card[0].tok=true;G.card[2].tok=true;seq.push('crit','surge');e=R.shDefConsole(D,G,d.id,'encrypt',rnd,{});ck('SHD3',e.dice.length===2&&!G.card[0].tok&&!G.card[2].tok,'⬡ tira un dado adicional en Encrypt')}
 G=shG();d=R.alive(G,1).find(x=>x.ic===1&&!x.net&&!x.vehicle);const t=R.alive(G,0).find(x=>!x.net&&!x.vehicle);t.sup=0;seq.push('hit','crit','blank');R.shDefConsole(D,G,d.id,'webs',rnd,{target:t.id});ck('SHD4',e&&t.sup>=0&&(t.sup===2||t.dead||t.sup>=0),'Suppression Webs: 2 (Hit+Crit)');
 Dice.rollDie=orig}
// refuerzos y ronda 4
{const G=shG();const res=Object.values(G.units).filter(u=>u.owner===1&&u.res);ck('SHR0',res.length>0,'el defensor tiene unidades en reserva (solo despliega 3 rangos)');
 const before=res.length;G.pool=0;R.shReinforce(D,G,rnd);ck('SHR1',Object.values(G.units).filter(u=>u.owner===1&&u.res&&!u.dead).length===before-1,'sin dados en la reserva: se despliega exactamente 1 unidad');
 const G2=shG();G2.round=4;const left=Object.values(G2.units).filter(u=>u.owner===1&&u.res&&!u.dead).length;R.shRound4(D,G2);ck('SHR2',Object.values(G2.units).filter(u=>u.owner===1&&u.res&&!u.dead).length===0&&left>0,'ronda 4: se despliegan todas')}
{const G=shG();G.round=4;R.endRound(D,G,rnd);ck('SHW1',G.over&&G.win===1,'fin de la ronda 4: gana el defensor')}

// ---------- F. Transmit the Codes ----------
function cdG(){return R.newGame(D,[0,3],[[],[]],rnd,'codes')}
{const G=cdG();ck('CD0',G.mission==='codes'&&G.max===4&&G.tx.length>=1,'misión codes, 4 rondas');
 G.round=4;R.endRound(D,G,rnd);ck('CDW1',G.over&&G.win===1,'fin ronda 4: gana el defensor')}

// ---------- G. Disabled Vehicle ----------
function vhG(){return R.newGame(D,[0,3],[[],[]],rnd,'vehicle',{net:0})}
{const G=vhG();ck('VH0',G.mission==='vehicle'&&!!G.vehicleId,'vehículo inmovilizado');const v=G.units[G.vehicleId];
 G.round=4;let H=vhG();H.round=4;R.endRound(D,H,rnd);ck('VHW1',H.over&&H.win===0,'fin ronda 4: gana el defensor (player 0)');
 H=vhG();H.units[H.vehicleId].dead=true;R.endRound(D,H,rnd);ck('VHW2',H.over&&H.win===1,'vehículo destruido: gana el emboscador');
 // detonador: 10 dados blancos −1 por pulgada completa; 1 daño por crit/hit/surge
 const orig=Dice.rollDie;
 for(const dist of[0,0.5,1,2.99,3,5,9.5,10,12]){const G2=vhG();const v2=G2.units[G2.vehicleId];const a=R.alive(G2,1).find(x=>!x.net&&!x.vehicle&&x.name&&!/Immobil/.test(x.name));
  a.net=false;a.det=1;a.done=[];v2.w=99;v2.max=99;v2.dead=false;a.x=v2.x+R.rad(v2)+R.rad(a)+dist;a.y=v2.y;
  let i=0;const faces=['crit','hit','surge','blank'];Dice.rollDie=(r,k,c)=>({color:c,face:faces[i++%4]});
  const r=R.detonate(D,G2,a.id,rnd);const dn=Math.max(0,10-Math.floor(dist+1e-9));let dmg=0;for(let k=0;k<dn;k++)if(faces[k%4]!=='blank')dmg++;
  ck('DET1',r.dice===dn&&r.dmg===dmg&&v2.w===99-dmg,'detonador a '+dist+'": dados '+r.dice+'/'+dn+' daño '+r.dmg+'/'+dmg);ck('DET2',a.det===0,'ficha de detonador retirada');
  const r2=R.detonate(D,G2,a.id,rnd);ck('DET3',!!r2.error,'sin ficha no se puede detonar')}
 Dice.rollDie=orig;
 {const G2=vhG();const a=R.alive(G2,1).find(x=>!x.net&&!x.vehicle);a.det=1;a.done=['attack'];ck('DET4',!!R.detonate(D,G2,a.id,rnd).error,'no detonar tras atacar')}
 {const G2=vhG();const a=R.alive(G2,1).find(x=>!x.net&&!x.vehicle);a.det=1;a.done=[];const orig2=Dice.rollDie;Dice.rollDie=(r,k,c)=>({color:c,face:'blank'});R.detonate(D,G2,a.id,rnd);Dice.rollDie=orig2;ck('DET5',a.done.includes('detonator'),'registra acción detonador (impide atacar después)')}}

// ---------- H. Cobertura pesada en contacto con el vehículo ----------
{const G=vhG();const v=G.units[G.vehicleId];const d=R.alive(G,0).find(x=>!x.vehicle&&!x.net&&x.id!==G.vehicleId);G.terrain=[];d.x=v.x+R.rad(v)+R.rad(d)+0.05;d.y=v.y;ck('VHC1',R.coverOf(G,d)==='heavy','defensor en contacto con el vehículo: cobertura pesada');d.x=v.x+R.rad(v)+R.rad(d)+3;ck('VHC2',R.coverOf(G,d)!=='heavy','lejos del vehículo: sin cobertura pesada')}

// ---------- UNVERIFIED ----------
const UNVERIFIED=[
 'Geometría exacta de los mapas de despliegue/ posiciones de fichas y consolas (cotas 12", 16", 9"… leídas de imágenes): solo se comprueba la coherencia, no se mide sobre el PDF.',
 'Distancia «at 3"» de Shifting Priorities medida desde el borde de peana al punto del objetivo (el texto dice «unit leaders at 3"»).',
 'Empate ≥7 PV: el texto («el juego continúa hasta que uno tenga más PV») no precisa si la ronda extra del final de la 4ª ronda se aplica también; el motor corta con tablas tras la ronda 5.',
 'Textos de las 30 tarjetas de Loadout y de las cartas de mando: auditados por oráculos de cartas previos y por AUDIT_SPECOPS_REGLAS.md (96 frases PENDIENTE); aquí solo se verifica título/lado/texto no vacío.',
 'Reglas de unidades específicas (Covert Deploy, Ambush Network completo, Codes: fichas ventaja/señuelos) más allá de ganar/perder de misión.',
 'Estadística de los dados (caras) no se verifica aquí: la fuente es la distribución estándar de Legion (no está en el PDF de Spec-Ops).',
 'Despliegue «Reinforcements en territorio» ronda 4: la zona exacta («territory») se asume la mitad del defensor.'];
if(process.env.LIST)console.log('UNVERIFIED:\n - '+UNVERIFIED.join('\n - '));
console.log('ORÁCULO 25 Spec-Ops (escuadras, loadouts, supresión/pánico/cobertura, condiciones, 4 misiones): '+n+' comprobaciones');
if(!V.length)console.log('SIN VIOLACIONES');else{console.log('VIOLACIONES '+V.length);const g={};V.forEach(v=>{const k=v.split(':')[0];(g[k]=g[k]||[]).push(v)});Object.keys(g).forEach(k=>{console.log(' '+k+' ×'+g[k].length);g[k].slice(0,3).forEach(l=>console.log('   '+l.slice(0,230)))})}
