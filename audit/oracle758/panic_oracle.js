// ORÁCULO 758 (Pánico: fin de activación quita fichas = Coraje; Dauntless/Compel sólo Suprimida no Pánico, Trooper no Droide)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(id,sup,seed,mod)=>{const S=E.newGame(D,[{faction:'Empire',units:[{id,upgrades:[]},{id:83,upgrades:[]}],hand:[]},{faction:'Rebel',units:[{id:47,upgrades:[]},{id:15,upgrades:[]}],hand:[]}],seed,{});for(const k in S.units)S.units[k].deployed=true;
 S.phase='activation';S.lastPass=[false,false];S.passed=[false,false];S.turn=0;S.sub='choose';S.players.forEach(q=>q.pool=['Heavy','Heavy','Heavy']);for(const k in S.units)if(k!=='u1'&&!S.units[k].order)S.units[k].order={faceup:false,rank:D.units[S.units[k].def].rank};const U=S.units.u1;U.order={faceup:true,rank:D.units[id].rank};U.tokens.suppression=sup;if(mod)mod(S);return S};
const act=(S)=>{let r=E.apply(D,S,{t:'activate',p:0,uid:'u1'});let g=0;while(!r.error&&r.state.pend&&r.state.pend.length&&r.state.pend[0].eff==='inconsp'&&g++<3)r=E.apply(D,r.state,{t:'decide',p:r.state.pend[0].p,choice:r.state.pend[0].opts[0],uids:[]});return r};
const resolve=(S)=>{let s=S,g=0;while(s.pend&&s.pend.length&&g++<10){const p=s.pend[0];const r=E.apply(D,s,{t:'decide',p:p.p,choice:'skip',uids:[]});if(r.error)break;s=r.state}return s};
const endAct=(S)=>{let s=resolve(S);const r=E.apply(D,s,{t:'endActivation',p:0});return r};
// 1. Pánico: al terminar la activación se quitan fichas = Coraje (+cbonus), mínimo 0
for(const id of [60,47]){const cou=D.units[id].courage;
 for(let seed=1;seed<=60;seed++){const S0=mk(id,9,seed);const r=act(S0);if(r.error){tick('err');chk('activar '+id+': '+r.error,false);continue}
  const S=r.state;if(!S.cur||!S.cur.panicked)continue;const before=S.units.u1.tokens.suppression;
  tick('pan');chk(id+' en Pánico: 0 acciones',S.cur.actions===0);
  const e=endAct(S);if(e.error){tick('err');chk('fin activación '+id+': '+e.error,false);continue}
  const after=e.state.units.u1.tokens.suppression;
  tick('pan');chk(id+' Pánico: fichas '+before+' → '+after+' (esperado '+Math.max(0,before-cou)+')',after===Math.max(0,before-cou))}}
for(const [cb,sup] of [[1,12],[2,12],[1,8]]){const c=2+cb;for(let seed=1;seed<=20;seed++){const r=act(mk(60,sup,seed,S=>{S.units.u1.cbonus=cb}));if(r.error)continue;const S=r.state;if(!S.cur.panicked)continue;const before=S.units.u1.tokens.suppression;const e=endAct(S);if(e.error)continue;
  tick('pcb');chk('Pánico con cbonus '+cb+': fichas '+before+' → '+e.state.units.u1.tokens.suppression+' (esperado '+Math.max(0,before-c)+')',e.state.units.u1.tokens.suppression===Math.max(0,before-c))}}
// 2. Sin Pánico: el final de activación no quita fichas por Coraje
for(const sup of [0,1,2]){const r=act(mk(60,sup,3));if(r.error)continue;const S=r.state;if(S.cur.panicked)continue;const before=S.units.u1.tokens.suppression;const e=endAct(S);if(e.error)continue;
 tick('nop');chk('sin Pánico (sup '+before+') no se quitan fichas al terminar ('+e.state.units.u1.tokens.suppression+')',e.state.units.u1.tokens.suppression===before)}
