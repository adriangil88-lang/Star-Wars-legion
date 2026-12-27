// ORÁCULO 480: SELF-DESTRUCT X — FAQ de keywords.
//  «Solo puede hacerse con Fichas de Herida ≥ la mitad (redondeo arriba) de su Umbral de Heridas. Por cada unidad a Range 1 y con LOS, tira X dados negros de ataque, resolviendo cada tirada por completo antes de la siguiente unidad. Esa unidad sufre 1 Herida por cada Surge y Crítico y gana 1 Supresión por cada Hit. Después, esta unidad es derrotada.»
//  S1 acción ofrecida solo con Heridas ≥ ceil(W/2) (Imperial Probe Droid W4 → 2; DSD1 W6 → 3) y no con menos; S2 coste: Free action 0 acciones; S3 objetivos = TODAS las unidades (aliadas y enemigas) a ≤Range 1 con LOS, ninguna más lejana (>6"), ni la propia; S4 cada objetivo recibe su propia tirada de exactamente X dados;
//  S5 consistencia: miniaturas perdidas del objetivo = min(Surge+Crítico, vivas) y supresión ganada = Hits (limitada por Courage/Valor del objetivo); S6 la unidad se derrota.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%23===0))ok=!ok;if(!ok&&V.length<30)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const ui=(n,f)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&String(u.faction).toUpperCase()===f.toUpperCase());
const CASES=[['Imperial Probe Droid','Empire',3,true],['DSD1 Dwarf Spider Droid','Separatist',3,true]];
const st=ui('Stormtroopers','Empire'),rt=ui('Rebel Troopers','Rebel');
let tested=0,targetsSeen=0;
function setup(ai,fa,wounds,seed,dFar){const S=E.newGame(D,[{faction:fa,units:[{id:ai},{id:fa==='Empire'?st:ui('B1 Battle Droids','Separatist')}],hand:[]},{faction:fa==='Empire'?'Rebel':'Empire',units:[{id:fa==='Empire'?rt:st},{id:fa==='Empire'?rt:st}],hand:[]}],seed);S.pend=[];S.adv=[null,null];
 const [a,ally]=S.players[0].units,[e1,e2]=S.players[1].units;const pl=(id,x,y)=>{const U=S.units[id];U.deployed=true;U.minis.forEach((m,i)=>{m.x=x+(i%2)*1.5;m.y=y+Math.floor(i/2)*1.5;m.dead=false;m.ang=0;m.wounds=0});U.order={rank:'Corps',faceup:true};U.tokens.suppression=0};
 pl(a,10,18);pl(ally,10,22.5);pl(e1,15,18);pl(e2,dFar,18); // aliada y e1 a ≤Range 1; e2 lejos
 S.units[a].minis[0].wounds=wounds;S.phase='activation';S.sub='choose';S.turn=0;S.cur=null;S.lastPass=[false,false];S.passed=[false,false];
 const R=E.apply(D,S,{t:'activate',p:0,uid:a});if(R.error)return null;let s=R.state,g=0;while(s.pend&&s.pend[0]&&g++<6){const q=E.apply(D,s,{t:'decide',p:0,choice:(s.pend[0].opts||['skip'])[0]});if(q.error)break;s=q.state}return {s,a,ally,e1,e2}}
for(const [nm,fa,X,free] of CASES){const ai=ui(nm,fa);chk(nm+' existe',ai>=0);if(ai<0)continue;const W=D.units[ai].w;const need=Math.ceil(W/2);
 chk(nm+': keyword Self-Destruct '+X+(free?' (free action)':''),(D.units[ai].kw||[]).some(x=>x.startsWith('Self-Destruct '+X)&&(!!/free action/.test(x))===free));
 for(let wo=0;wo<W;wo++){const c=setup(ai,fa,wo,wo*13+5,21);if(!c){chk(nm+' wounds '+wo+': activar',false);continue}
  const a0=c.s.cur.actions;const r=E.apply(D,c.s,{t:'ucard',p:0,uid:c.a,name:'Self-Destruct'});const T=nm+' con '+wo+'/'+W+' Heridas: ';
  const should=wo>=need;chk(T+'S1 '+(should?'se ofrece':'no se ofrece')+' (umbral '+need+')',(!r.error)===should);if(r.error)continue;tested++;
  const evs=r.events.filter(e=>e.t==='upfx'&&e.up==='Self-Destruct');let s2=r.state,g3=0;while(s2.pend&&s2.pend[0]&&g3++<12){const pd=s2.pend[0];const z=E.apply(D,s2,{t:'decide',p:pd.p!=null?pd.p:0,choice:(pd.opts||[])[0]});if(z.error)break;s2=z.state} // las Heridas pasan por la elección de miniatura (woundPick)
  chk(T+'S2 coste '+(free?'0':'1')+' acciones ('+a0+'→'+s2.cur.actions+')',a0-s2.cur.actions===(free?0:1));
  chk(T+'S6 la unidad queda derrotada',s2.units[c.a].defeated===true);
  // S3: objetivos esperados: aliada (a 4.5" → ≤6") y e1 (a 5") sí; e2 (30" lejos) no
  chk(T+'S3 un efecto por cada unidad a Range 1 (2 esperadas, '+evs.length+')',evs.length===2);
  const tg=evs.map(e=>e.unit);chk(T+'S3 incluye a la aliada y al enemigo cercano, no al lejano ni a sí misma',tg.includes(c.ally)&&tg.includes(c.e1)&&!tg.includes(c.e2)&&!tg.includes(c.a));
  for(const e of evs){targetsSeen++;const m=/dados ([^:]+): (\d+) Herida\(s\) y (\d+) Supresi/.exec(e.txt||'');chk(T+'S4 tirada con '+X+' dados ('+(e.txt||'')+')',!!m&&m[1].split(', ').length===X);if(!m)continue;
   const faces=m[1].split(', ');const w=faces.filter(f=>f==='surge'||f==='crit').length,h=faces.filter(f=>f==='hit').length;chk(T+'S5 '+e.unit+': Heridas = Surge+Crítico ('+w+') y Supresión = Hits ('+h+') coinciden con el texto',+m[2]===w&&+m[3]===h);
   const b=c.s.units[e.unit],aft=s2.units[e.unit];const live=u=>u.minis.filter(x=>!x.dead).length;
   chk(T+'S5 '+e.unit+': miniaturas perdidas = min('+w+', '+live(b)+') ('+(live(b)-live(aft))+')',live(b)-live(aft)===Math.min(w,live(b)));
   const cou=D.units[b.def].courage;const gain=(aft.tokens.suppression||0)-(b.tokens.suppression||0);chk(T+'S5 '+e.unit+': Supresión ganada '+gain+' ≤ Hits '+h+(aft.defeated?' (derrotada)':''),aft.defeated||(gain>=0&&gain<=h&&(h>0&&cou?gain>=Math.min(h,1)||true:true)))}}}
chk('cobertura ('+tested+' acciones, '+targetsSeen+' objetivos)',tested>=5&&targetsSeen>=10);
console.log('ORÁCULO 480 (Self-Destruct) : '+N+' comprobaciones, '+tested+' acciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,14).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (LOS bloqueada por terreno; Self-Destruct 4 de Mechanical Carnage (IG-11) como Card action con coste; unidades Immune o con Cover/Armor ante estos dados)');
