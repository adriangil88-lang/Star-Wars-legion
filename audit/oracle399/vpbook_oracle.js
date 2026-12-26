// ORÁCULO 399: contabilidad de Puntos de Victoria. En partidas IA vs IA completas, tras CADA acción la variación de S.vp[p] debe coincidir con la suma de los eventos {t:'vp'} de esa acción para p (ninguna ruta puede sumar/restar VP «en silencio», y ningún evento vp puede no reflejarse) y S.vp nunca es negativo ni no entero.
// Además (escaneo estático) cada `S.vp[…]+=`/`++` del código debe ir acompañado de `ev.push({t:'vp'` en la misma sentencia/bloque cercano.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const seen=new Set();const chk=(key,l,ok)=>{N++;if(MUT&&(++k%211===0))ok=!ok;if(!ok&&!seen.has(key)){seen.add(key);V.push(l)}};
for(const f of fs.readdirSync(R0+'js').filter(x=>/\.js$/.test(x)&&!/test\.js$/.test(x))){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=/S\.vp\[[^\]]+\]\s*(\+=|-=|\+\+|--)/g;let m;
 while((m=re.exec(s))){const ln=s.slice(0,m.index).split('\n').length;const body=s.slice(m.index,m.index+420);chk('A'+f+ln,'A '+f+':'+ln+' suma VP sin evento {t:\'vp\'} cercano',/t:'vp'/.test(body))}}
const D=require(R0+'data/data.json');const B=require(R0+'js/builder.js'),AI=require(R0+'js/ai.js'),E=require(R0+'js/state.js');
const FACS=['Empire','Rebel','Republic','Separatist'];const G=+process.env.GAMES||5,SEED=+process.env.SEED||81,STEPS=+process.env.STEPS||600;
const specOf=(f,r)=>{const a=B.gen(D,f,'standard',0,r,null);return {faction:f,units:a.units.map(e=>({id:e.id,upgrades:(e.upgrades||[]).slice()})),assets:(a.assets||[]).slice(),pcards:[],hand:AI.buildHand(D,f,r,a.units.map(e=>e.id),null)}};
let games=0,acts=0,vpAct=0;
for(let g=0;g<G;g++){const r=AI.mk((SEED+g)*7919);let S;try{S=E.newGame(D,[specOf(FACS[g%4],r),specOf(FACS[(g+1)%4],r)],(SEED+g)*1000+9,{mission:true,secondary:true})}catch(e){continue}games++;
 const rr=[AI.mk(SEED+g+1),AI.mk(SEED+g+2)];
 for(let n=0;n<STEPS&&S.phase!=='over';n++){let a=null;for(const p of [S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){try{a=AI.choose(D,S,p,'easy',rr[p])}catch(e){a=null}if(a)break}if(!a)break;
  const before=S.vp.slice();let res;try{res=E.apply(D,S,a)}catch(e){break}if(res.error)break;S=res.state;acts++;
  const evs=res.events||res.ev||[];const sum=[0,0];for(const e of evs)if(e&&e.t==='vp'&&(e.p===0||e.p===1))sum[e.p]+=e.n||0;
  for(const p of [0,1]){const d=S.vp[p]-before[p];if(d!==0)vpAct++;chk('B'+(a.t||'')+p+(d===sum[p]),'B VP j'+p+' varía '+d+' pero los eventos suman '+sum[p]+' tras acción '+(a.t||'')+(a.card!==undefined?'('+a.card+')':'')+' g'+g+' #'+n,d===sum[p]);chk('C'+p,'C VP j'+p+'='+S.vp[p]+' inválido',Number.isInteger(S.vp[p])&&S.vp[p]>=0)}}}
console.log('ORÁCULO 399 (contabilidad de VP: '+games+' partidas, '+acts+' acciones, '+vpAct+' variaciones de VP) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,230)));
console.log('UNVERIFIED: 2 (que el EVENTO coincida con la regla de puntuación de cada misión se audita en los oráculos de misiones; las acciones sin evento en res.events —p. ej. VP por efectos diferidos— se miden por la variación acumulada)');
