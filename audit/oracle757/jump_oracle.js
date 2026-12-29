// ORÁCULO 757 (Jump X, Unhindered, Speeder X, Stationary, Full Pivot).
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



const TR=(x0,x1,h,mv,type)=>S=>{S.terrain=[{id:'T',poly:[[x0,10],[x1,10],[x1,26],[x0,26]],h,type:type||'area',mv:mv||'open',cover:'none'}]};
const go=(w,dx,sp,ex)=>w.ap(Object.assign({t:'move',p:0,uid:'u1',speed:sp||2,pos:[{x:20+dx,y:18,ang:0}]},ex||{}));

const L2=TEMPL[2]+BASE_S,SEGIN=6;
const RR=(id,mod,dx,sp,ex)=>go(start(id,{mod}),dx,sp,ex);
// Jump 1 (Luke 8): ignora terreno difícil y obstáculos/impasable de altura ≤ 6 in; no puede terminar sobre impasable
{let e=RR(8,TR(21,22,0,'difficult'),L2-0.1,2,{jump:true});tick('jmp');chk('Jump ignora terreno difícil ('+e+')',e===null);
 e=RR(8,TR(21,22,0,'difficult'),L2-0.1,2);tick('jmp');chk('Move normal sí sufre el difícil (control)',/plantilla/.test(e||''));
 for(const [h,ok] of [[5,true],[SEGIN,true],[SEGIN+0.2,false]]){e=RR(8,TR(21,22,h,'open','obstacle'),L2-0.1,2,{jump:true});tick('jmp');chk('Jump 1 sobre obstáculo h='+h+(ok?' ok':' → error')+' ('+e+')',ok?e===null:!!e);
  e=RR(8,TR(21,22,h,'impassable'),L2-0.1,2,{jump:true});tick('jmp');chk('Jump 1 sobre impasable h='+h+(ok?' ok':' → error')+' ('+e+')',ok?e===null:/alto/.test(e||''))}
 e=RR(8,TR(22,26,5,'impassable'),L2-0.1,2,{jump:true});tick('jmp');chk('Jump no puede terminar sobre impasable → error',/terminar/.test(e||''));
 e=RR(21,null,3,2,{jump:true});tick('jmp');chk('unidad sin Jump X no puede saltar → error',/Jump/.test(e||''));
 e=RR(8,null,3,2,{jump:true});tick('jmp');chk('Jump consume 1 acción',e===null&&true)}
{const w=start(8);go(w,3,2,{jump:true});tick('jmp');chk('Jump consume 1 acción (2→1)',w.S.cur.actions===1)}
// Unhindered / Scale ignoran difícil
{const e=RR(56,TR(21,22,0,'difficult'),L2-0.1,2);tick('unh');chk('Unhindered (Wicket) ignora el terreno difícil ('+e+')',e===null)}
// Speeder X: ignora terreno de altura ≤ X segmentos (Speeder 2 → 12 in; T-47)
{for(const [h,ok] of [[10,true],[12,true],[12.2,false]]){const e=RR(19,TR(21,22,h,'open','obstacle'),3,1);tick('spd');chk('Speeder 2 cruza obstáculo h='+h+(ok?' ok':' → error')+' ('+e+')',ok?e===null:/Climb/.test(e||''))}
 const e=RR(83,TR(21,22,10,'open','obstacle'),3,1);tick('spd');chk('sin Speeder (AT-ST) obstáculo h=10 → Climb',/Climb/.test(e||''))}
// Stationary: sólo Pivot
{const e=RR(4,null,0.5,1);tick('sta');chk('Stationary: Move → error',/pivotar/.test(e||''));const w=start(4);tick('sta');chk('Stationary: Pivot ok',w.ap({t:'move',p:0,uid:'u1',pivot:true,ang:1})===null)}
// Full Pivot: hasta 360° (emplazamiento 52); sin Full Pivot máximo 90°
{for(const ang of [Math.PI/2,Math.PI,-Math.PI*0.9]){const w=start(52);const e=w.ap({t:'move',p:0,uid:'u1',pivot:true,ang});tick('fp');chk('Full Pivot (Mark II) a '+(ang*180/Math.PI).toFixed(0)+'° ok ('+e+')',e===null)}
 const w=start(83);tick('fp');chk('sin Full Pivot 180° → error',/90/.test(w.ap({t:'move',p:0,uid:'u1',pivot:true,ang:Math.PI})||''))}
for(const k of ['jmp','unh','spd','sta','fp'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 757 (Jump/Unhindered/Speeder/Stationary/Full Pivot): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
