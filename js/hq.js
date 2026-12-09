// Texturas de máxima calidad (hasta 4096 px): paquetes en la rama maxcalidad de GitHub, descarga bajo demanda y caché local (Cache API).
(function(){var RAW='https://raw.githubusercontent.com/adriangil88-lang/Star-Wars-legion/maxcalidad/hq/hq',CN='swl-hq-v1',memo={},IX=null;
 function key(p){return new URL('hq/'+p,location.href).href}
 function idx(){return IX||(IX=fetch('models3d/hq.json').then(function(r){return r.json()}))}
 function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
 var H=window.HQ={
  on:function(){return ls('swl_hq')==='1'&&!!window.caches},
  get:async function(p){if(!H.on())return null;if(memo[p])return memo[p];try{var c=await caches.open(CN),r=await c.match(key(p));if(!r)return null;var u=URL.createObjectURL(await r.blob());memo[p]=u;return u}catch(e){return null}},
  // Descarga los paquetes pendientes; cb(hecho,total,texto). Se puede reanudar: los paquetes terminados se recuerdan.
  download:async function(cb){var ix=await idx(),c=await caches.open(CN),done=JSON.parse(ls('swl_hq_p')||'[]'),by={};
   Object.keys(ix.files).forEach(function(p){var f=ix.files[p];(by[f[0]]=by[f[0]]||[]).push([p,f[1],f[2]])});
   try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
   for(var n=1;n<=ix.packs;n++){if(done.indexOf(n)>=0)continue;if(cb)cb(n-1,ix.packs,'Paquete '+n+'/'+ix.packs);
    var buf=null,err;for(var t=0;t<4&&!buf;t++){try{var r=await fetch(RAW+n+'.bin');if(!r.ok)throw new Error('HTTP '+r.status);buf=await r.arrayBuffer()}catch(e){err=e;await new Promise(function(z){setTimeout(z,800*(t+1))})}}
    if(!buf)throw err||new Error('descarga');
    var L=by[n]||[];for(var i=0;i<L.length;i++){var e=L[i];await c.put(key(e[0]),new Response(buf.slice(e[1],e[1]+e[2]),{headers:{'content-type':'image/jpeg'}}))}
    done.push(n);ls('swl_hq_p',JSON.stringify(done));buf=null}
   ls('swl_hq','1');if(cb)cb(ix.packs,ix.packs,'Listo');return true},
  state:function(){var d=JSON.parse(ls('swl_hq_p')||'[]');return {on:H.on(),parts:d.length}}
 }})();
