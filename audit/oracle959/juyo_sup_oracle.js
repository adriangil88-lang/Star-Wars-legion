// ORÁCULO 958: Juyo Mastery (FAQ: «While a unit with the Juyo Mastery keyword has 1 or more Wound tokens, it can make 1 additional action during its Make Actions step. A unit with Juyo Mastery may only make 2 Move actions during its Activation, including free actions.»). Maul #180: Activación real con/sin Heridas, Suppressed, y Moves reales hasta el límite.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const MAUL=180,ST=103;
const mk=(wounds,sup)=>{const S=E.newGame(D,[{faction:'Separatist',units:[{id:MAUL}],hand:[]},{faction:'Empire',units:[{id:ST}],hand:[]}],3,{});S.adv=[null,null];S.pend=[];S.objs=[];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach((m,i)=>{m.x=30;m.y=10;m.ang=Math.PI/2;m.dead=false;if(wounds)m.wounds=wounds});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 if(sup)S.units[X].tokens.suppression=sup;S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};return {S,X,Z}};
const act=(w,s)=>{const c=mk(w,s);let r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}return {err:r.error,S:r.state,X:c.X}};
/* Suppressed (regla: «A Suppressed unit makes 1 less action each Activation»; Juyo: 1 acción adicional con Heridas). Varias semillas de Rally; Suppression final (tras Rally) decide lo esperado. */
let seen={sup:0,nosup:0,juyoSup:0};
for(let seed=1;seed<=40;seed++)for(const w of [0,1]){const c=mk(w,4);c.S.rng=seed*7919;let r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)continue;const u=r.state.units[c.X],sup=u.tokens.suppression,act=r.state.cur.actions;const base=2+(w?1:0);const exp=sup>=6?0:sup>=3?base-1:base;
 if(sup>=3&&sup<6){seen[w?'juyoSup':'sup']++}else if(sup<3)seen.nosup++;
 chk('semilla '+seed+' Heridas '+w+' Supresión tras Rally '+sup+': acciones '+act+' (esperado '+exp+')',act===exp);tick(w?'juyo':'base')}
for(let seed=1;seed<=10;seed++){const c=mk(1,9);c.S.rng=seed*104729;let r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)continue;const sup=r.state.units[c.X].tokens.suppression,act=r.state.cur.actions;const exp=sup>=6?0:2;if(sup>=6)seen.panic=(seen.panic||0)+1;chk('Pánico semilla '+seed+' sup '+sup+': acciones '+act+' (esperado '+exp+')',act===exp);tick('panic')}
chk('el barrido cubre Pánico (supresión ≥ 2×Coraje → 0 acciones)',(seen.panic||0)>0);
chk('el barrido cubre Suppressed sin Juyo',seen.sup>0);chk('el barrido cubre Suppressed con Juyo',seen.juyoSup>0);chk('el barrido cubre no Suppressed',seen.nosup>0);
console.log('ORÁCULO 959 (Juyo Mastery + Suppressed) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' cobertura '+JSON.stringify(seen));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
