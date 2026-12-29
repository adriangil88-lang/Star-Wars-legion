// ORÁCULO 753 (acción Move: plantilla de velocidad, velocidad máxima, Immobilize, campo, solape, repetir Move, Pivot, Standby se pierde al mover).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
// Valores independientes (plantillas físicas de Legion: velocidad 1/2/3 = 75/125/175 mm; base pequeña 27 mm; campo estándar 72x36 pulgadas)
const MM=25.4,TEMPL={1:75/MM,2:125/MM,3:175/MM},BASE_S=27/MM;
const start=(id,o)=>{o=o||{};let S=E.newGame(D,[{faction:'Empire',units:[{id,upgrades:[]},{id:83,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],5,{});for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach(m=>{m.x=20;m.y=18;m.ang=0});S.units.u2.minis.forEach(m=>{m.x=10;m.y=5;m.ang=0});S.units.u3.minis.forEach((m,i)=>{m.x=60+i*1.5;m.y=30;m.ang=0});S.units.u4.minis.forEach(m=>{m.x=65;m.y=5;m.ang=0});
 if(o.mod)o.mod(S);S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy']);S.units.u1.order={faceup:true,rank:'Heavy'};
 S=E.apply(D,S,{t:'activate',p:0,uid:'u1'}).state;for(let g=0;g<4&&S.pend&&S.pend.length;g++){const q=S.pend[0];const r=E.apply(D,S,{t:'decide',p:q.p,choice:q.opts.includes('skip')?'skip':q.opts[0],uids:[]});if(r.error)break;S=r.state}
 return {get S(){return S},ap(x){const r=E.apply(D,S,x);if(r.error)return r.error;S=r.state;return null}}};
const mv=(w,dx,dy,sp,extra)=>w.ap(Object.assign({t:'move',p:0,uid:'u1',speed:sp,pos:[{x:20+dx,y:18+(dy||0),ang:0}]},extra||{}));
// 1. plantilla: legal si distancia entre bordes de base ≤ largo de plantilla (velocidad 1 y 2; Chewbacca 155 Speed 2, base pequeña)
for(const sp of [1,2]){const L=TEMPL[sp]+BASE_S;
 for(const d of [-0.2,-0.05]){const w=start(155);const e=mv(w,L+d,0,sp);tick('tpl');chk('Move speed '+sp+' a '+(L+d).toFixed(2)+' (dentro de plantilla) ok ('+e+')',e===null)}
 for(const d of [0.05,0.3,1]){const w=start(155);const e=mv(w,L+d,0,sp);tick('tpl');chk('Move speed '+sp+' a '+(L+d).toFixed(2)+' (fuera de plantilla) → error ('+e+')',!!e&&/plantilla/.test(e))}}
// 1b. velocidad 3 (Boba Fett, Speed 3, 1 mini, base pequeña): plantilla de 175 mm
{const L=TEMPL[3]+BASE_S;for(const [d,ok] of [[-0.1,true],[0.1,false]]){const w=start(91);const e=mv(w,L+d,0,3);tick('tpl');chk('Boba Fett Speed 3 a '+(L+d).toFixed(2)+(ok?' ok':' → error')+' ('+e+')',(e===null)===ok)}
 const w=start(91);tick('tpl');chk('Boba Fett: velocidad 4 → error',/velocidad/.test(mv(w,2,0,4)||''))}
// 2. velocidad máxima (Speed 2): pedir 3 → error
{const w=start(155);tick('vel');chk('velocidad 3 con Speed 2 → error',/velocidad/.test(mv(w,2,0,3)||''))}
// 3. consume acción; Move repetido permitido; tercer Move sin acciones
{const w=start(155);tick('rep');chk('primer Move ok',mv(w,3,0,2)===null&&w.S.cur.actions===1);tick('rep');chk('Move registrado en done',w.S.cur.done.join()==='move');
 const e=w.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:23+3,y:18,ang:0}]});tick('rep');chk('segundo Move permitido ('+e+')',e===null&&w.S.cur.actions===0);
 tick('rep');chk('posición final tras dos Moves = 26',Math.abs(w.S.units.u1.minis[0].x-26)<1e-6);
 const e3=w.ap({t:'move',p:0,uid:'u1',speed:1,pos:[{x:27,y:18,ang:0}]});tick('rep');chk('tercer Move → sin acciones',/sin acciones/.test(e3||''))}
