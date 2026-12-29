// ORÁCULO 760 (Compel: oferta y efecto; Rango/Tipo, Range 2 desde aliado con Compel, Suprimida no Pánico, no Dauntless, no Droide)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
// u1 = unidad que se activa (Empire), u2 = fuente Compel, u3/u4 rival
const mk=(id,src,sup,seed,dist,o)=>{o=o||{};const S=E.newGame(D,[{faction:'Empire',units:[{id,upgrades:[]},{id:src,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],seed,{});for(const k in S.units)S.units[k].deployed=true;
 S.units.u1.minis.forEach((m,i)=>{m.x=20+i*0.5;m.y=18;m.ang=0});S.units.u2.minis.forEach((m,i)=>{m.x=20+dist+i*1.5;m.y=18;m.ang=0});S.units.u3.minis.forEach((m,i)=>{m.x=60+i*1.5;m.y=30;m.ang=0});S.units.u4.minis.forEach(m=>{m.x=65;m.y=5;m.ang=0});
 S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy','Heavy']);for(const k in S.units)if(k!=='u1'&&!S.units[k].order)S.units[k].order={faceup:false,rank:D.units[S.units[k].def].rank};
 S.units.u1.order={faceup:true,rank:D.units[id].rank};S.units.u1.tokens.suppression=sup;if(o.mod)o.mod(S);return S};
const act=S=>{let r=E.apply(D,S,{t:'activate',p:0,uid:'u1'});let g=0;while(!r.error&&r.state.pend&&r.state.pend.length&&r.state.pend[0].eff==='inconsp'&&g++<3)r=E.apply(D,r.state,{t:'decide',p:r.state.pend[0].p,choice:r.state.pend[0].opts[0],uids:[]});return r};
const hasC=S=>!!(S.pend||[]).find(p=>p.eff==='compel');
const eff=(S)=>{const s=S.units.u1.tokens.suppression,cou=D.units[S.units.u1.def].courage;const u2=S.units.u2,dd=u2.minis[0].x-S.units.u1.minis[0].x;const pc=(D.units[u2.def].rank==='Commander'&&dd<=12)?Math.max(cou,D.units[u2.def].courage):cou;return {s,cou,sd:s>=cou,pan:s>=2*pc}};
// 1. Krennic (Compel sin Rango/Tipo, id 82): cualquier Trooper no Droide aliado Suprimido (no Pánico) a ≤ 12 in
for(const id of [60,103]){for(const sup of [0,1,2,3,4]){for(let seed=1;seed<=12;seed++){const r=act(mk(id,82,sup,seed,6));if(r.error)continue;const S=r.state;if(!S.cur)continue;const e=eff(S);const want=e.sd&&!e.pan;tick('cmp');chk('Compel (Krennic) sobre '+id+' sup '+e.s+': oferta '+want+' (da '+hasC(S)+')',hasC(S)===want)}}}
// 2. Distancia: Range 2 = 12 in desde alguna mini aliada con Compel
for(const [d,want] of [[6,true],[12,true],[20,false],[40,false]]){let seen=0;for(let seed=1;seed<=25;seed++){const r=act(mk(60,82,3,seed,d));if(r.error||!r.state.cur)continue;const e=eff(r.state);if(!(e.sd&&!e.pan))continue;seen++;tick('cmpd');chk('Compel a '+d+' in: oferta '+want+' (da '+hasC(r.state)+')',hasC(r.state)===want)}tick('cmpd');chk('casos a '+d+' in',seen>0)}
// 3. Rango/Tipo: Vader (74) Compel: Corps Trooper → Corps sí, Special Forces no
for(const [id,want,nm] of [[103,true,'Corps'],[60,false,'Special Forces']]){let seen=0;for(let seed=1;seed<=30;seed++){const r=act(mk(id,74,id===103?1:3,seed,6));if(r.error||!r.state.cur)continue;const e=eff(r.state);if(!(e.sd&&!e.pan))continue;seen++;tick('cmpr');chk('Compel: Corps Trooper (Vader) sobre '+nm+': oferta '+want+' (da '+hasC(r.state)+')',hasC(r.state)===want)}tick('cmpr');chk('casos '+nm,seen>0)}
// 4. No se ofrece a un Droide Trooper ni con Dauntless (102 Black Sun Enforcers)
for(const [id,nm] of [[93,'Droide'],[102,'Dauntless']]){let seen=0;for(let seed=1;seed<=25;seed++){const r=act(mk(id,82,2,seed,6));if(r.error||!r.state.cur)continue;seen++;tick('cmpn');chk('Compel no se ofrece a '+nm,!hasC(r.state))}tick('cmpn');chk('casos '+nm,seen>0)}
// 5. La propia unidad con Compel no se la ofrece a sí misma (Krennic u1 con otro Krennic lejos)
{let seen=0;for(let seed=1;seed<=20;seed++){const r=act(mk(82,60,3,seed,40));if(r.error||!r.state.cur)continue;const e=eff(r.state);if(!(e.sd&&!e.pan))continue;seen++;tick('cmps');chk('Krennic Suprimido sin otra fuente Compel cerca: sin oferta',!hasC(r.state))}tick('cmps');chk('casos autoCompel',seen>0)}
// 6. Efecto: +1 Supresión y Move gratuito sin gastar acción
{let n=0;for(let seed=1;seed<=40&&n<4;seed++){const r=act(mk(60,82,3,seed,6));if(r.error||!r.state.cur||!hasC(r.state))continue;const S=r.state,s0=S.units.u1.tokens.suppression,a0=S.cur.actions;const d=E.apply(D,S,{t:'decide',p:0,choice:'use',uids:[]});if(d.error)continue;n++;
  tick('cmpe');chk('Compel usado: +1 Supresión ('+s0+'→'+d.state.units.u1.tokens.suppression+')',d.state.units.u1.tokens.suppression===s0+1);
  tick('cmpe');chk('Compel usado: Move gratuito pendiente y acciones intactas',(d.state.pend||[]).some(p=>p.eff==='cmdMove')&&d.state.cur.actions===a0)}
 tick('cmpe');chk('casos de uso',n>0)}
for(const k of ['cmp','cmpd','cmpr','cmpn','cmps','cmpe'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 760 (Compel): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
