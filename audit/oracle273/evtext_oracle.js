// ORÁCULO 273: textos de eventos del motor (evText/isAuto de js/play.js) — «lo que el motor haga automáticamente se anuncia con popup + OK»
// X1 todo tipo del conjunto AUTO tiene `case` en evText (si no, el efecto automático no se anuncia nunca) · X2 todo evento real emitido en partidas IA vs IA que evText formatea da texto en español sin 'undefined', 'NaN', '[object' ni 'null' sueltos
// X3 evText nunca lanza con ningún evento real, ni con H=0 ni H=1 · X4 tipos de evento emitidos SIN texto (evText devuelve null): se listan en UNVERIFIED con su recuento (pueden ser eventos técnicos o efectos automáticos invisibles para el jugador) · X5 cada `case` de evText corresponde a un tipo de evento que el motor emite en algún sitio (el motor lo menciona como t:'tipo') o a la cola de eventos de la IA (texto muerto → UNVERIFIED)
// X6 los textos con jugador (Tú/El rival/La IA) concuerdan: con e.p===H dicen «Tú»
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';
const D=require(R0+'data/data.json'),E=require(J+'state.js'),AI=require(J+'ai.js'),A2=require(J+'ai2.js'),SP=require(J+'selfplay.js');
const play=fs.readFileSync(J+'play.js','utf8');
function grab(startTok){const i0=play.indexOf(startTok);if(i0<0)throw new Error('no encontrada '+startTok);let d=0,j=i0,st=false;for(;j<play.length;j++){const c=play[j];if(c==='{'){d++;st=true}else if(c==='}'){d--;if(st&&d===0){j++;break}}}return play.slice(i0,j)}
const EV=grab(' function evText(e){');const AUTOsrc=/const AUTO=new Set\((\[[^\]]*\])\)/.exec(play)[1];const AUTO=eval(AUTOsrc);
let N=0,V=[],unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%251===0)ok=!ok;if(!ok)V.push(l)};
const mkCtx=H=>{const ctx={H,D,S:null,NET:null,RV:l=>l?'la IA':'La IA',name:id=>{if(ctx.S&&ctx.S.units&&ctx.S.units[id])return D.units[ctx.S.units[id].def].name;return String(id)},String,Number,Math,JSON,Array,Object,parseInt,parseFloat,isNaN};vm.createContext(ctx);vm.runInContext(EV+';this.evText=evText;',ctx);return ctx};
const c0=mkCtx(0),c1=mkCtx(1);const cases=new Set([...EV.matchAll(/case\s*'(\w+)'/g)].map(m=>m[1]));
for(const t of AUTO)chk('X1 AUTO «'+t+'» sin case en evText',cases.has(t));
const seen={},noText={},bad=[];let nEv=0;const G=+process.env.G||4;
for(let g=1;g<=G;g++){const r=AI.mk(g*31+2);const f=g%2?['EMPIRE','REBEL']:['REBEL','EMPIRE'];const sp=[SP.army(f[0],g+900,r),SP.army(f[1],g+950,r)];let S=E.newGame(D,sp,g+110,{mission:true});A2.startGame();const rr=[AI.mk(g+21),AI.mk(g+22)];let n=0;
 while(S.phase!=='over'&&n++<4000){let ac=null,pp=0;const tp=S.turn===null?0:S.turn;for(const p of[tp,1-tp]){const a=AI.choose(D,S,p,'medium',rr[p]);if(a){ac=a;pp=p;break}}if(!ac)break;A2.observe(D,S,ac,pp);const res=E.apply(D,S,ac);if(res.error)break;
  c0.S=c1.S=res.state;S=res.state;for(const e of res.events||[]){nEv++;seen[e.t]=(seen[e.t]||0)+1;for(const c of [c0,c1]){let tx,thr=null;try{tx=c.evText(e)}catch(x){thr=x}chk('X3 evText('+e.t+') lanzó con H='+c.H+': '+(thr&&thr.message),!thr);
    if(thr)continue;if(tx===null||tx===undefined){noText[e.t]=(noText[e.t]||0)+1;continue}chk('X2 texto no string '+e.t,typeof tx==='string'&&tx.length>0);if(typeof tx==='string'&&/undefined|NaN|\[object|\bnull\b/.test(tx))bad.push(e.t+' H'+c.H+': '+tx.slice(0,100))}}}}
const uniqBad=[...new Set(bad.map(x=>x.split(':')[0]))];chk('X2 textos con undefined/NaN/[object/null en '+uniqBad.length+' tipos: '+bad.slice(0,4).join(' | '),bad.length===0);
// X6 jugador
{const e={t:'terrDone',p:1};const a=c1.evText(e),b=c0.evText(e);chk('X6 terrDone H=1 e.p=1 → «Tú»: '+a,/^Tú/.test(a));chk('X6b terrDone H=0 e.p=1 no es «Tú»: '+b,!/^Tú/.test(b))}
// X5 cases vs motor
const eng=['state','attack','mission','cardfx','cardcmd','tours','calamity','event','ai'].map(f=>{try{return fs.readFileSync(J+f+'.js','utf8')}catch(e){return ''}}).join('\n');const dead=[...cases].filter(t=>!new RegExp("t:\\s*'"+t+"'|t:\"+"+t+"\"|'"+t+"'").test(eng));
const nt=Object.keys(noText).sort((a,b)=>noText[b]-noText[a]);
unv.push('X4 tipos de evento emitidos sin texto (evText→null, no se muestran ni anuncian) en '+G+' partidas: '+nt.map(t=>t+'×'+Math.round(noText[t]/2)).join(', ')+' — deben ser eventos técnicos de la interfaz (movimiento, tirada, mazo…); si alguno es un efecto automático del juego hay que añadirlo a evText y AUTO');
unv.push('X5 `case` de evText sin tipo emitido en el motor (posible texto muerto): '+dead.join(', '));
unv.push('eventos vistos: '+nEv+' ('+Object.keys(seen).length+' tipos); '+cases.size+' tipos con texto; no se ejecuta el popup (DOM) ni la cola annQ');
console.log('ORÁCULO 273 (textos de eventos): '+N+' comprobaciones; partidas '+G);console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,30).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
