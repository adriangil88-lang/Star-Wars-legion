// Oráculo 354: Pánico (Mission.panicked/panicCourage): Coraje efectivo con Comandante aliado a Range 3 (18") y bonificaciones
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),M=require(J+'/mission.js'),G=require(J+'/geometry.js');
const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%79===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||354;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const R=27/25.4/2;
const plain=u=>G.baseKey(u)==='small'&&u.img&&!u.dup_of&&!(u.kw||[]).some(k=>/Field Commander|Command Vehicle|Self-Preservation|Feared|Faltering|Self-Serving|Disgraced|Incognito|Inspiring/.test(k));
const cmds=D.units.map((u,i)=>[u,i]).filter(([u])=>plain(u)&&u.rank==='Commander').map(x=>x[1]);
const others=D.units.map((u,i)=>[u,i]).filter(([u])=>plain(u)&&u.rank!=='Commander'&&typeof u.courage==='number'&&u.courage>0).map(x=>x[1]);
chk('P0 hay comandantes ('+cmds.length+') y unidades ('+others.length+')',cmds.length>10&&others.length>20);
let cnt={panic:0,no:0,cmdhelp:0};
for(let i=0;i<4000;i++){
 const ud=others[ri(0,others.length-1)],cd=cmds[ri(0,cmds.length-1)],du=D.units[ud],dc=D.units[cd];
 const near=rnd()<.6,d=near?rnd()*15:20+rnd()*20;const gapUV=d-2*R;if(Math.abs(gapUV-18.001)<0.05)continue;
 const same=rnd()<.9;const owner=same?0:1;
 const cb=rnd()<.25?ri(1,2):0;const sup=ri(0,10);
 const S={round:2,players:[{},{}],units:{},mission:{poi:[]},terrain:[]};
 S.units.u={def:ud,owner:0,deployed:true,defeated:false,minis:[{dead:false,x:10,y:10,ang:0}],tokens:{suppression:sup},cbonus:cb};
 const vdef=rnd()<.1?'dead':rnd()<.1?'undeployed':'ok';
 S.units.v={def:cd,owner,deployed:vdef!=='undeployed',defeated:vdef==='dead',minis:[{dead:false,x:10+d,y:10,ang:0}],tokens:{suppression:0}};
 // esperado
 let eff=du.courage+cb;const helps=same&&vdef==='ok'&&gapUV<=18.001;let inf=false;
 if(helps){const c=dc.courage;if(c===null||c===undefined||c===''||c==='-')inf=true;else eff=Math.max(eff,c)}
 const exp=!inf&&sup>=2*du.courage+2*cb&&sup>=2*eff;
 let got,gc;try{got=M.panicked(D,S.units.u,S);gc=M.panicCourage(D,S.units.u,S)}catch(e){V.push('#'+i+' lanzó '+e.message);continue}
 chk('K #'+i+' coraje '+du.courage+'+'+cb+' cmd '+dc.courage+' d='+d.toFixed(1)+(helps?' ayuda':'')+' sup='+sup+' ⇒ '+exp,got===exp);
 chk('K2 #'+i+': panicCourage = '+(inf?'Infinity':eff),inf?gc===Infinity:gc===eff);
 if(helps&&!inf&&dc.courage>du.courage+cb)cnt.cmdhelp++;exp?cnt.panic++:cnt.no++}
U.push('distribución: '+JSON.stringify(cnt)+'; excluidos Field Commander, Command Vehicle, Self-Preservation, Feared/Faltering, Disgraced, Inspiring Presence, Tours, bandos con reglas especiales (irreg/remnant/ohnaka) y la misión DARING RESCUE');
console.log('ORÁCULO 354 (Pánico y Coraje efectivo: panicked/panicCourage): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>console.log('  -',u));
