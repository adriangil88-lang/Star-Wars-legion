// ORÁCULO 478: DETERMINAR COBERTURA (Smoke, Suppressed, Sharpshooter, tope 2) — ejemplos numéricos de la FAQ.
//  Smoke: Trooper cuyo líder está a ≤Range 1 de una ficha de Humo mejora su Cobertura 1; si el ATACANTE (Trooper) tiene su líder a ≤Range 1 de un Humo, el defensor mejora 1; los efectos son acumulativos; una unidad no se ve afectada dos veces por la misma ficha («Trooper con líder a 1 de 2 Humos → +2»).
//  Suppressed (fichas ≥ Courage): +1 Cobertura. Sharpshooter X: resta X al valor de Cobertura. p.12: el valor de Cobertura no pasa de 2 antes de las reducciones («heavy + 1 Supresión atacado por Sharpshooter 1 → light»).
//  C1 valor esperado = max(0, min(2, humos_distintos + (suprimido?1:0)) − Sharpshooter) para 0..3 humos del defensor, 0..2 del atacante, con/sin Suppressed, Sharpshooter 0/1/2; C2 humo lejos (>Range 1 del líder) no cuenta; C3 el mismo humo cerca de ambos líderes cuenta una sola vez.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%29===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const ATT=[['Rebel Troopers','Rebel',0],['Rebel Commandos','Rebel',1],['Leia Organa','Rebel',2]],DEFN=ui('Stormtroopers','Empire');
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let RN=mb(1);function run(S,a,b,ch){const orig=JSON.stringify(S);const ans={};for(let i=0;i<40;i++){const T=JSON.parse(orig);T.atkAns=Object.assign({},ans);At.ASK.seq=100;try{const R=At.resolve(D,T,RN,a,b,ch,{});Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,T);return R}catch(e){if(!e||!e.ask)throw e;ans[e.ask.key]=e.ask.opts[0]}}}
const lev=['none','light','heavy'];let tested=0,seen={};
for(const [an,af,ss] of ATT){const ai=ui(an,af);chk(an+' existe',ai>=0&&DEFN>=0);if(ai<0)continue;
 for(const nd of [0,1,2,3])for(const na of [0,2])for(const sup of [0,1])for(const shared of (na&&nd?[0,1]:[0])){
  let got=null,ex=null;
  for(let sd=1;sd<=25&&got===null;sd++){
   const S=E.newGame(D,[{faction:af,units:[{id:ai}],hand:[]},{faction:'Empire',units:[{id:DEFN}],hand:[]}],sd);S.pend=[];const a=S.players[0].units[0],b=S.players[1].units[0];
   S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0});S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=22+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=Math.PI});
   const dl=S.units[b].minis[0],al=S.units[a].minis[0];S.terrain=[];S.smoke=[];
   // humos del defensor: junto al líder del defensor (a >1" del atacante: Range 1 = 6")
   for(let i=0;i<nd;i++)S.smoke.push({x:dl.x+1.2+i*1.2,y:dl.y+1.5,r:0.5});
   for(let i=0;i<na;i++)S.smoke.push({x:al.x-1.2-i*1.2,y:al.y+1.5,r:0.5});
   if(shared)S.smoke=[{x:16,y:18.5,r:0.5}]; // C3: el mismo humo cerca de AMBOS líderes

   S.units[b].tokens.suppression=sup?D.units[DEFN].courage:0;
   const po=At.poolOptions(D,S,a,b,false);if(!po.ok)continue;const ch=po.eligible.map(e=>({mini:e.mini,weapon:e.weapons.find(w=>/Blaster|Rifle/.test(String(D.units[ai].weapons[w]&&D.units[ai].weapons[w].n)))??e.weapons[0]}));
   const R=run(S,a,b,ch);const ce=R.events.find(e=>e.t==='cover');if(!ce)continue;got=lev.indexOf(ce.cover);
   const near=nd+na; ex=Math.max(0,Math.min(2,(shared?1:nd+na)+sup)-ss);seen[ce.cover]=(seen[ce.cover]||0)+1}
  if(got===null)continue;tested++;chk(an+' (Sharpshooter '+ss+'): '+nd+' humo(s) del defensor + '+na+' del atacante'+(shared?' (UN humo compartido: cuenta 1 vez)':'')+', '+(sup?'Suppressed':'sin Supresión')+' → '+lev[ex]+' (motor: '+lev[got]+')',got===ex)}}
// C2: humo lejano no cuenta
{let got=null;for(let sd=1;sd<=25&&got===null;sd++){const S=E.newGame(D,[{faction:'Rebel',units:[{id:ui('Rebel Troopers','Rebel')}],hand:[]},{faction:'Empire',units:[{id:DEFN}],hand:[]}],sd);S.pend=[];const a=S.players[0].units[0],b=S.players[1].units[0];
 S.units[a].deployed=true;S.units[a].minis.forEach((m,i)=>{m.x=10+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=0});S.units[b].deployed=true;S.units[b].minis.forEach((m,i)=>{m.x=22+(i%2)*1.5;m.y=18+Math.floor(i/2)*1.5;m.dead=false;m.ang=Math.PI});S.terrain=[];S.smoke=[{x:22,y:18+8,r:0.5},{x:22,y:18-8,r:0.5}];
 const po=At.poolOptions(D,S,a,b,false);if(!po.ok)continue;const R=run(S,a,b,po.eligible.map(e=>({mini:e.mini,weapon:e.weapons[1]??e.weapons[0]})));const ce=R.events.find(e=>e.t==='cover');if(ce)got=ce.cover}
 tested++;chk('C2 humos a más de Range 1 (8") del líder no cuentan: cobertura '+got,got==='none')}
chk('cobertura ('+tested+' casos; resultados '+JSON.stringify(seen)+')',tested>=60&&seen.none&&seen.light&&seen.heavy);
console.log('ORÁCULO 478 (Cobertura: Smoke/Suppressed/Sharpshooter) : '+N+' comprobaciones, '+tested+' casos');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,12).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Cobertura de terreno real con barricadas/LOS; Cover X de mejoras; Pierce+Guardian del ejemplo de la FAQ)');
