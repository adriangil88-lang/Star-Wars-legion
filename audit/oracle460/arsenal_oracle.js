// ORÁCULO 460: ARSENAL X (FAQ): «una unidad con Arsenal X puede aportar X armas a las Attack Pools en Form Attack Pool; cada arma solo en 1 Attack Pool».
//  Unidades de 1 miniatura con Arsenal 2/3 y ≥2 armas a distancia elegibles, y unidades SIN Arsenal con ≥2 armas elegibles. Para k = 1..(X+1) armas distintas de la misma miniatura:
//  A1 k ≤ X → ataque válido y la reserva = suma exacta de los dados de las k armas (nº por color) en el evento roll; A2 k > X → error «demasiadas armas»; A3 arma repetida → error; A4 sin Arsenal solo 1 arma por miniatura (k=2 → error).
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%37===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const rndf=s=>{let q=s;return()=>{q=(q*1664525+1013904223)%4294967296;return q/4294967296}};
const FA={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const place=(S,id,px,py)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=px+(i%2)*1.5;m.y=py+Math.floor(i/2)*1.5;m.dead=false;m.ang=0})};
const cnt=cols=>{const o={red:0,black:0,white:0};cols.forEach(c=>o[c]++);return o};
const sameC=(a,b)=>a.red===b.red&&a.black===b.black&&a.white===b.white;
let tested=0,okAtk=0,errs=0;
const units=[];D.units.forEach((u,i)=>{if(!u.img||u.dup_of||u.nmini!==1||!FA[String(u.faction).toUpperCase()])return;const ar=(u.kw||[]).map(x=>/^Arsenal (\d+)$/.exec(x)).filter(Boolean).map(m=>+m[1])[0];const rw=(u.weapons||[]).filter(w=>!/melee/.test(w.rng)).length;if(rw<2)return;units.push([i,ar||1,!!ar])});
for(const [ai,X,hasA] of units.filter(([,,h])=>h).concat(units.filter(([,,h])=>!h).slice(0,6)))for(const dist of [4,6])for(let sd=1;sd<=2;sd++){
 const df=Math.random()>2?'':'Empire';const S=E.newGame(D,[{faction:FA[D.units[ai].faction.toUpperCase()],units:[{id:ai}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of)}],hand:[]}],sd*5,{mission:true});
 const x=S.players[0].units[0],y=S.players[1].units[0];place(S,x,10,18);place(S,y,10+dist+4,18);S.terrain=[];const po=At.poolOptions(D,S,x,y,false);if(!po||!po.ok)continue;const W=At.weaponsOf(D,S.units[x]);
 const el=po.eligible.find(e=>e.weapons.filter(w=>!/melee/.test(W[w].rng)).length>=2);if(!el)continue;const ws=el.weapons.filter(w=>!/melee/.test(W[w].rng)&&!W[w].one);if(ws.length<2)continue;
 const T=D.units[ai].name+' (Arsenal '+(hasA?X:'no')+') d'+dist+' s'+sd;
 for(let kk=1;kk<=Math.min(X+1,ws.length);kk++){const ch=ws.slice(0,kk).map(w=>({mini:el.mini,weapon:w}));const S2=E.newGame(D,[{faction:FA[D.units[ai].faction.toUpperCase()],units:[{id:ai}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of)}],hand:[]}],sd*5,{mission:true});const x2=S2.players[0].units[0],y2=S2.players[1].units[0];place(S2,x2,10,18);place(S2,y2,10+dist+4,18);S2.terrain=[];
  At.ASK.seq=0;S2.atkAns={};const r=At.resolve(D,S2,rndf(sd*13+kk),x2,y2,ch,{autoWound:true,noAsk:true});tested++;
  if(kk<=X){if(r.error){chk(T+' k='+kk+': válido ('+r.error+')',false);continue}okAtk++;const roll=(r.events||[]).find(e=>e.t==='roll');const exp={red:0,black:0,white:0};ch.forEach(c=>{const d=W[c.weapon].dice||{};for(const q of ['red','black','white'])exp[q]+=d[q]||0});chk(T+' k='+kk+': dados por color = suma de las armas',!!roll&&sameC(cnt(roll.col),exp))}
  else{errs++;chk(T+' k='+kk+' > X='+X+': rechazado ('+(r.error||'ok')+')',!!r.error&&/Arsenal|demasiadas|una arma|arma/.test(r.error))}}
 // arma repetida
 {const S3=E.newGame(D,[{faction:FA[D.units[ai].faction.toUpperCase()],units:[{id:ai}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of)}],hand:[]}],sd*5,{mission:true});const x3=S3.players[0].units[0],y3=S3.players[1].units[0];place(S3,x3,10,18);place(S3,y3,10+dist+4,18);S3.terrain=[];At.ASK.seq=0;S3.atkAns={};const r=At.resolve(D,S3,rndf(3),x3,y3,[{mini:el.mini,weapon:ws[0]},{mini:el.mini,weapon:ws[0]}],{autoWound:true,noAsk:true});tested++;errs++;chk(T+': arma repetida rechazada ('+(r.error||'ok')+')',!!r.error)}}
chk('cobertura ('+tested+' pruebas, '+okAtk+' válidas, '+errs+' rechazos, '+units.length+' unidades)',tested>=40&&okAtk>=15&&errs>=15);
console.log('ORÁCULO 460 (Arsenal X) : '+N+' comprobaciones, '+tested+' pruebas');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (Arsenal X con X variable (Hondo «Arsenal X») no se interpreta; varias Attack Pools con la misma unidad y armas repartidas entre defensores; Arsenal con unidades de varias miniaturas)');
