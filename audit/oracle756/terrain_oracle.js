// ORÁCULO 756 (terreno: difícil −1 velocidad, impasable, obstáculos vs Silueta, Climb y alturas, apoyo completo, Scale).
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
const L2=TEMPL[2]+BASE_S,L1=TEMPL[1]+BASE_S;const SIL_S=1.65;
const H=21;// Hondo Ohnaka: Trooper, base pequeña, Speed 2, sin Scale
// 1. terreno difícil: plantilla toca/solapa → velocidad −1
for(const [dx,ok,why] of [[L2-0.1,false,'solapa terreno difícil y excede velocidad 1'],[L1-0.1,true,'solapa terreno difícil pero cabe en velocidad 1']]){const w=start(H,{mod:TR(21,22,0,'difficult')});const e=go(w,dx);tick('dif');chk('difícil: Move a '+dx.toFixed(2)+' '+why+(ok?' ok':' → error')+' ('+e+')',ok?e===null:/plantilla/.test(e||''))}
{const w=start(H,{mod:S=>{S.terrain=[{id:'T',poly:[[21,22],[22,22],[22,30],[21,30]],h:0,type:'area',mv:'difficult'}]}});const e=go(w,L2-0.1);tick('dif');chk('terreno difícil fuera de la trayectoria: sin penalización ok ('+e+')',e===null)}
{const w=start(H,{mod:TR(23,25,0,'difficult')});const e=go(w,L2-0.1);tick('dif');chk('terreno difícil que se solapa al acabar el Move: −1 velocidad → error',/plantilla/.test(e||''))}
{const w=start(H,{mod:TR(21,22,0,'open')});tick('dif');chk('mv open: sin penalización',go(w,L2-0.1)===null)}
{const w=start(155,{mod:TR(21,22,0,'difficult')});tick('dif');chk('Scale (Chewbacca): ignora el terreno difícil ('+go(w,L2-0.1)+')',go(start(155,{mod:TR(21,22,0,'difficult')}),L2-0.1)===null)}
// 2. impasable: ni atravesar ni terminar encima
{const w=start(H,{mod:TR(21,22,0,'impassable')});tick('imp');chk('impasable atravesado → error',/impasable/.test(go(w,L2-0.1)||''));
 const w2=start(H,{mod:TR(22,26,0,'impassable')});tick('imp');chk('terminar sobre impasable → error',/impasable/.test(go(w2,L2-0.1)||''));
 const w3=start(H,{mod:S=>{S.terrain=[{id:'T',poly:[[21,22],[22,22],[22,30],[21,30]],h:0,type:'area',mv:'impassable'}]}});tick('imp');chk('impasable fuera de la trayectoria ok',go(w3,L2-0.1)===null)}
// 3. obstáculos: altura ≤ Silueta (1.65 in) se cruza con Move normal; más alto → Climb
for(const [h,ok] of [[1.0,true],[SIL_S-0.05,true],[SIL_S+0.05,false],[3,false]]){const w=start(H,{mod:TR(21,22,h,'open','obstacle')});const e=go(w,L2-0.1);tick('obs');chk('obstáculo h='+h.toFixed(2)+' '+(ok?'cruzable':'exige Climb')+' ('+e+')',ok?e===null:/Climb/.test(e||''))}
// 4. Climb: velocidad 1, altura máxima 6 in (12 con Scale/Expert Climber), debe terminar completamente apoyado
for(const [h,ok] of [[3,true],[6,true],[6.2,false],[12,false]]){const w=start(H,{mod:TR(22,28,h,'open','obstacle')});const e=go(w,3,1,{climb:true});tick('clb');chk('Climb sobre obstáculo h='+h+(ok?' ok':' → error')+' ('+e+')',ok?e===null:/(alto|Climb)/.test(e||''))}
{const w=start(155,{mod:TR(22,28,12,'open','obstacle')});const e=go(w,3,1,{climb:true});tick('clb');chk('Scale: Climb sobre obstáculo h=12 ok ('+e+')',e===null);
 const w2=start(155,{mod:TR(22,28,12.5,'open','obstacle')});tick('clb');chk('Scale: obstáculo h=12.5 → error',!!go(w2,3,1,{climb:true}))}
{const w=start(H,{mod:TR(22,28,3,'open','obstacle')});const e=go(w,3,1);tick('clb');chk('subir a obstáculo alto sin declarar Climb → error',/Climb/.test(e||''))}
{const w=start(H,{mod:TR(22.5,28,1,'open','obstacle')});const e=go(w,3,1);tick('clb');chk('Trooper no puede quedar colgando a medias sobre un obstáculo → error',/(apoy|colgando)/.test(e||''))}
{const w=start(H,{mod:TR(22,28,3,'open','obstacle')});const e=go(w,3,2,{climb:true});tick('clb');chk('Climb de velocidad 2 se reduce a 1 (Hondo, sin Wookiee)',e===null||/plantilla|velocidad/.test(e))}
// 5. Climb prohibido para peana con muesca (AT-ST)
{const w=start(83,{mod:TR(26,34,3,'open','obstacle')});const e=w.ap({t:'move',p:0,uid:'u1',speed:1,climb:true,pos:[{x:28,y:18,ang:0}]});tick('clb');chk('peana con muesca no puede Climb ('+e+')',/muesca|Climb/.test(e||''))}
for(const k of ['dif','imp','obs','clb'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 756 (terreno difícil/impasable/obstáculos/Climb): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
