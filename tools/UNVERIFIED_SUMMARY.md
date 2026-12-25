# Límites abiertos de la auditoría (oráculos 96–139), agrupados — 25 dic 2026

## A. Decisiones de diseño donde la tarjeta es ambigua (necesitan decisión del usuario)
- **Daring Rescue, ventaja Azul** (oráculo 136): dice «a unit» sin «allied» (la Roja sí lo dice). El motor da Dodge a cualquier unidad que gane el VIP pero +1 Coraje solo a unidades Azules. Opciones: (1) todo solo Azul; (2) todo para cualquier unidad (lectura literal).
- **Block by Block** (126): Evacuation Site a caballo de Territorio aliado y enemigo → el motor da 3 VP (enemigo prevalece); la tarjeta no lo aclara.
- **Stake Your Claim** (130): «Contested Territory» tomado como «alguna parte del POI en Territorio disputado».
- **Block by Block, reroll** (122): el motor relanza solo los dados fallados (óptimo); la regla permite elegir cualquier dado.
- **Running Out of Time, Seize/Stash** (138): se bloquea el Stash tras Seize y el Seize tras Stash en la misma activación (lectura literal de la tarjeta).
- **Daring Rescue ventaja Roja** (136): «allied unit within 2» medido desde el atacante.

## B. Mecánicas con popup no ejercitadas por los oráculos (se cubren con tests, no con escenas)
Setup/ventajas por popup (holoPick, Prepared Position/Infiltrate, seizeKw), elección de unidades heridas por Rubble, Moving Equipment (colocación), Evacuation Point (elección), colocación de fichas soltadas, validez de la colocación del token de Bombardeo, Squadron Leader por decisión del jugador, Strict Orders/Ion/Battle-Shaken (modo «tours»), Block by Block y ventajas de misión en Rally.

## C. LOS / terreno / geometría compleja
LOS con terreno a POI (cubierta por oráculos de LOS), muros curvos y suelo elevado (oráculo 86), rendijas <0,03″, Spray con LOS parcial por esquinas, peanas grandes y Cover parcial por miniatura.

## D. Interacciones con varios efectos simultáneos (por casos)
_(Oráculo 142: el reglamento p.53 no define el orden entre varios guardianes; no hay fuente para cerrarlo, queda como decisión de diseño.)_
Varios guardianes simultáneos, Protector/Divine Influence con orden de resolución, Deflect con varias miniaturas/Shien Mastery, Aim de aliados/Marksman/Clairvoyance, Tactical Download con 212th/Exemplar.

## E. Reglas de evento vs estado
Pánico como evento («when a unit Panics») evaluado como estado; glifo «within 7» del PDF leído como Range ½; protección del Dueling Ground frente a «efectos» solo aplicada a ataques; reposición del Prisionero al final de la Fase Final (no al inicio de la Fase de Mando).

## F. IA
Optimización de las decisiones de dificultad media/difícil (pregunta abierta al usuario).

## Resuelto
- Pánico como evento (oráculo 141): la ficha solo sale una vez y una unidad Panicked no puede reclamar otra; la diferencia con el estado no es observable.
- VCP + We're Not Regs (oráculos 120–123): el motor bloquea el gasto entre Clone Trooper; el reglamento p.60 (We're Not Regs) y p.5 («cannot» prevalece sobre «can») lo confirman. Ya no es conflicto.

## Resuelto por decisión del usuario (25-dic, «lo que digan las reglas al 100% exacto»)
- Daring Rescue, ventaja Azul («a unit», sin «allied»): Dodge y +1 Coraje a CUALQUIER unidad (cambio en `panicCourage`).
- Block by Block, puntuación del Evacuation Site: la tarjeta dice «1 VP within friendly, 2 VP completely within contested, 3 VP within enemy»; el motor ya coincide (cualquier parte en enemigo = 3; cualquier parte en aliado = 1; solo disputado completo = 2).
- Block by Block, relanzar «cualquier número de dados»: relanzar un éxito nunca mejora, así que la única elección útil es relanzar los fallidos; se mantiene automático y anunciado.
