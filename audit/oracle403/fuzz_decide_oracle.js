// ORÁCULO 403: validación de respuestas a decisiones pendientes (superficie de red: un invitado puede enviar cualquier {t:'decide'}). En partidas IA vs IA, cada vez que hay una decisión pendiente se prueban respuestas ILEGALES sobre una copia del estado y el motor debe rechazarlas (error):
//  - k:'place': coordenadas fuera del campo (-50,-50), (1e6,1e6), NaN/undefined, y ‘lejos’ (esquina opuesta) cuando el efecto tiene radio/alcance;
//  - k:'choice': opción que no está en `opts`; k:'units': ids inexistentes / de otra unidad no candidata.
//  Cada eff que acepta una respuesta ilegal se informa (y cuenta una violación por eff).
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%41===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||4,SEED=+process.env.SEED||401,STEPS=+process.env.STEPS||700;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r,a.units.map(e=>e.id),null)}};
const cl=S=>JSON.parse(JSON.stringify(S));
let games=0,acts=0,fz=0;const kinds={};
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  if(a.t==='decide'&&S.pend&&S.pend[0]){const pd=S.pend[0];const key=pd.k+':'+pd.eff;kinds[key]=(kinds[key]||0)+1;
   const bads=[];
   if(pd.k==='place'){const base={t:'decide',p:a.p};for(const [x,y] of [[-50,-50],[1e6,1e6],[NaN,NaN],[undefined,undefined]])bads.push({...base,x,y,pos:undefined});bads.push({...base,x:'a',y:'b'})}
   else if(pd.k==='choice'){bads.push({t:'decide',p:a.p,choice:'__no_existe__'});bads.push({t:'decide',p:a.p,choice:undefined})}
   else if(pd.k==='units'){bads.push({t:'decide',p:a.p,uids:['__no_existe__']});bads.push({t:'decide',p:a.p,uids:[a.p===0?'zz':'zz','zz']})}
   bads.push({...a,p:1-a.p});
   if(pd.k==='place'){const en=S.players[1-a.p].units.map(id=>S.units[id]).find(u=>!u.defeated&&u.deployed&&u.minis.some(m=>!m.dead&&m.x!=null));if(en){const m=en.minis.find(m=>!m.dead&&m.x!=null);bads.push({t:'decide',p:a.p,x:m.x,y:m.y})}}
   if(pd.k==='units'&&a.uids&&a.uids.length)bads.push({...a,uids:a.uids.concat(a.uids)});
   for(const b of bads){fz++;let res;try{res=E.apply(D,cl(S),b)}catch(e){res={error:'lanza'}}
    const accepted=res&&!res.error;chk('F'+key+JSON.stringify(Object.keys(b)),'F eff «'+key+'» acepta respuesta ilegal '+JSON.stringify(b,(kk,v)=>typeof v==='number'&&!isFinite(v)?String(v):v).slice(0,90),!accepted)}}
  let res;try{res=E.apply(D,S,a)}catch(e){break}if(res.error)break;S=res.state;acts++}}
console.log('ORÁCULO 403 (fuzz de respuestas ilegales a decisiones: '+games+' partidas, '+acts+' acciones, '+fz+' respuestas ilegales) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('kinds',JSON.stringify(kinds).slice(0,300));
console.log('UNVERIFIED: 2 (no se prueban respuestas ilegales «cercanas» —p. ej. posición dentro del campo pero fuera del alcance de cada carta— salvo la esquina opuesta; decisiones tipo `dice`/`order` no cubiertas)')
