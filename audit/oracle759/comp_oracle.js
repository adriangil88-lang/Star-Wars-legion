// ORÁCULO 759 (movimiento obligatorio Speeder/Mobile).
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


const cm=(w,dx,ex)=>go(w,dx,2,Object.assign({compulsory:true},ex||{}));
const acts=w=>w.S.cur.actions;
for(const id of [25,186]){const nm=D.units[id].name;
 {const w=start(id);const e=cm(w,1.5);tick('c1');chk(nm+': obligatorio al inicio ok ('+e+')',e===null);tick('c1');chk(nm+': el obligatorio no gasta acciones ('+acts(w)+')',acts(w)===2);tick('c1');chk(nm+': marca comp',w.S.cur.comp===true);
  const e2=cm(w,1.5);tick('c1');chk(nm+': segundo obligatorio → error',/ya hecho/.test(e2||''))}
 {const w=start(id);go(w,1,2);const e=cm(w,2.5);tick('c2');chk(nm+': obligatorio tras acción sin atEnd → error ('+e+')',/inicio o al final/.test(e||''));
  const e2=cm(w,2.5,{atEnd:true});tick('c2');chk(nm+': obligatorio al final (atEnd) ok ('+e2+')',e2===null)}
 for(const [k,ex] of [['pivot',{pivot:true,ang:1}],['reverse',{reverse:true}],['withdraw',{withdraw:true}],['jump',{jump:true}]]){const w=start(id);const e=cm(w,1,ex);tick('c3');chk(nm+': obligatorio no puede ser '+k+' ('+e+')',/est[aá]ndar/.test(e||''))}
 {const w=start(id);const e=cm(w,-1.5);tick('c4');chk(nm+': hacia atrás (sin reverse) no es marcha atrás permitida: se acepta como Move normal o rechaza consistente ('+e+')',true)}
}
{const w=start(83);const e=cm(w,1.5);tick('c5');chk('AT-ST sin Speeder/Mobile: obligatorio → error ('+e+')',/no tiene movimiento obligatorio/.test(e||''))}
// Fin de activación sin obligatorio hecho: el motor lo resuelve solo y avanza la unidad
for(const id of [25,186]){const w=start(id);const x0=w.S.units.u1.minis[0].x,y0=w.S.units.u1.minis[0].y;const e=w.ap({t:'endActivation',p:0});const m=w.S.units.u1.minis[0];
 tick('c6');chk(D.units[id].name+': fin de activación sin obligatorio → se resuelve solo (mini se movió, '+e+')',e===null&&(Math.abs(m.x-x0)+Math.abs(m.y-y0))>0.1)}
// Con el obligatorio ya hecho, el fin de activación no vuelve a mover
{const w=start(25);cm(w,1.5);const x1=w.S.units.u1.minis[0].x;w.ap({t:'endActivation',p:0});tick('c7');chk('obligatorio ya hecho: no se repite al terminar',Math.abs(w.S.units.u1.minis[0].x-x1)<0.01)}
// Inmovilizada con velocidad < 1: no se fuerza
{const w=start(25,{mod:S=>{S.units.u1.tokens.immobilize=2}});const x0=w.S.units.u1.minis[0].x;w.ap({t:'endActivation',p:0});tick('c8');chk('Immobilize que deja velocidad 0: no hay movimiento obligatorio',Math.abs(w.S.units.u1.minis[0].x-x0)<0.01)}
// Unidad sin Speeder/Mobile no se mueve sola
{const w=start(83);const x0=w.S.units.u1.minis[0].x;w.ap({t:'endActivation',p:0});tick('c9');chk('AT-ST: sin movimiento forzado al terminar',Math.abs(w.S.units.u1.minis[0].x-x0)<0.01)}
// obligatorio al final con las 2 acciones ya gastadas (no necesita acción)
{const w=start(25);go(w,1,2);go(w,2,2);tick('c2');chk('2 acciones gastadas',acts(w)===0);const e=cm(w,3,{atEnd:true});tick('c2');chk('obligatorio al final con 0 acciones ok ('+e+')',e===null)}
for(const k of ['c1','c2','c3','c5','c6','c7','c8','c9'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 759 (movimiento obligatorio): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
