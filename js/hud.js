/* Interfaz de batalla (estilo Kill Team): mapa a pantalla completa, ☰ arriba a la izquierda,
   marcador compacto y hoja inferior con pestañas Acción · Unidades · Registro · Reglas.
   Las reglas se abren por la sección que toca según la fase/acción actual. */
(function(){
var $=function(i){return document.getElementById(i)};
var st=document.createElement('style');st.textContent=`
body.hud{overflow:hidden;overscroll-behavior:none}
body.hud>header,body.hud .faqb,body.hud .toursb{display:none!important}
body.hud #play{position:fixed!important;inset:0;padding:0!important;z-index:20;background:#0b0e14;display:block}
body.hud #cv{position:absolute!important;left:0;top:calc(60px + env(safe-area-inset-top));width:100%!important;height:calc(100% - 60px - env(safe-area-inset-top) - var(--hsh,0px))!important;max-width:100%!important;max-height:none!important;border-radius:0!important;margin:0;touch-action:none}
body.hud #info{display:none!important}
#hudTop{position:fixed;left:0;right:0;top:0;z-index:40;display:none;gap:8px;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;pointer-events:none}
body.hud #hudTop{display:flex}
#hudTop>*{pointer-events:auto}
#hudBtn{width:44px;height:44px;border-radius:12px;border:1px solid #34405a;background:#121a2ccc;color:#fff;font-size:22px;backdrop-filter:blur(6px)}
#hudScore{flex:1;min-width:0;display:flex;gap:6px;align-items:center;background:#121a2ccc;border:1px solid #34405a;border-radius:12px;padding:6px 10px;color:#e8ecf6;font:600 13px system-ui;min-height:44px;backdrop-filter:blur(6px)}
#hudScore b{color:#ffd23c}#hudScore .mn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.8;font-weight:500}
#hudScore .q{flex:none;width:26px;height:26px;border-radius:13px;background:#ffd23c;color:#111;display:grid;place-items:center;font-weight:800}
#hudTools{position:fixed;right:8px;top:calc(64px + env(safe-area-inset-top));z-index:39;display:none;flex-flow:column wrap-reverse;gap:6px;max-height:174px;align-content:flex-start}
body.hud #hudTools{display:flex}
#hudTools button{width:38px;height:38px;border-radius:12px;background:rgba(22,26,17,.8);border:1px solid rgba(255,255,255,.14);color:#ece6d3;font:700 15px system-ui;box-shadow:0 4px 14px #0006;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);padding:0}
#hudTools button:disabled{opacity:.35}#hudTools button.on{border-color:#cfa94a;color:#e6c878;background:rgba(52,44,18,.85)}
#hudTools button small{display:block;font-size:9.5px;line-height:1;margin-top:1px}
#hudRep{position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));z-index:39;max-width:80vw;background:rgba(22,26,17,.92);border:1px solid #c24a3f;border-radius:999px;padding:6px 14px;color:#ece6d3;font:600 13px system-ui;display:none;text-align:center}
#hudMenu{position:fixed;left:10px;top:calc(60px + env(safe-area-inset-top));z-index:45;display:none;flex-direction:column;gap:6px;background:#121a2cf2;border:1px solid #34405a;border-radius:14px;padding:10px;width:min(86vw,320px);max-height:78vh;overflow:auto;box-shadow:0 10px 30px #000a}
body.hud.hmenu #hudMenu{display:flex}
#hudMenu button,#hudMenu select{width:100%;min-height:42px;text-align:left;font-size:15px}
#hudMenu .sep{height:1px;background:#2a3550;margin:2px 0}
body.hud #ptb{display:flex!important;flex-direction:column;gap:6px;margin:0!important}
body.hud #ptb #b3d{display:none!important}
#hudSheet{position:fixed;left:0;right:0;bottom:0;z-index:35;display:none;flex-direction:column;background:#101828f5;border-top:1px solid #34405a;border-radius:16px 16px 0 0;box-shadow:0 -8px 24px #0009;padding-bottom:env(safe-area-inset-bottom)}
body.hud #hudSheet{display:flex}
#hudHandle{height:26px;display:grid;place-items:center;touch-action:none;cursor:grab}#hudHandle i{width:44px;height:5px;border-radius:3px;background:#5a6a8c}
#hudTabs{display:flex;align-items:stretch;gap:2px;padding:4px 6px 0}
#hudTabs button{flex:1;min-height:42px;border:0;border-radius:10px 10px 0 0;background:transparent;color:#9fb0cf;font:600 14px system-ui;position:relative}
#hudTabs button.on{background:#1b2742;color:#fff}
#hudTabs button .dot{position:absolute;top:6px;right:10px;width:8px;height:8px;border-radius:4px;background:#ffd23c}
#hudBody{display:none;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 12px;color:#e8ecf6;font:14px/1.45 system-ui;background:#1b2742;border-radius:0 0 0 0}
body.hud.hopen #hudBody{display:block}
body.hud #hudBody{max-height:var(--hmax,38vh)}
body.hud[data-tab=units] #hudBody,body.hud[data-tab=rules] #hudBody,body.hud[data-tab=log] #hudBody{max-height:var(--hmax,45vh)}
#hudBody>div{display:none}
body[data-tab=act] #hudBody>#panel,body[data-tab=log] #hudBody>#plog,body[data-tab=units] #hudBody>#hudUnits,body[data-tab=rules] #hudBody>#hudRules{display:block}
body.hud #panel{margin:0!important}
body.hud #plog{max-height:none!important;border:0!important}
#hudUnits h4{margin:10px 0 6px;color:#ffd23c;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
#hudUnits .hu{display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:start;padding:8px;border:1px solid #2c3858;border-radius:12px;margin-bottom:8px;background:#0d1424}
#hudUnits .hu.act{border-color:#4e7bff}#hudUnits .hu.act.cur{border-color:#ffd23c;background:#1a2340}#hudUnits .hu.dead{opacity:.45}#hudUnits .hu.cur{border-color:#ffd23c}
#hudUnits .hu img{width:100%;border-radius:6px;display:block}
#hudUnits .hu .ups{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}#hudUnits .hu .ups img{width:44px}
#hudUnits .nm{font-weight:700}#hudUnits .tg span{display:inline-block;background:#26355a;border-radius:8px;padding:1px 7px;margin:3px 4px 0 0;font-size:12px}
#hudUnits .tip{font-size:12px;opacity:.7;margin-bottom:6px}
#hudRules .ctx{display:flex;gap:8px;align-items:center;background:#0d1424;border:1px solid #ffd23c66;border-radius:10px;padding:8px 10px;margin-bottom:8px}
#hudRules .ctx b{color:#ffd23c}
#hudRules .bar{display:flex;gap:6px;margin-bottom:8px}#hudRules .bar select,#hudRules .bar input{flex:1;min-width:0;font-size:16px;padding:8px;min-height:40px}
#hudRules .pg{border-left:3px solid #34405a;padding:2px 0 2px 10px;margin:0 0 12px}#hudRules .pg.hl{border-color:#ffd23c}
#hudRules .pg h5{margin:0 0 6px;font-size:13px;color:#9fb0cf}#hudRules .pg.hl h5{color:#ffd23c}
#hudRules .pg p{margin:0 0 7px}
#hudRules .kw{margin:0 0 10px}#hudRules .kw b{color:#ffd23c}
#hudRules mark{background:#ffd23c;color:#111;border-radius:3px;padding:0 2px}
`;document.head.append(st);
var top=document.createElement('div');top.id='hudTop';top.innerHTML='<button id="hudBtn" aria-label="Menú">☰</button><div id="hudScore"><span class="t"></span><span class="mn"></span><span class="q" title="Reglas de esta fase">?</span></div>';
var menu=document.createElement('div');menu.id='hudMenu';
var sheet=document.createElement('div');sheet.id='hudSheet';sheet.innerHTML='<div id="hudHandle"><i></i></div><div id="hudTabs"></div><div id="hudBody"></div>';
var tools=document.createElement('div');tools.id='hudTools';
tools.innerHTML='<button data-k="zi" aria-label="Acercar">＋</button><button data-k="zo" aria-label="Alejar">－</button><button data-k="rl" aria-label="Girar a la izquierda">⟲</button><button data-k="rr" aria-label="Girar a la derecha">⟳</button><button data-k="pl" aria-label="Mover a la izquierda">←</button><button data-k="pr" aria-label="Mover a la derecha">→</button><button data-k="pu" aria-label="Mover hacia el fondo">↑</button><button data-k="pd" aria-label="Mover hacia delante">↓</button><button data-k="un" aria-label="Zoom a una unidad">◎</button><button data-k="r1" aria-label="Ver último turno del rival a velocidad normal">▶<small>×1</small></button><button data-k="r2" aria-label="Ver último turno del rival a media velocidad">▶<small>×½</small></button><button data-k="ud" aria-label="Deshacer">↶</button>';
var rep=document.createElement('div');rep.id='hudRep';
tools.insertAdjacentHTML('beforeend','<button data-k="as" aria-label="Velocidad del turno de la IA (cámara guiada)" title="Velocidad del turno de la IA">IA<small>×1</small></button>');
document.body.append(top,menu,sheet,tools,rep);
var uidx=0;
window.addEventListener('legion-replay',function(e){rep.textContent='⏪ '+e.detail;rep.style.display='block'});
function v3(){var P=pl();return P&&P.bd&&P.bd.v3}
function toolsSync(){var P=pl();if(!P)return;var u=tools.querySelector('[data-k=ud]'),a=tools.querySelector('[data-k=r1]'),b=tools.querySelector('[data-k=r2]');u.disabled=!P.canUndo;u.title=P.canUndo?'Deshacer la última acción':(P.undoMsg||'Nada que deshacer');var as=tools.querySelector('[data-k=as]');if(as)as.querySelector('small').textContent=P.aiSpeed===2?'×½':'×1';var rp=P.replaying;a.disabled=b.disabled=!rp&&!P.canReplay;a.classList.toggle('on',rp&&tools.dataset.sp==='1');b.classList.toggle('on',rp&&tools.dataset.sp==='2');if(!rp)rep.style.display='none';[].forEach.call(tools.querySelectorAll('[data-k=zi],[data-k=zo],[data-k=rl],[data-k=rr],[data-k=un],[data-k=pl],[data-k=pr],[data-k=pu],[data-k=pd]'),function(x){x.disabled=!v3()})}
setInterval(function(){if(document.body.classList.contains('hud'))toolsSync()},250);
tools.onclick=function(e){var b=e.target.closest('button');if(!b||b.disabled)return;var P=pl(),V=v3(),k=b.dataset.k;
 if(k==='zi'&&V)V.zoomBy(0.75);else if(k==='zo'&&V)V.zoomBy(1/0.75);else if(k==='rl'&&V)V.rotBy(-30);else if(k==='rr'&&V)V.rotBy(30);else if(k==='pl'&&V)V.panBy(-1,0);else if(k==='pr'&&V)V.panBy(1,0);else if(k==='pu'&&V)V.panBy(0,1);else if(k==='pd'&&V)V.panBy(0,-1);
 else if(k==='un'&&V&&P&&P.state){var S=P.state,ids=Object.keys(S.units).filter(function(i){var u=S.units[i];return u.deployed&&!u.defeated&&u.owner===P.H});if(ids.length){if(S.cur&&S.cur.uid!==undefined&&tools._last!==S.cur.uid&&ids.indexOf(S.cur.uid)>=0){tools._last=S.cur.uid;uidx=ids.indexOf(S.cur.uid)+1}else{tools._last=null}var id=(tools._last!==null&&tools._last!==undefined)?tools._last:ids[uidx%ids.length];if(tools._last===null||tools._last===undefined)uidx=(uidx+1)%ids.length;var u=S.units[id],m=u&&u.minis.find(function(q){return !q.dead&&q.x!==null&&q.x!==undefined});if(m)V.focus(m.x,m.y,14);tools._last=null}}
 else if(k==='r1'||k==='r2'){tools.dataset.sp=k==='r1'?'1':'2';if(P.replaying)P.stopReplay();else P.replay(k==='r1'?1:0.5)}
 else if(k==='as'&&P){P.aiSpeed=P.aiSpeed===2?1:2;b.querySelector('small').textContent=P.aiSpeed===2?'×½':'×1'}
 else if(k==='ud'&&P)P.undo()};

var tabs=$('hudTabs'),body=$('hudBody');
var TAB=[['act','Acción'],['units','Unidades'],['log','Registro'],['rules','Reglas']];
TAB.forEach(function(t){var b=document.createElement('button');b.dataset.t=t[0];b.textContent=t[1];b.onclick=function(){openTab(t[0],true)};tabs.append(b)});
var uPane=document.createElement('div');uPane.id='hudUnits';var rPane=document.createElement('div');rPane.id='hudRules';
function pl(){return typeof PL!=='undefined'?PL:null}
var on=false,tab='act',open=true,manualSec=null,sig='',ruleCtxKey='';
function setTab(t){tab=t;document.body.dataset.tab=t;[].forEach.call(tabs.children,function(b){b.classList.toggle('on',b.dataset.t===t&&open)})}
function openTab(t,user){if(user&&t===tab&&open){open=false}else{open=true;if(t==='rules'&&tab!=='rules')manualSec=null}
 setTab(t);document.body.classList.toggle('hopen',open);if(open){if(t==='units')drawUnits();if(t==='rules')drawRules();body.scrollTop=0}fitCam()}
function fitCam(){setTimeout(function(){document.body.style.setProperty('--hsh',(on?sheet.offsetHeight:0)+'px');window.dispatchEvent(new Event('resize'))},60)}
/* asa: arrastrar para subir/bajar la hoja, toque para plegar/desplegar */
(function(){var h=$('hudHandle'),y0=0,hh0=0,mv=false;
h.addEventListener('pointerdown',function(e){h.setPointerCapture(e.pointerId);y0=e.clientY;hh0=body.offsetHeight;mv=false});
h.addEventListener('pointermove',function(e){if(!h.hasPointerCapture(e.pointerId))return;var d=y0-e.clientY;if(Math.abs(d)>6)mv=true;if(!mv)return;if(!open){open=true;setTab(tab);document.body.classList.add('hopen');if(tab==='units')drawUnits();if(tab==='rules')drawRules()}
 var v=Math.max(60,Math.min(window.innerHeight*0.55,hh0+d));document.body.style.setProperty('--hmax',v+'px');document.body.style.setProperty('--hsh',sheet.offsetHeight+'px');window.dispatchEvent(new Event('resize'))});
h.addEventListener('pointerup',function(e){if(!mv){openTab(tab,true)}else fitCam()});
})();
/* ---------- menú ☰ ---------- */
function mk(txt,fn){var b=document.createElement('button');b.textContent=txt;b.onclick=function(){document.body.classList.remove('hmenu');fn()};return b}
function buildMenu(){menu.innerHTML=''; var ptb=$('ptb');menu.append(ptb);
 var sep=document.createElement('div');sep.className='sep';menu.append(sep,
  mk('🎴 Unidades y cartas',function(){openTab('units')}),mk('📖 Reglas de esta fase',function(){openTab('rules')}),mk('📜 Registro',function(){openTab('log')}),
  mk('🏆 Evento Conquista Galáctica',function(){if(window.EventUI)window.EventUI.open()}),
  mk('❓ FAQ / palabras clave',function(){var f=document.querySelector('.faqb');if(f)f.click()}),
  mk('3D / 2D',function(){var b=$('b3d');b.style.display='';b.click();b.style.display='none'}),
  mk((window.Haptic&&window.Haptic.on?'📳 Vibración: sí':'📳 Vibración: no'),function(){if(window.Haptic){window.Haptic.set(!window.Haptic.on);if(window.Haptic.on)window.Haptic.pulse('hit')}}),
  mk('⚔ Volver al ejército',function(){$('tabB').click()}))}
function restoreMenu(){var play=$('play');if($('ptb')&&$('ptb').parentNode===menu)play.prepend($('ptb'))}
top.querySelector('#hudBtn').onclick=function(e){e.stopPropagation();document.body.classList.toggle('hmenu')};
document.addEventListener('click',function(e){if(document.body.classList.contains('hmenu')&&!menu.contains(e.target)&&e.target.id!=='hudBtn')document.body.classList.remove('hmenu')},true);
top.querySelector('.q').onclick=function(){manualSec=null;openTab('rules')};
/* ---------- contexto de reglas ---------- */
var RU=null,RP=null;function loadRules(cb){if(RU)return cb();fetch('data/rules.json').then(function(r){return r.json()}).then(function(j){RU=j;cb()}).catch(function(){RU={pages:{},sections:[],pt:{}};cb()})}
function ctx(){var P=pl();if(!P||!P.state)return {sec:'setup',page:16,why:'Preparación'};var S=P.state,pd=S.pend&&S.pend[0],m=P.mode;
 if(S.phase==='over')return {sec:'end',page:39,why:'Fin de la partida'};
 if(S.phase==='setup'||(pd&&/^terr/.test(pd.eff||'')))return {sec:'setup',page:pd&&/^terr/.test(pd.eff||'')?19:S.edgeChoice?19:16,why:'Preparación: terreno y despliegue'};
 if(pd&&pd.eff==='atkAsk'){var k=(pd.data&&pd.data.kind)||'';return {sec:'attack',page:/^aim/.test(k)?34:/shield|guard|cas/.test(k)?36:35,why:'Ataque en curso'}}
 if(S.phase==='command'){return {sec:'command',page:S.sub==='issue'||S.sub==='nominate'?22:21,why:S.sub==='issue'||S.sub==='nominate'?'Fase de Mando: órdenes':'Fase de Mando'}}
 if(S.phase==='activation'){
  if(m==='move')return {sec:'move',page:25,why:'Movimiento'};
  if(m==='attack'||m==='attack2'||m==='gun'||m==='beam')return {sec:'attack',page:31,why:'Ataque'};
  if(S.sub==='acting')return {sec:'activation',page:24,why:'Activación de unidad'};
  return {sec:'activation',page:23,why:'Fase de Activación'}}
 if(S.phase==='end')return {sec:'end',page:39,why:'Fase Final'};
 return {sec:'activation',page:23,why:'Fase de Activación'}}
function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function hi(t,q){t=esc(t);if(!q)return t;try{return t.replace(new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')}catch(e){return t}}
function drawRules(){loadRules(function(){var c=ctx(),secId=manualSec||c.sec,sec=RU.sections.filter(function(s){return s.id===secId})[0]||RU.sections[0];
 var anchor=manualSec?sec.from:c.page;
 var h='<div class="ctx"><span>📖</span><span style="flex:1">Ahora: <b>'+esc(c.why)+'</b></span></div><div class="bar"><select id="hrSel">'+RU.sections.map(function(s){return '<option value="'+s.id+'"'+(s.id===sec.id?' selected':'')+'>'+esc(s.t)+'</option>'}).join('')+'</select><input id="hrQ" type="search" placeholder="Buscar regla o keyword…"></div><div id="hrOut"></div>';
 rPane.innerHTML=h;var out=$('hrOut'),q=$('hrQ'),sel=$('hrSel');
 function pageHtml(n,hl,qq){var t=RU.pages[n]||'';return '<div class="pg'+(hl?' hl':'')+'" data-p="'+n+'"><h5>Pág. '+n+' · '+esc((RU.pt||{})[n]||'')+'</h5>'+t.split('\n').map(function(p){return '<p>'+hi(p,qq)+'</p>'}).join('')+'</div>'}
 function show(){var qq=q.value.trim();if(!qq){var s2=RU.sections.filter(function(s){return s.id===sel.value})[0],a=s2.id===sec.id&&!manualSec?anchor:s2.from;var o='';for(var n=s2.from;n<=s2.to;n++)o+=pageHtml(n,n===a,'');out.innerHTML=o;var el=out.querySelector('.pg.hl')||out.firstChild;setTimeout(function(){if(el&&el.scrollIntoView)body.scrollTop=Math.max(0,el.offsetTop-rPane.querySelector('.ctx').offsetHeight-60)},30);return}
  var o2='';loadFaq(function(F){var kn=0;Object.keys(F.kw||{}).sort().forEach(function(k){if((k+' '+F.kw[k]).toLowerCase().indexOf(qq.toLowerCase())<0||kn++>8)return;o2+='<div class="kw"><b>'+hi(k,qq)+'</b> <span style="opacity:.6">(keyword)</span><br>'+hi(F.kw[k],qq)+'</div>'});var pn=0;Object.keys(RU.pages).sort(function(a,b){return a-b}).forEach(function(n){var par=RU.pages[n].split('\n').filter(function(p){return p.toLowerCase().indexOf(qq.toLowerCase())>=0});if(!par.length||pn++>14)return;o2+='<div class="pg" data-p="'+n+'"><h5>Pág. '+n+' · '+esc((RU.pt||{})[n]||'')+'</h5>'+par.slice(0,3).map(function(p){return '<p>'+hi(p,qq)+'</p>'}).join('')+'</div>'});out.innerHTML=o2||'<p>Sin resultados</p>'})}
 sel.onchange=function(){manualSec=sel.value;q.value='';show()};q.oninput=show;show()})}
var FQ=null;function loadFaq(cb){if(FQ)return cb(FQ);fetch('data/faq.json').then(function(r){return r.json()}).then(function(j){FQ=j;cb(j)}).catch(function(){FQ={kw:{}};cb(FQ)})}
/* ---------- unidades y cartas ---------- */
var selU=null;
function drawUnits(){var P=pl();if(!P||!P.state){uPane.innerHTML='';return}var S=P.state,H=P.H,A=P.A;
 var data=typeof D!=='undefined'?D:null;
 if(!data){uPane.innerHTML='<p>Cargando…</p>';return}
 var pd=S.pend&&S.pend[0],mine=pd&&pd.p===H,pickU=mine&&pd.k==='units'?pd.cand:null,prep=mine&&pd.eff==='prepDeploy'?S.pend.filter(function(q){return q.eff==='prepDeploy'&&q.p===H}).map(function(q){return q.uid}):null,chosen=pickU?P.orders||[]:[];
 var elig=(!pickU&&!prep&&!(pd&&pd.p===H)&&P.eligible)?P.eligible:[];if(selU!==null&&elig.indexOf(selU)<0)selU=null;var SB=S.sub,issue=SB==='issue'||P.mode==='attack'||P.mode==='attack2';
 var h='<div class="tip">Mantén pulsada una carta para verla en grande.'+(pickU?' <b>Toca las unidades que quieres elegir ('+chosen.length+'/'+(pd.min===pd.max?pd.max:pd.min+'–'+pd.max)+').</b>':'')+(prep?' <b>Toca la carta de la unidad que quieres desplegar y luego el punto del tablero.</b>':'')+(elig.length?' <b>Toca la carta de la unidad que quieres usar: se ilumina antes de confirmar.</b>':'')+'</div>';
 if(pickU)h+='<button class="pri" id="huOk" style="width:100%;min-height:44px;margin-bottom:8px">Confirmar selección</button>';
 [H,A].forEach(function(p){var us=Object.keys(S.units).filter(function(id){return S.units[id].owner===p});
  h+='<h4>'+(p===H?'Tu ejército':'Ejército rival')+' · '+esc(S.players[p].faction||S.players[p].name||'')+'</h4>';
  us.forEach(function(id){var u=S.units[id],d=data.units[u.def];if(!d)return;var alive=u.minis.filter(function(m){return !m.dead&&m.wounds!==undefined}).length;
   var tg='';var T=u.tokens||{};[['suppression','Supresión'],['aim','Aim'],['dodge','Esquiva'],['surge','Surge'],['standby','Standby']].forEach(function(k){if(T[k[0]])tg+='<span>'+k[1]+' '+T[k[0]]+'</span>'});
   if(u.order)tg+='<span>Orden '+(u.order.faceup?'visible':'oculta')+'</span>';if(u.activated)tg+='<span>Activada</span>';if(u.defeated)tg+='<span>Destruida</span>';else if(!u.deployed)tg+='<span>Sin desplegar</span>';
   var cur=S.cur&&S.cur.uid===id;var act='',lab='';
   if(pickU&&pickU.indexOf(id)>=0){act='pick';lab=chosen.indexOf(id)>=0?'✔ Elegida (toca para quitar)':'Elegir esta unidad'}
   else if(prep&&prep.indexOf(id)>=0){act='prep';lab=pd.uid===id?'✔ Se despliega esta':'Desplegar esta unidad'}
   if(!act&&elig.indexOf(id)>=0){act='sel';var CL=S.phase==='promote'?'ascender':SB==='nominate'?'nombrar comandante':'activar';if(issue){var on=(P.orders||[]).indexOf(id)>=0;lab=on?'✔ Seleccionada (toca para quitar)':P.mode?'Atacar a esta unidad':'Dar orden a esta unidad'}else lab=selU===id?'Confirmar: '+CL:'Seleccionar esta unidad'}
   if(act==='sel'){cur=issue?(P.orders||[]).indexOf(id)>=0:selU===id}
   else if(act){cur=act==='prep'?pd.uid===id:chosen.indexOf(id)>=0}
   h+='<div class="hu'+(u.defeated?' dead':'')+(cur?' cur':'')+(act?' act':'')+'" data-u="'+id+'" data-act="'+act+'"><div>'+(d.img?'<img data-img="'+esc(d.img)+'" alt="">':'')+'</div><div><div class="nm">'+esc(d.name)+'</div><div style="opacity:.75;font-size:12px">'+esc(d.title||'')+'</div><div class="tg"><span>Miniaturas '+(u.defeated?0:u.minis.length)+'</span>'+tg+'</div>'+(u.upgrades&&u.upgrades.length?'<div class="ups">'+u.upgrades.map(function(i){var g=data.upgrades[i];return g&&g.img?'<img data-img="'+esc(g.img)+'" alt="">':''}).join('')+'</div>':'')+(act?'<button class="pri hpick" style="margin-top:8px;min-height:40px">'+lab+'</button>':'')+'</div></div>'});});
 uPane.innerHTML=h;[].forEach.call(uPane.querySelectorAll('img[data-img]'),function(im){im.src=im.dataset.img})}
uPane.addEventListener('click',function(e){var P=pl();if(!P||!P.state)return;var ok=e.target.closest&&e.target.closest('#huOk');
 if(ok){var bs=[].slice.call($('panel').querySelectorAll('button')).filter(function(b){return /^Confirmar/.test(b.textContent)});if(bs[0]){bs[0].click();setTimeout(function(){setTab('act')},50)}return}
 var r=e.target.closest&&e.target.closest('.hu[data-act]');if(!r||!r.dataset.act)return;var id=r.dataset.u;
 if(r.dataset.act==='sel'){var iss=P.state.sub==='issue'||P.mode==='attack'||P.mode==='attack2';
  if(iss){P.pick(id);selU=null;setTimeout(drawUnits,40)}
  else if(selU===id&&e.target.closest('.hpick')){selU=null;P.pick(id);setTimeout(drawUnits,40)}
  else{selU=id;if(P.bd){P.bd.sel=id;P.bd.draw()}if(P.focusUnit)P.focusUnit(id);drawUnits()}}
 else if(r.dataset.act==='pick'){P.pick(id);setTimeout(drawUnits,40)}
 else if(r.dataset.act==='prep'){P.prepPick(id);setTimeout(function(){setTab('act');open=true;document.body.classList.add('hopen');fitCam()},80)}});
/* ---------- ciclo ---------- */
function score(){var P=pl();if(!P||!P.state)return;var S=P.state,H=P.H,A=P.A;
 var f=S.phase==='over'?'FIN':S.phase==='command'?'Mando':S.phase==='activation'?'Activación':S.phase==='end'?'Final':'Preparación';
 top.querySelector('.t').innerHTML='R<b>'+Math.min(S.round||1,5)+'</b>/5 · VP <b>'+S.vp[H]+'</b>–'+S.vp[A];
 top.querySelector('.mn').textContent=(S.mission?S.mission.name+' · ':'')+f+' · Fichas '+S.players[H].pool.length+'/'+S.players[A].pool.length}
function signature(){var P=pl();if(!P||!P.state)return '';var S=P.state,pd=S.pend&&S.pend[0];return [S.phase,S.sub,S.round,S.turn,pd?pd.eff+pd.k+pd.p:'',P.mode,pd&&pd.uid,(P.orders||[]).length,S.cur&&S.cur.uid,$('panel').childElementCount,(S.vp||[]).join()].join('|')}
function enter(){on=true;document.body.classList.add('hud');buildMenu();body.append($('panel'),$('plog'),uPane,rPane);open=true;document.body.classList.add('hopen');setTab('act');fitCam()}
function leave(){on=false;document.body.classList.remove('hud','hmenu','hopen');restoreMenu();var play=$('play');var cv=$('cv');cv.after($('panel'));$('panel').after($('plog'));fitCam()}
setInterval(function(){var ig=document.body.classList.contains('ingame')&&$('play').style.display!=='none'&&!$('play').classList.contains('setup');
 if(ig&&!on)enter();else if(!ig&&on)leave();
 if(!on)return;score();var s=signature();if(s!==sig){var prev=sig;sig=s;var P=pl(),S=P&&P.state,pd=S&&S.pend&&S.pend[0];
  if(tab==='units'&&open)drawUnits();fitCam();
  if(pd&&pd.p===P.H&&((pd.k==='units'&&pd.cand.some(function(id){return !S.units[id].deployed}))||(pd.eff==='prepDeploy'&&S.pend.filter(function(q){return q.eff==='prepDeploy'&&q.p===P.H}).length>1))&&tab!=='units'&&(!prev||prev.split('|')[4]!==s.split('|')[4])){openTab('units')}
  if(tab==='rules'&&open&&!manualSec)drawRules();
  var mine=pd&&pd.p===P.H;var upick=mine&&tab==='units'&&(pd.k==='units'||pd.eff==='prepDeploy');if((mine||(S&&S.phase!=='over'&&$('panel').querySelector('button')))&&tab!=='act'&&prev&&mine&&!upick){setTab('act');open=true;document.body.classList.add('hopen')}
  if(!open&&mine){open=true;setTab('act');document.body.classList.add('hopen')}}
},300);
window.HUD={open:openTab,ctx:ctx};
})();
