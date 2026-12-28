// ORÁCULO 552: palabras clave que conceden las Condecoraciones/Altas Condecoraciones/Rasgos de arco de Tours of Duty (data.tours.commendations/high_commendations/arc_effects): el texto se interpreta AQUÍ («Gana X y Y.» / «This unit gains X.») y se compara con armyEntries → newGame → Attack.ukw para una unidad elegible de cada tipo; además cada palabra clave concedida debe tener lógica en el motor (literal en js de juego) y las condecoraciones sin palabra clave no deben añadir ninguna.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs');
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),T=require(J+'tours.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const game=['tfx','state','attack','cardfx','cardcmd','mission'].map(f=>fs.readFileSync(J+f+'.js','utf8')).join('\n');
const Rg0=T.newRegister('t','EMPIRE');Rg0.cp=99999;
const mk=(uid)=>{const Rg=JSON.parse(JSON.stringify(Rg0));const c=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Corps'&&!u.retired&&u.img);const d=T.addUnit(D,Rg,c,'',{}).dossier;d.unit=uid;d.comm=[];d.setbacks=[];return{Rg,d}};
const ent=(uid,comm,opt)=>{const{Rg,d}=mk(uid);d.comm=comm.slice();if(opt)d.opt=opt;return T.armyEntries(D,Rg,[d.id])[0]};
const ukwIn=(uid,e)=>{const rebel=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);const S=E.newGame(D,[{faction:'Empire',units:[Object.assign({},e,{id:uid})],hand:[]},{faction:'Rebel',units:[{id:rebel}],hand:[]}],1);const id=Object.keys(S.units).find(k=>S.units[k].def===uid);return At.ukw(D,S.units[id])};
const norm=s=>s.replace(/\s+/g,' ').trim();
// unidades de prueba: Trooper Corps, Commander, Operative, Vehicle, Special Forces
const pick=f=>D.units.findIndex((u,i)=>!u.retired&&!u.old&&u.dup_of==null&&u.img&&u.faction==='EMPIRE'&&f(u));
const UN={trooper:pick(u=>u.rank==='Corps'&&/Trooper$/.test((u.type||'').trim())&&!(u.kw||[]).some(k=>/Independent|Scout|Inspire|Precise|Tactical|Unhindered|Reliable|Ruthless|Cunning|Recharge|Shielded|Demoralize|Prepared|Nimble|Outmaneuver|Bounty|Arsenal|One Step/.test(k))),
 commander:pick(u=>u.rank==='Commander'&&!(u.kw||[]).some(k=>/Cunning|Scout|Inspire|Precise|Ruthless|Reliable/.test(k))),operative:pick(u=>u.rank==='Operative'&&!(u.kw||[]).some(k=>/Cunning|Scout|Precise|Ruthless|Reliable|Inspire/.test(k))),
 vehicle:pick(u=>/Vehicle$/.test((u.type||'').trim())&&u.rank!=='Commander'&&!(u.kw||[]).some(k=>/Arsenal|Reliable|Scout|Ruthless|Precise|Inspire/.test(k))),sf:pick(u=>u.rank==='Special Forces'&&!(u.kw||[]).some(k=>/Bounty|Scout|Precise|Reliable|Ruthless|Inspire/.test(k)))};
for(const k in UN)chk('unidad de prueba '+k+' existe',UN[k]>=0);
const base={};for(const k in UN)if(UN[k]>=0)base[k]=ukwIn(UN[k],ent(UN[k],[]));
const has=(arr,kw)=>arr.some(x=>String(x).toLowerCase()===kw.toLowerCase());
// 1) Condecoraciones y Altas con «Gana X [y Y].»
const grants=[];for(const c of [...D.tours.commendations,...D.tours.high_commendations]){const m=/^Gana ([^.]+)\./.exec(c.effect);if(!m||/ranura|Independent/i.test(m[1]))continue;grants.push([c.name,m[1].split(/ y /).map(norm)])}
for(const [nm,kws] of grants){tick('G');for(const k in UN){if(UN[k]<0)continue;const e=ent(UN[k],[nm]);const got=e.tours.kw;
  for(const kw of kws){chk(nm+' ['+k+'] armyEntries concede «'+kw+'»; kw='+JSON.stringify(got),has(got,kw));tick('K')}
  chk(nm+' ['+k+'] armyEntries no concede más de '+kws.length+' palabras clave; kw='+JSON.stringify(got),got.length===kws.length);
  const uk=ukwIn(UN[k],e);for(const kw of kws){if(has(base[k],kw))continue;chk(nm+' ['+k+'] en partida ukw incluye «'+kw+'»',has(uk,kw))}tick('U')}
 for(const kw of kws)chk(nm+': «'+kw+'» tiene lógica en el motor',game.includes(kw.replace(/ \d+$/,'')))}
// 2) Condecoraciones/Altas sin palabra clave: no añaden ninguna
const nogr=[...D.tours.commendations,...D.tours.high_commendations].filter(c=>!/^Gana /.test(c.effect)||/ranura/i.test(c.effect));
for(const c of nogr){if(c.name==='Flexible Response')continue;tick('N');const e=ent(UN.trooper,[c.name]);chk(c.name+' sin «Gana»: armyEntries.kw vacío; kw='+JSON.stringify(e.tours.kw),e.tours.kw.length===0)}
// 3) Rasgos de arco «This unit gains X.» (arc_effects) vía comm
const AE=D.tours.arc_effects;for(const nm of Object.keys(AE)){const m=/^(?:\([^)]*\) )?This unit gains ([A-Z][A-Za-z' ]+(?: \d+)?)\.$/.exec(AE[nm]);if(!m||/^Wound /.test(m[1]))continue;const kw=m[1];tick('A');const e=ent(UN.trooper,[nm]);chk('arc '+nm+' concede «'+kw+'»; kw='+JSON.stringify(e.tours.kw),has(e.tours.kw,kw)&&e.tours.kw.length===1);chk('arc '+nm+': «'+kw+'» con lógica en el motor',game.includes(kw.replace(/ \d+$/,'')))}
// 4) Rapid Response: Commander/Operative Cunning, resto Scout 1
{const t='Rapid Response';const r=AE[t];chk('Rapid Response texto',/Cunning/.test(r)&&/Scout 1/.test(r));for(const k of ['commander','operative']){if(UN[k]<0)continue;tick('A');chk('Rapid Response '+k+' → Cunning',has(ent(UN[k],[t]).tours.kw,'Cunning'))}for(const k of ['trooper','vehicle','sf']){if(UN[k]<0)continue;tick('A');const kw=ent(UN[k],[t]).tours.kw;chk('Rapid Response '+k+' → Scout 1',has(kw,'Scout 1')&&kw.length===1)}}
// 5) Self-Sufficient / Go Where the Money Is
{const withInd=pick(u=>(u.kw||[]).some(k=>/^Independent: /.test(k)));const noInd=UN.trooper;
 const e1=ent(noInd,['Self-Sufficient'],{'Self-Sufficient':'Dodge'});tick('S');chk('Self-Sufficient sin Independent: concede «Independent: Dodge 1»',has(e1.tours.kw,'Independent: Dodge 1'));
 const e0=ent(noInd,['Self-Sufficient']);chk('Self-Sufficient por defecto Aim',has(e0.tours.kw,'Independent: Aim 1'));
 if(withInd>=0){const orig=D.units[withInd].kw.find(k=>/^Independent: /.test(k));const e=ent(withInd,['Self-Sufficient']);tick('S');const up=orig.replace(/\d+/g,m=>String(+m+1));chk('Self-Sufficient con Independent: «'+orig+'» → «'+up+'»',e.tours.kwSwap.length===1&&e.tours.kwSwap[0][0]===orig&&e.tours.kwSwap[0][1]===up&&e.tours.kw.length===0);const uk=ukwIn(withInd,e);chk('Self-Sufficient en partida: ukw tiene «'+up+'» y no «'+orig+'»',has(uk,up)&&!has(uk,orig))}
 for(const o of ['Agile','Tactical']){const e=ent(noInd,['Go Where the Money Is'],{'Go Where the Money Is':o});tick('S');chk('Go Where the Money Is '+o,has(e.tours.kw,'Eyes on the Prize: '+o+' 1')&&e.tours.kw.length===1)}}
for(const k of ['G','K','U','N','A','S'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=(k==='N'?8:3));
console.log('ORÁCULO 552 (Tours of Duty: palabras clave concedidas por Condecoraciones/Altas/Rasgos de arco, armyEntries → partida): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: efecto de combate de cada palabra clave concedida (lo cubren sus oráculos propios); Flexible Response X (oráculo 542); Rasgos de arco con texto distinto de «This unit gains»; unidades con palabra clave ya presente (no se acumula)');
