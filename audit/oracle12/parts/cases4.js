// ===== M14 Soresu Mastery: defendiendo un ataque a DISTANCIA puede relanzar TODOS sus dados de defensa, una sola vez =====
for(const so of [true,false])for(const kind of ['melee','ranged'])for(const doit of ['reroll','no']){const o={w:{dice:{red:3}},atk:['hit','hit','hit'],dcol:'red',def:['blank','blank','blank','block','block','block','blank','blank','blank'],dkw:so?['Soresu Mastery']:[],pick:txtPick(/Soresu/,doit)};
 const r=kind==='melee'?melS(o):rng(o);if(!r||!r.sum){V('SORESU','sin resultado');continue}const offered=so&&kind==='ranged';const reroll=offered&&doit==='reroll';const blocks=reroll?3:0;
 chk('SORESU',r.sum.blocks===blocks,'Soresu='+so+' '+kind+' decisión '+doit+': bloqueos '+r.sum.blocks+' (esperado '+blocks+')')}
UNVERIFIED.push(
 'Soresu Mastery con Guardian X (gastar 1 Dodge antes de convertir surges y relanzar todos los dados de Guardian) y Shien Mastery con Immune: Deflect / High Velocity no se prueban',
 'Marksman: se verifica que cada Aim convierte como mínimo el máximo posible de Blank→Hit y que no relanza; la elección entre Hit→Crit y 2 Aim Blank→Crit la hace el motor (no se prueba cuál); Jar\'Kai: sí se verifica cada elección (Blank→Hit / Hit→Crit)',
 'Outmaneuver: se verifica el número de dados cancelados con Dodge (hits+crits); qué dado cancela cada ficha (el defensor elige) no se verifica',
 'Vicious X: se verifica cuántos dados se mejoran por Supresión (máx. un nivel por dado y efecto, p.33); qué dados mejora el atacante no se verifica',
 'Enrage X: se verifica Coraje «-» (sin Supresión/Pánico por Coraje) con Heridas ≥ X; la ganancia de Charge (ataque cuerpo a cuerpo gratuito al final de un Move) se cubre en el oráculo 9 (Charge)',
 'Ataru Mastery: solo con 1 miniatura atacante y defensor sin Guardian; Juyo Mastery: se verifica 3 acciones con Heridas y máximo 2 Moves (con Moves de 1.5"); Jedi Hunter, Gunslinger, Weak Point X y Cunning (prioridad) no se prueban aquí',
 'Self-Destruct X: se prueba contra 1 unidad a Range 1 con LOS libre y dados forzados; el orden entre varias unidades (lo elige el jugador) y las unidades aliadas dentro de Range 1 no se prueban'
);