// 4. Immobilize reduce la velocidad máxima
{const w=start(155,{mod:S=>{S.units.u1.tokens.immobilize=1}});tick('imm');chk('Immobilize 1: velocidad 2 → error',/velocidad/.test(mv(w,4,0,2)||''));tick('imm');chk('Immobilize 1: velocidad 1 ok',mv(w,3,0,1)===null);
 const w2=start(155,{mod:S=>{S.units.u1.tokens.immobilize=2}});tick('imm');chk('Immobilize 2 (≥ Speed): no puede moverse',/inmoviliz/.test(mv(w2,2,0,1)||''))}
// 5. campo y solape
{const w=start(155);tick('campo');chk('Move fuera del campo (x>72) → error',/campo/.test(w.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:-3,y:18,ang:0}]})||''));
 const w2=start(155,{mod:S=>{S.units.u2.minis.forEach(m=>{m.x=24;m.y=18})}});tick('campo');chk('Move que solapa con otra unidad → error',!!mv(w2,4,0,2));
 const w3=start(155);tick('campo');chk('número de posiciones incorrecto → error',/posiciones/.test(w3.ap({t:'move',p:0,uid:'u1',speed:2,pos:[]})||''))}
// 6. Move pierde la ficha de Standby
{const w=start(155,{mod:S=>{S.units.u1.tokens.standby=1}});tick('sb');chk('con Standby: Move ok',mv(w,3,0,2)===null);tick('sb');chk('el Move quita la ficha de Standby',w.S.units.u1.tokens.standby===0)}
// 7. Pivot: sólo peana con muesca desplegada; máximo 90°
{const w=start(155);tick('piv');chk('Pivot en peana pequeña → error',/muesca/.test(w.ap({t:'move',p:0,uid:'u1',pivot:true,ang:1})||''));
 const mod=S=>{};for(const [ang,ok] of [[1.0,true],[Math.PI/2,true],[Math.PI/2+0.2,false],[Math.PI,false],[-Math.PI/2,true]]){const w2=start(83);const e=w2.ap({t:'move',p:0,uid:'u1',pivot:true,ang});tick('piv');chk('Pivot '+(ang*180/Math.PI).toFixed(0)+'° '+(ok?'permitido':'prohibido')+' ('+e+')',(e===null)===ok);if(ok)chk('Pivot: gasta 1 acción y gira',w2.S.cur.actions===1&&Math.abs(w2.S.units.u1.minis[0].ang-ang)<1e-9)}}
{const blk=y=>S=>{S.units.u2.minis.forEach(m=>{m.x=20;m.y=y;m.ang=0})};const w1=start(83,{mod:blk(21)});tick('piv');chk('Pivot que solaparía con otra unidad → error',/solape/.test(w1.ap({t:'move',p:0,uid:'u1',pivot:true,ang:Math.PI/2})||''));
 const w2=start(83,{mod:blk(22)});tick('piv');chk('Pivot sin solape (unidad más lejos) ok',w2.ap({t:'move',p:0,uid:'u1',pivot:true,ang:Math.PI/2})===null);
 const w3=start(83,{mod:S=>{S.units.u1.tokens.standby=1}});w3.ap({t:'move',p:0,uid:'u1',pivot:true,ang:0.5});tick('piv');chk('Pivot quita la ficha de Standby',w3.S.units.u1.tokens.standby===0)}
// 8. dueño
{const w=start(155);tick('own');chk('el rival no puede mover mi unidad',!!w.ap({t:'move',p:1,uid:'u1',speed:2,pos:[{x:22,y:18,ang:0}]}))}
for(const k of ['tpl','vel','rep','imm','campo','sb','piv','own'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 753 (Move/plantilla/Immobilize/Pivot): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
