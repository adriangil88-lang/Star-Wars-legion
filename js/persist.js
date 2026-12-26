// Persistencia redundante: copia en IndexedDB de todo lo que la app guarda en localStorage (claves legion*, swl*).
// Motivo: iOS/Safari puede vaciar localStorage (límite de 7 días sin uso, modo privado, PWA vs pestaña). IndexedDB se escribe a la vez
// y, si localStorage aparece vacío, se restaura antes de que la app lo lea. Además pide almacenamiento persistente.
(function(){
 const DB='swl_persist',ST='kv',PRE=/^(legion|swl)/;let db=null,q=[];
 const ready=new Promise(res=>{
  let done=false;const fin=r=>{if(!done){done=true;res(r)}};setTimeout(()=>fin(0),2500);
  try{
   const rq=indexedDB.open(DB,1);
   rq.onupgradeneeded=()=>rq.result.createObjectStore(ST);
   rq.onerror=()=>fin(0);
   rq.onsuccess=()=>{db=rq.result;
    try{const tx=db.transaction(ST,'readonly'),os=tx.objectStore(ST),all=os.getAllKeys(),vals=os.getAll();
     tx.oncomplete=()=>{let n=0;try{const ks=all.result,vs=vals.result;ks.forEach((k,i)=>{try{if(typeof k==='string'&&PRE.test(k)&&typeof vs[i]==='string'&&localStorage.getItem(k)===null){localStorage.setItem(k,vs[i]);n++}}catch(e){}}); // solo textos (lo que escribe esta app) y cada clave por separado: una cuota llena o un valor raro no impide restaurar el resto ni copiar a IDB
      // lo que existe en localStorage pero no en IDB se copia ahora
      for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(PRE.test(k)&&!ks.includes(k))put(k,localStorage.getItem(k))}}catch(e){}fin(n)};
     tx.onerror=()=>fin(0)}catch(e){fin(0)}}
  }catch(e){fin(0)}});
 function put(k,v){if(!db)return;try{const tx=db.transaction(ST,'readwrite');v===null?tx.objectStore(ST).delete(k):tx.objectStore(ST).put(v,k)}catch(e){}}
 try{const S=Storage.prototype,si=S.setItem,ri=S.removeItem;
  S.setItem=function(k,v){si.call(this,k,v);if(this===window.localStorage&&PRE.test(k))put(k,String(v))};
  S.removeItem=function(k){ri.call(this,k);if(this===window.localStorage&&PRE.test(k))put(k,null)}}catch(e){}
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 window.PERSIST_READY=ready;
 // si se restauró algo, recargar una sola vez para que todo el código lo lea del almacenamiento
 ready.then(n=>{if(n>0){try{if(!sessionStorage.getItem('swl_restored')){sessionStorage.setItem('swl_restored','1');location.reload()}}catch(e){}}});
})();
