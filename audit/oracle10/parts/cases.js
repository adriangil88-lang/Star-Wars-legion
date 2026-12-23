// ===== K1 Critical X: convierte hasta X surges en crits (Convert Surges). Sin tabla de surge de la unidad =====
for(let n=1;n<=4;n++)for(let X=0;X<=4;X++){const kw=X?['Critical '+X]:[];const r=shoot({w:{dice:{red:n},kw},atk:Array(n).fill('surge')});if(!r||!r.sum){V('CRIT','sin resultado n='+n+' X='+X);continue}
 const c=Math.min(n,X);chk('CRIT','crits',r.sum.crits===c&&r.sum.hits===0)||0;if(!(r.sum.crits===c&&r.sum.hits===0))V('CRIT','n='+n+' X='+X+': esperado '+c+' crits, motor '+r.sum.crits+'/'+r.sum.hits)}
// Critical no convierte hits/blank; surge mezclados: 2 surge + hit + blank con Critical 1 => 1 crit 1 hit
{const r=shoot({w:{dice:{red:4},kw:['Critical 1']},atk:['surge','hit','blank','surge']});chk('CRIT',r.sum.crits===1&&r.sum.hits===1,'Critical 1 con surge,hit,blank,surge: '+r.sum.crits+'c/'+r.sum.hits+'h (esperado 1c/1h)')}
// Critical X en un arma de la reserva cuenta aunque el arma sea ligera (p.ej. dado negro)
{const r=shoot({w:{dice:{black:2},kw:['Critical 2']},atk:['surge','surge']});chk('CRIT',r.sum.crits===2,'Critical 2 dados negros: '+r.sum.crits)}

// ===== K2 Lethal X: gastar hasta X Aim al modificar => Pierce 1 por ficha; esas fichas no relanzan =====
for(const X of [1,2,3])for(const aim of [0,1,2,3])for(const bl of [0,1,2,3,4]){const n=4;const r=shoot({w:{dice:{red:n},kw:['Lethal '+X]},aim,spend:0,atk:Array(n).fill('hit'),dcol:'red',def:Array(n).fill('block').map((x,i)=>i<bl?'block':'blank')});
 const pc=Math.min(X,aim);const w=expectW(n,0,bl,pc);chk('LETHAL',wd(r)===w,'Lethal '+X+' aim '+aim+' blocks '+bl+': esperado '+w+' heridas (pierce '+pc+'), motor '+wd(r)+' (pierce '+(r.sum&&r.sum.pierce)+')');
 chk('LETHAL',r.atkU.tokens.aim===aim-pc||r.atkU.tokens.aim===aim-Math.min(pc,bl),'Lethal '+X+' aim '+aim+': quedan '+r.atkU.tokens.aim+' fichas de Aim')}
// Lethal vs Aim para relanzar: las fichas gastadas en Lethal NO relanzan. aim=2, Lethal 1: solo 1 ficha puede relanzar (2 dados)
{const r=shoot({w:{dice:{red:4},kw:['Lethal 1']},aim:2,spend:5,atk:['blank','blank','blank','blank','hit','hit','hit','hit'],dcol:'red',def:['blank','blank','blank','blank']});
 const ev=r.ev.filter(e=>e.t==='aim');chk('LETHAL',ev.length===1&&r.sum.hits===2,'Lethal 1 + Aim 2: relanza con '+ev.length+' ficha(s) y quedan '+r.sum.hits+' impactos (esperado 1 ficha, 2 impactos: 2 dados relanzados)')}
{const r=shoot({w:{dice:{red:4},kw:['Lethal 2']},aim:2,spend:5,atk:['blank','blank','blank','blank'],dcol:'red',def:['blank','blank','blank','blank']});
 chk('LETHAL',r.ev.filter(e=>e.t==='aim').length===0,'Lethal 2 con Aim 2: no debe quedar Aim para relanzar')}
// Sin Lethal las fichas de Aim no dan Pierce
{const r=shoot({w:{dice:{red:2},kw:[]},aim:2,spend:0,atk:['hit','hit'],dcol:'red',def:['block','block']});chk('LETHAL',r.sum.pierce===0&&wd(r)===0,'sin Lethal: pierce '+r.sum.pierce)}

// ===== K3 Long Shot: gastar 1 Aim antes de declarar => Range máximo +1 (solo 1 ficha); esa ficha no relanza =====
const gapR=(rng)=>rng*6+0.01; // centro-centro = gap + 2R
for(const lsKw of [true,false])for(const aim of [0,1,2])for(const ls of [true,false]){
 const dx=18+3.0+2*R_SMALL;// gap 21" (=Range 3.5): fuera de Range 3 (18"), dentro de Range 4 (24")
 const r=shoot({w:{dice:{red:2},kw:lsKw?['Long Shot']:[],rng:'1-3'},aim,spend:0,longShot:ls,dx,atk:['hit','hit']});
 const can=lsKw&&ls&&aim>=1;
 const shot=!!(r&&r.sum&&!r.err);
 chk('LONGSHOT',shot===can,'Long Shot arma='+lsKw+' pedido='+ls+' aim='+aim+' a 21": '+(can?'debía':'no debía')+' poder atacar, motor '+(shot?'ataca':(r&&r.err))+'');
 if(shot&&can)chk('LONGSHOT',r.atkU.tokens.aim===aim-1,'Long Shot gasta exactamente 1 Aim: quedan '+r.atkU.tokens.aim+' de '+aim)}
