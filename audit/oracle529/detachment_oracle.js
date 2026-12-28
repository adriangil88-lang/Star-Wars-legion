// ORÁCULO 529: Detachment (reglamento: «Detachment: X» = la unidad puede incluirse además por cada unidad X sin Detachment; no cuenta para el máximo de su rango). Para cada unidad con kw «Detachment: <nombre>» (no icono) se busca el anfitrión por NOMBRE en data (independiente de army.js) y se construyen ejércitos Recon: base mínima legal [Commander + 2 Corps] + anfitrión + destacamento.
// P1 base+host+det válido (si el anfitrión solo es legal en esa configuración); D1 sin anfitrión → ERROR (causa única); D2 dos destacamentos con un anfitrión → ERROR; X1 el destacamento no cuenta al máximo de rango: con rango lleno (Support máx 2 en Recon) host+det+relleno válido; X2 un extra más del rango → ERROR.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),Army=require(J+'army.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[],nb=0;const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%7===0)ok=!ok;if(!ok)viol.push(m)};const cl=x=>JSON.parse(JSON.stringify(x));
const FM='recon',LIM={Commander:[1,1],Operative:[0,1],Corps:[2,4],'Special Forces':[0,2],Support:[0,2],Heavy:[0,1]};
const valid=(F,ids,extra)=>Army.validate(D,Object.assign({faction:F[0]+F.slice(1).toLowerCase(),format:FM,units:ids.map(id=>({id}))},extra||{}));
const hasDetErr=r=>r.errors.some(e=>/Detachment/.test(e));
const FA=u=>u.faction.toUpperCase();
const SK={};function skeleton(F){if(SK[F]!==undefined)return SK[F];const L=rk=>D.units.map((u,i)=>({u,i})).filter(x=>FA(x.u)===F.toUpperCase()&&x.u.rank===rk&&!x.u.retired&&!(x.u.kw||[]).some(k=>/Detachment/.test(k))).sort((a,b)=>a.u.points-b.u.points||a.i-b.i).slice(0,8).map(x=>x.i);
 const cm=L('Commander'),co=L('Corps');for(const c of cm)for(let a=0;a<co.length;a++)for(let b=a+1;b<co.length;b++){const ids=[c,co[a],co[b]];if(valid(F,ids).ok)return SK[F]=ids}return SK[F]=null}
