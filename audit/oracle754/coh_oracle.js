// ORÁCULO 754 (Move de unidades con varias miniaturas: Cohesión a Half-Range del líder, solape entre minis, líder muerto; Reverse en peana con muesca).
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

const BASE_M=100/MM;// AT-ST: peana huge 100 mm
// 1. Cohesión: cada mini a Half-Range (3 in) del líder, medido de borde a borde → centro ≤ 3 + base
const HALF=3,spots=d=>[{x:22,y:18,ang:0},{x:22+d,y:18,ang:0},{x:22,y:19.2,ang:0},{x:22,y:16.8,ang:0}];
for(const [d,ok] of [[1.2,true],[2,true],[3.5,true],[HALF+BASE_S-0.05,true],[HALF+BASE_S+0.05,false],[5,false],[8,false]]){for(const id of [60]){const w=start(id);const e=w.ap({t:'move',p:0,uid:'u1',speed:2,pos:spots(d)});tick('coh');chk('Cohesión '+id+': mini a '+d.toFixed(2)+' del líder '+(ok?'ok':'→ error cohesión')+' ('+e+')',ok?e===null:/cohesi/.test(e||''))}}
// 2. solape entre miniaturas de la misma unidad
{const w=start(60);const e=w.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:22,y:18,ang:0},{x:22.4,y:18,ang:0},{x:22,y:19.2,ang:0},{x:22,y:16.8,ang:0}]});tick('ovl');chk('minis solapadas → error ('+e+')',/solape/.test(e||''));
 const w2=start(60);tick('ovl');chk('minis en contacto sin solape ok',w2.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:22,y:18,ang:0},{x:22+BASE_S+0.01,y:18,ang:0},{x:22,y:18+BASE_S+0.01,ang:0},{x:22,y:18-BASE_S-0.01,ang:0}]})===null)}
// 3. las minis no líder pueden quedar más lejos que la plantilla del líder (sólo el líder usa plantilla)
{const w=start(60);const L=TEMPL[2]+BASE_S;const e=w.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:20+L-0.1,y:18,ang:0},{x:20+L-0.1+2,y:18,ang:0},{x:20+L-0.1,y:19.2,ang:0},{x:20+L-0.1,y:16.8,ang:0}]});tick('lead');chk('Move del líder dentro de plantilla con otras minis a su alrededor ok ('+e+')',e===null);
 const w2=start(60);const e2=w2.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:20+L+0.2,y:18,ang:0},{x:20+L+0.2+2,y:18,ang:0},{x:20+L+0.2,y:19.2,ang:0},{x:20+L+0.2,y:16.8,ang:0}]});tick('lead');chk('líder fuera de plantilla → error',/plantilla/.test(e2||''))}
// 4. líder muerto: el nuevo líder (primera mini viva) es el de referencia
{const w=start(60,{mod:S=>{S.units.u1.minis[0].dead=true}});const pos=[null,{x:22,y:18,ang:0},{x:22,y:19.2,ang:0},{x:22,y:16.8,ang:0}];pos[0]={x:0,y:0,ang:0};const e=w.ap({t:'move',p:0,uid:'u1',speed:2,pos});tick('dead');chk('con la mini 0 muerta el líder es la 1ª viva: Cohesión se mide a ella ('+e+')',e===null);
 const w2=start(60,{mod:S=>{S.units.u1.minis[0].dead=true}});const pos2=[{x:0,y:0,ang:0},{x:22,y:18,ang:0},{x:22+6,y:18,ang:0},{x:22,y:16.8,ang:0}];tick('dead');chk('con la mini 0 muerta, mini lejos de la nueva líder → cohesión',/cohesi/.test(w2.ap({t:'move',p:0,uid:'u1',speed:2,pos:pos2})||''))}
// 5. Reverse (AT-ST Speed 2, Ground Vehicle con muesca): velocidad máxima 1 en Reverse, hacia atrás; Trooper de base pequeña no puede
{const rv=(dx,sp,rev)=>{const w=start(83);return w.ap({t:'move',p:0,uid:'u1',speed:sp,reverse:rev||undefined,pos:[{x:20+dx,y:18,ang:0}]})};
 tick('rev');chk('Reverse hacia atrás a 1.5 con Speed 1 ok',rv(-1.5,1,true)===null);
 tick('rev');chk('Reverse hacia delante → error',!!rv(1.5,1,true));
 tick('rev');chk('Reverse con velocidad 2 (Speed 2 − 1 = 1) → error de velocidad',/velocidad/.test(rv(-1.5,2,true)||''));
 const Lr=TEMPL[1]-6/MM+BASE_M;// peana con muesca: herramienta de 75 mm menos 6 mm de la muesca; la peana termina con su muesca trasera en el extremo (desplazamiento = herramienta + largo de peana)
 tick('rev');chk('Reverse dentro de la plantilla de velocidad 1 ('+(Lr-0.1).toFixed(2)+') ok',rv(-(Lr-0.1),1,true)===null);
 tick('rev');chk('Reverse fuera de la plantilla de velocidad 1 → error ('+rv(-(Lr+0.2),1,true)+')',!!rv(-(Lr+0.2),1,true));
 {const Lf=TEMPL[2]-6/MM+BASE_M;const f=d=>{const w=start(83);return w.ap({t:'move',p:0,uid:'u1',speed:2,pos:[{x:20+d,y:18,ang:0}]})};tick('rev');chk('peana con muesca: Move de velocidad 2 dentro de plantilla ok',f(Lf-0.05)===null);tick('rev');chk('peana con muesca: velocidad 2 fuera de plantilla → error',/plantilla/.test(f(Lf+0.05)||''))}
 tick('rev');chk('movimiento hacia atrás SIN Reverse → error (peana con muesca)',!!rv(-1.5,1,false));
 tick('rev');chk('Move normal hacia delante ok',rv(1.5,1,false)===null);
 const w=start(155);tick('rev');chk('Trooper de base pequeña no puede Reverse',/muesca/.test(w.ap({t:'move',p:0,uid:'u1',speed:1,reverse:true,pos:[{x:19,y:18,ang:0}]})||''))}
for(const k of ['coh','ovl','lead','dead','rev'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 754 (Cohesión, solape de minis, líder muerto, Reverse): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
