UNVERIFIED.push(
 'Lethal X: el motor gasta SIEMPRE min(X, Aim) fichas al modificar los dados aunque no haya bloqueos que cancelar (el reglamento dice «hasta X»: el jugador podría guardar fichas para un segundo ataque en la misma Activación); se verifica el resultado con gasto máximo y que esas fichas no relanzan',
 'Critical X con la tabla de surge de la unidad (surge→hit/crit): se prueba solo con unidades sin conversión propia; la interacción con fichas de Surge y cartas se cubre en oráculos 1-2',
 'Fixed: Front/Sides/Rear: las líneas de arco se miden desde el centro de la peana del atacante y la peana del defensor se aproxima por 8 puntos del perímetro (círculos) o sus vértices; se prueba con peanas pequeñas circulares y fuera de ±0.6° del umbral; no se prueban peanas rectangulares ni los arcos de miniaturas de peana grande',
 'Concussive: solo se verifica que sin Cobertura no añade impacto; la Cobertura al inicio de Roll Cover Pool con terreno real se cubre en el oráculo 5 (cobertura)',
 'Scatter: se verifica que el motor ofrece la recolocación solo contra Trooper de peana pequeña con más de 1 miniatura; no se verifica la colocación geométrica resultante en Cohesión ni que el líder no se mueva',
 'Tow Cable: se comprueba la ficha de Immobilize; el Pivot gratuito del atacante no se comprueba geométricamente',
 'Primitive: «modify all [crit] results to [hit]» — el glifo del PDF sale como letra suelta; se interpreta como crit→hit (coherente con la tabla de iconos del reglamento) y con Armor X, tras Impact X',
 'Ion X (escudos): el efecto de Ion X sobre fichas de Escudo (Shielded X) no se prueba aquí; solo fichas de Ion en Vehículos/Droid Trooper y la pérdida de acción al activarse',
 'Poison X: la herida al terminar la Activación se comprueba como «alguna miniatura herida/derrotada», no el reparto exacto (lo asigna el jugador, popup de Heridas)',
 'Immobilize: se prueba la fórmula Speed−fichas con Moves rectos; Immobilize con Speed ≥ 1 tras modificadores y los efectos que aumentan Speed (aplicados antes) se prueban solo con Speed base',
 'Overrun X, Ram X, High Velocity, Impact X y Pierce X con Guardian/Armor: cubiertos por oráculos 2, 6 y 9; Mobile, Compel, Courageous, Scale, Jump, Scout, Arsenal y Ready X siguen sin oráculo propio'
);
console.log('casos',cases,'violaciones',viol.length);
if(process.env.LIST){console.log('UNVERIFIED ('+UNVERIFIED.length+'):');UNVERIFIED.forEach((x,i)=>console.log(' '+(i+1)+'. '+x))}
if(viol.length){const g={};viol.forEach(v=>g[v]=(g[v]||0)+1);Object.keys(g).slice(0,25).forEach(k=>console.log(' ✗',k.slice(0,300),g[k]>1?'(x'+g[k]+')':''));process.exit(1)}else console.log('SIN VIOLACIONES');
