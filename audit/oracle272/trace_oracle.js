// ORÁCULO 272: trazas de la cámara guía (posOf, mkTrace, showTrace de js/play.js) extraídas del texto real y ejecutadas sobre partidas IA vs IA
// T1 mkTrace nunca lanza y devuelve null o un objeto con a===a.t, p===a.p, uid/tgt que existen en S.units · T2 from/to/tp/path son null o pares de números finitos (JSON de red: tr viaja al invitado) · T3 la traza serializa a < 4 KB y sin undefined/NaN (JSON ida y vuelta idéntica)
// T4 `to` coincide con la posición actual de la 1ª miniatura viva de la unidad que actúa · T5 acciones con unidad desplegada y posición conocida producen traza (no null) · T6 posOf con ids raros (null, '__proto__', 'constructor', objeto, número negativo) devuelve null sin lanzar
// T7 mkTrace con `a` raro (null, string, path con null/undefined/strings, uid de otro tipo) no lanza (devuelve null) · T8 showTrace sin tablero no hace nada; con tablero llama a draw una vez, fija TRACE y programa el borrado a 9 s; si draw lanza no se propaga
// T9 la posición dentro del campo: 0 ≤ x ≤ W, 0 ≤ y ≤ H (+margen 2") para from/to/tp/path (trazas fuera del campo desorientarían la cámara)
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const play=fs.readFileSync(J+'play.js','utf8');
function grab(name){const i0=play.indexOf(' function '+name+'(');if(i0<0)throw new Error('no encontrada '+name);let d=0,j=i0,st=false;for(;j<play.length;j++){const c=play[j];if(c==='{'){d++;st=true}else if(c==='}'){d--;if(st&&d===0){j++;break}}}return play.slice(i0,j)}
const SRC=['posOf','mkTrace','showTrace','setTrace'].map(grab).join('\n');
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%97===0)ok=!ok;if(!ok)V.push(l)};
const timers=[];const ctx={S:null,BD:null,TRACE:null,TRTM:0,Date,Object,Array,setTimeout:(f,ms)=>{timers.push(ms);return 7},clearTimeout:()=>{},console};vm.createContext(ctx);vm.runInContext(SRC+';this.posOf=posOf;this.mkTrace=mkTrace;this.showTrace=showTrace;this.setTrace=setTrace;',ctx);
const num=v=>typeof v==='number'&&Number.isFinite(v);const pt=p=>p===null||(Array.isArray(p)&&p.length===2&&num(p[0])&&num(p[1]));
let nT=0,nNull=0,nAct=0,maxLen=0;const G=+process.env.G||3;
for(let g=1;g<=G;g++){const r=AI.mk(g*29+1);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+700,r),SP.army(f[1],g+800,r)];let S=E.newGame(D,sp,g+90,{mission:true});A2.startGame();const rr=[AI.mk(g+11),AI.mk(g+12)];let n=0;
 while(S.phase!=='over'&&n++<3000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);
  ctx.S=S;const before=ac.uid!==undefined?ctx.posOf(ac.uid):null;const res=E.apply(D,S,ac);if(res.error)break;S=res.state;ctx.S=S;nAct++;
  let tr,thr=null;try{tr=ctx.mkTrace(ac,before)}catch(e){thr=e}chk('T1 mkTrace lanzó '+(thr&&thr.message),!thr);if(thr)continue;
  if(tr===null){nNull++;if(ac.t==='move'&&ac.uid!==undefined&&ctx.posOf(ac.uid))chk('T5 move de unidad con posición sin traza (g'+g+' a'+n+')',false);continue}nT++;
  chk('T1b a/p '+JSON.stringify(tr).slice(0,60),tr.a===ac.t&&tr.p===ac.p);chk('T1c uid/tgt inexistentes',[tr.uid,tr.tgt].every(x=>x===undefined||!!S.units[x]));
  chk('T2 puntos no numéricos '+JSON.stringify([tr.from,tr.to,tr.tp]),pt(tr.from)&&pt(tr.to)&&pt(tr.tp)&&(tr.path===null||(Array.isArray(tr.path)&&tr.path.every(pt))));
  const js=JSON.stringify(tr);maxLen=Math.max(maxLen,js.length);chk('T3 traza de '+js.length+' bytes',js.length<4096);chk('T3b ida y vuelta distinta',JSON.stringify(JSON.parse(js))===js);
  if(ac.uid!==undefined&&tr.to){const m=S.units[ac.uid].minis.find(z=>!z.dead&&z.x!==null&&z.x!==undefined);chk('T4 to ≠ posición actual',!!m&&m.x===tr.to[0]&&m.y===tr.to[1])}
  const W=S.W||72,H=S.H||36;for(const p of [tr.from,tr.to,tr.tp].concat(tr.path||[]))if(p)chk('T9 punto fuera del campo '+p+' ('+W+'×'+H+') en '+ac.t,p[0]>=-2&&p[0]<=W+2&&p[1]>=-2&&p[1]<=H+2)}}
// T6/T7 entradas raras
ctx.S={units:{u1:{minis:[{x:1,y:2,dead:false}]},u2:{minis:null},u3:{}}};
for(const id of [null,undefined,'__proto__','constructor','toString',{},[],-1,'u2','u3','u1']){let thr=null,r;try{r=ctx.posOf(id)}catch(e){thr=e}chk('T6 posOf('+String(id)+') lanzó '+(thr&&thr.message),!thr);if(id!=='u1')chk('T6b posOf('+String(id)+') no null: '+JSON.stringify(r),r===null);else chk('T6c posOf(u1)',JSON.stringify(r)==='[1,2]')}
for(const a of [null,undefined,'x',5,{},{t:'move'},{t:'move',uid:'u1',path:[null]},{t:'move',uid:'u1',path:[undefined,1]},{t:'move',uid:'u1',path:['a','b']},{t:'move',uid:'u1',path:[[1,2],{x:3,y:4}]},{t:'attack',uid:'u1',target:'__proto__'},{t:'attack',uid:{},def:[]}]){let thr=null,r;try{r=ctx.mkTrace(a,null)}catch(e){thr=e}chk('T7 mkTrace('+JSON.stringify(a)+') lanzó',!thr);if(a&&a.path&&a.path.some(q=>q===null||q===undefined))chk('T7b path con null debería ignorarse y no perder toda la traza: '+JSON.stringify(r&&r.path),r!==null)}
// T8
ctx.BD=null;timers.length=0;ctx.showTrace({a:'move'});chk('T8 sin tablero programó borrado',timers.length===0);
let draws=0;ctx.BD={draw(){draws++},trace:null};ctx.showTrace({a:'move',uid:'u1'});chk('T8b draw ×1 ('+draws+')',draws===1);chk('T8c TRACE.t',typeof ctx.TRACE.t==='number');chk('T8d borrado a 9 s',timers.includes(9000));
ctx.BD={draw(){throw new Error('x')},trace:null};let t8=null;try{ctx.showTrace({a:'move'})}catch(e){t8=e}chk('T8e draw que lanza se propaga',!t8);
unv.push('trazas generadas: '+nT+' de '+nAct+' acciones ('+nNull+' sin traza); máx '+maxLen+' bytes; el dibujo de la traza en el lienzo, la cámara animada y los modos ½/normal no se ejecutan (requieren canvas/DOM)');
console.log('ORÁCULO 272 (trazas): '+N+' comprobaciones; partidas '+G);console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
