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
var TR={run:false,done:0,total:0,res:{},t0:0,G:0};
function armyOf(DD,AI,f,gg,r){var uu=D.units.map(function(u,i){return {u:u,i:i}}),P_=uu.filter(function(x){return x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Corps'}),c=uu.filter(function(x){return x.u.faction.toUpperCase()===f&&x.u.img&&x.u.dup_of==null&&x.u.rank==='Commander'});
 var x=[c[gg%c.length],P_[gg%P_.length],P_[(gg+3)%P_.length],P_[(gg+5)%P_.length]];return {faction:f==='EMPIRE'?'Empire':'Rebel',units:x.map(function(q){return {id:q.i}}),hand:AI.buildHand(D,f==='EMPIRE'?'Empire':'Rebel',r,x.map(function(q){return q.i}))}}
var PAIRS=[['easy','medium'],['medium','medium'],['medium','hard'],['hard','hard'],['hard','medium'],['easy','hard']];
function trainStep(cfg,ui){if(!TR.run)return fin(ui);var E=R(),AI=window.AI,A2=window.AI2,DD=(typeof D!=='undefined')?D:null;
 if(!TR.g){var gg=100000+Math.floor(Math.random()*1e6)+TR.done,pr=PAIRS[TR.done%PAIRS.length],sw=gg%2,lv=sw?[pr[1],pr[0]]:pr,r=AI.mk(gg*13+7);
  var sp=[armyOf(DD,AI,'EMPIRE',gg,r),armyOf(DD,AI,'REBEL',gg+1,r)];TR.g={S:E.newGame(DD,sp,gg,{mission:true}),lv:lv,pr:pr,sw:sw,n:0,rr:[AI.mk(gg*31+1),AI.mk(gg*31+2)]};A2.startGame();A2.pick.EXPLORE=Math.max(0.04,0.18*(1-TR.done/Math.max(1,TR.total)))}
 var g=TR.g,t0=performance.now();
 while(g.S.phase!=='over'&&g.n++<7000&&performance.now()-t0<14){var ac=null,pp=0,t=g.S.turn===null?0:g.S.turn;
  for(var k=0;k<2;k++){var p=k?1-t:t;ac=AI.choose(DD,g.S,p,g.lv[p],g.rr[p]);if(ac){pp=p;break}}
  if(!ac){g.n=1e9;break}A2.observe(DD,g.S,ac,pp);var res=E.apply(DD,g.S,ac);
  if(res.error){var fb=g.S.sub==='acting'?{t:'endActivation',p:g.S.turn}:{t:'pass',p:g.S.turn};var r2=E.apply(DD,g.S,fb);if(r2.error){g.n=1e9;break}g.S=r2.state;continue}g.S=res.state}
 if(g.S.phase==='over'||g.n>=7000){var w=g.S.phase==='over'?g.S.winner:-1,key=g.pr.join('>'),rs=TR.res[key]=TR.res[key]||[0,0,0];
  if(w<0||w===null||w===undefined)rs[2]++;else if(g.lv[w]===g.pr[0]&&(g.lv[0]!==g.lv[1]||w===g.sw))rs[0]++;else rs[1]++;
  A2.learnAll(w,0.015);A2.pick.EXPLORE=0;TR.g=null;TR.done++;if(TR.done%5===0)A2.saveAll();ui()}
 if(TR.done>=TR.total)return fin(ui);setTimeout(function(){trainStep(cfg,ui)},0)}
function fin(ui){TR.run=false;try{window.AI2.pick.EXPLORE=0;window.AI2.saveAll()}catch(e){}TR.g=null;ui(1)}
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
 $q('trGo').onclick=function(){if(TR.run)return;try{window.AI2.loadAll();window.AI2.resetDec&&0}catch(e){}TR.run=true;TR.done=0;TR.total=+$q('trN').value;TR.res={};TR.t0=Date.now();TR.g=null;ui();trainStep({},ui)};
 $q('trSt').onclick=function(){TR.run=false};
 $q('trRs').onclick=function(){if(TR.run)return;if(confirm('¿Borrar lo aprendido en este dispositivo y volver al cerebro de fábrica?')){try{localStorage.removeItem('legion_brain2');localStorage.removeItem('legion_dec');window.AI2.loadAll.done=false;if(window.AIBRAIN)window.AI2.importBrain(window.AIBRAIN)}catch(e){}$q('trT').textContent='Cerebro restablecido.'}};
 $q('trX').onclick=function(){if(TR.run&&!confirm('El entrenamiento está en marcha. ¿Pararlo y cerrar?'))return;TR.run=false;ov.remove()};
 ui()}

/* ---------- botones en la barra de la partida (en HUD pasan al menú ☰) ---------- */
function install(){var ptb=$('ptb');if(!ptb||ptb._up)return;ptb._up=1;
 ptb.append(mkb('👁 Mapa sin fichas: no','map',toggleMap),mkb('✅ Confirmar mis acciones: no','conf',toggleConf),mkb('🧠 Entrenar IA','train',openTrain));
 var t=$('hudTools');if(t&&!t.querySelector('[data-up=map]'))t.append(mkb('👁','map',toggleMap,true));labels()}
setInterval(function(){install();var t=$('hudTools');if(t&&!t.querySelector('[data-up=map]')){t.append(mkb('👁','map',toggleMap,true));labels()}},800);
document.addEventListener('DOMContentLoaded',install);

/* ---------- doble toque: zoom de carta / desglose de casilla ---------- */
var LT={t:0,x:0,y:0,el:null};
document.addEventListener('pointerup',function(e){var t=e.target;if(!t||t.closest&&(t.closest('#pop')||t.closest('.upm')))return;var now=Date.now(),dbl=(now-LT.t<340&&Math.hypot(e.clientX-LT.x,e.clientY-LT.y)<26);
 if(t.tagName==='IMG'&&t.src&&t.id!=='pi'&&(t.naturalWidth>120||t.width>56)){
  if(dbl&&LT.el===t){e.preventDefault();e.stopPropagation();LT.t=0;if(window.zoom)window.zoom(t.currentSrc||t.src);return}LT={t:now,x:e.clientX,y:e.clientY,el:t};return}
 if(t.id==='cv'){var p=P(),bd=p&&p.bd;if(!bd||!p.state)return;if(dbl&&LT.el===t){LT.t=0;var r=t.getBoundingClientRect(),w=bd.toWorld(e.clientX-r.left,e.clientY-r.top);bd.stackAt(w[0],w[1]);return}LT={t:now,x:e.clientX,y:e.clientY,el:t}}},true);
})();
