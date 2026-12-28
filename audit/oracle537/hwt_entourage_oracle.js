// ORÁCULO 537: «Heavy Weapon Team» y «Entourage: X» en Army.validate. Esperado desde data (kw de cada unidad) y FAQ Entourage (una unidad X por cada unidad con Entourage no cuenta su Rango).
// H1 HWT sin mejoras → error «Heavy Weapon Team»; H2 con una mejora Heavy Weapon (de su lista de unidad, sin bullet) → sin ese error; H3 con una mejora de otro tipo → error.
// N1 Entourage: unidad E + (máx+1) copias de X (rango r, formato skirmish) → sin error «Rango r»; N2 (máx+2) copias → error «Rango r»; N3 sin E, (máx+1) copias → error «Rango r» (causa única: la exención).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%7===0)ok=!ok;if(!ok)viol.push(m)};
const FM={REBEL:'Rebel',EMPIRE:'Empire',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const LIM={Commander:1,Operative:1,Corps:4,'Special Forces':2,Support:2,Heavy:1};
const V=(F,list)=>Army.validate(D,{faction:F,format:'skirmish',units:list});
const hw=r=>r.errors.filter(e=>/Heavy Weapon Team/.test(e));
for(let i=0;i<D.units.length;i++){const u=D.units[i];if(u.retired||!FM[u.faction]||!(u.kw||[]).includes('Heavy Weapon Team'))continue;const F=FM[u.faction];const tag=u.name;
 const r1=V(F,[{id:i,upgrades:[]}]);cnt.H1=(cnt.H1||0)+1;chk('H1 '+tag+': sin mejora Heavy Weapon debe dar error',hw(r1).length>0);
 const hv=D.upgrades.findIndex(up=>up&&!up.retired&&!up.bul&&up.type==='Heavy Weapon'&&up.restr&&up.restr.include&&Array.isArray(up.restr.include.unit)&&up.restr.include.unit.includes(u.name)&&Object.keys(up.restr).length===1&&Object.keys(up.restr.include).length===1);
 if(hv>=0){const r2=V(F,[{id:i,upgrades:[hv]}]);cnt.H2=(cnt.H2||0)+1;chk('H2 '+tag+' + «'+D.upgrades[hv].name+'» no debe dar error HWT: '+JSON.stringify(hw(r2)),hw(r2).length===0)}
 const other=D.upgrades.findIndex(up=>up&&!up.retired&&!up.bul&&!up.restr&&up.type!=='Heavy Weapon'&&u.upgrades&&u.upgrades[up.type]>0);
 if(other>=0){const r3=V(F,[{id:i,upgrades:[other]}]);cnt.H3=(cnt.H3||0)+1;chk('H3 '+tag+' + «'+D.upgrades[other].name+'» ('+D.upgrades[other].type+') debe seguir dando error HWT',hw(r3).length>0)}}
for(let i=0;i<D.units.length;i++){const u=D.units[i];if(u.retired||!FM[u.faction])continue;const F=FM[u.faction];
 for(const k of (u.kw||[])){const m=/^Entourage: (.+)$/.exec(k);if(!m)continue;const xi=D.units.findIndex(x=>x.name===m[1]&&x.faction===u.faction&&!x.retired);if(xi<0){cnt.noX=(cnt.noX||0)+1;continue}const X=D.units[xi];if(X.bul||!LIM[X.rank]||X.rank==='Commander'||X.rank==='Operative')continue;const mx=LIM[X.rank];const tag=u.name+' ⇢ '+X.name+' ('+X.rank+' máx '+mx+')';
  const rk=r=>r.errors.filter(e=>new RegExp('Rango '+X.rank+': ').test(e));const copies=n=>Array.from({length:n},()=>({id:xi}));
  if(u.rank==='Commander'||u.rank==='Operative'){}
  const r1=V(F,[{id:i},...copies(mx+1)]);cnt.N1=(cnt.N1||0)+1;chk('N1 '+tag+': con Entourage '+(mx+1)+' copias sin error de rango: '+JSON.stringify(rk(r1)),rk(r1).length===0);
  const r2=V(F,[{id:i},...copies(mx+2)]);cnt.N2=(cnt.N2||0)+1;chk('N2 '+tag+': con Entourage '+(mx+2)+' copias debe dar error de rango',rk(r2).length>0);
  const r3=V(F,[...copies(mx+1)]);cnt.N3=(cnt.N3||0)+1;chk('N3 '+tag+': sin la unidad Entourage '+(mx+1)+' copias debe dar error de rango',rk(r3).length>0)}}
// N4: DOS unidades con el mismo Entourage y UNA sola X: la exención no se duplica (FAQ: la misma unidad no se exime dos veces). Ejército: E1,E2,X + (mx+1) unidades distintas del mismo rango (n=mx+2 de ese rango, 1 exenta) → error de rango.
{const byT={};D.units.forEach((u,i)=>{if(u.retired||!FM[u.faction])return;for(const k of (u.kw||[])){const m=/^Entourage: (.+)$/.exec(k);if(m)(byT[u.faction+'|'+m[1]]=byT[u.faction+'|'+m[1]]||[]).push(i)}});
 for(const key in byT){const L=[...new Set(byT[key])];if(L.length<2)continue;const [fac,xn]=key.split('|');const xi=D.units.findIndex(x=>x.name===xn&&x.faction===fac&&!x.retired);if(xi<0)continue;const X=D.units[xi];if(!LIM[X.rank]||X.rank==='Commander'||X.rank==='Operative')continue;const mx=LIM[X.rank];
  const others=D.units.map((o,j)=>({o,j})).filter(y=>y.o.faction===fac&&y.o.rank===X.rank&&y.j!==xi&&!y.o.retired&&!(y.o.kw||[]).some(z=>/Detachment/.test(z))).slice(0,mx+1).map(y=>y.j);if(others.length<mx+1)continue;
  const r=V(FM[fac],[{id:L[0]},{id:L[1]},{id:xi},...others.map(id=>({id}))]);cnt.N4=(cnt.N4||0)+1;chk('N4 '+D.units[L[0]].name+'+'+D.units[L[1]].name+' ⇢ una sola '+xn+': exención única, debe dar error de rango '+X.rank+': '+JSON.stringify(r.errors).slice(0,100),r.errors.some(e=>new RegExp('Rango '+X.rank+': ').test(e)))}}
chk('cobertura H1 '+(cnt.H1||0)+' N1 '+(cnt.N1||0),(cnt.H1||0)>=4&&(cnt.N1||0)>=3);
console.log('ORÁCULO 537 (Heavy Weapon Team y Entourage): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: N4 (dos unidades con el mismo Entourage en la misma facción) sin muestras en data: Ursa Wren Rebel/Mercenary son facciones distintas; mutación «misma X eximida dos veces» equivalente hoy; Entourage con X Commander/Operative/único (bullet) no mutado; Entourage doble (Grievous con 2 X distintas); la unidad con Entourage también cuenta su propio rango; BF mercenarias; HWT con mejoras no de lista de unidad');
