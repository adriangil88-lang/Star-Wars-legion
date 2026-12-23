const mel=(o)=>shoot(Object.assign({w:Object.assign({rng:'melee',dice:{red:3},kw:[]},o.w||{}),dx:2*R_SMALL,choices:[{mini:0,weapon:1}]},Object.assign({},o,{w:undefined})).constructor===Object?Object.assign({},o,{w:Object.assign({rng:'melee',dice:{red:3},kw:[]},o.w||{}),dx:o.dx===undefined?2*R_SMALL:o.dx,choices:o.choices||[{mini:0,weapon:1}]}):o);
const melS=(o)=>shoot(Object.assign({},o,{w:Object.assign({rng:'melee',dice:{red:3},kw:[]},o.w||{}),dx:o.dx===undefined?2*R_SMALL:o.dx,choices:o.choices||[{mini:0,weapon:1}]}));
const rng=(o)=>shoot(Object.assign({dx:6+2*R_SMALL},o,{w:Object.assign({dice:{red:3},kw:[]},o.w||{})}));
const deadA=r=>r.atkU.minis.reduce((t,m)=>t+(m.dead?(D.units[r.atkU.def].wounds||1):(m.wounds||0)),0);
const byEff=(map)=>q=>{const f=map[q.eff]||map[(q.data&&q.data.txt||'').split(':')[0]];if(f!==undefined)return typeof f==='function'?f(q):f;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
const txtPick=(re,val)=>q=>{if(re.test((q.data&&q.data.txt)||''))return typeof val==='function'?val(q):val;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
// ===== M1 Djem So Mastery: defiende contra Melee => el atacante sufre 1 Herida si la tirada de ataque contiene 1+ Blank (no 1 por blank) =====
for(const djem of [true,false])for(const kind of ['melee','ranged'])for(const atk of [['hit','hit','hit'],['hit','hit','blank'],['blank','blank','blank'],['crit','surge','blank'],['surge','hit','hit']]){
 const o={atk,keep:true,dcol:'white',dkw:djem?['Djem So Mastery']:[]};const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('DJEMSO','sin resultado');continue}
 const bl=atk.includes('blank')||atk.includes('surge');const want=(djem&&kind==='melee'&&bl)?1:0;chk('DJEMSO',deadA(r)===want,'Djem So='+djem+' '+kind+' dados '+atk.join(',')+': heridas al atacante '+deadA(r)+' (esperado '+want+')')}
// ===== M2 Makashi Mastery: Melee, reduce Pierce en 1 y el defensor no puede usar Immune: Melee Pierce / Immune: Pierce / Impervious =====
for(const P of [1,2,3])for(const dk of [[],['Immune: Pierce'],['Impervious'],['Immune: Melee Pierce']])for(const mak of [true,false])for(const kind of ['melee','ranged']){
 const bl=4;const o={w:{dice:{red:4},kw:['Pierce '+P]},aover:{kw:mak?['Makashi Mastery']:[]},atk:Array(4).fill('hit'),dcol:'red',def:Array(bl).fill('block'),dkw:dk,pick:txtPick(/Makashi/,'yes')};
 const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('MAKASHI','sin resultado');continue}
 const imm=dk.includes('Immune: Pierce')||(kind==='melee'&&dk.includes('Immune: Melee Pierce')),imp=dk.includes('Impervious');
 let pc=P;if(mak&&kind==='melee'){pc=P-1}else{if(imm)pc=0;else if(imp)pc=Math.max(0,P-1)}
 chk('MAKASHI',r.sum.pierce===pc,'Pierce '+P+' defensor '+(dk.join('+')||'-')+' Makashi='+mak+' '+kind+': Pierce efectivo '+r.sum.pierce+' (esperado '+pc+')');chk('MAKASHI',wd(r)===Math.min(4,pc),'heridas '+wd(r)+' (esperado '+Math.min(4,pc)+')')}