for(let i=0;i<D.units.length;i++){const u=D.units[i];const k=(u.kw||[]).find(x=>/^Detachment: /.test(x));if(!k||u.retired)continue;const hn=k.replace(/^Detachment: /,'').trim();if(/icon$/i.test(hn))continue;
 const F=FA(u);const hosts=D.units.map((h,j)=>({h,j})).filter(x=>FA(x.h)===F&&!(x.h.kw||[]).some(z=>/Detachment/.test(z))&&!x.h.retired&&(x.h.name.toLowerCase()===hn.toLowerCase()||x.h.name.toLowerCase().includes(hn.toLowerCase())));
 const sk=skeleton(F);if(!sk)continue;const tag=u.name+' (host "'+hn+'")';
 if(!hosts.length){chk('P0 '+tag+': existe un anfitrión en data (nombre «'+hn+'»)',false);continue}
 // anfitrión = también el propio rango; hosts[0]
 const hi=hosts[0].j;const hr=D.units[hi].rank;
 // caso especial: anfitrión es la misma unidad con otro nombre exacto (p.ej. Rebel Commandos): el anfitrión NO debe llevar kw Detachment; si todas las copias llevan, se omite
 nb++;cnt.units=(cnt.units||0)+1;
 const full=(rk)=>skeleton&&0;
 // P1: base + host + det
 const withHD=[...sk,hi,i];const rP=valid(F,withHD);
 // si hay error ajeno al Detachment (rango, Special Issue...) se registra como no evaluable
 const otherErr=rP.errors.filter(e=>!/Detachment|debe equipar|Rango/.test(e));
 if(otherErr.length){cnt.skip=(cnt.skip||0)+1;if(process.env.DBG)console.log('SKIP',tag,JSON.stringify(otherErr).slice(0,200));continue}
 cnt.eval=(cnt.eval||0)+1;
 chk('P1 '+tag+': host+destacamento válido sin errores de Detachment: '+JSON.stringify(rP.errors).slice(0,160),!hasDetErr(rP));
 chk('P2 '+tag+': el destacamento no cuenta al máximo de rango (host+det): '+JSON.stringify(rP.errors).slice(0,140),!rP.errors.some(e=>/Rango/.test(e)));
 // D1: quitar el anfitrión (solo el destacamento)
 {const r=valid(F,[...sk,i]);chk('D1 '+tag+': destacamento SIN anfitrión debe dar error Detachment',hasDetErr(r))}
 // D2: dos destacamentos, un anfitrión (el segundo se acepta solo si el unico->limit rango no salta; causa de interés = Detachment)
 {const r=valid(F,[...sk,hi,i,i]);chk('D2 '+tag+': 2 destacamentos con 1 anfitrión debe dar error Detachment',hasDetErr(r))}
 // X1/X2: rango del destacamento no cuenta al máximo
 const rk=u.rank;const mx=LIM[rk][1];const skc=sk.filter(id=>D.units[id].rank===rk).length;
 if(rk!=='Corps'&&rk!=='Commander'&&hr===rk&&skc===0){
   // llenar el rango con (mx-1) unidades distintas no-detachment + host + det: mx+1 unidades del rango pero válidas
   const fill=D.units.map((x,j)=>({x,j})).filter(y=>FA(y.x)===F&&y.x.rank===rk&&!(y.x.kw||[]).some(z=>/Detachment/.test(z))&&y.j!==hi&&!y.x.retired&&y.x.img).sort((a,b)=>a.x.points-b.x.points).slice(0,mx-1).map(y=>y.j);
   if(fill.length===mx-1){const ids=[...sk,...fill,hi,i];const r=valid(F,ids);const oe=r.errors.filter(e=>!/Detachment|debe equipar|Rango/.test(e));
     if(!oe.length){cnt.X1=(cnt.X1||0)+1;if(process.env.DBG)console.log('X1',tag,rk,mx,JSON.stringify(ids.map(q=>D.units[q].name+'|'+D.units[q].rank)));chk('X1 '+tag+': el destacamento no cuenta al máximo de '+rk+' ('+mx+'): '+JSON.stringify(r.errors).slice(0,120),!r.errors.some(e=>/Rango/.test(e)));
       const more=D.units.map((x,j)=>({x,j})).filter(y=>FA(y.x)===F&&y.x.rank===rk&&!(y.x.kw||[]).some(z=>/Detachment/.test(z))&&!fill.includes(y.j)&&y.j!==hi&&!y.x.retired&&y.x.img).sort((a,b)=>a.x.points-b.x.points)[0];
       if(more){cnt.X2=(cnt.X2||0)+1;const r2=valid(F,[...ids,more.j]);chk('X2 '+tag+': un '+rk+' más sobre el máximo con destacamento ('+(mx+1)+' no-det) debe ser error',!r2.ok&&r2.errors.some(e=>/Rango/.test(e)))}}}}}
chk('cobertura: '+(cnt.eval||0)+' destacamentos evaluados',(cnt.eval||0)>=4);
console.log('ORÁCULO 529 (Detachment: anfitrión, duplicados y exención de rango): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: Detachment con icono de facción (Imperial Probe Droid) no mutado; anfitrión por nombre aproximado (includes); K-2SO/Maul (anfitriones únicos); Mandalorian Warriors (Mercenary); interacción con Battle Forces (Blizzard sin Detachment en Probe Droid, Remnant sin destacamentos)');
