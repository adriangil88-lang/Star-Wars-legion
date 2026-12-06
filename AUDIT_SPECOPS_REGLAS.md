# Auditoría frase a frase — Spec-Ops v1.1 (7.19.2024)

Fuente: `Spec-Ops_Small.pdf` (extraído con pdftotext). Estados medidos por el árbitro de autojuego (`audit/specops_selfplay.js`) o por pruebas unitarias; lo no implementado figura como PENDIENTE.

Resumen: N/A (sin crédito/lore/cumplido por diseño): 11, IMPLEMENTADO (con prueba unitaria): 24, PARCIAL: 35, PENDIENTE: 96, AUDITADO (autojuego): 25 de 191 frases.

| # | Estado | Nota | Frase (inicio) |
|---|---|---|---|
| 0 | N/A (sin crédito/lore/cumplido por diseño) | introducción | SPECI A L OPER ATIONS VERSION 1.1 Effective 7.19.2024 game overview Star Wars™: Legion Special Operations is a |
| 1 | N/A (sin crédito/lore/cumplido por diseño) | introducción | The game utilizes miniatures and core rules from Star Wars: Legion but introduces new gameplay mechanics, Squa |
| 2 | N/A (sin crédito/lore/cumplido por diseño) | introducción | Each player is attempting to complete narrative missions while clashing with their opponent over various objec |
| 3 | N/A (sin crédito/lore/cumplido por diseño) | introducción | Star Wars: Legion Special Operations does not use Star Wars: Legion unit, command, or upgrade cards. |
| 4 | N/A (sin crédito/lore/cumplido por diseño) | introducción | It uses unique versions of these cards that are for Star Wars: Legion Special Operations. |
| 5 | IMPLEMENTADO (con prueba unitaria) | reglas núcleo de Legion reutilizadas | G A ME ME C H A N I C S Star Wars: Legion Special Operations uses the majority of the core rules of Star Wars: |
| 6 | IMPLEMENTADO (con prueba unitaria) | mano fija: 3 facción+2 escuadra+Standing Orders (6 cartas/escuadra, comprobado en 10 escuadras) | The exceptions are found below: BUILDING A COMMAND HAND Players do not build a command hand in Star Wars: Legi |
| 7 | IMPLEMENTADO (con prueba unitaria) | mano fija: 3 facción+2 escuadra+Standing Orders (6 cartas/escuadra, comprobado en 10 escuadras) | Instead, a player’s command hand consists of three faction-specific Command Cards, two Squad-specific Command  |
| 8 | IMPLEMENTADO (con prueba unitaria) | mano fija: 3 facción+2 escuadra+Standing Orders (6 cartas/escuadra, comprobado en 10 escuadras) | All the faction and Squad Command Cards for Star Wars: Legion: Special Operations can be found at the end of t |
| 9 | PARCIAL | R.pickRed implementado y probado, pero no se usa en el flujo de la partida (el humano es azul fijo) | S E L E C T I N G P L AY E R C O L O R Each player rolls 3 red attack dice. |
| 10 | PARCIAL | R.pickRed implementado y probado, pero no se usa en el flujo de la partida (el humano es azul fijo) | The player who rolled the most Critical (◆) results is the red player. |
| 11 | PARCIAL | R.pickRed implementado y probado, pero no se usa en el flujo de la partida (el humano es azul fijo) | If there is a tie, the player who rolled the most Attack Surge (◆) results is the red player. |
| 12 | PARCIAL | R.pickRed implementado y probado, pero no se usa en el flujo de la partida (el humano es azul fijo) | If there is still a tie, the player who rolled the most Hit (◆) results is the red player. |
| 13 | PARCIAL | R.pickRed implementado y probado, pero no se usa en el flujo de la partida (el humano es azul fijo) | If there is still a tie, the players reroll until the red player is determined. |
| 14 | PARCIAL | selección de escuadra y misión (solo Shifting Priorities) | MISSIONS SETUP The process of getting ready to play a game of Star Wars: Legion Special Operations is modified |
| 15 | PARCIAL | selección de escuadra y misión (solo Shifting Priorities) | Star Wars: Legion Special Operations uses the following steps: 1. |
| 16 | PARCIAL | selección de escuadra y misión (solo Shifting Priorities) | Establish the Battlefield and Gather Components 2. |
| 17 | PARCIAL | selección de escuadra y misión (solo Shifting Priorities) | Select Player Color and Sides 5. |
| 18 | PARCIAL | selección de escuadra y misión (solo Shifting Priorities) | Deploy Units Star Wars: Legion Special Operations does not use Battle Decks. |
| 19 | PARCIAL | selección de escuadra y misión (solo Shifting Priorities) | Instead, after determining player color, players can select a mission they agree upon or may randomly choose a |
| 20 | PENDIENTE | despliegue alternado y sin contacto: hoy colocación automática | D E P L OY I N G U N I T S Starting with the blue player, players alternate, placing one unit from their army  |
| 21 | PENDIENTE | despliegue alternado y sin contacto: hoy colocación automática | Players continue taking turns placing units until all units have been deployed. |
| 22 | PENDIENTE | despliegue alternado y sin contacto: hoy colocación automática | During deployment, a unit may not be placed in base contact with an enemy unit, nor may it move into base cont |
| 23 | IMPLEMENTADO (con prueba unitaria) | contador de rondas | After deployment is complete, one player takes the round counter and sets it to “1.” The game of Star Wars: Le |
| 24 | IMPLEMENTADO (con prueba unitaria) | escuadras prefabricadas; cargas A/B elegidas antes de desplegar (UI) | WINNING THE GAME SQUAD CONSTRUCTION Each mission is unique and gives its own victory conditions. |
| 25 | IMPLEMENTADO (con prueba unitaria) | escuadras prefabricadas; cargas A/B elegidas antes de desplegar (UI) | Players do not select units to make up their armies like a standard game of Star Wars: Legion—instead they pic |
| 26 | IMPLEMENTADO (con prueba unitaria) | escuadras prefabricadas; cargas A/B elegidas antes de desplegar (UI) | These Squads are found at the end of this document. |
| 27 | IMPLEMENTADO (con prueba unitaria) | escuadras prefabricadas; cargas A/B elegidas antes de desplegar (UI) | Each Squad also lists available Loadouts, but these are not chosen before players reach the table. |
| 28 | IMPLEMENTADO (con prueba unitaria) | escuadras prefabricadas; cargas A/B elegidas antes de desplegar (UI) | Loadouts are selected for your Squad after the mission has been determined but before any units are deployed. |
| 29 | AUDITADO (autojuego) | BOARD: tablero 36x36 | MEASURING AND RANGE T H E B AT T L E F I E L D Star Wars: Legion Special Operations is played on a 36” x 36” b |
| 30 | AUDITADO (autojuego) | MOVE/RANGE: herramientas de velocidad estándar, rango en pulgadas (6"/incremento en datos) | Star Wars: Legion Special Operations uses the standard movement tools for unit movement but does not use the r |
| 31 | AUDITADO (autojuego) | MOVE/RANGE: herramientas de velocidad estándar, rango en pulgadas (6"/incremento en datos) | Instead, use a measuring tape to measure the distances listed for weapons and special rules. |
| 32 | AUDITADO (autojuego) | MOVE/RANGE: herramientas de velocidad estándar, rango en pulgadas (6"/incremento en datos) | When measuring the range for rules with standard Star Wars: Legion ranges, each numbered range increment is eq |
| 33 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | OBJECTIV E T OKE N S Units in Star Wars: Legion Special Operations frequently capture objective tokens to scor |
| 34 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | Some objective tokens can be interacted with, usually through card actions listed in that mission’s rules. |
| 35 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | All objective tokens are placed with their unclaimed side faceup unless otherwise specified. |
| 36 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | When placing objective tokens on the battlefield during Setup, an objective token cannot be placed overlapping |
| 37 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | If an objective token would be placed partially overlapping terrain, players should adjust terrain placement i |
| 38 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | If a mission states that an objective is placed in base contact with a unit during Setup, that objective token |
| 39 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | A unit may not be in base contact with an unclaimed objective token at the end of Setup. |
| 40 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | Some missions allow units to claim objective tokens thorugh various special rules. |
| 41 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | A trooper unit must be in base contact with an unclaimed objective token in order to claim that objective toke |
| 42 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | When a unit claims an objective token, flip the objective token to its claimed side and place it back on the b |
| 43 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | The token will remain in base contact with the unit as it moves around the battlefield. |
| 44 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | After the unit performs any movement, that unit’s controlling player may pick up any claimed objective tokens  |
| 45 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | When a is defeated, before removing the unit, or when it panics, flip any claimed objective tokens to their un |
| 46 | PENDIENTE | fichas de objetivo reclamables: solo existe control de objetivo de Shifting Priorities | These tokens may be claimed again as normal. |
| 47 | PARCIAL | cartas de mando emiten órdenes a cualquier unidad elegible (hay fase de mando; falta pool de fichas de orden) | C O M M A N D C A R D S, O R D E R S, A N D T H E COMMAND PHASE When selecting and playing Command Cards playe |
| 48 | PARCIAL | cartas de mando emiten órdenes a cualquier unidad elegible (hay fase de mando; falta pool de fichas de orden) | Instead, Command Cards issue orders to any eligible unit on the battlefield. |
| 49 | PARCIAL | selección A/B hecha; efectos de las 60 cargas pendientes (sin revelado simultáneo) | LOADOUTS Each Squad has three double-sided Loadout cards. |
| 50 | PARCIAL | selección A/B hecha; efectos de las 60 cargas pendientes (sin revelado simultáneo) | Loadout cards are unique to each Squad. |
| 51 | PARCIAL | selección A/B hecha; efectos de las 60 cargas pendientes (sin revelado simultáneo) | Before deploying any units, each player secretly selects which side (A or B) they will use for each of their L |
| 52 | PARCIAL | selección A/B hecha; efectos de las 60 cargas pendientes (sin revelado simultáneo) | Players reveal their chosen Loadouts simultaneously and apply the rules on each chosen Loadout card. |
| 53 | AUDITADO (autojuego) | REPEAT: misma acción dos veces (incluido mover y atacar) — el árbitro intenta repetir y el motor debe rechazar (corregido: el ataque no lo rechazaba) | ACTIONS Units in Star Wars: Legion Special Operations cannot perform the same action twice—including the move  |
| 54 | AUDITADO (autojuego) | DASH/MOVE: dash = velocidad 1; trepar no modelado | Star Wars: Legion Special Operations adds a new action: Dash. |
| 55 | AUDITADO (autojuego) | DASH/MOVE: dash = velocidad 1; trepar no modelado | When a unit makes a dash action, it may make a speed-1 move but may not climb. |
| 56 | IMPLEMENTADO (con prueba unitaria) | sin préstamo de valor: cada unidad usa el suyo | COURAGE Units may not use the courage value of ◆ units in place of their own. |
| 57 | AUDITADO (autojuego) | rally al activar (dado blanco por ficha) | R A L LY I N G At the start of a unit’s activation, it rallies as normal. |
| 58 | IMPLEMENTADO (con prueba unitaria) | sin refuerzo (backup no existe) | BACKUP Units cannot benefit from backup. |
| 59 | AUDITADO (autojuego) | SUPPDICE: pool reducido rojo→negro→blanco si suprimida (≥Valor) | SUPPRESSION Unlike standard games of Star Wars: Legion, a unit with suppression tokens equal to its courage va |
| 60 | AUDITADO (autojuego) | SUPPDICE: pool reducido rojo→negro→blanco si suprimida (≥Valor) | Instead, when a suppressed unit attacks, before rolling dice, remove one red attack die from the roll. |
| 61 | AUDITADO (autojuego) | SUPPDICE: pool reducido rojo→negro→blanco si suprimida (≥Valor) | If the attack does not contain any red attack dice, remove a black attack die. |
| 62 | AUDITADO (autojuego) | SUPPDICE: pool reducido rojo→negro→blanco si suprimida (≥Valor) | If it does not contain any black attack dice, remove a white attack die. |
| 63 | AUDITADO (autojuego) | las fichas persisten tras el fin de ronda | Additionally, units do not remove suppression tokens during the End Phase. |
| 64 | PARCIAL | texto de palabras clave: OCR verbatim guardado, pocas implementadas | S P E C I A L R UL E S Each unit card has the full special rules for each of its keywords listed on the cards  |
| 65 | PARCIAL | texto de palabras clave: OCR verbatim guardado, pocas implementadas | Weapon Keywords are not listed on the unit cards. |
| 66 | IMPLEMENTADO (con prueba unitaria) | Critical X | Instead, they can be found below: CRITICAL X When attacking, change up to X Surge (◆) results in the attack po |
| 67 | IMPLEMENTADO (con prueba unitaria) | droides no se suprimen pero ganan fichas y entran en pánico (dado de ataque no reducido) | I M PA C T X Droid Troopers cannot be suppressed! |
| 68 | IMPLEMENTADO (con prueba unitaria) | droides no se suprimen pero ganan fichas y entran en pánico (dado de ataque no reducido) | However, they still gain suppression tokens and can panic. |
| 69 | PARCIAL | Impact X vs Armor implementado; Heavy Armor/otros pendiente | When attacking a unit with the Armor or Armor X keyword, change up to X Hit (◆) results to Critical (◆) result |
| 70 | AUDITADO (autojuego) | PANIC: pánico inmediato al superar el Valor (dado negro por exceso; Crit/Hit=herida; fichas=Valor) — corregido: antes era al final de ronda | FIXED X PA N I C Panic plays a very different role in Star Wars: Legion Special Operations. |
| 71 | AUDITADO (autojuego) | PANIC: pánico inmediato al superar el Valor (dado negro por exceso; Crit/Hit=herida; fichas=Valor) — corregido: antes era al final de ronda | Instead of using the normal Panic rules, any time a unit gains suppression tokens that would cause it to have  |
| 72 | AUDITADO (autojuego) | PANIC: pánico inmediato al superar el Valor (dado negro por exceso; Crit/Hit=herida; fichas=Valor) — corregido: antes era al final de ronda | When a unit Panics, roll a black attack die for each suppression token it has exceeding its courage stat. |
| 73 | AUDITADO (autojuego) | PANIC: pánico inmediato al superar el Valor (dado negro por exceso; Crit/Hit=herida; fichas=Valor) — corregido: antes era al final de ronda | For each Critical (◆) and/or Hit (◆) result the unit suffers 1 wound. |
| 74 | AUDITADO (autojuego) | PANIC: pánico inmediato al superar el Valor (dado negro por exceso; Crit/Hit=herida; fichas=Valor) — corregido: antes era al final de ronda | Then remove suppression tokens from the unit until it has suppression tokens equal to its courage stat. |
| 75 | PARCIAL | terreno: sin difícil; piezas simplificadas sin bloqueo de LOS ni intransitable | TERRAIN Remove the Difficult Terrain type from the game. |
| 76 | PARCIAL | terreno: sin difícil; piezas simplificadas sin bloqueo de LOS ni intransitable | Terrain is either open or impassable. |
| 77 | IMPLEMENTADO (con prueba unitaria) | COVER: ligera 1/pesada 2 convierten Surge de defensa en Block | COVER Instead of canceling results, during the Roll Defense Dice step, a unit that has light cover may change  |
| 78 | PENDIENTE | Fixed X | To add a weapon that has the Fixed: X keyword to an attack pool, the defending unit must be partially inside t |
| 79 | IMPLEMENTADO (con prueba unitaria) | Pierce X | PIERCE X When attacking, cancel up to X of the defender’s Block (◆) results. |
| 80 | IMPLEMENTADO (con prueba unitaria) | Suppressive X | SUPPRESSIVE X After the attack is resolved, the defending unit gains X suppression tokens. |
| 81 | PENDIENTE | Versatile / trabadas | V E R S AT I L E Some ranged weapons have the Versatile keyword. |
| 82 | PENDIENTE | Versatile / trabadas | Units can perform ranged attacks using a weapon with the Versatile keyword even while engaged. |
| 83 | PENDIENTE | Versatile / trabadas | A weapon with the Versatile can be used to perform either a ranged attack or a melee attack. |
| 84 | PENDIENTE | Covert Deploy y fichas de orden boca abajo | C O V E R T D E P L OY Some Loadouts allow certain units in a Squad to Covert Deploy. |
| 85 | PENDIENTE | Covert Deploy y fichas de orden boca abajo | Units with the Covert Deploy rule are not deployed normally. |
| 86 | PENDIENTE | Covert Deploy y fichas de orden boca abajo | When a unit that Covert Deploys would normally be deployed, their controlling player places an order token wit |
| 87 | PENDIENTE | Covert Deploy y fichas de orden boca abajo | This unit cannot be issued orders until its miniature is on the battlefield. |
| 88 | PENDIENTE | Covert Deploy y fichas de orden boca abajo | During any End Step of the game, a player who controls a unit with Covert Deploy may reveal its order token an |
| 89 | PENDIENTE | Covert Deploy y fichas de orden boca abajo | Then remove the order token from the battlefield. |
| 90 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | BR I N G D OWN T H E S H I E L D S ( M I S S I ON ) The attacking squad must infiltrate the defender’s base an |
| 91 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Without the success of this operation, the battle is lost! |
| 92 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | SETUP Place 3 Consoles with the claimed sides faceup and 1 Transmitter with the unclaimed side faceup as shown |
| 93 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Their remaining units deploy during the game. |
| 94 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The red player is the attacker and deploys their entire force in the shown deployment zone. 8” WINNING THE GAM |
| 95 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | SCENARIO RULES ATTACKER: All of the Attacker’s units gain the following actions: Console Action (◆): Roll 3 bl |
| 96 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | If the unit making this action is a ◆ unit, you may reroll one of the dice. |
| 97 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | If any of the results rolled match an uncovered slot on the Transmitter card, you may put an advantage token o |
| 98 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Transmitter Action (◆): If the Transmitter card has 6 or more slots filled, remove all advantage tokens from t |
| 99 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The Attacker then scores 1 VP. |
| 100 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | DEFENDER: All of the Defender’s units gain the following action: Console Action (◆): Choose one of the followi |
| 101 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Suppression Webs: Choose an enemy unit and roll 3 black attack dice. |
| 102 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The chosen unit gains 1 suppression token for each Critical (◆) or Hit (◆) result rolled. |
| 103 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Encrypt: Roll 1 black attack die. |
| 104 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | If the unit making this action is a ◆ unit, you may roll one additional die. |
| 105 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | If any of the results rolled match a covered slot on the Transmitter card, you may remove an advantage token f |
| 106 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Reinforcements At the start of each End Step, roll all dice in the Reinforcements pool, if any. |
| 107 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Deploy one unit not deployed at the start of the game in your deployment zone, then for each Critical (◆) and  |
| 108 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | At the start of the 4th round, if there are still units that have not been deployed, deploy those units in you |
| 109 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | TR ANSMIT T H E C OD E S ! (M I S S I ON ) A Crack Squad has stolen the codes to the vault and is attempting t |
| 110 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | They must make it to a transmitter with the codes—but they have set up clever decoys! |
| 111 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The defending team must find the correct codes and prevent their transmission. 6” 8” SETUP 3” Place 3 Transmit |
| 112 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The red player is the Crack Squad. |
| 113 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The blue player is the defender. |
| 114 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | When deploying, after they deploy their first unit, the defender must alternate deploying the rest of their un |
| 115 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The Crack Squad wins the game. |
| 116 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | • At the end of the 4th round the defender wins the game. |
| 117 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | SCENARIO RULES GENERAL: Under Pressure: Units that panic do not drop advantage tokens. |
| 118 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | When a unit holding an advantage token panics, the defender may look at the hidden side of that advantage toke |
| 119 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | While a ◆ unit in the defending squad is in base contact with a transmitter, flip that transmitter to the uncl |
| 120 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | CRACK SQUAD: The Codes: After deploying, assign 3 unit leaders the 1, 2, and 3 advantage tokens. |
| 121 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Keep these advantage tokens face down so that no pips are showing. |
| 122 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | These are treated as claimed objective tokens. |
| 123 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | A player may look at any of their units’ advantage tokens at any time. |
| 124 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | The 1 token is the Codes, 2 and 3 are Decoys. |
| 125 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | When a unit drops an advantage token, do not flip it over. |
| 126 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | If a unit would drop an advantage token, before it is removed, another friendly unit at 3” may claim that adva |
| 127 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | A unit may never have more than one advantage token at a time. |
| 128 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Secure the Package (◆): Claim an advantage token as if it was an unclaimed objective token. |
| 129 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Objective Action (◆): A unit leader with an advantage token may choose one or more other unit leaders at 3” of |
| 130 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Remove all advantage tokens from this unit and each chosen unit. |
| 131 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | You must then assign one of those advantage tokens to each unit leader. |
| 132 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | Focus on the Mission: Units in the Crack Squad gain Disengage (This unit may make move actions while it is eng |
| 133 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | DEFENDING SQUAD: Stop Right There!: Units in this Squad gain the following action: Halt! (◆): Choose an enemy  |
| 134 | PENDIENTE | Bring Down the Shields y Transmit the Codes!: mapas, consolas, transmisor, fichas de ventaja, refuerzos | You may look at the advantage token. |
| 135 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | DI S AB L E D V E H I C L E (M I S S I ON ) An enemy vehicle has triggered an ambush and must defend itself un |
| 136 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | The ambushing squad must destroy the tank before the air support arrives and obliterates the ambushers. 3” 3”  |
| 137 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | Place the Immobilized Vehicle for the corresponding faction in the center of the battlefield on the unclaimed  |
| 138 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | Place 4 Ambush Networks on the battlefield claimed side faceup. |
| 139 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | The defender deploys all their units in base contact with their Immobilized Vehicle. |
| 140 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | The red player is the ambusher. |
| 141 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | When deploying units, the red player may choose to deploy them in their deployment zone or begin the game in t |
| 142 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | WINNING THE GAME • If the Immobilized Vehicle is destroyed the ambushing player wins the game. 3” 3” 3” 3” 3”  |
| 143 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | SCENARIO RULES Ambush Network: A unit in the Ambush Network is not on the battlefield and may never be measure |
| 144 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | A unit in the Ambush Network may be issued orders. |
| 145 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | At the start of a unit’s activation, if it is in the Ambush Network it is placed in base contact with an Ambus |
| 146 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | A unit that is placed in this way cannot make a move action during its activation but may dash. |
| 147 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | Detonator Tokens: Set aside advantage tokens to use as Detonator tokens. |
| 148 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | AMBUSHING SQUAD Ambush Point ◆: Remove this unit from the battlefield and place it in the Ambush Network. |
| 149 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | A unit may not perform this action during the same activation that it enters the battlefield. |
| 150 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | Detonator (◆): A unit may only use this action if it has a Detonator token. |
| 151 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | A unit may not have more than one Detonator token at any time. |
| 152 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | A unit may throw its Detonator at the Immobilized Vehicle if it is in LOS. |
| 153 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | Measure the distance from the unit to the Immobilized Vehicle. |
| 154 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | The unit rolls 10 white attack dice, removing one die from the roll for each full inch the unit leader is away |
| 155 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | The Immobilized Vehicle suffers one damage for each Critical (◆), Hit (◆), and Surge (◆) result in the roll. |
| 156 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | Then remove the Detonator token from this unit. |
| 157 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | A unit cannot make a Detonator action if it has already made an attack action this activation and cannot make  |
| 158 | PENDIENTE | Disabled Vehicle: red de emboscada, detonador, vehículo inmovilizado | DEFENDING SQUAD Defensive Position: Units in base contact with the Immobilized Vehicle have heavy cover. ◆ Uni |
| 159 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | SH I FT ING P R I OR I T I E S (M I SS I ON ) SPECIAL RULES 3” 15” ◆ ◆ ◆ 15” 3” Place 3 objective tokens uncla |
| 160 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | At the start of the second Command Phase and each subsequent Command Phase, the blue player rolls a black atta |
| 161 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | If the result is a Critical (◆), the right-most objective is the priority objective this round. |
| 162 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | If the result is a Surge (◆), the left-most objective is the priority objective this round. |
| 163 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | If the result is a Hit (◆), the center objective is the priority objective this round. |
| 164 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | If the result is a blank, there is no priority objective this round. |
| 165 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | During the End Phase of each round, each player scores 1 VP for each objective token they control and one addi |
| 166 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | The player with the most unit leaders at 3” of an objective controls that objective token. |
| 167 | PARCIAL | Shifting Priorities: objetivos, dado de prioridad, PV; falta contar doble a las unidades con icono (ilegible en el PDF) | When determining which player controls an objective token, count each ◆ unit as two units. |
| 168 | AUDITADO (autojuego) | VP: victoria a ≥7 PV, desempate, ronda extra, empate final | WINNING THE GAME A player immediately wins when they score 7 or more VPs. |
| 169 | AUDITADO (autojuego) | VP: victoria a ≥7 PV, desempate, ronda extra, empate final | If both players score 7 or more VPs simultaneously, the player with more VPs wins. |
| 170 | AUDITADO (autojuego) | VP: victoria a ≥7 PV, desempate, ronda extra, empate final | If they are tied, neither player wins. |
| 171 | AUDITADO (autojuego) | VP: victoria a ≥7 PV, desempate, ronda extra, empate final | Instead, the game continues until one player has scored more VPs than their opponent, at which point they imme |
| 172 | AUDITADO (autojuego) | VP: victoria a ≥7 PV, desempate, ronda extra, empate final | If neither player has won by the end of the 4th round, the player with the most VPs is the winner. |
| 173 | AUDITADO (autojuego) | VP: victoria a ≥7 PV, desempate, ronda extra, empate final | If both players are tied at this point, the game continues for one more final round. |
| 174 | AUDITADO (autojuego) | VP: victoria a ≥7 PV, desempate, ronda extra, empate final | If at the end of this round the players are still tied, the game ends in a tie. |
| 175 | IMPLEMENTADO (con prueba unitaria) | condición opcional: dado blanco + dado rojo de defensa, 2 rondas | CONDIT ION C H A R T After the mission is decided, players may choose to use an optional Condition effect. |
| 176 | IMPLEMENTADO (con prueba unitaria) | condición opcional: dado blanco + dado rojo de defensa, 2 rondas | If they do, roll a white attack die and a red defense die. |
| 177 | IMPLEMENTADO (con prueba unitaria) | condición opcional: dado blanco + dado rojo de defensa, 2 rondas | The effect corresponding to the result of the white die is applied to two rounds of the game. |
| 178 | IMPLEMENTADO (con prueba unitaria) | condición opcional: dado blanco + dado rojo de defensa, 2 rondas | If the red defense die is a Block (◆), the effect applies to the first two rounds of the game. |
| 179 | IMPLEMENTADO (con prueba unitaria) | condición opcional: dado blanco + dado rojo de defensa, 2 rondas | If the red defense die is a blank or Surge (◆), the effect applies to the last two rounds of the game. |
| 180 | PARCIAL | Inclement (cobertura +1 salvo Apuntar) y Cover of Darkness (−4", mín 6") implementados; falta Comms Disruption completa | Roll Result (White Die) ◆ ◆ ◆ Blank Weather Type Effect Inclement Weather When attacking, increase the target  |
| 181 | PARCIAL | Inclement (cobertura +1 salvo Apuntar) y Cover of Darkness (−4", mín 6") implementados; falta Comms Disruption completa | Cover of Darkness Reduce the range of ranged weapons by 4” to a minimum of 6”. |
| 182 | PARCIAL | 1 orden menos hecho; falta robar orden del pool | Comms Disruption During the Command Phase players issue 1 less order. |
| 183 | PARCIAL | 1 orden menos hecho; falta robar orden del pool | After assigning orders, draw an order from the order pool and assign it to a corresponding unit. |
| 184 | IMPLEMENTADO (con prueba unitaria) | escuadras transcritas (10) con unidades y cargas | LE G ION S P E C I A L OP E R A T I ON S S QU A D I N F O REBEL ALLIANCE REBEL TROOPERS SQUAD BRIGHT TREE ALLI |
| 185 | N/A (sin crédito/lore/cumplido por diseño) | créditos | Miniatures Hobby Specialist: Tony Konichek Concept Artist: Joshua Huy Nguyen Art Direction: Josh Colón and Pre |
| 186 | N/A (sin crédito/lore/cumplido por diseño) | créditos | No part of this product may be used without specific written permission. |
| 187 | N/A (sin crédito/lore/cumplido por diseño) | créditos | Atomic Mass Games and logo are TM of Atomic Mass Games. |
| 188 | N/A (sin crédito/lore/cumplido por diseño) | créditos | Atomic Mass Games, 1995 West County Road B2, Roseville, MN 55113, USA, 1-651-639-1905. |
| 189 | N/A (sin crédito/lore/cumplido por diseño) | créditos | Actual components may vary from those shown. © & ™ Lucasfilm Ltd. |
| 190 | N/A (sin crédito/lore/cumplido por diseño) | créditos | Permission granted to print or photocopy for personal use. |

## Transmit the Codes! (p.6) — implementación y verificación
**Medido** (render 200 dpi, cuadrícula de 6", 17,25 px/pulgada, comprobado con la zona roja: 8,9" medidas vs 9" de la cota): T1=(12,8), T2=(24,12), T3=(28,24); zona de la Crack Squad 9"×9" en la esquina inferior izquierda; zonas del defensor centradas en las cotas de T1 (superior, 6"×3") y T3 (derecha, 3"×6").
**HIPÓTESIS (no verificadas)**: (a) en el dibujo el lado largo de las zonas azules mide ≈7,2" mientras las cotas dicen 6" (se usa 6" del texto); (b) tamaño de la ficha Transmitter (R.TX_R=0,5") y contacto (0,15"); (c) distancia de Contesting/Secure the Package: el glifo del PDF no es legible (se usa 3"); (d) el volteo de un transmisor por una unidad hexágono del defensor se trata como evento persistente; (e) la ficha soltada se coloca donde murió el líder (el texto dice «el rival la coloca a ≤ glifo» del líder).
**Icono de rango «●» (U+F2285) = hexágono**: IoU 0,89 de la máscara del glifo del PDF frente a la plantilla del grupo 2 de las cartas (84/85 unidades con `ic` en specops.json; el resto de grupos no tiene nombre verificado).
Reglas implementadas: 3 transmisores reclamados; fichas de ventaja 1/2/3 ocultas en tres líderes; Códigos = ficha 1; victoria de la Crack Squad con la ficha 1 en contacto con un transmisor reclamado al inicio de la Fase Final; el defensor gana al final de la ronda 4; Under Pressure (el pánico no suelta fichas); unidad derrotada: aliado a 3" la reclama, si no queda en el campo; Secure the Package; Objective Action (reasignación elegida por el jugador); Halt! (mira la ficha a 3"); Focus on the Mission (Disengage: el motor no impide mover trabada); dash de velocidad 2 con ficha para unidades hexágono de la Crack Squad.
**Árbitro**: reglas CODWIN/CODTOK/CODACT con oráculo independiente + inyección de «Códigos en contacto» (30 % de partidas) y mutaciones: `codesWin` siempre verdadero → CODWIN detectado; siempre falso → detectado (13/60); línea base 0 violaciones en 200 partidas.
**Estado de juego IA vs IA**: la Crack Squad gana ≈0,5 % (1/200) con pesos base: ver aprendizaje por rol. Pendiente: Bring Down the Shields, Covert Deploy, aprendizaje de esta misión.
**Corrección y aprendizaje (Transmit the Codes!)**: las cifras de victoria con inyección de «Códigos en contacto» (≈25–33 %) NO son juego real: la inyección solo sirve para probar la regla. Sin inyección: Crack Squad 0,5 % con la IA base → 15,5 % tras hacer que el portador priorice avanzar y que los demás usen Secure the Package. El autoaprendizaje por rol (60 generaciones × 300 partidas, umbral +0,05) no aceptó ninguna mutación: pesos aprendidos = base (15,5 % vs 15,8 %). Árbitro: 0 violaciones.

## Restricciones de rango de las cartas de mando (icono en el encabezado)
Hallazgo: los iconos de rango de las cartas se componen de varias piezas desconectadas (alas + triángulo), por eso las coincidencias anteriores fallaban; dilatando antes de agrupar y comparando con los grupos de forma de las cartas de unidad (IoU) se leen bien en los encabezados «N [icono] Units».
Implementado (campo `og` en `commandCards`; motor `R.validOrders/pickOrders`, validación en `R.playCard`, IA y rival lo respetan): Hero of the Rebellion (1 grupo0 OR 1 grupo1), Built on Hope y Teamwork (1 grupo0 & 2 grupo1), Quick Response Team (2 grupo3), Good Intel (1 grupo4), Target Designation y Occupation Protocols (1 grupo0), Onward to Victory (2 grupo3 OR 2 grupo4), You Have Your Orders (1 grupo0 & 3 cualesquiera), Elite Troopers (2 grupo6), Special Forces (2 grupo3). Detecciones con IoU ≥ 0,8 salvo los segundos iconos de Hero y Onward, y el de You Have Your Orders, comprobados a ojo sobre la imagen (anotado en `ogNote`). Árbitro: regla CARDRANK con comprobador independiente; mutación «validOrders siempre verdadero» detectada (383 violaciones), base 0.
**Sin resolver**: los NOMBRES de rango de cada grupo no están verificados; Gauntlet Support Run (el arma tiene un icono de alcance ilegible), Special Forces/Endless Legions (necesitan modelo de fichas de orden), Rearm y Repair Vehicle.

## Covert Deploy (Spec-Ops p.2) — implementado para «Shifting Priorities»
Texto de las cargas leído de las imágenes de carta: Home Territory (3B Bright Tree Allies: Ewok Hunter), Covert Deployment (3A ARC Troopers: ARC Trooper, DC-15x Long Rifle y ARC Trooper, Jet Pack), Ambush (3A Imperial Special Forces: Captain y Trooper; al colocarse gana 1 ficha de apuntar o esquivar).
Implementado: ficha de orden boca abajo con el rango (grupo de icono) en lugar de la unidad; la unidad no recibe órdenes ni puede ser atacada hasta estar en el campo; en cualquier Fase Final el jugador revela una ficha y despliega una unidad del mismo rango a ≤10" de la ficha (UI: botón «Revelar ficha», clic en el campo, elección de unidad y de ficha aparecer/esquivar); la IA decide con el peso aprendible `cov` (probabilidad por Fase Final) y elige punto hacia el enemigo.
**HIPÓTESIS**: «at 10”» = ≤10"; la ficha se coloca donde se habría desplegado la unidad; el despliegue de Shifting Priorities sigue siendo provisional. No aplicado todavía en Disabled Vehicle ni Transmit the Codes (allí los encubiertos se despliegan normalmente).
Árbitro: regla COVERT (sin órdenes a encubiertos, despliegue ≤10" de una ficha del mismo rango, revelada fuera de la Red); mutación «despliegue a 14"» detectada (346), base 0 violaciones.
