// ORÁCULO 958: Juyo Mastery (FAQ: «While a unit with the Juyo Mastery keyword has 1 or more Wound tokens, it can make 1 additional action during its Make Actions step. A unit with Juyo Mastery may only make 2 Move actions during its Activation, including free actions.»). Maul #180: Activación real con/sin Heridas, Suppressed, y Moves reales hasta el límite.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CardFx=require(J+'cardfx.js'),Geo=require(J+'geometry.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const mk=(id,sup,fac)=>{const S=E.newGame(D,[{faction:fac,units:[{id}],hand:[]},{faction:'Empire',units:[{id:103}],hand:[]}],3,{});S.adv=[null,null];S.pend=[];S.objs=[];for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0];S.units[X].minis.forEach(m=>{m.x=30;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=60+i*1.2;m.y=80;m.ang=-Math.PI/2;m.dead=false});
 S.units[X].tokens.suppression=sup;S.phase='activation';S.sub='choose';S.turn=0;S.lastPass=[false,false];S.units[X].order={rank:'Corps',faceup:true};return {S,X}};
/* Droid Trooper (regla): «Droid Troopers do not make 1 less action due to being Suppressed»; el Pánico (≥2×Coraje) sí les afecta. Control: Trooper no Droid pierde 1 acción. */
const run=(id,fac,sup0,seed)=>{const c=mk(id,sup0,fac);c.S.rng=seed*7727;let r=E.apply(D,c.S,{t:'activate',p:0,uid:c.X});let g=0;while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<20){const pd=r.state.pend[0];r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:pd.opts[0]})}
 if(r.error)return null;return {sup:r.state.units[c.X].tokens.suppression,act:r.state.cur.actions}};
const cour={10:2,93:1,159:2,103:1};const seen={};
for(const [id,fac,droid] of [[10,'Rebel',1],[93,'Empire',1],[159,'Separatist',1],[103,'Empire',0]])for(let seed=1;seed<=25;seed++)for(const s0 of [3,5,9]){const o=run(id,fac,s0,seed);if(!o)continue;
 const c=cour[id];const exp=o.sup>=2*c?0:(o.sup>=c&&!droid)?1:2;const k=(droid?'droid':'trooper')+(o.sup>=2*c?'P':o.sup>=c?'S':'N');seen[k]=(seen[k]||0)+1;
 chk('#'+id+' semilla '+seed+' sup '+o.sup+': acciones '+o.act+' (esperado '+exp+')',o.act===exp);tick(droid?'droid':'trooper')}
for(const k of ['droidS','droidP','trooperS','trooperP'])chk('cobertura '+k,(seen[k]||0)>0);
console.log('ORÁCULO 961 (Droid Trooper Suppressed/Pánico) : '+nchk+' comprobaciones '+JSON.stringify(cnt)+' '+JSON.stringify(seen));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,12).join('\n'):'SIN VIOLACIONES');
