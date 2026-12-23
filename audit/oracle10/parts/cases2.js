// ===== K5 Fixed: Front/Sides/Rear — el defensor debe tener una peana PARCIALMENTE dentro del arco (p.50) =====
// arcos (Front ±45° del frente; Sides 45-135°; Rear >135°); círculo de radio R: dentro si la distancia angular de su centro al arco <= asin(R/d)
const RB=R_SMALL;const angD=(a,b)=>{let d=((a-b)%360+540)%360-180;return Math.abs(d)};
const arcDist=(kind,phi)=>{const a=angD(phi,0);return kind==='Front'?Math.max(0,a-45):kind==='Sides'?(a<45?45-a:a>135?a-135:0):Math.max(0,135-a)};
let fixedN=0;
for(const kind of ['Front','Sides','Rear'])for(const face of [0,90,180,-90,37])for(const th of [-170,-135,-100,-90,-60,-47,-45,-44,-43,-20,0,20,43,44,45,46,47,60,90,100,135,170]){
 const d=9,att=(face)*Math.PI/180,rel=th;// th = rumbo ABSOLUTO del defensor desde el atacante (grados)
 const phi=rel-face;const ad=arcDist(kind,phi);const half=Math.asin(RB/d)*180/Math.PI;
 // zona gris de la aproximación (cerca del umbral): se prueba solo fuera de ±0.6° del límite
 if(Math.abs(ad-half)<0.6)continue;
 const want=ad<=half;
 const r=shoot({w:{dice:{red:2},kw:['Fixed: '+kind]},atk:['hit','hit'],dx:12,ang:att,pre:(T,X,EN)=>{const m0=T.units[X].minis[0];const th_=th*Math.PI/180;T.units[EN].minis.forEach((m,j)=>{if(j>0)m.dead=true});const m=T.units[EN].minis[0];m.x=m0.x+d*Math.cos(th_);m.y=m0.y+d*Math.sin(th_);}});
 const shot=!!(r&&r.sum&&!r.err);fixedN++;
 if(shot!==want)V('FIXED',kind+' frente '+face+'° defensor a rumbo '+th+'° (relativo '+(((phi+540)%360)-180)+'°, distancia angular al arco '+ad.toFixed(1)+'°, semiancho de peana '+half.toFixed(2)+'°): esperado '+(want?'puede':'no puede')+' atacar, motor '+(shot?'ataca':'no ataca'));cases++}
// sin Fixed el arma dispara en cualquier dirección
{const r=shoot({w:{dice:{red:2},kw:[]},atk:['hit','hit'],dx:12,ang:Math.PI,pre:(T,X,EN)=>{T.units[EN].minis.forEach((m,j)=>{if(j>0)m.dead=true})}});chk('FIXED',r&&r.sum&&!r.err,'arma sin Fixed no debería depender del frente')}
// varias miniaturas del defensor: basta con UNA peana dentro del arco
{const r=shoot({w:{dice:{red:2},kw:['Fixed: Front']},atk:['hit','hit'],dx:9,ang:0,pre:(T,X,EN)=>{const m0=T.units[X].minis[0];T.units[EN].minis.forEach((m,j)=>{m.dead=false;if(j===0){m.x=m0.x-5;m.y=m0.y+0.1}else{m.x=m0.x+9;m.y=m0.y+(j-1)*1.2}})}});
 chk('FIXED',r&&r.sum&&!r.err,'Fixed: Front con una sola peana del defensor dentro del arco debería poder atacar (err='+(r&&r.err)+')')}

// ===== K6 Primitive: contra Armor X, tras Impact, TODOS los críticos pasan a impactos =====
for(const armor of [null,1,2])for(const prim of [false,true])for(const imp of [0,1,2])for(const crits of [0,1,2,3]){
 const hits=2;const atk=[].concat(Array(hits).fill('hit'),Array(crits).fill('crit'));const n=atk.length;
 const kw=[];if(prim)kw.push('Primitive');if(imp)kw.push('Impact '+imp);
 const r=shoot({w:{dice:{red:n},kw},atk,dcol:'red',def:[],dkw:armor?['Armor '+armor]:[]});if(!r||!r.sum){V('PRIM','sin resultado');continue}
 // esperado (glosario p.51-52): Impact: hasta X impactos->críticos (solo si defensor tiene Armor); Primitive (si Armor): crits->impactos; Armor X: cancela hasta X impactos
 let h=hits,c=crits;if(armor){const im=Math.min(imp,h);h-=im;c+=im;if(prim){h+=c;c=0}h-=Math.min(armor,h)}
 chk('PRIM',r.sum.hits===h&&r.sum.crits===c,'Armor '+armor+' Primitive '+prim+' Impact '+imp+' crits '+crits+': esperado '+h+'h/'+c+'c, motor '+r.sum.hits+'h/'+r.sum.crits+'c')}

// ===== K7 Concussive: +1 impacto si el defensor tiene Cobertura al iniciar Roll Cover Pool =====
{ // cobertura ligera: se fuerza con la ficha de Humo? usamos el campo: defensor en terreno de cobertura. Sin API directa: se usa Cover por palabra clave 'Cover 1' (mejora cobertura solo si ya hay)
  UNVERIFIED.push('Concussive: la comprobación de Cobertura "al inicio de Roll Cover Pool" se cubre en el oráculo 5 (cobertura); aquí solo se verifica que sin Cobertura NO añade impacto');
  const r=shoot({w:{dice:{red:2},kw:['Concussive']},atk:['hit','hit']});chk('CONC',r.sum.hits===2,'Concussive sin Cobertura: '+r.sum.hits+' impactos (esperado 2)')}
