// Oráculo 351: ai.mk (RNG con semilla) y ai.buildHand (mano de cartas de mando de la IA) con datos reales
const path=require('path');const J=path.resolve(__dirname,'../../js/');global.window=global;
const D=require(J+'/../data/data.json'),AI=require(J+'/ai.js');const MUT=process.env.MUT==='a';let N=0;const V=[],U=[];function chk(m,ok){N++;if(MUT&&N%83===0)ok=!ok;if(!ok)V.push(m)}
let seed=+process.env.SEED||351;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
// 1) RNG: determinista, en [0,1), semillas distintas ⇒ secuencias distintas, media y chi-cuadrado
for(let t=0;t<40;t++){const s=ri(0,2**31),a=AI.mk(s),b=AI.mk(s),c=AI.mk(s+1);let same=true,diff=false,sum=0,inr=true;const bins=Array(10).fill(0),n=20000;
 for(let i=0;i<n;i++){const x=a(),y=b(),z=c();if(x!==y)same=false;if(x!==z)diff=true;if(!(x>=0&&x<1))inr=false;sum+=x;bins[Math.floor(x*10)]++}
 chk('R1 s'+s+': determinista',same);chk('R2 s'+s+': semilla vecina da otra secuencia',diff);chk('R3 s'+s+': valores en [0,1)',inr);
 chk('R4 s'+s+': media ≈0,5 ('+(sum/n).toFixed(4)+')',Math.abs(sum/n-0.5)<5*Math.sqrt(1/12/n));
 let chi=0;for(const k of bins)chi+=(k-n/10)**2/(n/10);chk('R5 s'+s+': chi² de 10 cajas razonable ('+chi.toFixed(1)+' < 40)',chi<40)}
// 2) buildHand
const FAC=['Empire','Rebel','Republic','Separatist','Mercenary'];const UF={Empire:'EMPIRE',Rebel:'REBEL',Republic:'REPUBLIC',Separatist:'SEPARATIST',Mercenary:'MERCENARY'};
const so=D.commands.find(c=>c.name==='Standing Orders');const pipOf=c=>c.handPip||c.pip;
const unitsOf=f=>D.units.map((u,i)=>[u,i]).filter(([u,i])=>u.faction===UF[f]&&!u.dup_of&&u.img).map(x=>x[1]);
let withArmy=0,full=0;
for(let g=0;g<300;g++){const fa=FAC[g%5],pool=unitsOf(fa);let defs=undefined;if(g%3){defs=[];for(let k=ri(3,7);k>0&&pool.length;k--)defs.push(pool[ri(0,pool.length-1)])}
 const s=ri(1,1e6);const bfM=fa==='Mercenary'?'mando':null;const h1=AI.buildHand(D,fa,AI.mk(s),defs,bfM),h2=AI.buildHand(D,fa,AI.mk(s),defs,bfM); // Mercenary siempre juega con Battle Force
 chk('H1 g'+g+': determinista con la misma semilla',JSON.stringify(h1)===JSON.stringify(h2));
 chk('H2 g'+g+': empieza por Standing Orders',h1[0]===so.i);
 chk('H3 g'+g+': sin repetidas',new Set(h1).size===h1.length);
 const cs=h1.slice(1).map(i=>D.commands[i]);
 chk('H4 g'+g+': todas de la facción (o multifacción) o genéricas y no retiradas',cs.every(c=>(c.faction===fa||c.faction==='Generic'||(c.factions||[]).includes(fa))&&!c.retired&&c.fx!==false));
 chk('H5 g'+g+': como mucho 2 cartas por cada pip 1/2/3 y ninguna de otro pip',[1,2,3].every(p=>cs.filter(c=>pipOf(c)===p).length<=2)&&cs.every(c=>[1,2,3].includes(pipOf(c))));
 chk('H6 g'+g+': mano completa de 7 ('+h1.length+')',h1.length===7);if(h1.length===7)full++;
 chk('H7 g'+g+': sin ejército, ninguna carta nombra una unidad concreta (solo rango/tipo/facción)',defs||cs.every(c=>require(J+'/state.js').parseOrders(c.units).named.length===0));
 chk('H8 g'+g+': cada carta pide un número de unidades >0 (1–4 o «EACH ELIGIBLE UNIT»)',defs||cs.every(c=>/^\s*([1-4]\b|EACH\b)/.test(c.units||'')));
 if(defs)withArmy++}
// distintas semillas dan distintas manos (la IA no es siempre igual)
{const hs=new Set();for(let s=1;s<=30;s++)hs.add(JSON.stringify(AI.buildHand(D,'Rebel',AI.mk(s))));chk('V1 30 semillas dan al menos 6 manos distintas ('+hs.size+') [sin ejército solo caben cartas sin unidad exigida (#62)]',hs.size>=6)}
U.push('no se verifica que las cartas nombradas ("1 LUKE SKYWALKER", requisitos de ejército) cuadren con el ejército (lo cubren los oráculos de cartas de mando); manos con '+full+'/300 completas');
console.log('ORÁCULO 351 (ai.mk RNG y ai.buildHand): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,10).forEach(x=>console.log(' ',x));console.log('UNVERIFIED: '+U.length);
