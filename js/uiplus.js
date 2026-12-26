/* UI extra: botón de autoaprendizaje de la IA, mapa sin fichas, «Confirmar mis acciones», doble toque (zoom de carta / desglose de casilla),
   orientación vertical/horizontal y disposición móvil · iPad · PC. Se apoya en PL (Play), PL.bd (tablero), Engine, AI y AI2. */
(function(){
var $=function(i){return document.getElementById(i)};
function P(){return typeof PL!=='undefined'?PL:null}
function R(){return window.Engine||(window.root&&window.root.Engine)}

/* ---------- CSS ---------- */
var st=document.createElement('style');st.textContent=`
body.land.hud #cv{top:0!important;height:100%!important}
@media (orientation:landscape) and (max-height:560px){
 body.hud #cv{top:0!important;height:100%!important;left:0!important;width:100%!important}
 body.hud #hudTop{right:auto;width:min(60vw,520px);padding-top:calc(6px + env(safe-area-inset-top))}
 body.hud #hudSheet{left:auto;right:0;top:0;bottom:0;width:min(44vw,400px);border-radius:16px 0 0 16px;border-top:0;border-left:1px solid #34405a;box-shadow:-8px 0 24px #0009;padding-bottom:0}
 body.hud:not(.hopen) #hudSheet{top:auto;bottom:8px;right:8px;width:auto;border-radius:14px;border:1px solid #34405a}
 body.hud:not(.hopen) #hudHandle{display:none}
 body.hud #hudBody{max-height:none!important;flex:1;height:calc(100vh - 110px)}
 body.hud #hudTools{right:calc(min(44vw,400px) + 8px)}
 body.hud:not(.hopen) #hudTools{right:8px}
 body.hud #hudMenu{max-height:calc(100vh - 80px)}
}
@media (min-width:900px) and (orientation:landscape){
 /* iPad / PC: más aire, hoja lateral cómoda y botones grandes */
 body.hud #hudSheet{left:auto;right:0;top:0;bottom:0;width:min(34vw,460px);border-radius:0;border-top:0;border-left:1px solid #34405a}
 body.hud #hudBody{max-height:none!important;flex:1;height:calc(100vh - 110px)}
 body.hud #cv{width:calc(100% - min(34vw,460px))!important}
 body.hud #hudTools{right:calc(min(34vw,460px) + 8px)}
 body.hud:not(.hopen) #cv{width:100%!important}body.hud:not(.hopen) #hudTools{right:8px}
 body.hud:not(.hopen) #hudSheet{top:auto;bottom:8px;right:8px;width:auto;border-radius:14px;border:1px solid #34405a}
 body.hud:not(.hopen) #hudHandle{display:none}
}
@media (min-width:700px) and (orientation:portrait){body.hud #hudBody{--hmax:34vh}}
.upm{position:fixed;inset:0;background:#000b;z-index:99990;display:flex;align-items:center;justify-content:center;padding:14px}
.upm>div{background:#161f33;color:#eee;border:1px solid #34405a;border-radius:14px;padding:16px;width:min(94vw,460px);max-height:90vh;overflow:auto;font:14px/1.45 system-ui}
.upm h3{margin:0 0 8px;font-size:17px}.upm .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}
.upm .bar{height:12px;border-radius:99px;background:#0a0f1c;border:1px solid #25324e;overflow:hidden}.upm .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f0c24b,#ffe08a)}
.upm table{width:100%;border-collapse:collapse;font-size:13px}.upm td,.upm th{padding:3px 6px;border-bottom:1px solid #25324e;text-align:left}
`;document.head.append(st);

/* ---------- orientación ---------- */
function orient(){var l=window.innerWidth>window.innerHeight;document.body.classList.toggle('land',l);document.body.classList.toggle('port',!l);
 var w=Math.max(window.innerWidth,window.innerHeight),m=Math.min(window.innerWidth,window.innerHeight),dev=(w>=1100&&m>=700)?'pc':m>=600?'tablet':'phone';document.body.dataset.dev=dev;setTimeout(function(){window.dispatchEvent(new Event('resize'))},80)}
window.addEventListener('orientationchange',orient);window.addEventListener('resize',function(){var l=window.innerWidth>window.innerHeight;if(document.body.classList.contains('land')!==l||!document.body.dataset.dev)orient()});
document.addEventListener('DOMContentLoaded',orient);if(document.body)orient();

/* ---------- mapa sin fichas ---------- */
function mapOn(){var p=P();return !!(p&&p.bd&&p.bd.hideMinis)}
function toggleMap(){var p=P();if(!p||!p.bd)return;p.bd.hideMinis=!p.bd.hideMinis;p.bd.draw();labels()}
/* ---------- confirmar acciones ---------- */
function toggleConf(){var p=P();if(!p){try{var v=localStorage.getItem('legion_confirm')==='1';localStorage.setItem('legion_confirm',v?'0':'1')}catch(e){}labels();return}p.confirmOn=!p.confirmOn;labels()}
function confOn(){var p=P();if(p)return p.confirmOn;try{return localStorage.getItem('legion_confirm')==='1'}catch(e){return false}}
function labels(){document.querySelectorAll('[data-up=map]').forEach(function(b){b.textContent=b.dataset.short?'👁':'👁 Mapa sin fichas: '+(mapOn()?'sí':'no');b.classList.toggle('on',mapOn())});
 document.querySelectorAll('[data-up=conf]').forEach(function(b){b.textContent='✅ Confirmar mis acciones: '+(confOn()?'sí':'no');b.classList.toggle('on',confOn())})}
function mkb(txt,key,fn,short){var b=document.createElement('button');b.dataset.up=key;if(short)b.dataset.short='1';b.onclick=function(e){e.stopPropagation();fn()};b.textContent=txt;return b}

/* ---------- entrenamiento de la IA entre partidas (IA vs IA en el propio dispositivo) ---------- */
var TR={run:false,done:0,total:0,res:{},t0:0,w:null};
function trainStart(total,ui){var A2=window.AI2;try{A2.loadAll()}catch(e){}TR.run=true;TR.done=0;TR.total=total;TR.res={};TR.t0=Date.now();
 try{TR.w=new Worker('js/trainworker.js')}catch(e){TR.w=null}
 if(!TR.w){TR.run=false;ui();alert('Este navegador no permite Web Workers.');return}
 TR.w.onmessage=function(ev){var m=ev.data;if(m.t==='err'){TR.run=false;ui(1);console.error(m.e);alert('Error en el entrenamiento: '+m.e.slice(0,200));return}
  TR.done=m.done;TR.res=m.res;if(m.brain){try{A2.importBrain(m.brain);A2.saveAll()}catch(e){}}
  if(m.t==='done'){TR.run=false;try{TR.w.terminate()}catch(e){}TR.w=null}ui(m.t==='done')};
 TR.w.postMessage({t:'go',brain:A2.exportBrain(),total:total,seed0:100000+Math.floor(Math.random()*1e6)});ui()}
function trainStop(){if(TR.w){TR.w.postMessage({t:'stop'})}}
function openTrain(){var p=P();var S=p&&p.state;if(S&&S.phase!=='over'&&TR.run===false&&!(document.getElementById('play').classList.contains('setup'))){/* partida en curso: se avisa pero se permite */}
 var ov=document.createElement('div');ov.className='upm';var bx=document.createElement('div');ov.append(bx);
 bx.innerHTML='<h3>🧠 Autoaprendizaje de la IA</h3><div style="opacity:.8">La IA juega contra sí misma (niveles fácil, medio y difícil) en este dispositivo y ajusta sus pesos y decisiones. Lo aprendido se guarda y se usa en tus partidas.</div>'+
  '<div class="row"><label>Partidas: <select id="trN"><option>10</option><option selected>30</option><option>100</option><option>300</option><option>1000</option></select></label></div>'+
  '<div class="bar"><i id="trB"></i></div><div id="trT" style="margin:6px 0;font-size:13px"></div><table id="trR"></table>'+
  '<div class="row"><button class="pri" id="trGo">▶ Entrenar</button><button id="trSt" disabled>■ Parar</button><button id="trRs">Restablecer cerebro</button><button id="trX" style="margin-left:auto">Cerrar</button></div>'+
  '<div style="font-size:12px;opacity:.7">Consejo: mantén la pantalla encendida. Ejecutándose en segundo plano la pestaña puede pausarse.</div>';
 document.body.append(ov);var $q=function(i){return bx.querySelector('#'+i)};
 function ui(final){var pct=TR.total?TR.done/TR.total*100:0;$q('trB').style.width=pct+'%';var el=(Date.now()-TR.t0)/1000;$q('trT').textContent=TR.run?('Partida '+Math.min(TR.done+1,TR.total)+' de '+TR.total+' · '+el.toFixed(0)+' s'):(TR.done?('Terminado: '+TR.done+' partidas en '+el.toFixed(0)+' s · guardado'):'');
  var h='<tr><th>Emparejamiento</th><th>Gana 1.º</th><th>Gana 2.º</th><th>Sin res.</th></tr>';Object.keys(TR.res).forEach(function(k){var v=TR.res[k];h+='<tr><td>'+k.replace('>',' vs ')+'</td><td>'+v[0]+'</td><td>'+v[1]+'</td><td>'+v[2]+'</td></tr>'});$q('trR').innerHTML=h;
  $q('trGo').disabled=TR.run;$q('trSt').disabled=!TR.run}
 $q('trGo').onclick=function(){if(TR.run)return;trainStart(+$q('trN').value,ui)};
 $q('trSt').onclick=function(){trainStop()};
 $q('trRs').onclick=function(){if(TR.run)return;if(confirm('¿Borrar lo aprendido en este dispositivo y volver al cerebro de fábrica?')){try{localStorage.removeItem('legion_brain2');localStorage.removeItem('legion_dec');window.AI2.loadAll.done=false;if(window.AIBRAIN)window.AI2.importBrain(window.AIBRAIN)}catch(e){}$q('trT').textContent='Cerebro restablecido.'}};
 $q('trX').onclick=function(){if(TR.run&&!confirm('El entrenamiento sigue en segundo plano mientras cierras. ¿Cerrar la ventana?'))return;ov.remove()};
 ui()}

/* ---------- botones en la barra de la partida (en HUD pasan al menú ☰) ---------- */
var install=function(){var ptb=$('ptb');if(!ptb||ptb._up)return;ptb._up=1;
 ptb.append(mkb('👁 Mapa sin fichas: no','map',toggleMap),mkb('✅ Confirmar mis acciones: no','conf',toggleConf),mkb('🧠 Entrenar IA','train',openTrain));
 var t=$('hudTools');if(t&&!t.querySelector('[data-up=map]'))t.append(mkb('👁','map',toggleMap,true));labels()};
setInterval(function(){install();var t=$('hudTools');if(t&&!t.querySelector('[data-up=map]')){t.append(mkb('👁','map',toggleMap,true));labels()}},800);
document.addEventListener('DOMContentLoaded',install);

/* ---------- doble toque: zoom de carta / desglose de casilla ---------- */
var LT={t:0,x:0,y:0,el:null};
document.addEventListener('pointerup',function(e){var t=e.target;if(!t||t.closest&&(t.closest('#pop')||t.closest('.upm')))return;var now=Date.now(),dbl=(now-LT.t<340&&Math.hypot(e.clientX-LT.x,e.clientY-LT.y)<26);
 if(t.tagName==='IMG'&&t.src&&t.id!=='pi'&&(t.naturalWidth>120||t.width>56)){
  if(dbl&&LT.el===t){e.preventDefault();e.stopPropagation();LT.t=0;if(window.zoom)window.zoom(t.currentSrc||t.src);return}LT={t:now,x:e.clientX,y:e.clientY,el:t};return}
 if(t.id==='cv'){var p=P(),bd=p&&p.bd;if(!bd||!p.state)return;if(dbl&&LT.el===t){LT.t=0;var r=t.getBoundingClientRect(),w=bd.toWorld(e.clientX-r.left,e.clientY-r.top);bd.stackAt(w[0],w[1]);return}LT={t:now,x:e.clientX,y:e.clientY,el:t}}},true);

/* ================= v2: sonido, tutorial, accesibilidad, diagnóstico, partida exportable, estado de red ================= */
var LSG=function(k,d){try{var v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},LSS=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
function toastU(msg,ms){var d=document.createElement('div');d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(120px + env(safe-area-inset-bottom));max-width:88vw;background:#1b2430f2;color:#fff;border:1px solid #34405a;border-radius:12px;padding:10px 14px;z-index:99998;font:14px system-ui;text-align:center';d.textContent=msg;document.body.append(d);setTimeout(function(){d.remove()},ms||3000)}

/* --- sonido sintetizado (sin archivos): dados, impacto, baja, turno --- */
var AC=null,SND=LSG('swl_snd','1')==='1';
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type,vol,t0,f2){var a=ac();if(!a)return;var o=a.createOscillator(),g=a.createGain(),t=a.currentTime+(t0||0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol||0.15,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.02)}
function noise(d,vol,t0){var a=ac();if(!a)return;var n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(var i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);var s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=2200;g.gain.value=vol||0.2;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime+(t0||0))}
var Sfx={on:SND,play:function(k){if(!Sfx.on)return;try{if(k==='tick'){for(var i=0;i<5;i++)noise(0.05,0.12,i*0.06)}else if(k==='hit'){tone(180,0.18,'square',0.16,0,70);noise(0.1,0.2)}else if(k==='hard'){tone(120,0.5,'sawtooth',0.18,0,40);noise(0.3,0.25)}else if(k==='win'){[523,659,784,1046].forEach(function(f,i){tone(f,0.25,'triangle',0.15,i*0.12)})}else if(k==='turn'){tone(660,0.12,'sine',0.1);tone(880,0.14,'sine',0.1,0.1)}else if(k==='ok'){tone(520,0.08,'sine',0.08)}}catch(e){}}};
window.Sfx=Sfx;
(function hook(){if(window.Haptic&&!window.Haptic._sfx){window.Haptic._sfx=1;var o=window.Haptic.pulse;window.Haptic.pulse=function(k){Sfx.play(k);return o.apply(this,arguments)}}else if(!window.Haptic)setTimeout(hook,500)})();
function toggleSnd(){Sfx.on=!Sfx.on;LSS('swl_snd',Sfx.on?'1':'0');if(Sfx.on)Sfx.play('ok');labels2()}

/* --- probabilidades de ataque / accesibilidad --- */
function oddsOn(){var p=P();return p?p.oddsOn:LSG('legion_odds','0')==='1'}
function toggleOdds(){var p=P();if(p)p.oddsOn=!p.oddsOn;else LSS('legion_odds',oddsOn()?'0':'1');labels2()}
var TZ=+LSG('swl_tz','100');function applyTZ(){document.documentElement.style.setProperty('--tz',(TZ/100).toString());document.body.dataset.tz=String(TZ)}
function cycleTZ(){TZ=TZ>=130?100:TZ+15;LSS('swl_tz',String(TZ));applyTZ();labels2()}
var NOA=LSG('swl_noanim','0')==='1';window.SWL_NOANIM=NOA;function toggleAnim(){NOA=!NOA;window.SWL_NOANIM=NOA;LSS('swl_noanim',NOA?'1':'0');labels2()}
var HC=LSG('swl_hc','0')==='1';function applyHC(){document.body.classList.toggle('hc',HC)}function toggleHC(){HC=!HC;LSS('swl_hc',HC?'1':'0');applyHC();labels2()}
var ONE=LSG('swl_one','0')==='1';function applyOne(){document.body.classList.toggle('one',ONE)}function toggleOne(){ONE=!ONE;LSS('swl_one',ONE?'1':'0');applyOne();labels2()}
var st2=document.createElement('style');st2.textContent=`
body.hud #hudBody{zoom:var(--tz,1)}
body.hud #hudTools button,#hudBtn,body.hud #hudTabs button,body.hud #hudMenu button,body.hud #hudMenu select{min-width:44px;min-height:44px}
body.hc{--line:#8fa6d8}body.hc button{border-color:#8fa6d8}body.hc #hudSheet,body.hc #hudMenu{border-color:#fff}
body.one.hud #hudTools{top:auto;bottom:calc(150px + env(safe-area-inset-bottom));right:8px}
body.one.hud #hudTop{top:auto;bottom:calc(10px + env(safe-area-inset-bottom));left:8px;right:auto;width:auto;z-index:41}
body.one.hud #hudSheet{bottom:calc(66px + env(safe-area-inset-bottom))}
.netchip{position:fixed;left:8px;top:calc(8px + env(safe-area-inset-top));z-index:60;background:#3a2a10ee;color:#ffd9a0;border:1px solid #a87a2a;border-radius:99px;padding:3px 10px;font:12px system-ui;pointer-events:none}
.tutm{position:fixed;inset:0;z-index:99995;background:#0008}.tutb{position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));max-width:440px;margin:0 auto;background:#161f33;border:1px solid #f0c24b;border-radius:14px;padding:14px;color:#eee;font:14px/1.45 system-ui;z-index:99997}
.tuth{position:fixed;z-index:99996;border:2px solid #f0c24b;border-radius:12px;box-shadow:0 0 0 9999px #0009;pointer-events:none;transition:all .25s}
`;document.head.append(st2);
applyTZ();applyHC();applyOne();
function labels2(){document.querySelectorAll('[data-up=odds]').forEach(function(b){b.textContent='📊 Probabilidades de ataque: '+(oddsOn()?'sí':'no');b.classList.toggle('on',oddsOn())});
 document.querySelectorAll('[data-up=snd]').forEach(function(b){b.textContent='🔊 Sonido: '+(Sfx.on?'sí':'no')});
 document.querySelectorAll('[data-up=tz]').forEach(function(b){b.textContent='🔠 Tamaño del texto: '+TZ+'%'});
 document.querySelectorAll('[data-up=anim]').forEach(function(b){b.textContent='🎞 Animaciones: '+(NOA?'no':'sí')});
 document.querySelectorAll('[data-up=hc]').forEach(function(b){b.textContent='◐ Alto contraste: '+(HC?'sí':'no')});
 document.querySelectorAll('[data-up=one]').forEach(function(b){b.textContent='☝ Modo una mano: '+(ONE?'sí':'no')})}

/* --- tutorial guiado --- */
var TUT=[
 {sel:'#hudBtn',t:'☰ Menú: aquí están las opciones (confirmar acciones, probabilidades, sonido, entrenar la IA, diagnóstico).'},
 {sel:'#hudScore',t:'Marcador: ronda, puntos de victoria y fase. El «?» abre las reglas de la fase actual.'},
 {sel:'#cv',t:'El mapa: toca una unidad para elegirla; doble toque en una casilla para ver todas las unidades que hay; pellizca para hacer zoom.'},
 {sel:'#hudSheet',t:'Hoja inferior: «Acción» muestra lo que puedes hacer ahora; «Unidades» tus cartas; «Registro» lo ocurrido; «Reglas» la sección que toca.'},
 {sel:'#hudTools',t:'Herramientas del mapa: velocidad de la IA, repetir, deshacer, mover la cámara y el ojo 👁 para ver el mapa sin fichas.'},
 {sel:null,t:'Cada ronda: Mando (eliges carta y emites órdenes) → Activación (turnos alternados: mover, atacar, apuntar…) → Fase final. ¡Suerte!'}];
function tutorial(){var i=0,ov=document.createElement('div');ov.className='tutm';var hi=document.createElement('div');hi.className='tuth';var bx=document.createElement('div');bx.className='tutb';document.body.append(ov,hi,bx);
 function show(){var s=TUT[i],el=s.sel&&document.querySelector(s.sel);if(el){var r=el.getBoundingClientRect();hi.style.display='block';hi.style.left=(r.left-4)+'px';hi.style.top=(r.top-4)+'px';hi.style.width=(r.width+8)+'px';hi.style.height=(r.height+8)+'px';ov.style.background='transparent'}else{hi.style.display='none';ov.style.background='#0008'}
  bx.innerHTML='<div style="opacity:.6;font-size:12px">Tutorial '+(i+1)+'/'+TUT.length+'</div><div style="margin:6px 0 12px">'+s.t+'</div>';
  var row=document.createElement('div');row.style.cssText='display:flex;gap:8px';var nx=document.createElement('button');nx.className='pri';nx.textContent=i<TUT.length-1?'Siguiente ▶':'Terminar';nx.style.flex='1';nx.onclick=function(){if(i<TUT.length-1){i++;show()}else end()};var sk=document.createElement('button');sk.textContent='Saltar';sk.onclick=end;row.append(nx,sk);bx.append(row)}
 function end(){ov.remove();hi.remove();bx.remove();LSS('swl_tut','1')}show()}
function maybeTutorial(){if(LSG('swl_tut','0')==='1')return;var t=setInterval(function(){if(document.body.classList.contains('hud')&&document.getElementById('hudBtn')&&P()&&P().state){clearInterval(t);setTimeout(tutorial,900)}},1500)}

/* --- diagnóstico: versión, errores, exportar/importar partida --- */
var ERRS=[];try{ERRS=JSON.parse(LSG('swl_errlog','[]'))||[]}catch(e){}
function logErr(m){ERRS.push({t:Date.now(),m:String(m).slice(0,300)});ERRS=ERRS.slice(-30);LSS('swl_errlog',JSON.stringify(ERRS))}
window.addEventListener('error',function(e){logErr((e.message||'error')+' @'+(e.filename||'').split('/').pop()+':'+e.lineno)});
window.addEventListener('unhandledrejection',function(e){logErr('promesa: '+(e.reason&&e.reason.message||e.reason))});
function download(name,text){var b=new Blob([text],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function swInfo(cb){try{caches.keys().then(function(k){cb(k.join(', ')||'sin caché')}).catch(function(){cb('?')})}catch(e){cb('?')}}
function openDiag(){var ov=document.createElement('div');ov.className='upm';var bx=document.createElement('div');ov.append(bx);document.body.append(ov);
 var p=P(),S=p&&p.state,nU=(typeof D!=='undefined'&&D)?D.units.length:0;
 bx.innerHTML='<h3>🛠 Diagnóstico y partida</h3><div id="dgI" style="font-size:13px;opacity:.85"></div><div class="row"><button id="dgEx">⬇ Exportar partida</button><button id="dgIm">⬆ Importar partida</button><button id="dgCp">📋 Copiar informe</button></div><div style="font-size:12px;opacity:.7">Errores recientes:</div><pre id="dgE" style="font-size:11px;white-space:pre-wrap;max-height:30vh;overflow:auto;background:#0b1120;border-radius:8px;padding:6px;margin:4px 0"></pre><div class="row"><button id="dgCl">Borrar registro</button><button id="dgX" style="margin-left:auto">Cerrar</button></div><input type="file" id="dgF" accept=".json,application/json" style="display:none">';
 var q=function(i){return bx.querySelector('#'+i)};var info='';
 function fill(c){info='Unidades en datos: '+nU+'\nPartida: '+(S?('ronda '+S.round+' · fase '+S.phase+' · IA '+(p.level||'?')+' · acciones registradas '+((p.rec&&p.rec.acts&&p.rec.acts.length)||0)):'ninguna')+'\nRed: '+(navigator.onLine?'en línea':'sin conexión')+'\nCachés: '+c+'\nPantalla: '+innerWidth+'×'+innerHeight+' ('+document.body.dataset.dev+(document.body.classList.contains('land')?', horizontal':', vertical')+')\nNavegador: '+navigator.userAgent;q('dgI').innerText=info;q('dgE').textContent=ERRS.length?ERRS.map(function(e){return new Date(e.t).toLocaleTimeString()+' '+e.m}).join('\n'):'(ninguno)'}
 swInfo(fill);
 q('dgEx').onclick=function(){if(!S){toastU('No hay partida en curso');return}download('legion-partida-'+Date.now()+'.json',JSON.stringify({v:1,app:'swl',t:Date.now(),LEVEL:p.level,S:S,rec:p.rec}))};
 q('dgIm').onclick=function(){q('dgF').click()};
 q('dgF').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o||!o.S||!o.S.units)throw new Error('formato no válido');var a=[];try{a=JSON.parse(localStorage.getItem('legion_saves')||'[]');if(!Array.isArray(a))a=[]}catch(e){a=[]}var id=Date.now();a.unshift({id:id,t:id,LEVEL:o.LEVEL||'easy',S:o.S});LSS('legion_saves',JSON.stringify(a.slice(0,5)));ov.remove();if(!p){var d=document.getElementById('demo');d&&d.click();setTimeout(function(){P()&&P().resume(id)},800)}else p.resume(id)}catch(e){toastU('No se pudo importar: '+e.message,4000)}};r.readAsText(f)};
 q('dgCp').onclick=function(){var t=info+'\n\nErrores:\n'+q('dgE').textContent;try{navigator.clipboard.writeText(t);toastU('Informe copiado')}catch(e){}};
 q('dgCl').onclick=function(){ERRS=[];LSS('swl_errlog','[]');q('dgE').textContent='(ninguno)'};q('dgX').onclick=function(){ov.remove()}}