// Makashi: el atacante puede NO usarla (decisión suya)
{const r=melS({w:{dice:{red:4},kw:['Pierce 2']},aover:{kw:['Makashi Mastery']},atk:Array(4).fill('hit'),dcol:'red',def:Array(4).fill('block'),dkw:['Immune: Pierce'],pick:txtPick(/Makashi/,'no')});chk('MAKASHI',r.sum.pierce===0,'Makashi rechazada: Immune: Pierce sigue activa ('+r.sum.pierce+')')}
// ===== M3 Shien Mastery =====
for(const shien of [true,false])for(const wounded of [true,false]){const r=rng({atk:['hit','hit'],w:{dice:{red:2}},dcol:'red',def:wounded?['blank','blank']:['block','block'],dkw:shien?['Shien Mastery']:[]});
 const want=(shien&&!wounded)?0:1;chk('SHIEN',sup(r)===want,'Shien='+shien+' '+(wounded?'con':'sin')+' heridas: Supresión '+sup(r)+' (esperado '+want+')')}
for(const shien of [true,false])for(const sg of [0,1,2,3]){const r=rng({keep:true,atk:['hit','hit','hit'],dcol:'red',def:Array(3).fill('x').map((_,i)=>i<sg?'surge':'blank'),dkw:shien?['Deflect','Shien Mastery']:['Deflect']});
 // Deflect: el atacante sufre 1 Herida si se tiró 1+ surge; Shien: 1 por cada surge (en lugar de cualquier otra)
 const want=sg===0?0:(shien?sg:1);chk('SHIEN',deadA(r)===want,'Deflect'+(shien?'+Shien':'')+' con '+sg+' surges: heridas al atacante '+deadA(r)+' (esperado '+want+')')}
// ===== M4 Jar'Kai Mastery: gasta Dodge; por ficha Blank→Hit o Hit→Crit (un dado puede elegirse más de una vez), solo Melee =====
function jk(atk,d,seq,kind){let i=0;const o={atk,aover:{kw:["Jar'Kai Mastery"]},pre:(T,X)=>{T.units[X].tokens.dodge=d},dcol:'red',w:{dice:{red:atk.length}},pick:q=>{if(/Jar'Kai.*cuántas/.test((q.data&&q.data.txt)||''))return String(d);if(/Jar'Kai/.test((q.data&&q.data.txt)||''))return seq[i++]||q.opts[0];return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])}};return kind==='melee'?melS(o):rng(o)}
for(const atk of [['blank','hit','blank'],['blank','blank','blank'],['hit','hit','hit'],['blank','crit','hit']])for(const d of [0,1,2,3])for(const seq of [['bh','bh','bh'],['hc','hc','hc'],['bh','hc','bh'],['hc','bh','hc']]){
 const r=jk(atk,d,seq,'melee');if(!r||!r.sum){V('JARKAI','sin resultado');continue}
 let faces=atk.slice(),left=d,k=0;while(left>0){let ch=seq[k]||null;const hasB=faces.includes('blank'),hasH=faces.includes('hit');let opts=[];if(hasB)opts.push('bh');if(hasH)opts.push('hc');if(!opts.length)break;if(opts.length===1)ch=opts[0];else{ch=seq[k];k++}
  if(ch==='bh')faces[faces.indexOf('blank')]='hit';else faces[faces.indexOf('hit')]='crit';left--}
 const h=faces.filter(x=>x==='hit').length,c=faces.filter(x=>x==='crit').length;
 chk('JARKAI',r.sum.hits===h&&r.sum.crits===c,"Jar'Kai dados "+atk.join(',')+' Dodge '+d+' elección '+seq.join('/')+': esperado '+h+'h/'+c+'c, motor '+r.sum.hits+'h/'+r.sum.crits+'c');
 chk('JARKAI',r.atkU.tokens.dodge===d-(d-left),"Jar'Kai: fichas de Dodge restantes "+r.atkU.tokens.dodge+' (esperado '+(d-(d-left))+')')}
{const r=jk(['blank','hit','blank'],2,['bh','bh'],'ranged');chk('JARKAI',r&&r.sum&&r.sum.hits===1&&r.atkU.tokens.dodge===2,"Jar'Kai solo en ataques Melee")}
