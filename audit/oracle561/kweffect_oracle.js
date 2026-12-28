// ORÁCULO 561: efecto NUMÉRICO en el ataque de las palabras clave que dan mejoras añadidas tras buildPool: Enhanced Combat Subroutines (Super Tactical Command Droid, Lethal 1: gasta 1 Aim y suma Pierce 1) e IG-100 MagnaGuard Pilot (TSMEU-6 Wheel Bikes, armas a distancia ganan Scatter: evento scatterOk contra Trooper pequeño con >1 minis). Con control negativo sin la mejora, con/sin Aim, y mejora ausente tras 'destruida' (upx D). High-Speed Tracking / Master Duelist / Guardian no comprobables aquí (no hay Flying Vehicle en data; melee requiere trabazón): UNVERIFIED.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const up=n=>D.upgrades.findIndex(u=>u.name===n);const clone=S=>JSON.parse(JSON.stringify(S));const seq=(v,r)=>{let i=0;return()=>i<v.length?v[i++]:r};
function run(ai,upN,aim,di,dead){const S=E.newGame(D,[{faction:'Empire',units:[{id:ai}],hand:[]},{faction:'Rebel',units:[{id:di}],hand:[]}],777);const[a,b]=Object.keys(S.units);S.units[a].deployed=S.units[b].deployed=true;S.terrain=[];S.units[a].minis.forEach((m,i)=>{m.x=10;m.y=6+i*1.2});S.units[b].minis.forEach((m,i)=>{m.x=18;m.y=7+i*1.5});
 if(upN){S.units[a].upgrades=[up(upN)];if(dead)S.units[a].upx={[upN]:'D'}}S.units[a].tokens.aim=aim;S.round=1;S.cur={uid:a,actions:2,done:[]};
 const po=At.poolOptions(D,S,a,b);const el=po.eligible.filter(e=>e.weapons.length);const ch=el.map(e=>({mini:e.mini,weapon:e.weapons[0]}));
 try{const r=At.resolve(D,clone(S),seq([],0),a,b,ch,{noAsk:true,autoWound:true});return{ev:r.events,err:r.error,po}}catch(e){return{err:String(e)}}}
const f=(n,k)=>D.units.findIndex(u=>u.name===n&&u.img&&!u.dup_of&&(k===undefined||u.type));
const ECS=170,TS=166,RT=f('Rebel Troopers');
for(const [aim,has,dead] of [[1,true,false],[0,true,false],[1,false,false],[1,true,true]]){const x=run(ECS,has?'Enhanced Combat Subroutines':null,aim,RT,dead);tick('L');
 if(x.err&&!x.ev){chk('ECS aim='+aim+' has='+has+' dead='+dead+': sin error ('+x.err+')',false);continue}
 const l=x.ev.filter(e=>e.t==='lethal');const exp=has&&!dead&&aim>0?1:0;chk('ECS aim='+aim+' mejora='+has+' destruida='+dead+': eventos lethal='+exp+' (hay '+l.length+')',l.length===exp&&(exp?l[0].n===1:true))}
{const x=run(ECS,'Enhanced Combat Subroutines',2,RT);tick('L');const l=x.ev.filter(e=>e.t==='lethal');chk('ECS con 2 Aim solo gasta 1 (Lethal 1)',l.length===1&&l[0].n===1)}
for(const [has,dead] of [[true,false],[false,false],[true,true]]){const x=run(TS,has?'IG-100 MagnaGuard Pilot':null,0,RT,dead);tick('S');if(!x.ev){chk('IG-100 sin error ('+x.err+')',false);continue}
 const sc=x.ev.filter(e=>e.t==='scatterOk');const exp=has&&!dead&&D.units[RT].size==='small'&&/Trooper$/.test(D.units[RT].type.trim())?1:0;chk('IG-100 mejora='+has+' destruida='+dead+': scatterOk='+exp+' (hay '+sc.length+')',sc.length===exp)}
{const x=run(TS,'IG-100 MagnaGuard Pilot',0,f('X-34 Landspeeder'));tick('S');chk('IG-100 contra Vehículo: sin scatterOk',x.ev&&x.ev.filter(e=>e.t==='scatterOk').length===0)}
for(const k of ['L','S'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=(k==='L'?5:3));
console.log('ORÁCULO 561 (efecto numérico Enhanced Combat Subroutines Lethal 1 e IG-100 MagnaGuard Pilot Scatter): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,12).forEach(x=>console.log('  '+x.slice(0,260)));
console.log('UNVERIFIED: High-Speed Tracking (no hay unidad Flying Vehicle en data), Master Duelist/Jedi Guardian (melee), Complete the Mission, Reluctant Hero; Scatter más allá del evento scatterOk (la dispersión la decide el flujo de juego)');
