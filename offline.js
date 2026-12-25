/* offline.js — descarga y comprobación del modo sin conexión, con aviso visible.
   Configuración (antes de cargar este archivo):
     window.OFFLINE_CFG = { key:'legion', data:'legion-data', list: async()=>[urls relativas a descargar] }
   - Descarga lo que falte, lo guarda en la caché `data` y COMPRUEBA que está guardado antes de avisar.
   - Primera vez (o tras instalar la app): tarjeta verde "Descarga completa" que se queda hasta pulsar «Entendido».
   - Siguientes veces: aviso breve; si faltan archivos, aviso naranja con reintento. */
(function () {
  var C = window.OFFLINE_CFG || {};
  if (!C.list || !('caches' in window)) return;
  var KEY = 'offline:' + (C.key || 'app'), DATA = C.data || 'app-data', el, running = false, retryT, hideT;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var mb = function (b) { return (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + ' MB'; };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; }

  function box() {
    if (el) return el;
    el = document.createElement('div'); el.id = 'offlineBanner'; el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483000;width:max-content;max-width:min(94vw,520px);box-sizing:border-box;font:14px/1.4 system-ui,Segoe UI,sans-serif;color:#fff;border-radius:12px;padding:10px 14px;box-shadow:0 6px 24px #000a;display:none';
    (document.body || document.documentElement).appendChild(el); return el;
  }
  function show(kind, html, btnText, btnFn, autoHideMs) {
    var b = box(); clearTimeout(hideT);
    var st = { prog: ['#1c2a3f', '1px solid #3c8dff'], ok: ['#12331f', '2px solid #38c172'], warn: ['#3a2a10', '2px solid #f0a020'] }[kind];
    b.style.background = st[0]; b.style.border = st[1]; b.style.display = 'block';
    if (kind === 'prog') {
      var pill = !b._open;
      b.style.top = 'calc(env(safe-area-inset-top,0px) + 58px)'; b.style.bottom = 'auto'; b.style.left = 'auto'; b.style.right = '10px'; b.style.transform = 'none';
      b.style.padding = pill ? '5px 10px' : '10px 14px'; b.style.fontSize = pill ? '12px' : '14px'; b.style.maxWidth = pill ? '210px' : 'min(94vw,420px)'; b.style.opacity = pill ? '.92' : '1'; b.style.cursor = 'pointer';
      b.onclick = function () { b._open = !b._open; show('prog', b._full, null, null); };
      b._full = html; var m = html.match(/(\d+\/\d+)(?: · ([\d.,]+ ?MB))?/); b._short = '<b>⬇ Offline</b> ' + (m ? m[1] : '') + (html.match(/width:(\d+)%/) ? '<div style="height:4px;background:#ffffff33;border-radius:2px;margin-top:4px;overflow:hidden"><div style="height:100%;width:' + html.match(/width:(\d+)%/)[1] + '%;background:#3c8dff"></div></div>' : '');
      html = pill ? b._short : html; b.title = 'Toca para ver el detalle';
    } else { b.style.top = 'auto'; b.style.bottom = '14px'; b.style.left = '50%'; b.style.right = 'auto'; b.style.transform = 'translateX(-50%)'; b.style.padding = '10px 14px'; b.style.fontSize = '14px'; b.style.maxWidth = 'min(94vw,520px)'; b.style.cursor = 'default'; b.onclick = null; b._open = false; }
    b.innerHTML = html;
    if (btnText) {
      var x = document.createElement('button'); x.textContent = btnText;
      x.style.cssText = 'display:block;margin:8px 0 0 auto;padding:6px 16px;border:0;border-radius:8px;background:#fff;color:#111;font:600 14px system-ui;cursor:pointer';
      x.onclick = function () { btnFn && btnFn(); }; b.appendChild(x);
    }
    if (autoHideMs) hideT = setTimeout(hide, autoHideMs);
  }
  function hide() { if (el) el.style.display = 'none'; }
  function bar(p) { return '<div style="height:6px;background:#ffffff33;border-radius:3px;margin-top:6px;overflow:hidden"><div style="height:100%;width:' + Math.round(p * 100) + '%;background:#3c8dff"></div></div>'; }

  async function have(u) { try { return !!(await caches.match(u, { ignoreSearch: true })); } catch (e) { return false; } }
  async function missing(list) { var m = []; for (var i = 0; i < list.length; i++) if (!(await have(list[i]))) m.push(list[i]); return m; }
  async function fetchOne(u) {
    for (var t = 0; t < 3; t++) {
      try {
        var r = await fetch(u, { cache: 'reload' });
        if (r.ok) { var n = (await r.clone().blob()).size; var c = await caches.open(DATA); await c.put(u, r); return n; }
      } catch (e) { }
      await sleep(600 * (t + 1));
    }
    return -1;
  }

  async function finish(total, bytes, stamp) {
    var prev = ls(KEY + ':ok'); ls(KEY + ':ok', stamp);
    if (!prev || prev !== stamp) {
      var upd = !!prev;
      show('ok', '<b>✔ ' + (upd ? 'Actualización descargada' : 'Instalación completa') + '</b><br>Los ' + total + ' archivos del juego' + (bytes ? ' (' + mb(bytes) + ')' : '') +
        ' ya están guardados en este equipo. Puedes cerrar la app y jugar <b>sin conexión</b>.', 'Entendido', hide);
    } else {
      show('ok', '✔ Listo para jugar sin conexión', null, null, 4000);
    }
  }
  function warn(n) {
    show('warn', '<b>⚠ Faltan ' + (n > 0 ? n + ' archivos' : 'archivos') + ' para jugar sin conexión.</b><br>Conéctate a internet y deja la app abierta: se descargarán solos.', 'Reintentar', function () { run(); });
  }

  async function run() {
    if (running) return; running = true; clearTimeout(retryT);
    try {
      try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
      if (navigator.serviceWorker) await Promise.race([navigator.serviceWorker.ready, sleep(20000)]);
      var list = await C.list(), total = list.length, stamp = total + ':' + list[0] + ':' + list[total - 1];
      var miss = await missing(list);
      if (!miss.length) { await finish(total, 0, stamp); return; }
      if (navigator.onLine === false) { warn(miss.length); return; }
      var done = total - miss.length, bytes = 0, q = miss.slice(), first = !ls(KEY + ':ok');
      var paint = function () { show('prog', '<b>⬇ ' + (first ? 'Instalando' : 'Actualizando') + ' para jugar sin conexión…</b> ' + done + '/' + total + (bytes ? ' · ' + mb(bytes) : '') + '<br><span style="opacity:.8">No cierres la app hasta que aparezca «Instalación completa».</span>' + bar(done / total)); };
      paint();
      var w = async function () { while (q.length) { var n = await fetchOne(q.shift()); if (n >= 0) { done++; bytes += n; } paint(); } };
      await Promise.all([w(), w(), w(), w()]);
      var still = await missing(list);
      if (!still.length) await finish(total, bytes, stamp); else { warn(still.length); retryT = setTimeout(run, 20000); }
    } catch (e) { warn(-1); retryT = setTimeout(run, 30000); }
    finally { running = false; }
  }

  window.OFFLINE = { run: run };
  window.addEventListener('online', function () { setTimeout(run, 800); });
  window.addEventListener('appinstalled', function () { ls(KEY + ':ok', null); setTimeout(run, 500); });
  if (navigator.serviceWorker) {
    var had = !!navigator.serviceWorker.controller, reloading = false, pending = false;
    // Partida en curso = la pestaña «play» visible. Fuera de partida (o con la app oculta) se actualiza sola; en partida avisa con «Actualizar».
    var playing = function () { var p = document.getElementById('play'); return !!p && p.style.display !== 'none' && !document.hidden; };
    var reload = function () { if (reloading) return; reloading = true; location.reload(); };
    var offer = function () {
      pending = true;
      show('warn', '<b>Hay una versión nueva</b> de la app.<br><span style="opacity:.8">Tu partida sigue como está hasta que pulses Actualizar.</span>', 'Actualizar', reload);
    };
    var apply = function () { pending = false; if (!playing()) reload(); else offer(); };
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) apply(); had = true; });
    // Busca versión nueva del service worker (GitHub Pages) al abrir, al volver a la ventana, al recuperar red y cada 5 min.
    var check = function () { if (navigator.onLine === false) return; navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update().catch(function () { }); }).catch(function () { }); };
    window.addEventListener('focus', check); window.addEventListener('online', check);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { check(); if (pending && !playing()) reload(); } });
    setInterval(check, 300000); setTimeout(check, 4000);
    // Si había una actualización pendiente y el jugador sale de la partida, se aplica.
    setInterval(function () { if (pending && !playing()) reload(); }, 3000);
  }
  function start() { setTimeout(run, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