// A 25" ni con Long Shot (max Range 4=24")
{const r=shoot({w:{dice:{red:2},kw:['Long Shot'],rng:'1-3'},aim:3,spend:0,longShot:true,dx:24+1+2*R_SMALL,atk:['hit','hit']});chk('LONGSHOT',!(r&&r.sum&&!r.err),'Long Shot a 25" (Range 4.2) no debe poder atacar')}
// sin ficha usada en LongShot, Aim extra sigue relanzando: Aim 2 con Long Shot => 1 ficha de Aim disponible para relanzar
{const dx=21+2*R_SMALL;const r=shoot({w:{dice:{red:2},kw:['Long Shot'],rng:'1-3'},aim:2,spend:5,longShot:true,dx,atk:['blank','blank','hit','hit']});
 chk('LONGSHOT',r.sum&&r.ev.filter(e=>e.t==='aim').length===1&&r.sum.hits===2,'Long Shot + Aim 2: 1 ficha para Long Shot y 1 para relanzar; aim eventos '+(r.ev.filter(e=>e.t==='aim').length)+' impactos '+(r.sum&&r.sum.hits))}
// Long Shot solo con ficha gastada ANTES de declarar: sin la opción longShot el rango no aumenta aunque haya Aim
{const dx=21+2*R_SMALL;const r=shoot({w:{dice:{red:2},kw:['Long Shot'],rng:'1-3'},aim:2,spend:0,longShot:false,dx,atk:['hit','hit']});chk('LONGSHOT',!(r&&r.sum&&!r.err),'sin pedir Long Shot no se amplía el rango')}

// ===== K4 Overwhelm / Suppressive: Supresión del defensor =====
for(const kws of [[],['Suppressive'],['Overwhelm'],['Suppressive','Overwhelm']])for(const spendAim of [0,1])for(const hit of [true,false]){
 const atk=hit?(spendAim?['blank','hit']:['hit','hit']):['blank','blank'];
 const r=shoot({w:{dice:{red:2},kw:kws},aim:spendAim,spend:spendAim?1:0,atk:hit&&spendAim?['blank','blank','hit','hit']:atk});
 // Supresión: 1 por ataque a distancia contra Trooper si se tiró algún impacto/crit... (regla p.36); Suppressive +1; Overwhelm +1 si gastó Aim al relanzar
 const aimSp=r.ev.filter(e=>e.t==='aim').length>0;
 const rolledHit=hit;let exp=rolledHit?1:0;if(rolledHit||true){}
 // el reglamento: se asigna 1 token si el ataque a distancia (con al menos un dado tirado). Aquí: tomamos la base del motor sin los extras
 const base=shoot({w:{dice:{red:2},kw:[]},aim:spendAim,spend:spendAim?1:0,atk:hit&&spendAim?['blank','blank','hit','hit']:atk});
 const b0=sup(base);let e=b0;if(b0>0){if(kws.includes('Suppressive'))e++;if(kws.includes('Overwhelm')&&aimSp)e++}
 chk('SUPP',sup(r)===e,'kw '+kws.join('+')+' aim '+spendAim+' hit '+hit+': base '+b0+', esperado '+e+' (aimGastado '+aimSp+'), motor '+sup(r))}
// valor absoluto de la base: ataque a distancia a Trooper sin Cobertura con impactos => 1 Supresión
{const r=shoot({w:{dice:{red:2}},atk:['hit','hit']});chk('SUPP',sup(r)===1,'ataque a distancia base: Supresión '+sup(r)+' (esperado 1)');
 const r2=shoot({w:{dice:{red:2},kw:['Suppressive']},atk:['hit','hit']});chk('SUPP',sup(r2)===2,'Suppressive: Supresión '+sup(r2)+' (esperado 2)');
 const r3=shoot({w:{dice:{red:2},kw:['Overwhelm']},aim:1,spend:1,atk:['blank','hit','hit']});chk('SUPP',sup(r3)===2,'Overwhelm con Aim gastado: Supresión '+sup(r3)+' (esperado 2)');
 const r4=shoot({w:{dice:{red:2},kw:['Overwhelm']},aim:1,spend:0,atk:['hit','hit']});chk('SUPP',sup(r4)===1,'Overwhelm sin gastar Aim: Supresión '+sup(r4)+' (esperado 1)')}