// 3. Dauntless: oferta sólo si Suprimida, no Pánico, Trooper no Droide
const hasD=(S)=>!!(S.pend||[]).find(p=>p.eff==='dauntless');
for(const id of [31,62,102]){const cou=D.units[id].courage;
 for(const sup of [0,cou,2*cou-1,2*cou]){let any=false,all=true;for(let seed=1;seed<=25;seed++){const r=act(mk(id,sup,seed));if(r.error)continue;const S=r.state;const s=S.units.u1.tokens.suppression;const want=s>=cou&&s<2*cou;any=any||hasD(S);const got=hasD(S);tick('dau');chk('Dauntless '+id+' sup tras Rally '+s+': oferta '+want+' (da '+got+')',got===want)}}}
// 4. Dauntless usado: +1 Supresión y Move gratuito (pend place), sin gastar acción
{let n=0;for(let seed=1;seed<=40&&n<5;seed++){const r=act(mk(31,2,seed));if(r.error||!hasD(r.state))continue;const S=r.state;const s0=S.units.u1.tokens.suppression,a0=S.cur.actions;const d=E.apply(D,S,{t:'decide',p:0,choice:'use',uids:[]});if(d.error)continue;n++;
  tick('dau2');chk('Dauntless usar: +1 Supresión ('+s0+'→'+d.state.units.u1.tokens.suppression+')',d.state.units.u1.tokens.suppression===s0+1);
  tick('dau2');chk('Dauntless usar: Move gratuito pendiente y acciones intactas',(d.state.pend||[]).some(p=>p.eff==='cmdMove')&&d.state.cur.actions===a0)}
 tick('dau2');chk('se ejercitó Dauntless usado',n>0)}
// 5. Dauntless no aplica en Droide ni en Vehículo
for(const id of [93,83]){for(let seed=1;seed<=10;seed++){const r=act(mk(id,3,seed));if(r.error)continue;tick('dau3');chk('unidad '+id+' sin Dauntless: sin oferta',!hasD(r.state))}}
// 6. Frontline Commander (mejora 307) en aliado a ≤6 in da Dauntless a un Trooper no Droide Suprimido, no a Droides
{const near=(S)=>{S.units.u1.minis.forEach((m,i)=>{m.x=20+i*0.5;m.y=18;m.ang=0});S.units.u2.minis.forEach((m,i)=>{m.x=24+i*1.5;m.y=18;m.ang=0});S.units.u2.upgrades=[307]};
 for(const [id,want] of [[60,true],[93,false]]){let seen=0;for(let seed=1;seed<=25;seed++){const r=act(mk(id,2,seed,near));if(r.error)continue;const S=r.state;const s=S.units.u1.tokens.suppression;const cou=D.units[id].courage;if(!(s>=cou&&s<2*cou))continue;seen++;tick('fc');chk('Frontline Commander: '+id+' sup '+s+' oferta '+want+' (da '+hasD(S)+')',hasD(S)===want)}
  tick('fc');chk('Frontline Commander '+id+': hubo casos',seen>0)}}
{const far=(S)=>{S.units.u1.minis.forEach((m,i)=>{m.x=20+i*0.5;m.y=18;m.ang=0});S.units.u2.minis.forEach((m,i)=>{m.x=34+i*1.5;m.y=18;m.ang=0});S.units.u2.upgrades=[307]};let seen=0;
 for(let seed=1;seed<=25;seed++){const r=act(mk(60,2,seed,far));if(r.error)continue;const S=r.state;const s=S.units.u1.tokens.suppression;if(!(s>=2&&s<4))continue;seen++;tick('fc');chk('Frontline Commander a >8 in: sin Dauntless (da '+hasD(S)+')',!hasD(S))}tick('fc');chk('casos lejanos',seen>0)}
for(const k of ['pan','pcb','nop','dau','dau2','dau3','fc'])chk('cobertura '+k,(cnt[k]||0)>0);
console.log('ORÁCULO 758 (Pánico/Dauntless): '+nchk+' comprobaciones '+JSON.stringify(cnt));
console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
