// UX transversal: hápticos (Android: vibración; iPhone: truco del interruptor nativo), atajos de teclado en PC/tablet y accesibilidad de movimiento.
(function(){
 var sw=null;
 function ios(){try{if(!sw){var l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.cssText='position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';var i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.appendChild(i);document.body.appendChild(l);sw=l}sw.click()}catch(e){}}
 var H={on:true,pulse:function(kind){if(!H.on)return;var p={tick:[8],hit:[18],hard:[30,40,30],win:[20,50,20,50,40]}[kind]||[10];try{if(navigator.vibrate){navigator.vibrate(p);return}}catch(e){}
   ios();if(kind==='hard'||kind==='win')setTimeout(ios,90)}};
 try{H.on=localStorage.getItem('swl_haptic')!=='0'}catch(e){}
 H.set=function(v){H.on=!!v;try{localStorage.setItem('swl_haptic',v?'1':'0')}catch(e){}};
 window.Haptic=H;
 // atajos: Ctrl/Cmd+Z deshacer · Esc cancelar/cerrar · Espacio/Enter = botón principal visible del asistente · +/- zoom del tablero
 document.addEventListener('keydown',function(e){
  var t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
  var P=(typeof PL!=='undefined')?PL:null;
  if((e.ctrlKey||e.metaKey)&&(e.key==='z'||e.key==='Z')&&!e.shiftKey){if(P&&P.undo&&P.canUndo){e.preventDefault();P.undo()}return}
  if((e.key==='+'||e.key==='='||e.key==='-'||e.key==='_')&&P&&P.bd&&!P.bd.v3&&P.bd._zoom){e.preventDefault();P.bd._zoom(e.key==='-'||e.key==='_'?0.9:1.1,innerWidth/2,innerHeight/2);return}
  if(e.key==='/'){var q=document.getElementById('q');if(q&&q.offsetParent){e.preventDefault();q.focus();return}}
  if(e.key==='Escape'){var x=document.querySelector('#sheet[style*="flex"], #pop[style*="flex"]');if(x){x.style.display='none';e.preventDefault()}return}
 });
})();