/* --- estado de red --- */
var chip=null;function netState(){var off=!navigator.onLine;if(off&&!chip){chip=document.createElement('div');chip.className='netchip';chip.textContent='Sin conexión · el juego funciona igual';document.body.append(chip);try{window.dispatchEvent(new Event('swl-offline'))}catch(e){}}else if(!off&&chip){chip.remove();chip=null}}
window.addEventListener('online',netState);window.addEventListener('offline',netState);netState();

/* --- enlace de invitación (#j=código): abre «Unirme con código» solo --- */
(function(){var m=/^#j=(.+)$/.exec(location.hash||'');if(!m)return;try{window.SWL_JOIN_CODE=decodeURIComponent(m[1])}catch(e){return}try{history.replaceState(null,'',location.pathname)}catch(e){}
 var n=0,t=setInterval(function(){n++;if(n>40){clearInterval(t);return}if(typeof tab!=='function'||!document.getElementById('demo'))return;try{tab(1)}catch(e){return}var d=document.getElementById('demo');if(!P())d.click();var b=[].slice.call(document.querySelectorAll('#panel button')).filter(function(x){return /Unirme con código/.test(x.textContent)})[0];if(b){clearInterval(t);b.click()}},700)})();

/* --- instalar botones extra en el menú ☰ --- */
var oldInstall=install;install=function(){oldInstall();var ptb=$('ptb');if(!ptb||ptb._up2)return;ptb._up2=1;
 ptb.append(mkb('📊 Probabilidades de ataque: no','odds',toggleOdds),mkb('🔊 Sonido: sí','snd',toggleSnd),mkb('🔠 Tamaño del texto: 100%','tz',cycleTZ),mkb('🎞 Animaciones: sí','anim',toggleAnim),mkb('◐ Alto contraste: no','hc',toggleHC),mkb('☝ Modo una mano: no','one',toggleOne),mkb('❓ Tutorial','tut',tutorial),mkb('🛠 Diagnóstico y partida','diag',openDiag));labels2()};
maybeTutorial();
})();
