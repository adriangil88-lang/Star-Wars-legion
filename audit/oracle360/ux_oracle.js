// Oráculo 360: js/ux.js (hápticos Android/iPhone, atajos de teclado Ctrl+Z, +/-, /, Esc) con document/navigator/localStorage simulados
const fs=require('fs'),path=require('path'),vm=require('vm');const SRC=fs.readFileSync(path.resolve(__dirname,'../../js/ux.js'),'utf8');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%47===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||360;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));const pick=a=>a[ri(0,a.length-1)];
function env(o){
 const ls=new Map(o.ls||[]);const L={vibrate:[],iosClicks:0,timeouts:[],appended:0,labels:0};let handler=null;
 const doc={body:{appendChild(){L.appended++}},createElement(t){const e={style:{},setAttribute(){},appendChild(){},click(){if(t==='label')L.iosClicks++}};if(t==='label'){L.labels++;e.click=()=>{L.iosClicks++}}return e},
  addEventListener:(n,f)=>{if(n==='keydown')handler=f},getElementById:id=>id==='q'?o.q||null:null,querySelector:s=>o.sheet||null};
 const sbx={document:doc,window:null,setTimeout:(f,ms)=>{L.timeouts.push(ms);f();return 0},innerWidth:o.iw||1000,innerHeight:o.ih||600};
 sbx.localStorage={getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>{if(o.lsThrow)throw new Error('q');ls.set(k,String(v))}};
 sbx.navigator=o.vib?{vibrate:p=>{if(o.vibThrow)throw new Error('v');L.vibrate.push(p);return true}}:{};
 if(o.PL)sbx.PL=o.PL;sbx.window=sbx;vm.createContext(sbx);vm.runInContext(SRC,sbx);return{sbx,H:sbx.Haptic,ls,L,key:e=>handler(e)}}
const PAT={tick:[8],hit:[18],hard:[30,40,30],win:[20,50,20,50,40]};
const ev=(o)=>Object.assign({key:'',target:{tagName:'DIV'},ctrlKey:false,metaKey:false,shiftKey:false,defaultPrevented:false,preventDefault(){this.defaultPrevented=true}},o);
for(let i=0;i<400;i++){
 // --- hápticos ---
 const lsv=rnd()<.3?[['swl_haptic',pick(['0','1','x'])]]:[];const vib=rnd()<.5,vibThrow=vib&&rnd()<.2;
 const lsT=rnd()<.1;const E=env({ls:lsv,vib,vibThrow,lsThrow:lsT});
 const on0=!(lsv.length&&lsv[0][1]==='0');chk('H0 #'+i+' on inicial desde swl_haptic ("0" ⇒ off)',E.H.on===on0);
 const kinds=['tick','hit','hard','win','otra',undefined];
 for(let k=0;k<4;k++){const kind=pick(kinds);E.L.vibrate.length=0;const c0=E.L.iosClicks,t0=E.L.timeouts.length;E.H.pulse(kind);
  const pat=PAT[kind]||[10];
  if(!E.H.on){chk('H1 #'+i+' apagado: no vibra ni clic',E.L.vibrate.length===0&&E.L.iosClicks===c0)}
  else if(vib&&!vibThrow){chk('H2 #'+i+' '+kind+' con vibrate: patrón '+pat,JSON.stringify(E.L.vibrate)===JSON.stringify([pat])&&E.L.iosClicks===c0)}
  else{const n=(kind==='hard'||kind==='win')?2:1;chk('H3 #'+i+' '+kind+' sin vibrate (iPhone): '+n+' clic(s) de interruptor',E.L.iosClicks-c0===n&&E.L.timeouts.length-t0===(n===2?1:0)&&(n===1||E.L.timeouts[E.L.timeouts.length-1]===90))}}
 chk('H4 #'+i+' el interruptor nativo se crea una sola vez',E.L.labels<=1);
 if(rnd()<.5){const v=rnd()<.5;E.H.set(v);chk('H5 #'+i+' set('+v+') cambia on y persiste "'+(v?1:0)+'"',E.H.on===v&&(lsT||E.ls.get('swl_haptic')===(v?'1':'0')))}
 // --- teclado ---
 const calls={undo:0,zoom:[],focus:0};
 const withBd=rnd()<.7,zoomOk=withBd&&rnd()<.7,canUndo=rnd()<.6,hasUndo=rnd()<.9;
 const PL=rnd()<.9?{undo:hasUndo?()=>calls.undo++:undefined,canUndo,bd:withBd?{v3:zoomOk?null:{},_zoom:(f,x,y)=>calls.zoom.push([f,x,y])}:undefined}:undefined;
 const q=rnd()<.6?{offsetParent:rnd()<.7?{}:null,focus(){calls.focus++}}:null;const sheet=rnd()<.5?{style:{display:'flex'}}:null;
 const K=env({PL,q,sheet,iw:ri(300,1600),ih:ri(300,1000)});
 const tgt=pick([{tagName:'DIV'},{tagName:'INPUT'},{tagName:'TEXTAREA'},{tagName:'SELECT'},{tagName:'DIV',isContentEditable:true},{tagName:'BUTTON'}]);const typing=['INPUT','TEXTAREA','SELECT'].includes(tgt.tagName)||tgt.isContentEditable;
 const key=pick(['z','Z','+','=','-','_','/','Escape','a','Enter',' ']);const ctrl=rnd()<.3,meta=rnd()<.15,shift=rnd()<.2;
 const e=ev({key,target:tgt,ctrlKey:ctrl,metaKey:meta,shiftKey:shift});K.key(e);
 const exp={prev:false,undo:0,zoom:[],focus:0,hide:false};
 if(!typing){
  if((ctrl||meta)&&(key==='z'||key==='Z')&&!shift){if(PL&&PL.undo&&PL.canUndo){exp.prev=true;exp.undo=1}}
  else if((key==='+'||key==='='||key==='-'||key==='_')&&PL&&PL.bd&&!PL.bd.v3&&PL.bd._zoom){exp.prev=true;exp.zoom=[[key==='-'||key==='_'?0.9:1.1,K.sbx.innerWidth/2,K.sbx.innerHeight/2]]}
  else if(key==='/'){if(q&&q.offsetParent){exp.prev=true;exp.focus=1}}
  else if(key==='Escape'){if(sheet){exp.prev=true;exp.hide=true}}}
 const ctx='#'+i+' tecla '+key+(ctrl?'+Ctrl':'')+(meta?'+Cmd':'')+(shift?'+Shift':'')+' en '+tgt.tagName+(tgt.isContentEditable?'(editable)':'');
 chk('K1 '+ctx+' preventDefault ⇔ '+exp.prev,e.defaultPrevented===exp.prev);
 chk('K2 '+ctx+' deshacer '+exp.undo,calls.undo===exp.undo);
 chk('K3 '+ctx+' zoom '+JSON.stringify(exp.zoom),JSON.stringify(calls.zoom)===JSON.stringify(exp.zoom));
 chk('K4 '+ctx+' foco en #q '+exp.focus,calls.focus===exp.focus);
 chk('K5 '+ctx+' Esc oculta la hoja '+exp.hide,sheet?((sheet.style.display==='none')===exp.hide):true);
}
U.push('no cubierto: el truco del interruptor nativo en un iPhone real (hápticos) y el selector CSS de #sheet/#pop (simulado en querySelector)');
console.log('ORÁCULO 360 (ux.js: hápticos y atajos de teclado): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
