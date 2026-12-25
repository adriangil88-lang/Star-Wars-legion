# SW Legion digitalización - estado
- cards.json: datos Lua del mod (units/upgrades/commands/battlefield/objects). units_index.json: unidades con ruta de imagen de carta.
- Repo legion-hq es de 2019: inútil. Estadísticas (vida/valor/defensa/armas/keywords) SOLO en imágenes de cartas -> montajes de recortes + lectura visual.
- Faltan 82 imágenes de carta y todos los meshes (2D usará cartas).
- Pendiente: extraer stats, leer reglas PDF (core 65 págs, Escaramuza, Recon, ToD, Battle Forces, Erratas FR), motor, IA, UI.
- Montajes en mont/mNNN.jpg (4 cartas c/u, índices #i de units_index.json). Transcribiendo a unit_stats.jsonl; hechos m000-m003 (TODAS 0-233 transcritas (m000-m058) (muchas dup_of en el jsonl) (dups 198=6,199=102,203=0,205=2,206=34) (+dup 176.. 177=80,178=29,184=172,190=100) (+dup 160=2,164=62,168=13,169=16,173=21) (+dup 144=97,147=55,150=57,153=29,154=5) (+duplicados 112=0,114=98=2,115=7,118=6,123=13,124=16,127=21) (duplicados: 68=13,73=21,75=16,81=29,98=2,106=10,108=109=28)). Colores de dados: verificar por píxeles después.
- FASE 1 HECHA: unit_stats.jsonl completo (234). Siguiente: verificar colores de dados por píxeles (rojo ok; ? = negro/blanco), transcribir mejoras (515) y mandos (58), leer PDFs de reglas.
- FASE 2: textos de reglas en /home/claude/x/rules/{core(5034 líneas),tours,recon,skirmish_fr,battleforces_fr,errata_fr}.txt. Plan: leer core en trozos de ~600 líneas y destilar a rules_spec.md (reglas exactas, frase a frase; erratas FR mandan sobre libro). Progreso lectura core: core 0-3890 leído y destilado en rules_spec.md; errata_fr LEÍDO (ver rules_spec ERRATAS); skirmish+recon LEÍDOS; tours LEÍDO (tablas con nombres rotos: rasterizar PDF tours p.5-12 al implementar); battleforces LEÍDO (listas mezcladas por 2 columnas: verificar con imagen); siguiente: glosario keywords desde Guardian X (rules/keywords_core.txt l.~400) (core ya cubierto hasta l.3890; glosario sin destilar en rules/keywords_core.txt). OJO: iconos (rangos, dados) se pierden en el texto: verificar en imagen.
- Orden: core -> errata_fr -> skirmish_fr/recon -> tours -> battleforces_fr.
- FASE 2 COMPLETA (lectura de reglas). Glosario de keywords: fuente de verdad rules/keywords_core.txt (índice en keywords_spec.md); se lee al implementar.
- FASE 3 (en curso): (a) resolver colores de dados "?" / "?2" en unit_stats.jsonl (164 líneas con '?'; negro vs blanco; rojo ya resuelto) por análisis de píxeles/lectura visual de recortes de armas; (b) transcribir mejoras (~515) y mandos (58) de cards.json; (c) baterías de misión/objetivo/ventaja/secundarios (battlefield cards); (d) PDFs pendientes de rasterizar: tours p.5-12, battle forces. Luego FASE 4: diseño de motor.
- FASE 3a COMPLETA: colores de dados resueltos -> /home/claude/x/unit_stats_final.jsonl (claves red/black/white; verificado a ojo sobre recortes; algunos "?N" del original eran dados mixtos y se corrigieron a mano). 'def' puede seguir con "none?" en algunas unidades: revisar en 3b. SIGUIENTE: 3b transcribir mejoras (~515) y mandos (58); 3c cartas batalla (objetivos/secundarios/ventajas + mapas) de Core, Skirmish, Recon; 3d rasterizar PDFs tours p.5-12 y battle forces.
FASE 3b en curso: up_txt.py (dict T, claves i) contiene mejoras 0-83 transcritas (montajes u000-u013). Siguiente: umont/u014.png (mejora 84). Marcas '?N' = color de dado sin verificar; 'note' = icono por verificar.
3b: up_txt.py ahora hasta mejora 89 (umont/u014). Siguiente umont/u015.png (mejora 90).
3b: hasta mejora 95; siguiente umont/u016.png (96)
3b: hasta mejora 101; siguiente umont/u017.png (102)
3b: hasta mejora 107; siguiente umont/u018.png (108)
3b: hasta mejora 113; siguiente umont/u019.png (114)
3b: hasta mejora 119; siguiente umont/u020.png (120)
3b: hasta mejora 125; siguiente umont/u021.png (126)
3b: hasta mejora 131; siguiente umont/u022.png (132)
3b: hasta mejora 137; siguiente umont/u023.png (138)
3b: hasta mejora 143 (u023 solo tenia 6: 138-143); siguiente umont/u024.png (144)
3b: hasta mejora 149; siguiente umont/u025.png (150)
3b: hasta mejora 155; siguiente umont/u026.png (156)
3b: hasta mejora 161; siguiente umont/u027.png (162)
3b: hasta mejora 167; siguiente umont/u028.png (168)
3b: hasta mejora 173; siguiente umont/u029.png (174)
3b: hasta mejora 179; siguiente umont/u030.png (180)
3b: hasta mejora 185; siguiente umont/u031.png (186)
3b: hasta mejora 191; siguiente umont/u032.png (192)
3b: hasta mejora 197; siguiente umont/u033.png (198)
3b: hasta mejora 203; siguiente umont/u034.png (204)
3b: hasta mejora 209; siguiente umont/u035.png (210)
3b: hasta mejora 215; siguiente umont/u036.png (216)
3b: hasta mejora 221; siguiente umont/u037.png (222)
3b: hasta mejora 227; siguiente umont/u038.png (228)
3b: hasta mejora 233; siguiente umont/u039.png (234)
3b: hasta mejora 239; siguiente umont/u040.png (240)
3b: hasta mejora 245; siguiente umont/u041.png (246)
3b: hasta mejora 251; siguiente umont/u042.png (252)
3b: hasta mejora 257; siguiente umont/u043.png (258)
3b: hasta mejora 263; siguiente umont/u044.png (264)
3b: hasta mejora 269; siguiente umont/u045.png (270)
3b: hasta mejora 275; siguiente umont/u046.png (276)
3b: hasta mejora 281; siguiente umont/u047.png (282)
3b: hasta mejora 287; siguiente umont/u048.png (288)
3b: hasta mejora 293; siguiente umont/u049.png (294)
3b: hasta mejora 299; siguiente umont/u050.png (300)
3b: hasta mejora 305; siguiente umont/u051.png (306)
3b: hasta mejora 311; siguiente umont/u052.png (312)
3b: hasta mejora 317; siguiente umont/u053.png (318)
3b: hasta mejora 323; siguiente umont/u054.png (324)
3b: hasta mejora 329; siguiente umont/u055.png (330)
3b: hasta mejora 335; siguiente umont/u056.png (336)
3b: hasta mejora 341; siguiente umont/u057.png (342)
3b: hasta mejora 347; siguiente umont/u058.png (348)
3b: hasta mejora 353; siguiente umont/u059.png (354)
3b: hasta mejora 359; siguiente umont/u060.png (360)
3b: hasta mejora 365; siguiente umont/u061.png (366)
3b: hasta mejora 371; siguiente umont/u062.png (372)
3b: hasta mejora 377; siguiente umont/u063.png (378)
3b: hasta mejora 383; siguiente umont/u064.png (384)
3b: hasta mejora 389; siguiente umont/u065.png (390)
3b: hasta mejora 395; siguiente umont/u066.png (396)
3b: hasta mejora 401; siguiente umont/u067.png (402)
3b: hasta mejora 407; siguiente umont/u068.png (408)
3b: hasta mejora 413; siguiente umont/u069.png (414)
3b: hasta mejora 419; siguiente umont/u070.png (420)
3b: hasta mejora 425; siguiente umont/u071.png (426)
3b: hasta mejora 431; siguiente umont/u072.png (432)
3b: hasta mejora 437; siguiente umont/u073.png (438)
3b: hasta mejora 443; siguiente umont/u074.png (444)
3b: hasta mejora 449; siguiente umont/u075.png (450)
3b: hasta mejora 455; siguiente umont/u076.png (456)
3b: hasta mejora 461; siguiente umont/u077.png (462)
3b: hasta mejora 467; siguiente umont/u078.png (468)
3b: hasta mejora 473; siguiente umont/u079.png (474)
3b: hasta mejora 479; siguiente umont/u080.png (480)
3b: hasta mejora 485; siguiente umont/u081.png (486, ultimo)
FASE 3b-UPG: transcripcion textual de las 490 mejoras COMPLETA -> upgrades.jsonl (fuente up_txt.py). Pendiente: verificar dados '?'/iconos (notes), comandos (58) y cartas sin imagen.
mejora 140 = sin imagen (ver upgrades_index.json); sin texto
3b-CMD: montajes cmont/c000..c027 (2 cartas c/u, mapa: montaje n = cartas items[2n],items[2n+1] sin las 2 sin imagen, etiqueta cN pip). Cartas sin imagen: 41 AI Coordination, 47 Assault.
cmd_txt.py (dict C) comienza: transcritas 0-3; siguiente cmont/c001.png (4)
cmd: 0-5 hechos; siguiente cmont/c003.png (c6 Push, c7)
cmd: 0-7 hechos; (Push/Ambush/Assault/Standing Orders genericas: sin texto de reglas salvo Standing Orders=vuelve a la mano). Siguiente cmont/c004.png (c8)
cmd: 0-9 hechos; siguiente cmont/c005.png (c10)
cmd: 0-11 hechos; carta 10 Hondo: 4 pips impresos (cuenta como 1 al armar mano). Siguiente cmont/c006.png (c12)
cmd: 0-13 hechos; siguiente cmont/c007.png (c14)
cmd: 0-15 hechos; siguiente cmont/c008.png (c16)
cmd: 0-17 hechos; siguiente cmont/c009.png (c18)
cmd: 0-19 hechos; siguiente cmont/c010.png (c20)
cmd: 0-21 hechos; siguiente cmont/c011.png (c22)
cmd: 0-23 hechos; siguiente cmont/c012.png (c24)
cmd: 0-25 hechos; siguiente cmont/c013.png (c26)
cmd: 0-27 hechos; siguiente cmont/c014.png (c28)
cmd: 0-29 hechos; siguiente cmont/c015.png (c30)
cmd: 0-31 hechos; siguiente cmont/c016.png (c32)
cmd: 0-33 hechos; siguiente cmont/c017.png (c34)
cmd: 0-35 hechos; siguiente cmont/c018.png (c36)
cmd: 0-37 hechos; siguiente cmont/c019.png (c38)
cmd: 0-39 hechos; siguiente cmont/c020.png (c40)
cmd: 0-40,42 hechos (41 AI Coordination sin imagen); siguiente cmont/c021.png (c43)
cmd: 0-40,42-44 hechos; siguiente cmont/c022.png (c45)
cmd: 0-40,42-46 hechos; siguiente cmont/c023.png (c48; 47 Assault sin imagen)
cmd: 0-40,42-46,48-49 hechos; siguiente cmont/c024.png (c50)
cmd: 0-40,42-46,48-51 hechos; siguiente cmont/c025.png (c52)
cmd: 0-40,42-46,48-53 hechos; siguiente cmont/c026.png (c54)
cmd: 0-40,42-46,48-55 hechos; siguiente cmont/c027.png (c56)
FASE 3b-CMD: 56/58 comandos transcritos -> commands.jsonl (fuente cmd_txt.py). Pendiente: 41 AI Coordination (sin imagen), 47 Assault (generica), Push/Ambush sin texto de reglas. Pips impresos != indice en c10 (Hondo, 4->1 al armar mano) y c40 (Lead from the Front, 1->2).
def dudoso (unidad 2 Pyke Syndicate) resuelto: white (surge defensa: block). FASE 3b COMPLETA salvo verificacion de iconos/dados marcados '?' (69 armas en upgrades) y cartas 41/47. SIGUIENTE: 3c cartas de batalla (cards.json battlefield: standard/skirmish/blitz, deployment/objective/secondary/advantage?) + 3d PDFs.
3c: bmont/b000..b010 (4 cartas, etiqueta bN); battle_index.json (67 entradas, 43 con imagen). Transcribir a battle_txt.py -> battle_cards.jsonl
3c: b0-b3 hechos (battle_txt.py dict B por indice battle_index). Siguiente bmont/b001.png (b4..)
3c: b0-b7 hechos. Siguiente bmont/b002.png (b8..)
3c: b0-b11 hechos (b0-9 = 'deployment' del mod = mision con mapa; b10+ = objective). Siguiente bmont/b003.png (b12..)
3c: b0-b15 hechos. Siguiente bmont/b004.png (b16..)
3c: b0-b19 hechos. Siguiente bmont/b005.png (b20..)
3c: b0-b23 hechos (b20+ = condition/advantage). Siguiente bmont/b006.png (b24..)
3c: b0-b27 hechos. Siguiente bmont/b007.png (b28..)
3c: b0-b31 hechos. Siguiente bmont/b008.png (b32..)
3c: b0-b35 hechos (b34,b35 skirmish = dup de b8,b4; verificar si zonas/mapa difieren en cards.json). Siguiente bmont/b009.png (b36..)
3c: b0-b39 hechos (skirmish b34-b39 son duplicados de las estandar). Siguiente bmont/b010.png (b40..43 skirmish condition)
FASE 3c COMPLETA para standard (b0-b33) y skirmish (b34-b42, duplicados) -> battle_cards.jsonl (con zonas). BLITZ (b43-b66, 24 cartas): sin imagen y sin reglas en los PDFs aportados; solo zonas/mapa del mod. Pendiente: buscar reglas Blitz en web o preguntar. SIGUIENTE: 3d rasterizar PDFs (tours p.5-12, battle forces) y verificar '(?)' de rules_spec.md; luego FASE 4 diseno del motor.
- FASE 3d HECHA: battleforces.json (15 fuerzas; huecos: rango sf de Vestiges y heavy escaramuza Clanes Mando no legibles; glifos P/O/N/R/M perdidos -> mapeo en battleforces.json usa cmd/op/corps/sf/sup/hv) y tours_spec.json (tablas exactas verificadas). rules_spec.md anotado con correcciones.
- SIGUIENTE: (1) buscar reglas Blitz en la web (24 cartas, solo zonas en el mod); si no hay, dejar fuera y avisar. (2) FASE 4: diseño del motor (módulos: datos, estado, reglas/secuencia ronda, movimiento, LOS/cobertura, ataque, keywords, IA, red WebRTC, UI). NO publicar artefactos.
- BLITZ: 2 búsquedas web sin reglas oficiales encontradas (solo existen Skirmish, Recon, Special Operations(DE), Legendary Encounters). DECISIÓN: Blitz queda FUERA del motor (24 cartas con solo zonas, sin texto); se avisa al usuario. No volver a buscar.
- FASE 4 en curso: diseño en engine_design.md.
- H1a HECHO: build_data.py -> app/data/data.json (234 unidades [dups resueltos], 490 mejoras, 58 mandos, 67 batalla, 15 battleforces, tours) + app/img/*.webp (822 imágenes, 22MB). app/index.html = visor mínimo de cartas (esqueleto). Sin publicar.
- SIGUIENTE H1b: constructor de ejército (reglas de puntos 800/500/..., rangos, afiliación, mejoras: tipos/ restricciones, Battle Forces, mercenarios) como módulo app/js/army.js con tests en node; luego H2.
- H1b HECHO: app/js/army.js (validate: formatos standard/skirmish/recon, puntos, rangos, facción, mercenarios, ranuras, restricciones de mejora con alias, Battle Forces) + army.test.js (node). Pendiente menor: unicidad de cartas únicas (data sin flag unique), límite "Limited", Clan/Doctrine/Counterpart especiales, mercenarios con afiliación, retirados (marcar u.retired en datos desde lista de rules_spec l.80).
- SIGUIENTE H1c: UI del constructor (en app/index.html) + marcar cartas retiradas; luego H2 (tablero, despliegue, movimiento).
- H1c HECHO: retired marcado (mejoras 15 claras + 2 mandos; NO marcados los de Saxon/Sabine porque el doc de Battle Forces 2026 los permite) ; app/index.html = constructor de ejército (móvil first: formato/puntos/facción/BF, lista filtrada, mejoras por ranura con restricciones, validación en vivo, guardado localStorage, doble toque = zoom carta). Sintaxis verificada con node; NO probado en navegador (probar con servidor local + Chrome cuando haya herramienta).
- SIGUIENTE H2: tablero 2D (app/js/board.js): campo 6'x3' (72x36"), terreno, despliegue por zonas, rangos en pulgadas (Range 1..5 = tabla en core), plantillas de velocidad, movimiento+cohesión. Estado serializable en app/js/state.js. Empezar por state.js + geometry.js con tests node.
- H2a HECHO: app/js/geometry.js (+test): Range n = 6n" (Half-Range 3"), melee=contacto, gap borde-a-borde círculo/polígono, cohesión=Half-Range, campo 72x36 / 36x36, plantilla velocidad = 3"*speed (CONSTANTE A VERIFICAR), BASES aproximadas (A VERIFICAR: buscar tamaños de base/plantillas en mod.lua/cards.json). CORRECCIÓN IMPORTANTE: glifo "7" del core = HALF-RANGE (3"), no Range 1 (anotado en rules_spec.md 3d-bis).
- SIGUIENTE H2b: (1) buscar en mod.lua/cards.json medidas reales de bases y plantillas (Speed tools, Range ruler) y ajustar BASES/SPEED_LEN; (2) LOS 2D (siluetas, altura de terreno, plantillas Small/Large silhouette) en app/js/los.js; (3) state.js (estado serializable, despliegue, activación/movimiento) + tests.
- H2b parte 1: BASES actualizadas desde mm oficiales (web: tropa 27mm, emplazamiento 40, vehículo pequeño 50, repulsor/AT-RT 70, pesado 100, LAAT 120, tanques 150, pill 100x175); snail/long/epic PROVISIONAL; baseKey(unit) distingue medium vehicle (50mm). SPEED_LEN (3"/punto) sigue SIN VERIFICAR (el mod usa assetbundles, sin cifras). SIGUIENTE: los.js + state.js.
- H2b parte 2 HECHO: app/js/los.js (+test): LOS 3D por muestreo de rayos (silueta = base + altura; Small 1.6", Large 2.6" APROX), terreno {poly,h(pulgadas),type scatter/area/obstacle,cover light/heavy}, área ignorada si se solapa, vehículos bloquean (otras unidades), tropas no; obscured (bloqueo total o terreno no tocado por atacante a <=Half-Range del defensor, o solapar área); coverOf -> none/light/heavy (>=mitad obscured; heavy si alguna por heavy). Pendiente: alturas de silueta reales y casco de vehículos por base; POIs como área heavy (cilindro "7 tall" = Half-Range?).
- SIGUIENTE: app/js/state.js (estado serializable: jugadores, unidades con miniaturas, fases, mano de mando, pool de órdenes, RNG con semilla), despliegue, activación/movimiento/cohesión con tests node. Luego ataque (dice.js + attack.js).
- H2c HECHO: app/js/state.js (+state.test.js): newGame/apply(D,S,action) puro y determinista (RNG mulberry32 en state). Fase Mando (selectCard->revelar->prioridad por pips/dado rojo->nominate (ambos)->issue (prioridad primero; n y filtro de tipo parseados de commands.units)->Order Pool+Pass Pool), Activación (drawToken/activate/pass/endActivation, Rally con dados blancos, Suppressed/Panicked limitan acciones), acción move (despliegue por borde, plantilla, cohesión Half-Range, sin solape), Fase Final (quita fichas, -1 supresión, ronda++ hasta 5). data.json ahora trae nmini (=nº miniaturas, coincide con el nº de la carta) y cmds (mandos por unidad).
- PENDIENTE en state: efectos de cartas de mando, Pass con Advantage, token sacado sin unidad (jugador elige), Commander promoción, VP/objetivos, pase obligatorio, Standby, otras acciones (Aim, Dodge, Recover, Standby, Card actions), Reconfigure, acciones gratuitas con orden libre.
- SIGUIENTE: app/js/dice.js + attack.js (secuencia de 11 pasos: pool de armas por miniatura, dados rojo/negro/blanco, aim/surge, cobertura vía los.js, defensa, heridas, supresión), con tests; caras de dados: ataque rojo/negro/blanco (leer rules/core.txt "Dice"), defensa rojo/blanco. Luego acciones restantes.
- DADOS (deducido, ver tours_spec.json dice_icon_mapping): iconos hit=explosión sólida, crit=engranaje, surge=cuadrado tachado. Extraído atk_surge.json (surge de ataque por unidad: hit/crit/null; unit 31 '?') -> data.json units[].atk_surge. Distribución caras: ataque rojo 5H/1C/1S/1B, negro 3H/1C/1S/3B, blanco 1H/1C/1S/5B (8 caras); defensa rojo 3Bl/1S/2B, blanco 1Bl/1S/4B (6 caras) -- de memoria, el core no lo da en texto.
- tours_spec.json corregido: casualty = SURGE; setback/trait rolls por hit/blank/surge/crit.
- H3a HECHO: app/js/dice.js (caras) + attack.js (+test): parseRange, poolOptions (LOS líder->defensor, banda de alcance, Melee/Engaged, armas elegibles por mini), resolve (tirada, Aim con Precise, surges por carta atk_surge/fichas, cobertura light/heavy con dados blancos, Dodge, Armor/Impact(APROX), defensa roja/blanca, surge_def, Pierce, asignación de heridas, derrota, +1 Supresión si ataque a distancia con hit/crit). Media ~1.4 heridas con 4 dados blancos vs Rebel Troopers a Range 2.
- PENDIENTE attack: líder sustituto al morir, varios pools/defensores adicionales, modificar dados por keywords, Impact exacto (hits->crits), Critical, Ram, Spray/Area, Arsenal, armas de mejora, melee (recolocación), Duelist/etc, retiradas.
- SIGUIENTE H3b: integrar en state.js las acciones attack/aim/dodge/recover/standby (con coste de acción y 'una acción por tipo salvo Move'), end-of-game (VP/rondas), y luego UI de tablero (app/js/board.js) con canvas 2D: dibujar bases, arrastrar minis con plantilla, popup de apilamiento (preferencia usuario: estilo Combat Commander).
- H3b parte 1 HECHO: state.js integra acciones aim/dodge/recover/standby/attack (una vez por activación salvo Move; Standby solo Trooper/Ground Vehicle; no Attack+Standby; cualquier otra acción quita Standby; fin de partida si un bando sin unidades). Tests node de todos los módulos pasan.
- PENDIENTE H3b: Standby reactivo (ataque/move gratuito tras acción enemiga), Withdraw/Engaged en Move, Melee (mover a contacto), pase obligatorio/Pass Pool con Advantage, token sacado sin unidad (elige jugador), VP + battle cards, cartas de mando/mejoras efectos, Commander promotion.
- SIGUIENTE: app/js/board.js (canvas) + popup de apilamiento + vista de partida en index.html (modo "Jugar" local hot-seat vs IA simple), antes de IA/red.
- H4a HECHO: app/js/board.js (+test): Board canvas (pan/pinch/rueda, rejilla 6", terreno, minis por jugador, fichas S/A/D/standby), candidates() y pickAt(): 0 -> nada, 1 -> elige directa, >1 -> popup con cartas reales + "Elegir", cierre solo con ✕ y sin pasar el toque al mapa (preferencia del usuario tipo Combat Commander). index.html: pestañas Ejército/Jugar; "Partida de prueba" (despliegue automático, toque para seleccionar). Sintaxis verificada; NO probado en navegador.
- SIGUIENTE H4b: UI de fases en la pestaña Jugar (elegir carta de mando, nominar, emitir órdenes, activar/drawToken/pass, acciones Move/Attack/Aim/Dodge/Standby/Recover con selección en el tablero, plantilla de movimiento arrastrable, log), manos de mando desde commands por unidad; luego IA aleatoria (ai/random.js) y guardado de partida.
- H4b HECHO: app/js/ai.js (mk RNG propio, buildHand 7 cartas, choose/easy: mando, órdenes, activar, desplegar, mover hacia enemigo con validación vía apply, atacar con mejor arma por mini, aim/dodge/recover) + sim.test.js: 30 partidas IA vs IA completas hasta ronda 5 sin errores. Arreglo en state.js doMove: minis muertas ignoradas (líder = primera viva). Partidas terminan sin ganador (winner undefined) porque aún no hay VP/cartas de batalla.
- SIGUIENTE H4c: UI de fases en pestaña Jugar (humano vs IA fácil): botones de carta de mando, nominar, emitir órdenes (selección en tablero con popup), pool/draw/pass, activar, acciones Move (arrastrar líder + formación automática), Attack (elegir objetivo en tablero), Aim/Dodge/Standby/Recover, log de eventos con dados. Luego: VP + cartas de batalla (objetivo/despliegue/condiciones), medium/hard con auto-aprendizaje, WebRTC, guardado.
- H4c HECHO (sin probar en navegador): app/js/play.js (Play: humano=Imperio vs IA fácil=Rebeldes; panel por fase: mano de cartas con imagen, nominar/emitir órdenes tocando en tablero con popup, sacar ficha/pasar, acciones Mover(toque destino vía AI.moveTo)/Atacar(toque objetivo)/Aim/Dodge/Standby/Recover/Terminar, log de eventos, turno IA con retardo 350ms). ai.js: moveTo(). index.html: botón "Nueva partida". Lógica probada en node (sim + moveTo); la UI solo sintaxis.
- SIGUIENTE H5: reglas pendientes del motor: VP + cartas de batalla (objetivo, despliegue, condiciones) con ganador, Standby reactivo, Withdraw/Engaged/melee, Pass con Advantage, líder sustituto, efectos de cartas de mando/mejoras y keywords; luego IA medium/hard con auto-aprendizaje, WebRTC, guardado, PWA/offline, FAQ, Skirmish/Recon, Tours.
- H5a HECHO: (1) maps/ descargados del mod (Steam) -> maps/maps_all.json (13 mapas: 10 estándar + 3 recon; territorio en celdas de 3" 'B'/'R'/'.' y POIs) añadido a data.json['maps'] (build_data.py ya lo incluye). POIs/territorios leídos de las imágenes de las Map Cards (Payload POIs (57,12),(36,18),(15,24) por lectura de foto; Contact/Payload/Outflank territorios a mano). (2) app/js/mission.js: orient() normaliza a azul-arriba (azul=jugador 0 arriba; gira 180° si azul=1; recon se gira 90°), Contest (líder a <=Half-Range=3" de POI de 2" base y no Panicked [sup>=2*Courage]), Secure (más unidades Contesting), scoreEndPhase para las 10 cartas de Objetivo (Breakthrough, Contact, Outflank, Shifting, Intercept, Payload, Cauldron, Recover, Bunker con heridas/destrucción, Close the Pocket) desde ronda 2. (3) state.js: opts.mission (azul por 4 dados negros: Crits>Hits>Surges), despliegue dentro del Territorio aliado, fin por 12 VP (+ más que el rival) o ronda 5 (desempate por puntos de unidades derrotadas; si no tablas), Cauldron -1 supresión retirada, ASCENSO a Commander (acción 'promote', fase 'promote'), startCommand (sin Commander en ambos: dado rojo, sin cartas), rankOf(). (4) UI: tablero dibuja territorio/POIs/VP; play.js muestra VP y promoción. Tests: mission.test.js, sim 30/30 con misiones.
- PENDIENTE H5a-bis (NO hecho): relocalización de POIs (Shifting Priorities, Payload: colocar POI asegurado por rival a Half-Range -> decisión del jugador), fichas Vanguard (Outflank, + despliegue en zonas cortas), Intel (Intercept), Setup de cartas Secundarias y de Ventaja (21 + 25 cartas: tokens, efectos), selección de cartas (mazo de 9, modificar misión), contestado Breakthrough con Panicked, Bunker 'Corps?' dudoso.
- SIGUIENTE H5b: reglas pendientes del motor: Standby reactivo, Withdraw/Engaged/melee, Pass con Advantage, líder sustituto, efectos de cartas de mando/mejoras y keywords; luego cartas Secundarias/Ventaja, IA medium/hard con auto-aprendizaje (que aprenda a ir a POIs), WebRTC, guardado, PWA/offline, FAQ, Tours.
- PETICIÓN NUEVA (usuario, 15-nov 12:43): "IMPLEMENTAR EN TODOS LOS MAPAS TODAS ESTAS COMBINACIONES" = Legion_1400_Combinaciones_TTS.zip (extraído en /home/claude/combos/x; Indice_1400_combinaciones.csv: 10 Principales(+su mapa) x 10 Secundarias x 14 Ventajas; ventajas de facción: Black Ops/Extreme Discipline=Empire, Coordinated Strike/Rapid Deployment=Republic(GAR), Command Override/Armored Assault=Separatist(CIS), No Time to Lose/Scrambled Orders=Rebel; genéricas: Advanced Intel, Cunning Deployment, Fortified Position, Garrison, Ordnance, Strafing Run). Los textos de las cartas están en data.json battle[10..33] (secundarias=kind objective, ventajas=kind condition). TODAS deben funcionar en los 10 mapas estándar (y las que apliquen en recon). Test final: sim IA vs IA de las 1400 combos (ventaja del CSV asignada a un jugador de esa facción) sin errores.
- PLAN H6 (cartas de misión): H6a infraestructura: cola de decisiones S.pend + acción 'decide' (units/place/choice) con IA y UI; S.objs (activos/fichas); pasar solo con ficha de Advantage (regla Pass Pool); despliegue exacto (herramienta desde borde en Territorio aliado); ganchos del motor (setup, issue, endCommand, firstActivation, startActivation, endActivation, startEnd, defeated, suppressed, panic). H6b ventajas (14) con keywords Infiltrate/Prepared Position/Reinforcements/Coordinate/Incognito/AI. H6c secundarias (10) con activos/Claim/Observation. H6d primarias extra (Vanguard, Intel, relocalización POI Shifting/Payload). H6e UI de decisiones + selector de combinación (los 1400) y test de las 1400.

## H6a/H6b hecho (state.js integrado con CardFx)
- activate difiere el Rally (needRally) hasta resolver decisiones; doRally/endPhase2/moveFree/testFree definidos; pass con ficha Advantage; barricadas; hooks suppress/defeated.
- Arreglados: autoAnswer units (splice), samplePlace (redondeo antes de validar). sim 30/30 con ventajas aleatorias.
- SIGUIENTE: H6c cardsec.js (10 secundarias), H6d extras primarias, H6e UI + selector + test 1400.

## H6c hecho: app/js/cardsec.js (10 secundarias)
- Textos de las cartas: battle_cards.jsonl (standard/objective). Activos en S.objs (holder=uid | 'drop'); acciones de carta: action {t:'card',uid,name:claim|align|recover,obj}; CardFx.cardActions/card/endActivation/onPanic.
- Interpretación Align the Relay: "within Range 3 of both long edges" imposible literal -> cada jugador coloca 1 baliza en cada mitad (y<H/2 / y>H/2), a >=Range1 de bordes cortos.
- attack.js: Observation (reroll 1 dado por ficha), Incognito (solo Range 1; se pierde al atacar/defender hasta fin de ronda); Mission.contesting ignora Incognito; cbonus (Prisoner +1 Courage).
- Test: /tmp/combo.js (10 secundarias x 3 semillas) sin errores.
- PENDIENTE: H6d extras primarias (Vanguard, Intel, reubicar POI), Infiltrate, H6e UI decisiones + selector + test 1400.

## H6d hecho + test 1400 (app/js/combos.test.js; CSV en app/data/combos.csv)
- Primarias: Outflank (Vanguard + despliegue en porción junto a bordes cortos), Intercept (Intel, cadena de decisiones, ganar Intel al final), Shifting/Payload (recolocar POI; payloadBonus tras recolocar), Contact (Precise +1). endPhase2 -> fase 'end3' -> endPhase3.
- `node combos.test.js 0 4` (partes 0..3): 1400/1400 sin fallos IA vs IA (ventaja del CSV al jugador de esa facción; GAR/CIS con ejércitos Republic/Separatist).
- PENDIENTE H6e: UI de decisiones (S.pend: units/place/choice) y de acciones de carta en play.js/board.js; selector Principal x Secundaria x Ventaja (combos.csv -> data.json); Infiltrate exacto con H5b.

## H6e hecho (UI + 1400)
- play.js: menú de partida (Objetivo con su mapa x Secundaria x Ventaja de cada bando, o aleatorio/ninguna), UI de decisiones (units por toque en tablero, choice por botones, place por toque en mapa + Omitir/Girar), botones de acciones de carta, IA responde decisiones. board.js dibuja S.objs, fichas Observation/Vanguard/Intel/Marked/activos.
- Probado en jsdom (/tmp/jsd/ui2.js): partidas completas por UI sin errores JS (10 combos). Bug de carga en navegador corregido (Mission perezoso en attack.js).
- Test 1400: `node combos.test.js i 4` (i=0..3) 1400/1400 OK; auditoria de ventajas (/tmp/audit.js): las 14 producen su efecto.
- LIMITES: la UI de partida solo juega Imperio vs Rebeldes (ventajas GAR/CIS solo en test de motor); Infiltrate/deploy exacto desde borde (H5b) pendiente; Incognito/Observation ya hechos.
- SIGUIENTE (H5b): Standby/Engaged/Withdraw/melee, Pass exacto, lider sustituto, Cover/Armor/Impact exactos, despliegue exacto; luego IA medium/hard, WebRTC, guardado, PWA/offline, FAQ, Skirmish/Recon, Tours of Duty, layouts iPad/PC, selector de ejercitos/facciones en la partida.

## H5b parcial (combate exacto + selector de facciones)
- play.js: menú con facción de cada bando (Empire/Rebel/Republic/Separatist; ejército auto) + ventajas por facción. jsdom OK con las 3 combinaciones probadas.
- attack.js reescrito con orden de pasos del libro: Spray, Cumbersome, Anti-Materiel/Personnel, Assault, Sniper Team (mejora), Critical, cobertura 0-2 (Suppressed+1, Cover X, Sharpshooter X, Blast, Low Profile, Unconcerned), High Velocity, Dodge (Nimble, Block), Ram, Impact->Armor, Primitive, Lethal, Pierce (Impervious, Immune:Pierce), Danger Sense, Uncanny Luck, Poison/Ion/Immobilize (tokens y efectos en state.js), Suppressive, Overwhelm, Versatile.
- fuzz.test.js (ejércitos aleatorios de las 4 facciones) 40/40 OK.
- PENDIENTE: Standby reactivo, Engaged/Withdraw/melee (recolocación tras derrotas), líder sustituto, despliegue exacto desde borde + Infiltrate, Deflect/Guardian, Long Shot, Fixed arcs, Overrun/Beam/Detonate/Arm/Area, keywords de movimiento (Charge, Jump, Agile, Hover, Unhindered...), Immune:*, Relentless/Steady, Marksman, Clone Trooper aim/dodge sharing, Backup.

## H5b (despliegue exacto) — cerrado
- Bug: unidades con Coraje '-' entraban en pánico (nunca desplegaban). Arreglado en state.js (cou!=='-').
- ai.js: guarda si la unidad no tiene mini vivo al acercarse a activos.
- Verificado: fuzz 40/40, sim ok, 1400 combos (0 fallos tras el fix de ai.js; parte 0 reprobada).
- Pendiente H5b: recolocación melé, Deflect/Guardian, Long Shot, arcos fijos, Overrun/Beam/Detonate/Arm/Area/Scatter, keywords de movimiento (Charge, Jump, Agile, Hover, Unhindered, Pivot, Speeder, Scout...), Immune:*, Relentless/Steady, Marksman, Clone, Backup, Transport.

## H5b bloque 2 — Deflect y Guardian (hecho)
- attack.js: woundUnit, guardians(); Deflect (defensor a distancia o Guardian: e->d y 1 herida al atacante si hay e antes de convertir; sin efecto con solo High Velocity o Immune: Deflect); Guardian X cancela hasta X impactos (tras Armor), tira dados del Guardian, +1 Supresión, heridas por blancos. choices.guardian===false lo desactiva (pendiente: decisión humana en UI; la IA lo usa siempre).
- Verificado: fuzz 40/40, sim ok, 1400 combos 0 fallos.
- Siguiente: Long Shot, arcos fijos, Overrun/Beam/Detonate/Arm/Area/Scatter, movimiento (Charge, Jump, Agile, Hover, Unhindered, Pivot), recolocación melé.

## H5b bloque 3 — Long Shot (hecho)
- attack.js: poolOptions(...,ls) +1 alcance máx. a armas Long Shot; resolve opts.longShot gasta 1 Aim antes de relanzar (ese Aim no relanza); state pasa a.longShot; IA lo usa si no hay objetivo normal. Pendiente: botón en UI humana (play.js).
- Verificado: fuzz 40/40, sim ok, combos 1400 ok.
- Siguiente: arcos fijos, Overrun/Beam/Detonate/Arm/Area/Scatter, movimiento (Charge, Jump, Agile, Hover, Unhindered, Pivot), recolocación melé, UI: Guardian y Long Shot humanos.

## H5b bloque 4 — Charge (hecho)
- state.js chargeTrigger (tras Move no libre con mini en contacto de base con enemigo -> decisión 'charge' attack/skip, ataque gratuito solo melé); cardfx effect 'charge'; play.js DEC.charge. Verificado en partidas (3 eventos en 30) + fuzz/sim/combos ok.
- Siguiente: Jump X, Agile X, Hover, Unhindered, Pivot/Reverse, arcos fijos, Overrun/Beam/Detonate/Arm/Area/Scatter, recolocación melé, UI humana Guardian/Long Shot.

## H5b bloque 5 — Jump (hecho, parcial)
- state.js doMove: a.jump exige Jump X (y no Weighed Down), no vale para Withdraw; ignora barricadas de altura <= X. Agile/Hover/Unhindered/Pivot: el motor coloca la unidad libremente (sin plantilla con muescas ni terreno difícil modelado), así que no tienen efecto distinguible hasta modelar terreno difícil/alturas; anotado.
- Verificado: fuzz 40/40, sim, combos ok.
- Siguiente: arcos fijos, Overrun/Beam/Detonate/Arm/Area/Scatter, recolocación melé, UI humana Guardian/Long Shot/Jump, terreno difícil.

## H5b bloque 6 — Fixed: Front/Sides/Rear (hecho)
- attack.js inArc/fixedOk en poolOptions: arco desde el centro de la mini, ang = orientación (frontal ±45°, laterales 45-135°, trasero >135°); defensor con algún punto de su base en el arco. Simplificación: el arco real nace de las esquinas de la base. Orientación = ang (dirección de avance).
- Verificado: fuzz/sim/combos ok.
- Siguiente: Overrun X (8 armas), Scatter (8), Beam/Detonate/Arm/Area (cargas), recolocación melé, UI humana Guardian/Long Shot/Jump.

## H5b bloque 7 — Overrun X (hecho)
- Armas Overrun ya no se usan en ataques normales (en los datos aparecen como "melee"); poolOptions(...,ov) las usa solo en el ataque Overrun, sin alcance/LOS, no cuenta como Ranged ni Melee. state.js overrunTrigger tras un Move no libre: si el segmento inicio->fin del líder (+radios) cruza una mini enemiga -> decisión 'overrun' (attack/skip); máx. X por activación (S.cur.overruns). Verificado con escenario (/tmp/ov.js) + fuzz/sim/combos ok.
- Simplificación: el recorrido es la recta líder inicial->final, no la plantilla real; solo detecta la primera unidad enemiga atravesada.
- Siguiente: Scatter (recolocar minis no líder tras el ataque, unidad small-base), Beam/Detonate/Arm/Area, recolocación melé, UI humana Guardian/Long Shot/Jump.

## H5b bloque 8 — Scatter (hecho)
- attack.js emite scatterOk (arma Scatter, defensor Trooper small con >1 mini viva); state.js apila decisión 'scatter' (place/skip) para el atacante; cardfx effect reordena las minis no líder en formación compacta (Cohesión) alrededor del líder probando giros, sin solapes. El jugador no coloca a mano (colocación automática); mejora futura: colocación manual en UI.
- Verificado con /tmp/sc.js + fuzz/sim/combos ok.
- Siguiente: Beam/Detonate/Arm/Area (fichas Charge), recolocación melé, UI humana Guardian/Long Shot/Jump, luego IA medium/hard, WebRTC, guardado, PWA...

## H5b bloque 9 — recolocación en Melé (hecho) / Beam-Detonate-Arm-Area (N/A)
- state.js meleeContacts/meleeAdvance: tras un ataque melé, atacante y luego defensor reponen en contacto (líder) y Cohesión+contacto (resto) las minis que lo perdieron, hacia una unidad con la que estaban en Melé; colocación automática más cercana (solo bases circulares). Probado con /tmp/ma.js + fuzz/sim/combos ok.
- Beam/Detonate/Arm/Area/fichas Charge: no hay armas ni mejoras con esas palabras en los datos del mod (solo nombres de cartas) -> no aplica.
- Pendiente: UI humana Guardian/Long Shot/Jump; Deflect UI; Immune:*, Relentless/Steady, Marksman, Clone aim/dodge, Backup, Transport, Infiltrate fino, Prepared Position/Reinforcements, Cover/Armor edge cases. Después: IA medium/hard con autoaprendizaje, WebRTC, guardado, PWA, FAQ, Skirmish/Recon, Tours of Duty, Battle Forces, constructor de ejércitos, iPad/PC, popup de apilamiento.

## UI humana bloque 10 (hecho) + publicación
- play.js: botones Jump (sí/no, activa a.jump en el siguiente Move), Long Shot (gasta Aim, a.longShot), Guardian siempre/nunca (acción setGuardian -> S.noGuardian[p]; attack.js lee opts.guardian). Limitación: Guardian es política fija por partida, no decisión por ataque (mejora futura: decisión por ataque).
- El usuario pidió "Publica" (15-nov): artefacto https://claude.ai/artifact/Y1UJwPQkNWWoJm4HXt4NEP (slug fb1c20de-...). Límite 512 archivos/artefacto: 370 imágenes sueltas + pack/p0.json (325 imágenes en base64, cargador/shim en index.html). Esta versión de UI aún NO está republicada: solo republicar si el usuario lo pide.
- Siguiente: Immune:*, Relentless/Steady, Marksman, Clone aim/dodge, Backup, Transport, Infiltrate fino, Prepared Position/Reinforcements, Cover/Armor bordes; luego IA medium/hard, WebRTC, guardado, PWA, FAQ, Skirmish/Recon, Tours of Duty, Battle Forces, constructor de ejércitos, iPad/PC, popup apilamiento.

## H5b bloque 11 — keywords de unidad (hecho)
- Relentless (ataque gratuito tras Move, cualquier arma) y Steady (solo a distancia): decisión 'freeatk' con opciones 'atk:<uid>' por objetivo (el humano elige objetivo) o skip. Marksman (Aim post-surge: blank->hit, hit->crit; sin relanzar). Weak Point X: Front/Rear/Sides (Impact X si el líder atacante está en el arco). Immune: Melee Pierce. Reliable X (surge al empezar Activación). Defend X (Dodge al recibir Orden). Inspire X (quita Supresión a aliados a Range 2 al terminar la activación; automático).
- Verificado: fuzz 40/40, sim ok, combos 1400 ok, UI jsdom ok, eventos freeAttack/inspire en partidas.
- Lista larga aún sin implementar (ver scan): Arsenal, Scale, Tactical, Reposition, Scout, Speeder, Unhindered, Exemplar, Independent:*, Dauntless, Duelist, Death From Above, Bounty, Enrage, Sentinel, Gunslinger, Hover, Transport, Heavy Weapon Team, Override, Spur, Programmed, Disengage, Shielded, Mastery de Jedi, Detachment/Entourage/Retinue/Coordinate/Direct/Aid/Compel (órdenes y mando), Equip, Mercenary, acciones de carta (Observe, Spotter, Strategize, Take Cover, Calculate Odds, Repair, Self-Destruct, Bolster, Quick Thinking, Distract).

## H5b bloque 12 — Shielded/Ion, Enrage, Duelist, Sentinel, Recharge (hecho)
- Shielded X (u.sh = fichas activas; auto-usa las necesarias contra ataques a distancia), Ion X voltea escudos, Recharge X en Recover; Enrage X (>=X heridas: gana Charge y Coraje "-"); Duelist (Pierce 1 al gastar Aim en melé; Immune: Pierce al esquivar en melé); Sentinel (Standby a Range 3). Verificado: fuzz/sim/UI/combos ok; escudos activos en partidas (11 eventos).
- Pendiente de UI: mostrar fichas de Escudo (badge) y decidir cuántos escudos voltear (ahora auto).
- No implementados por depender de modelos ausentes: Death From Above (alturas de terreno), Gunslinger (varios defensores), Dauntless (movimiento libre decidido tras Rally), Exemplar, Independent:*, Scout/Speeder/Reposition/Hover (movimiento libre sin plantilla con muescas), acciones de carta y mando.

## H5b bloque 13 — acciones de carta de keywords (hecho)
- state.js ucardActions/ucardCands/doUcard (acción {t:'ucard',uid,name}): Observe X (enemigo a Range 3 con LOS: X fichas de Observación), Spotter X (aliados a Range 2: Aim), Bolster X (Surge), Strategize X (+1 Supresión propia; aliados Aim+Dodge), Calculate Odds (aliado Trooper Range 2 LOS: Aim+Dodge+Supresión), Quick Thinking (Aim+Dodge propios). "(free action)" no gasta acción; una vez por activación. Objetivos por decisión 'units' (humano elige; IA aleatorio). UI: botones; IA los usa 50%. 272 usos en 40 partidas; fuzz/sim/UI/combos ok.
- Pendiente de este bloque: Take Cover, Repair, Self-Destruct, Distract (libre), Independent:*, Exemplar, Dauntless, Gunslinger. Luego mando: Detachment/Entourage/Retinue/Coordinate/Direct/Aid/Compel, Equip, Mercenary.

## H5b bloque 14 — Take Cover, Independent, popup de efectos automáticos (hecho)
- Take Cover X (como Spotter pero Dodge). Independent: (al empezar la Activación, sin Orden): tokens indicados; "A or B" -> decisión 'indep'; "Move" no implementado.
- play.js: evText ampliado + popup "Efecto automático" con botón OK (cola) para eventos AUTO (independent, inspire, shield, ionShield, scatter, meleeAdvance, deflect, guardian, marksman, ucardTargets) según preferencia del usuario (anunciar lo que el motor hace solo).
- Verificado fuzz/sim/UI/combos ok.
- Pendiente: Independent: Move, Repair, Distract, Self-Destruct, Exemplar, Dauntless, Gunslinger; mando (Detachment/Entourage/Retinue/Coordinate/Direct/Aid/Compel), Equip, Mercenary; luego IA medium/hard, WebRTC, guardado, PWA, FAQ, Skirmish/Recon, Tours of Duty, Battle Forces, constructor de ejércitos, iPad/PC, popup de apilamiento.

## IA media/difícil con autoaprendizaje (hecho)
- ai2.js: genera K candidatos con la política fácil (7 media / 14 difícil), simula cada uno con N dados distintos (3/5) sobre copias del estado y elige el de mayor valor w·f. Rasgos f: valor de unidades (puntos×heridas restantes), VP, supresión, fichas, tempo, VP proyectados si la ronda acabase ya (Mission.scoreEndPhase sobre copia). Pesos W por defecto [2,1,0.3,0,1,0,3]: media vs fácil ~60% (40 partidas) frente a 50% con pesos 0.
- Aprendizaje: (1) train.js (estrategia evolutiva en procesos paralelos; escribe data/ai_weights.json; tras 2 generaciones ningún candidato superó la base); (2) en línea: AI2.learn(won) tras cada partida (regresión logística), guardado en localStorage 'legion_aiw'.
- play.js: selector Dificultad IA (Fácil/Media/Difícil) en el menú; ai2.js añadido a index.html. Tests: fuzz/sim/UI/combos ok.
- Pendiente: más rasgos (posición/objetivos/LOS), entrenar más (muchas generaciones), la IA difícil aún no supera claramente a media; guardado de partida, PWA/offline, FAQ, WebRTC, Skirmish/Recon, Tours of Duty, Battle Forces, constructor de ejércitos, iPad/PC, popup de apilamiento.

## Guardado/PWA/FAQ
- play.js: saveGame/savedGame/resume (localStorage 'legion_game'), botón "Continuar partida guardada". Probado en jsdom (guardar→resume, estado idéntico).
- PWA: manifest.webmanifest, icons/, sw.js (caché de todos los ficheros; subir V al cambiar), registro en index.html solo con http(s).
- FAQ: botón flotante en index.html, data/faq.json (glosario de keywords + erratas FR extraído de rules/keywords_core.txt; 92/135 keywords con texto).
- Pendiente: zoom con doble toque en carta, WebRTC con código manual, Skirmish/Recon, ToD, Battle Forces, constructor de ejército, layouts iPad/PC, popup de apilado.

## Zoom y humano vs humano
- index.html: visor de imagen (doble toque/doble clic en cualquier <img>, cierra al tocar).
- js/net.js: WebRTC DataChannel con códigos manuales (oferta/respuesta base64, STUN de Google). play.js: H/A mutables, NET; anfitrión autoritativo (aplica acciones del invitado, difunde estado 'st'), invitado = jugador 1. Menú: "Crear partida (anfitrión)" / "Unirme con código". Probado con canal simulado en jsdom (/tmp/jsd/net2.js): partida completa, estados idénticos. No probado con WebRTC real.
- Pendiente: Skirmish/Recon, ToD, Battle Forces, constructor de ejército, layouts iPad/PC, popup de apilado, guardado de partida en línea.

## Constructor de ejército y formatos
- js/builder.js: Builder.gen (ejército aleatorio legal por formato, 60/60 válidos en 3 formatos × 4 facciones) y Builder.ui (constructor con mejoras y validación via Army.validate). Menú: selector de formato (Demo/Estándar 800/Escaramuza 500/Recon 600) + "Construir mi ejército…" (localStorage 'legion_army'); la IA recibe ejército generado. Partidas completas probadas en jsdom (/tmp/jsd/fmt.js).
- Red: el invitado bloquea nuevos envíos hasta recibir estado (NETWAIT). Un atasco intermitente en net2.js no se pudo reproducir en las últimas 40 ejecuciones.
- Comparativa de archivos (15-nov): catálogo takras 2.0 tiene 249 mandos y 63 ToD frente a 58 y 14 del mod; costes del catálogo = errata 17-06-2026. Los .7z nuevos de Steam son de Kill Team (descartar).
- Pendiente: ampliar mandos/ToD con catálogo 2.0 (requiere texto de cartas), Battle Forces en el menú, ToD, popup de apilado, layouts iPad/PC.

## Mandos oficiales AMG (15-nov)
- Fuente: 5 PDF oficiales de mandos (render 300 dpi, rejilla x0=186,y0=91, carta 726x1039). Scripts en /home/claude/cmp/off (ext.py, body.py, units.py, merge.py, into.py); merged.json = 178 cartas con nombre, pips (conteo de círculos), línea de unidades y texto OCR.
- data.json commands: 58 -> 190 (39 del mod con imagen oficial, 132 nuevas con fx:false, texto OCR, iconos de rango en 'units' marcados con ' ?'). Copia previa: /home/claude/x/data_backup_pre_cmd.json. buildHand excluye fx===false. FAQ muestra todas (faq.json 'cards').
- Pendiente: automatizar efectos de las 132 nuevas (cardfx), leer iconos de rango de la línea de unidades, revisar texto OCR; mismo proceso para unidades/mejoras/ToD/Battle Cards; Battle Forces mercenarias; popup de apilado; layouts iPad/PC. Combos partes 1 y 3 sin correr tras este bloque.

## Órdenes de cartas con unidad nombrada (15-nov, tarde)
- state.js: parseOrders admite "NOMBRE", "A & B", "A OR B", "NOMBRE & N [filtro] UNITS" -> {n,filter,named,any}; namedUnits(); nominate exige unidad nombrada (regla p.22); issue exige orden a las nombradas + n. ai.js/play.js adaptados; buildHand(D,fac,r,defs) solo admite cartas nombradas si el ejército las incluye (defs aún no se pasa desde play.js).
- Líneas de unidades corregidas a mano (12); solo "Moment of Consideration" queda con iconos sin leer.
- HALLAZGO: ningún efecto de texto de carta de mando está automatizado (tampoco en las 58 del mod): solo pips y órdenes. Falta el sistema de efectos de mando completo (cardcmd.js): empezar por patrones "When a unit is issued an Order with this card, it gains N X token(s)", "NAME gains KEYWORD this Round", tokens al Commander, etc.
- Atasco intermitente en /tmp/jsd/net2.js sigue sin diagnosticar (net6.js imprime avisos cuando ocurre).

## Efectos de cartas de mando (15-nov, noche)
- js/cardcmd.js: SPEC por nombre de carta con cláusulas (issued/reveal; tok, kw, choose, tokPer, only, who). Hooks en state.js: CardCmd.onReveal (tras revelar) y CardCmd.onIssue (al emitir). Elecciones via CardFx.effects.cmdOpt/cmdMove (S.pend). Evento 'cmdfx' (popup AUTO). Test: node cardcmd.test.js.
- 17 cartas automatizadas (campo auto:true, sin fx:false). Quedan 122 oficiales con fx:false y ~50 del mod sin efecto (sin marca). handPip = pips para construir mano ("treat this card as though it has N pips"); pip = impreso (Insolence 4, Lead from the Front 1, Sorry About the Mess 0).
- buildHand usa defs del ejército (cartas con unidad nombrada solo si está en el ejército).
- El "atasco" de net2.js era del arnés de prueba (el anfitrión actuaba con decisión pendiente del invitado); corregido, 10/10.
- Siguiente lote: keywords por ronda aún no implementadas en motor (Dauntless, Demoralize, Disengage, Outmaneuver, Agile, Gunslinger, Ruthless, Teamwork, Tactical, Jedi Hunter, Spur, Inconspicuous) y cláusulas "at the start of X's next Activation", "this Round each time…".

## Glosario corregido y keywords (15-nov, 19:40)
- AVISO: rules/keywords_core.txt está extraído a dos columnas MEZCLADAS (encabezado de una columna + texto de la otra, p.ej. "AGILE X" seguido del texto de Allies of Convenience). NO usarlo por encabezado. Fuente correcta: rules/kw2.txt y rules/kw2.json (pp. 46-62 del core PDF en z/…1aiFxrz….pdf, por columnas x=0..300 y 298..612). faq.json reconstruido (133/140; faltan Indomitable, Infiltrate, Pulling the Strings, Quick Thinking, Repair, Spotter, Weak Point).
- Motor: nuevas Agile X, Tactical X (tras Standard Move, también gratuito), Outmaneuver (Dodge anula críticos), Disengage (Trooper trabado con 1 sola unidad mueve normal), Target X y Disciplined X (al recibir Orden; Disciplined pregunta cuántas). Evento 'kwtok'.
- Revisadas contra texto correcto: Reliable, Precise, Impervious OK. PENDIENTE auditar el resto de keywords ya implementadas contra kw2.json (Arsenal, Scout, Jump, Speeder, Wound, Field Commander… varias sin implementar).
- Mandos automatizados: 19 (añadidas Preservation Protocols, Evasive Maneuvers).
- Siguiente: Demoralize, Dauntless, Gunslinger, Ruthless, Teamwork, Spur, Inconspicuous, Jedi Hunter; cláusulas "next Activation" y "this Round each time"; auditoría de keywords.

## Auditoría de keywords (15-nov, 20:00)
- Unidad: 51 con código, 87 SIN implementar (lista con `python` en este bloque: Arsenal 18 unidades, Scout 12, Speeder 11, Unhindered 13, Reposition 16, Scale 16, Equip 20, Mercenary 30, Master of the Force 11, Direct 11, Detachment 10, Entourage 9, Exemplar 9, Retinue 8, Aid 8, Hover 8, Bounty 7, Compel 7, …). Arma: todas con código.
- Revisadas contra kw2.json y correctas: Armor, Block, Low Profile, Danger Sense, Nimble, Inspire, Uncanny Luck, Unconcerned, Charge, Defend, Reliable, Precise, Impervious. Corregida: Indomitable (ahora cuenta si la concede una carta). Sin revisar aún: Bolster, Calculate Odds, Coordinate, Cover, Deflect, Duelist, Enrage, Guardian, Immune, Incognito, Independent, Marksman, Observe, Prepared Position, Recharge, Reinforcements, Sentinel, Sharpshooter, Shielded, Strategize, Take Cover, Weighed Down, Field Commander, Jump, AI, Infiltrate, Quick Thinking, Spotter, Weak Point.
- Nuevas: Demoralize X (elección por ficha), Dauntless (elección + Move gratuito), Jedi Hunter (surge→crítico contra unidad con ranura Force). Mandos automatizados: 21.
- Siguiente: Arsenal, Scout, Master of the Force, Spur, Gunslinger, Ruthless, Teamwork, Inconspicuous; terminar revisión de las 29 sin revisar; más cartas de mando.

## Mejoras y Arsenal (15-nov, 20:20)
- HALLAZGO: las cartas de mejora no tenían NINGÚN efecto en partida (solo puntos/validación en el constructor). Ahora state.js applyUpgrades() al crear la unidad: miniaturas añadidas ("Add N … miniature", mini.up), armas de la mejora en u.xw (solo dados conocidos; 69 de 218 armas tienen '?' en dados y se omiten; Grenades = todas las minis, resto = mini añadida o líder), keywords "This unit gains …" (lista blanca KWOK) en u.kwAdd. Attack.weaponsOf(D,u) = armas de carta + u.xw (usar siempre esto, no def.weapons).
- Arsenal X: autoChoices elige hasta X armas por mini; buildPool valida (sin repetir, máx X). Las armas las sigue eligiendo el motor (pendiente: elección del jugador, repartir en varios pools/objetivos).
- NO automatizado de mejoras: texto restante (Exhaust, acciones de carta, Leader, Sidearm, Cache, Reconfigure, ranuras extra, Counterpart, Flaw…), umbral de heridas propio de minis añadidas, dados '?' (re-extraer de PDF oficiales DOC51_*_Upgrades).
- Siguiente: re-extraer mejoras desde PDF oficiales (dados por color), elección de armas por el jugador, resto de keywords, más mandos.

## Mejoras oficiales: dados (15-nov, 20:45)
- /home/claude/cmp/upg: 7 PDF oficiales de mejoras renderizados a 300 dpi, 486 recortes (cards/*.png), up.json (OCR), match.json (251 de 490 mejoras de datos emparejadas con carta oficial; el nombre del pie en cursiva se lee mal, se empareja por nombre o por texto), dice.py = detector de color de dados (rombo blanco relleno = blanco, rombo oscuro con dígito claro = negro, rojo) VERIFICADO a ojo en 16 cartas.
- data.json upgrades: 52 armas corregidas con el color oficial (35 con '?' resueltas + 17 que el mod tenía mal, p.ej. Concussion Grenades black1, T-21B white2,black2, Twin Blaster Cannons black6). Quedan 34 armas con '?' (sus cartas no se emparejaron). Campo official:true en las 251 emparejadas.
- RIESGO: las armas de las UNIDADES vienen de la misma transcripción del mod (hubo fixdice*.py); hay que verificarlas con dice.py sobre los PDF oficiales de unidades (DOC51_*_Units, DOC13_Mercenary_Units/Ewoks). También puntos: el OCR de puntos de mejoras no es fiable aún (prefijo '1' espurio); T-21/RT-97C Stormtrooper oficiales 20/22 vs datos 22/24.
- Combos 1400/1400 y net2 OK antes de este bloque.

## Unidades oficiales: dados (15-nov, 21:05)
- /home/claude/cmp/uni: 7 PDF oficiales de unidades (cartas apaisadas giradas 90° en la rejilla; recorte + rotate(-90)), 367 recortes (208 frentes, 159 dorsos), un.json (título OCR, front), ud.py (dados por fila de arma + nombre del arma), fronts.json.
- Comparación con data.json: 89 de 151 nombres de unidad con carta oficial; 159 armas coinciden en color, 5 diferían -> corregidas 4 tras ver la carta (Swoop Vibro-Ax red1 white2; Sleeper Cell Blaster Pistols melee white1 black1; Leia Martial Arts black3 y Leia's Blaster alcance 1-3; Dooku Force Lightning black6). Anakin "Mounted Jedi General" no tiene carta oficial en los PDF.
- SIN verificar: 62 nombres de unidad sin carta emparejada (título OCR con ruido o no están en estos PDF), 39 armas no encontradas, alcances de armas, puntos (dorso), defensa/heridas/coraje/velocidad, keywords de unidad.

## Unidades oficiales: stats (15-nov, 21:30)
- /home/claude/cmp/uni/kw.py -> un2.json (keywords OCR, velocidad por barras rosa, heridas, defensa por color del cubo, puntos del dorso), umatch.json (id unidad -> recorte; 116 unidades comparadas; OJO variantes: unidades con el mismo nombre pueden emparejar con la carta de otra variante/facción; se exige prefijo de facción y heridas iguales antes de corregir).
- Corregido en data.json tras zoom: defensa de 10 unidades (Han Solo UG blanco, AT-RT República rojo, Veers rojo, Inferno Squad rojo, LAAT Imperio blanco, ISP blanco, B1 blanco, STAP blanco, Geonosian Warriors blanco, T-Series blanco); surge de ataque de 6 (icono con hueco = crítico, macizo = impacto) y surge de defensa de 7. AT-RT rebelde (id 26) sin carta rebelde localizada: se deja como estaba.
- Keywords: las listas coinciden salvo ruido de OCR (sin diferencias reales claras). Velocidad/heridas: sin diferencias reales.
- PUNTOS: los datos del mod mezclan valores (p.ej. Vader 190 vs carta oficial 170; Kallus 90 vs 70; Rebel Commandos 42 vs carta 48 [errata 42]). Regla a aplicar: coste = carta oficial impresa, y en modo torneo la tabla de erratas 17-06-2026 (rules/errata_fr.txt). OCR de puntos del dorso aún con errores (un dígito perdido en ~8); catalogo.json trae 'coste' (parece errata aplicada) para cruzar.
- Sin verificar: 59 nombres de unidad sin carta emparejada; alcances; coraje.

## Puntos (15-nov, 21:50)
- /home/claude/cmp/errata_pts.json: tabla de erratas oficial (DOC56, 17-06-2026) parseada: 96 filas nombre/OLD(impreso)/NEW. 67 de 72 coincidencias tenían en datos el valor impreso => el mod trae casi siempre el coste impreso.
- data.json: unidades y mejoras con errata llevan pointsPrinted y pointsErrata, y points = errata (las erratas mandan). 106 cartas con errata (90 cambian). Mapeo manual de 26 filas con nombre distinto (Squad, gunners, etc.). Revertidas 3 asignaciones erróneas (Rebel Veteran, Rebel Trooper, Heavy Laser Cannon).
- Tras errata: 156 unidades = catalogo.json; 14 distintas: 6 corregidas con carta oficial leída (Swoop 70, Iden 115, Vader 170, Kallus 70, Vader Apprentice 155, Anakin Chosen One 170); 7 puestas al valor del catálogo SIN verificar en carta (Luke Jedi Knight 165, IG-11 105, Din Djarin 95, Clone Commandos 90, Aqua Droids 78, Geonosian Engineers 55, Savage Opress 90; campo pointsSrc); BX Commandos se queda en 64 (carta leída 64, catálogo 60).
- Puntos de MEJORAS sin errata: no verificados contra carta (OCR de puntos de mejoras no fiable).
- Pendiente: selector "coste impreso / erratas" en el constructor (ahora siempre erratas).

## Elección de armas y Scout (15-nov, 22:10)
- play.js weaponPicker(uid,tid,ls,auto,cb): popup (✕ cierra y vuelve a modo ataque) con armas elegibles por miniatura, conmutables, máx. Arsenal X por mini, botón "aplicar a todas" si todas tienen las mismas opciones; solo aparece si alguna mini tiene más armas elegibles que las que puede aportar. PL._wp expuesto para test (/tmp/jsd/wp.js). La IA usa autoChoices. Ataques gratuitos (charge/standby/freeatk) siguen con autoChoices (pendiente).
- Scout X: al activar una unidad no desplegada, elección usar/omitir -> Move gratuito de velocidad X para desplegar (cmdMove; freePos admite unidad sin desplegar). La IA lo omite (autoMove devuelve skip si no hay posición).
- Pendiente: repartir ataque en varios pools/objetivos; puntos de mejoras sin errata; emparejar cartas restantes; alcances; coraje; keywords restantes (~84); mandos (21/190 con efecto).

## Mandos lote 3 (15-nov, 22:35)
- cardcmd.js: efectos diferidos S.cmdNext ({uid,p,card,when:'start'|'end',tok|recover|choose|aura}) resueltos en CardCmd.onAct (hooks en startActivation y endActivation de state.js) y borrados en endRound; near(D,S,uid,d,own,pred); tokPer 'alliesWithin6'; filtro smalltrooper.
- Iconos de alcance en texto de mandos: /home/claude/cmp/off/rng.py detecta círculos negros 35x35 con dígito (iconos de rango ~26x26 sin dígito). 34 cartas con texto corregido a "[N]" (txt_fixed); 13 pendientes de arreglo manual (Armored Cavalry, His Eminence, Mechanical Carnage, Whistling Birds, A Beautiful Friendship, You Serve Your Master Well, I Am a Jedi, Corellian Spike, Have I Ever Let You Down?, Take That Clankers!, Hello There!, Brutal Enforcer, Trained in Your Jedi Arts).
- Icono de rango: triángulo ▲ = Corps (confirmado con Coordinated Fire: mod "3 CORPS UNITS" = oficial "3 ▲ UNITS").
- Mandos con efecto: 26/190 (nuevos: Pulse Scan, We're Not Programmed, A New Beginning, Master Of Evil, General Kenobi).

## Filtros de órdenes (15-nov, 22:55)
- BUG corregido en state.js matchesFilter: antes "A OR B" solo comprobaba la primera coincidencia y los subtipos (DROID/CLONE/WOOKIEE/EWOK/MANDALORIAN TROOPER, GALACTIC EMPIRE, COMMANDER/OPERATIVE, AI) se ignoraban (cualquier Trooper valía). Ahora cada alternativa OR exige todos sus términos. parseOrders acepta "2 TROOPERS"/"1 VEHICLE" sin UNITS. Comprobación: node /tmp/po2.js lista cada línea de órdenes y cuántas unidades la cumplen.
- Siguen DESCONOCIDO (n=0): líneas con '?' del mod (1 CORPS OR SPECIAL FORCES? UNIT, 1 SPECIAL FORCES OR 1 SUPPORT? UNIT, 1 COMMANDER AND 2 CORPS? UNITS…), "2 TROOPER UNITS & 2 VEHICLE UNITS", "EACH ELIGIBLE UNIT".
- Iconos de rango: plantillas en /home/claude/cmp/rank_tpl.npy (de la esquina de cartas de unidad) y /home/claude/cmp/off/rankicons.json; fiable para Corps/Support/Heavy/Operative con score>=0.85, confunde Special Forces con Corps y a veces no ve Commander -> no usar a ciegas. Moment of Consideration = "3 CORPS OR HEAVY UNITS".

## Nominación, órdenes agrupadas, textos (15-nov, 23:20)
- AVISO: rules/core.txt TAMBIÉN está extraído con columnas mezcladas (p.ej. p.22: la lista de criterios quedó en otra columna). Para leer una regla exacta, renderizar la página del PDF (z/…1aiFxrz….pdf, pdftoppm) o extraer por columnas (-x 0 -W 300 / -x 298 -W 314).
- Regla p.22 verificada en imagen: criterios para emitir orden = (a) la unidad no ha recibido ya una Orden en esta Fase de Mando, (b) cumple el tipo de la carta. Sin alcance. Nominar: unidad nombrada por la carta; si no, "any 1 [Commander] unit". Field Commander: puede ser nominada con carta no específica.
- state.js nominees(D,S,p): nombradas -> Commander o Field Commander -> (si no hay ninguna) Operative como salvaguarda. Antes se permitía nominar cualquier Operative. ai.js/play.js usan nominees.
- parseOrders: "EACH ELIGIBLE UNIT" (n=99) y "N A UNITS & M B UNITS" (groups; validación por grupo en issue; IA y UI adaptadas). Quedan 4 líneas DESCONOCIDO, todas del mod con '?'.
- 13 textos de mando transcritos a mano desde el recorte (alcances y iconos incluidos). faq.json cards: fx = auto.

## Auditoría de reglas básicas, parte 1 (15-nov, 23:45)
- rules/core2.txt = reglamento básico pp.1-45 extraído por columnas (marcadores "=====PAGE n L/R"). Usar este, no core.txt.
- Revisado contra código: Fase de Mando (p.21-22) y activación/Rally/pánico (p.23-24, p.15).
- Diferencias corregidas: (1) Pánico: faltaba la regla "Commanders and checking for Panic" (coraje más alto de un Commander aliado a Range 3; coraje nulo => nunca Pánico; Field Commander cuenta con coraje 2) -> Mission.panicCourage(D,u,S), usada en doRally y Mission.panicked(D,u,S). (2) selectCard: carta de unidad solo si la unidad nombrada está viva en tu ejército ("or"=alguna, "and/&"=todas). (3) Efectos al revelar: empieza el jugador Azul.
- Coincide: desempate de pips con dado rojo, Rally con dados blancos (rojo con Indomitable), Suppressed = 1 acción menos, Panicked = sin acciones y quita supresión = coraje al final.
- PENDIENTE de auditar: resto de p.24 (Make Actions), despliegue p.24R, movimiento p.25-29, ataque p.30-36+, fin de ronda, preparación p.16-20, objetivos p.20, y orden de resolución de efectos de mando (5 pasos p.21).

## Auditoría de reglas básicas, parte 2 (16-nov, 00:05)
- Revisado: Make Actions y despliegue (p.24), Standby (p.37), Remove Tokens (p.38), secuencia de ataque (p.30), Apply Dodge and Cover / Modify / Roll Defense (p.34), Assign Suppression (p.36).
- Corregido: (1) una unidad sin desplegar no puede hacer otra acción antes de Desplegar con un Move (doAction). (2) Supresión dada por Demoralize, Dauntless y cartas de mando pasa por CardFx.addSupp (no afecta a vehículos ni coraje nulo, quita Standby, dispara onSuppressed).
- Coincide: acciones una vez por activación salvo Move; Standby solo Trooper/Ground Vehicle, no con Attack, se pierde al mover/atacar/actuar/ganar supresión; cobertura (mitad de minis ocultas, pesada si alguna por terreno pesado, Suppressed +1, pool de dados blancos por impacto, ligera anula con bloqueo, pesada con bloqueo y surge); supresión al defensor en ataque a distancia con algún impacto/crítico; fin de ronda quita Aim/Dodge/Observation/Surge/Standby y 1 Supresión.
- Diferencias NO corregidas (elección del jugador que el motor hace solo): gastar Dodge es opcional y puede gastarse sin impactos; Recover quita "cualquier número" de supresión y endereza cartas agotadas (no hay sistema de Exhaust); Rally/Inspire reparto.
- PENDIENTE de auditar: movimiento p.25-29, LOS/armas/backup/pools p.30-33, heridas y bajas p.35-36, preparación p.16-20, objetivos p.20, apéndices p.39-45.

## Auditoría de reglas básicas, parte 3 (16-nov, 00:30)
- MOVIMIENTO: el reglamento no da la longitud de las herramientas. El mod de TTS sí (mod.lua l.37605: aStart = ((tool - notch + base)*0.5)/25.4): distancia útil entre bordes de peana = 75/125/175 mm (peana pequeña) y 69/119/169 mm (peanas con muesca). El motor usaba 3"/6"/9" (velocidad 2 y 3 demasiado largas). Corregido en geometry.js templateLen(speed,notched) y canMoveTo(...,notched); state.js y ai.js pasan notched = baseKey!=='small'.
- BACKUP (p.31) no estaba implementado: añadido en attack.js (Trooper Commander/Operative defensor, ataque a distancia con líder atacante fuera de Range 2, a media distancia y con LOS del líder de una unidad aliada Corps Trooper no Suprimida ni Incognito -> anula hasta 2 impactos; evento 'backup', popup).
- Revisado y coincide: declarar defensor (alcance de algún arma y LOS del líder), minis elegibles por LOS propia, arma a distancia no en Melee, alcance medido desde el líder.
- No implementado: repartir armas en varios pools/defensor adicional; "armas con el mismo nombre al mismo pool"; armas de mejora "solo la miniatura indicada" (hecho para minis añadidas).
- PENDIENTE de auditar: resto de movimiento p.25-29 (bases con muesca, pivotes, atravesar minis/terreno, melee, withdraw), LOS p.30-31, relanzar p.33, heridas y bajas p.35-36, preparación p.16-20, objetivos p.20, apéndices p.39-45; elecciones de Dodge y Recover.

## Auditoría de reglas básicas, parte 4 (16-nov, 00:50)
- Heridas (p.35): añadido el tope por LOS en ataques a distancia (las heridas no superan el umbral total de las minis del defensor a la vista de alguna mini atacante; evento 'losCap'). Coincide: mini más herida primero, líder el último, sustitución de líder.
- js/rules.test.js: pruebas de Backup, pánico con Commander y longitudes de herramienta.
- Revisado y coincide en lo modelado: Standard Move (colocar líder en contacto con la herramienta; herramienta de velocidad menor permitida), atravesar miniaturas sin acabar solapando, Engaged (solo Troopers; no mueve, no ataca a distancia ni es objetivo a distancia), Withdraw (velocidad 1, no con Standby/ataque, no entrar en melee esa activación), entrar en melee y recolocación tras bajas (meleeAdvance).
- Simplificaciones que siguen (el reglamento da la elección al jugador): colocación de las minis no líder (formación automática), elección de la mini que recibe heridas (automático: más herida, luego índice; las minis de mejora son las últimas), gasto de Dodge, Recover parcial, reparto de Inspire.
- Terreno: solo barricadas/obstáculos básicos; sin alturas, Climb, terreno difícil, siluetas.
- PENDIENTE de auditar: bases con muesca/pivotes p.26, LOS p.30-31, relanzar/cancelar/upgrade p.33, preparación p.16-20, objetivos p.20, apéndices p.39-45.

## Bloque: elección de bajas por el defensor (p.35)
- attack.js: Attack.resolve acepta opts.askCasualty / opts.casualty (orden de "tipos" de mini: 'b' básicas, 'u<id>' añadida por mejora). Orden: líder último > más herida primero > orden elegido. Si hay elección real (>=2 tipos entre minis sanas no líder y no mueren todas) devuelve {ask}.
- state.js: en apply0, si doAction devuelve askCasualty se descarta la ejecución, se parte de S0 (mismo RNG) y se encola choice eff:'casualty' para el dueño del objetivo; al decidir, CardFx.effects.casualty repite el ataque con a.casualty (mismos dados). mkX.attackWith. permute().
- IA: autoAnswer opts[0] (básicas primero). play.js: etiqueta DEC.casualty, opciones "básicas → <mejora>", evento casualtyAsk.
- Ataques gratuitos (carga/standby/overrun) siguen con orden automático. PENDIENTE: gastar Dodge (cuántos), Recover parcial, colocar minis no líder.
- Test rules(bajas) ok. Regresión completa verde (combos 1400/1400, net2 estados iguales).

## Bloque: elecciones del defensor dentro del ataque, mecanismo genérico (Dodge + bajas)
- SUSTITUYE al mecanismo anterior (opts.casualty/askCasualty, CardFx.effects.casualty: eliminados).
- attack.js: `ASK.seq` (contador de ataques por acción) y `askDef(kind,opts,data)` dentro de resolve: si S.atkAns[kind+seq] existe la usa (y marca ev previos seen=1); si no, `throw {ask}`. opts.noAsk => primera opción.
- state.js apply(): try/catch de {ask} => estado = S0 + pend[0]={k:'choice',eff:'atkAsk',p:defensor,opts,data:{a,key,kind,unit,by,...}}; al `decide` de un atkAsk se repite `data.a` desde ese estado con S.atkAns (mismo RNG = mismos dados). Al terminar se borra atkAns y se filtran eventos seen.
- Vale para CUALQUIER ataque (acción, carga, standby, overrun, cartas) porque se repite la acción de nivel superior.
- Dodge p.34: "may spend any number" => opciones máx..0 (Outmaneuver: también críticos). Bajas: kind 'cas'.
- IA: opts[0] (máx Dodge, básicas primero). play.js: textos por kind.
- OJO: al parchear con python usar índices relativos (a.index(x,i)); un j anterior a i duplicó el archivo. Copia de seguridad de js en /home/claude/x/bak/ tras cada bloque verde.
- Regresión completa verde. PENDIENTE elecciones: Recover parcial, colocar minis no líder, repartir Inspire, arma en ataques gratuitos, dividir reservas.

## Bloque: Recover parcial, Inspire repartido, armas en ataques gratuitos
- Recover (p.23 "any number"): acción recover con supresión>0 encola choice eff:'recoverN' opts sup<N>..sup0 (IA: todas). Independent: Recover sigue quitando todas (pendiente).
- Inspire X ("up to X total"): al final de activación choice iterativa eff:'inspire' (unidades elegibles a Range 2 + skip), 1 ficha por respuesta. IA: opts[0] (la más suprimida).
- Ataques gratuitos (carga, standby, freeatk): cardfx.freeRes acepta ans.choices (decide con `choices`), validado por resolve; si no, automático. play.js abre weaponPicker al pulsar Atacar. Overrun y Steady siguen automáticos.
- Regresión completa verde; copia en /home/claude/x/bak.
- PENDIENTE elecciones: colocar minis no líder (cohesión) tras mover/desplegar, dividir reservas de ataque, Independent Recover parcial.

## Bloque: auditoría p.33-34 (dados) — elecciones de Aim y Surge
- askDef(kind,opts,data,byAtk): byAtk=true => decide el atacante.
- Aim (p.33 paso 3): tras tirar, por cada ficha el atacante elige 'b' (blancos) / 'bs' (+surges) / 'bsh' (+impactos) / 'no'; se ve la tirada anterior antes de gastar la siguiente. Límite 2+Precise. opts.aim definido => modo antiguo automático. LIMITACIÓN: elección por categorías de cara, no dado a dado.
- Surge del atacante (paso 4) y del defensor (p.34 paso 4): 'surge'/'dsurge' opciones máx..0.
- IA: opts[0] (relanza blancos [+surges si no convierte], gasta máx Surge).
- Auditado y conforme: mejora/empeora de dados (upgrade()), cancelación.
- NO implementado (p.33): Declarar defensor adicional / dividir reservas. Shielded y Guardian siguen automáticos ("may").
- Pendiente auditoría: LOS p.30-31, pivotes p.26, preparación p.16-20, objetivos p.20, apéndices p.39-45.

## Bloque: auditoría LOS p.30-31 y peanas con muesca p.26/39
- LOS: conforme (vehículos bloquean vía W.blockers, tropas no, terreno sí; cobertura p.34 conforme). Pendiente menor: gastar Dodge sin impactos (solo útil para keywords).
- Peanas con muesca (antes: solo distancia): geometry.js wrapA/notchedOk/notchedFacing. SUPUESTO: codo de la herramienta <=90° (ni reglamento ni mod dan el límite).
  doMove (no free, unidad desplegada, key!=='small'): giro previo <=90°, orientación final alineada (|angF-dir|<=45°), todas las minis con la orientación del líder.
  a.reverse: Creature/Emplacement/Heavy Trooper y Ground Vehicle; Speed-1 (mín 1); herramienta desde muesca trasera.
  a.pivot (+a.ang): <=90°, gasta la acción de Movimiento, permitido Engaged solo a Creature/Emplacement/Heavy.
- ai.js notchedMove(): orientación legal; destino detrás => Reverse si puede, si no Pivot. Usado en moveToward/moveTo (humano) y withdraw.
- play.js: botones Pivotar ⟲/⟳ 45°/90°. El humano no elige la orientación final dentro del rango (se pone recta); pendiente.
- Movimientos gratuitos de cartas (a.free) NO validan la muesca. Speeder X (movimiento obligatorio, sin giro previo) no implementado.
- Movimiento sigue sin validar trayectoria (atravesar unidades/terreno), ni Climb.
- Regresión completa verde (fmt.js más lento). Copia en bak.
- Pendiente auditoría: preparación p.16-20, objetivos p.20, apéndices p.39-45 (tipos de unidad).

## Bloque: auditoría apéndices p.39-41 (tipos de unidad)
- Droid Trooper: ya no pierde acción por Supresión (sí puede entrar en pánico).
- Resiliency p.40: state.vehicleDamage() en settle: Vehículo con heridas >= res gana tokens.vdmg (una vez por partida, u.vdmgDone); al inicio de activación (sin AI) dado blanco de defensa, en blanco -1 acción. Eventos vdmg/vdmgRoll (popup AUTO).
- LOS: solo Ground Vehicle bloquea (Repulsor no bloquea ni da cobertura). Ground Vehicle = terreno de área con Cobertura pesada (los.js coverOf incluye blockers veh, cover heavy).
- Vehículo defensor: nunca oscurecido/con Cobertura por ello. Creature/Heavy Trooper: sin cobertura de barricadas.
- Ya conforme: Repulsor sin Standby, Creature/Heavy atacan y Withdraw, veneno no a droides.
- PENDIENTE p.39: Clone Trooper comparte Aim/Dodge/Surge con otro Clone Trooper aliado a Range 2 y LOS. Mercenarios (límites de rango, Afiliación para órdenes) por auditar en builder/issue. Vehículos "en Melee pero no Engaged": por verificar.
- Pendiente auditoría: preparación p.16-20, objetivos p.20, p.41-45.

## Bloque: Clone Trooper comparte fichas (p.39)
- attack.js resolve: clones(U,uid,tok) = unidades Clone Trooper aliadas a Range 2 (cualquier mini <=12") con LOS líder-líder y fichas; spend() reparte (pregunta 'own'/'ally' si hay elección: kinds ssrc/dsrc/dssrc).
  Aim: opciones 'b@<uid>' etc. para gastar el Aim de la aliada. Dodge, Surge atacante y defensor suman las fichas aliadas. Evento cloneTok. Lethal/Marksman solo fichas propias.
- Interpretación: se puede gastar más de una ficha aliada (una cada vez).
- Mercenarios: army.js ya valida límites de rango (2 Corps, 1 del resto, no cuentan para mínimos). PENDIENTE: Afiliación (p.41: una unidad con Afiliación solo recibe órdenes de aliada con la misma Afiliación) — data.json no tiene el icono de afiliación; hay que extraerlo de las cartas oficiales (esquina superior izq.) antes de aplicarlo.
- Regresión verde. Copia en bak.

## Bloque: auditoría preparación p.16-20
- p.17 armas de mejoras (iconos leídos renderizando la página): Heavy Weapon/Personnel/Squad Leader añaden mini y solo ella usa el arma; Armament/Crew/Generator/Ordnance/Hardpoint: CUALQUIER mini (antes solo el líder: corregido, xw.minis=null); Grenades: solo 1 mini por ataque (antes todas: corregido, xw.one=true; buildPool lo valida, autoChoices lo respeta). Gear con arma: no especificado -> 1 mini (supuesto).
- p.20 POI: cuenta como terreno de área con Cobertura pesada (cilindro r=1", alto Half-Range) solo para oscurecer (los.js coverOf con W.pois); las minis no pueden terminar solapando un POI (doMove). ai.tryApply descarta barato esos movimientos.
- los.js: prefiltro nearSeg (obstáculos lejos del corredor) => rays mucho más rápido (combos 130s -> 27s por parte).
- Conforme: determinación de jugador azul (4 dados negros), mano 2/2/2+Standing Orders, rangos, puntos (max 1000; por defecto del constructor 800: decisión previa, no tocado).
- NO implementado: construcción de misión con mazos de batalla y 2 modificaciones por jugador (p.19) — hoy la misión se elige en selectores; elección de borde por el azul; cartas de mejora de doble cara; descarte de mejora al morir su mini (pierde reglas de la carta); mano secreta OK.
- Pendiente: Afiliación mercenarios (icono no está en datos), defensor adicional, Shielded/Guardian a elección, orientación final muesca, Speeder X, trayectoria.

## Bloque: construcción de misión con mazos (p.19) y pérdida de mejoras (p.18)
- js/missionbuild.js (puro, test missionbuild.test.js): start(decks,seed) tira 4 dados negros por jugador (azul), baraja; act(B,p,choice): 'first' (azul revela obj|sec, rival el otro, ambos Ventaja) y 'mod' (obj, sec, adv, advOpp, blue, pass), 2 por jugador alternando desde el azul; mazo vacío => se baraja el descarte. result() => mission/secondary/advantage/blue.
- play.js: casilla "Construir la misión con mazos de batalla" en el menú; buildMission(): elegir mazo propio (3/3/3, preselección aleatoria), IA mazo aleatorio, tablero con registro, luego start() con blue. Los selectores directos siguen como alternativa. No disponible aún en partida en línea. Test jsdom /tmp/jsd/mb.js.
- index.html + sw.js (cache legion-v4) incluyen missionbuild.js.
- p.18: u.kwUp [{k,up}] para keywords dadas por cartas que añaden mini; state.lostUpgrades() en settle las quita cuando todas esas minis caen (evento upLost).
- PENDIENTE: el azul elige borde largo; cartas de doble cara; construcción de misión en red; formatos skirmish/recon usan las listas estándar en el mazo.

## Bloque: Afiliación de mercenarios (p.41)
- data.json units[].aff añadido (56 entradas) SOLO donde el icono se verificó en la carta oficial (montajes /tmp/aff.png, aff2.png desde /home/claude/cmp/uni/cards):
  Bright Tree (Ewok Slingers/Skirmishers, Wicket, Logray, C-3PO Golden God, Chewbacca Let the Wookiee Win), Clan Wren (Ursa, Clan Wren Veterans, Sabine Back in the Fold), Clan Saxon (Gar Saxon Head of Clan Saxon, Rook Kast, Super Commandos), Clan Kryze (Veterans), Children of the Watch (Din Djarin CotW), Pyke Syndicate, Raiders (Swoop Bike Riders, A-A5), Black Sun, Maul Loyalists (Gar Saxon Militant Commando, Maul, Mandalorian Super Commandos), Rogues (Bossk, Boba Fett, Cad Bane, IG-88, IG-11, Din Djarin, Bad Batch).
  Nombres de afiliación de clanes/Bright Tree puestos por mí (el reglamento solo nombra Black Sun, Pyke, Raiders, Rogues, Maul Loyalists, Clan Kryze...).
- SIN afiliación (carta no encontrada en los PDF extraídos): Axe Woves, Bo-Katan, Han & Chewie, Hondo, Mandalorian Hunter/Initiates/Leader/Warriors, Paz Vizsla, Savage Opress, The Armorer, WLO-5, Weequay Pirates => sin restricción por ahora.
- cardfx.canBeIssued(D,S,uid,issuer): false si la unidad tiene aff y el emisor (Commander nominado) no tiene la misma. Ya no depende de S.adv. Usado en state (issue), ai y play (eligible, nombradas).
- Regresión verde; copia js+data en bak.

## Bloque: defensor adicional (p.33), Shielded y Guardian a elección
- state.js acción attack: a.extra=[{target,choices}] reservas adicionales; valida defensores distintos, minis disjuntas, armas del mismo nombre no repartidas; resuelve cada reserva en orden (evento extraPool); una sola acción de Ataque. Test rules(extra).
- play.js: botón "Dividir fuego" (unidades con >1 mini): picker forzado (opt.force) para el 1er objetivo, luego mode 'attack2' para tocar el 2º objetivo y picker con opt.only/opt.ban; botón "Atacar solo al primer objetivo". weaponPicker(uid,tid,ls,auto,cb,opt). NO probado en jsdom (solo sintaxis y motor). La IA no divide fuego.
- attack.js: Shielded => askDef 'shield' (0..n); Guardian => askDef 'guard<id>_' por cada guardián (0..min(X,impactos)). El conmutador global "Guardian: SÍ/NO" sigue existiendo.
- Regresión verde; copia en bak.

## Bloque: cartas de mando, lote 2 (36/190 automatizadas)
- cardcmd.js nuevas cláusulas: FILT supportHeavy/wookiee; COND issuerCorpsWookiee / wounded (cl.cond, cl.condU); tokPer 'enemiesWithin6' + orElse; SPEC.oppIssued (efecto sobre unidades enemigas que reciben orden con carta); reveal {everyone:<filtro>,tok,lateTok} (ambos bandos, desplegadas; lateTok en ronda>=4); reveal enemyEnd (S.cmdRound: cada vez que una unidad enemiga termina su activación).
- Nuevas: Turning The Tide, Flexible Strategy, Constantly Alert, Covert Observation, Annihilation Looms, Daring Defense, YHWARGGHHHHHHHHHH!, MROWGH GHRRMROWRIG!, Grroooogrrraaaawrrrrrrrrmph, Lying in Wait (Sharpshooter 1: el OCR decía 7).
- OJO DATOS: ~45 cartas de mando oficiales tienen txt===true (texto sin transcribir); hay que hacer OCR de /home/claude/cmp/off/cards antes de poder automatizarlas. Muchas otras tienen iconos de rango ilegibles en el OCR ('WAY', '~Ae', '&').
- Pendientes fáciles: Deploy The Garrison (elección de unidades al inicio de la fase de activación), Sabotaged Communications (límite de órdenes del rival), We Need Reinforcements / Rebellions... (keywords "mientras tenga orden bocarriba": requiere keywords dinámicas), Covering/Coordinated Fire (tras ataque).

## Bloque: cartas de mando, lote 3 (43/190 automatizadas)
- CORRECCIÓN de la nota anterior: NO faltan textos; las 47 cartas "true" tienen txt_fixed===true (bandera), el texto está en txt. Usar siempre c.txt.
- cardcmd.js: SPEC.dyn (keywords mientras la unidad tenga Orden bocarriba; S.cmdDyn, refreshDyn() en settle, u.kwDyn), SPEC.afterAtk ({atk:[rangos],ranged,needAim,give|returnOrder}; afterAttack() llamado en state tras cada reserva; Attack.resolve devuelve ranged y aimSpent), SPEC.actStart ({pick,only,tok}; actStart() al empezar la Fase de Activación; efecto cmdPick), efecto cmdGive (elegir aliada a Range 2).
- Nuevas: We Need Reinforcements, Covering Fire, Coordinated Fire, Unrelenting Assault, Pinned Down, Tactical Planning, Deploy The Garrison.
- Siguientes candidatas: Sabotaged Communications (límite de órdenes del rival), There Is No Try (+devolver Luminous Beings en End Phase), Rebellions Are Built on Hope (no Suprimida/Panicked), For the Tribe / Hiding in Plain Sight (nominar Commander Ewok), Crack Shot, Marked For Elimination, You Disappoint Me, cartas con iconos de rango ilegibles (WAY, ~Ae, &): mirar la imagen de la carta.

## Bloque: keywords de unidad (Speeder/Mobile, Plodding, Stationary, Ready, Regenerate, Barrage, Hover)
- Speeder X / Mobile: sin giro previo (Geo.notchedOk/notchedFacing con noRot); a.compulsory (+a.atEnd) = Movimiento estándar gratuito al inicio (done vacío) o al final (pone acciones a 0); si el jugador termina la activación sin hacerlo, endActivation lo resuelve en línea recta (completo, si no parcial; eventos compAuto/compNone con popup). Mobile no retrocede. NO implementado: validar que el obligatorio sea completo, límites con fichas Asset, sobrevolar terreno de altura X. play.js aún NO tiene botón para elegir el obligatorio (siempre automático al terminar) -> PENDIENTE UI.
- Plodding (1 Move por activación), Stationary (solo Pivot), Ready X (Aim tras Standby), Regenerate X (fin de activación), Barrage (2 acciones de Ataque si no usa Arsenal; S.cur.arsenalUsed), Hover: Ground/Air (Standby y Reverse permitidos; Hover: Ground bloquea LOS como Ground Vehicle).
- BUG arreglado: Attack.shActive no se exportaba (fallaba Recover con Recharge).
- Keywords aún sin implementar (por frecuencia): Equip, Reposition, Scale, Unhindered, Master of the Force, Detachment, Exemplar, Entourage, Aid, Climbing Vehicle, Self-Preservation, Transport, Heavy Weapon Team, Special Issue, Override, Death From Above, Guidance, Full Pivot, Expert Climber, Scouting Party, Cunning, Command Vehicle... (ver lista con el script de este bloque).
- Regresión verde (fuzz 120). Copia en bak.

## Bloque: UI de movimiento con muesca + Reposition, Exemplar, Self-Preservation, Cunning
- ai.moveTo(D,S,p,uid,x,y,extra{bend,compulsory,atEnd}); notchedMove(...,bend): orientación final ±45° respecto al avance si es legal.
- play.js (unidades con muesca): botón "Acabar: recto / girado ⟳45° / girado ⟲45°" (moveBend), botón "Movimiento obligatorio" (useComp) para Speeder/Mobile; pivotes muestran "(gratis)" con Reposition. Si las acciones ya son 0 el obligatorio se sigue haciendo automático al terminar.
- Reposition: pivot con a.repos sin coste: después de un Movimiento estándar (S.cur.reposAfter) o antes del siguiente (S.cur.reposBefore, requiere acciones>0). No se puede verificar que el pivot "previo" vaya seguido de un movimiento.
- Exemplar: integrado en clones() de attack.js (misma Facción o Afiliación, Range 2 + LOS).
- Self-Preservation: mission.panicCourage ignora Coraje de Commanders de otra Afiliación.
- Cunning: desempate de prioridad en state (evento cunning).
- Sin implementar de este grupo: Full Pivot (definición no localizada en kw2.json), Master of the Force, Death From Above, Aid, Guidance, Override, Entourage/Detachment/Equip/Special Issue/Heavy Weapon Team (constructor), Scale/Unhindered/Expert Climber/Climbing Vehicle (terreno difícil y Climb no modelados).
- Regresión verde. Copia en bak.

## Bloque: cartas de mando, lote 4 (52/190)
- state.ordersFor(D,S,p) (exportado; usado en state/ai/play): parseOrders + límite de Sabotaged Communications (1 Orden; con unidad nombrada => solo una nombrada).
- cardcmd.js: SPEC.round (S.cmdRound genérico, p.ej. rallyCap usado en doRally), cláusula issued {rank, pickNear:{d,max,choose}} (efecto cmdPickOpt), next.pickAura (elegir tropas aliadas cercanas que quitan 1 Supresión), reveal {cleanse:[fichas], heal:N} (elección heal2/heal1/skip), kw especial 'Double Attack' (2 acciones de Ataque, sin la restricción de Arsenal de Barrage), SPEC.reflect (heridas devueltas al atacante), SPEC.oppPick (al final de la Fase de Mando el rival devuelve una ficha), SPEC.allyStart (elección al empezar la activación; 'woundAct').
- Nuevas: Unrelenting Fire, Sabotaged Communications, Lead from the Front, Return of the Jedi, Witch Magick, I'm Your Worst Nightmare, Fear And Dead Men, Delaying Tactics, New Ways To Motivate Them.
- Aproximaciones: Fear And Dead Men cuenta las heridas finales del ataque; Delaying Tactics se resuelve al empezar la Fase de Activación (tras crear las reservas).

## Bloque: keywords de construcción de ejército
- army.validate: Detachment: X (no cuenta para el máximo de su rango; exige otra unidad X sin Detachment, una por destacamento), Entourage: X (1 unidad X no cuenta para el máximo de su rango), Special Issue: BF (solo con esa Battle Force), Heavy Weapon Team (debe equipar Heavy Weapon), Equip: nombres (deben equiparse; "N slots" se ignora). exMax[rango].
- state.applyUpgrades: con Heavy Weapon Team la mini añadida por la mejora Heavy Weapon pasa a ser líder (índice 0).
- builder.gen (aleatorio/IA) evita unidades con Detachment / HWT / Special Issue / Equip con nombre.
- PENDIENTE: Entourage en juego (emitir Orden a la unidad nombrada a Range 2; Backup sin requisito Corps); Detachment hereda Infiltrate/Prepared Position; "Detachment: Imperial unit icon" tratado como exento sin comprobar anfitrión.
- Regresión verde. Copia en bak.

## Bloque: cartas de mando con arma (lote 5, 59/190)
- data.json commands[].weapons rellenado leyendo la imagen oficial (montaje /tmp/wpn.png): AT-AT Cannons red4 4-inf; Z-6 Jetpack Rocket red3 3-4; Grenade Launcher red5 1-2; Bombardment red2 4-inf; Impromptu Immolation white2 melee-1; Force Choke black1 melee-1; No Disintegrations red2+black1 melee-1; Overwhelming Barrage black4 4-inf (antes '?4').
- cardcmd.js: cardWeapon/withWeapon/cardTargets/offerAttack + efecto cmdAtk (elige objetivo u omite; una mini usa el arma; cadena de hasta N ataques a unidades distintas); reveal.nexts[] (varios diferidos); next.addWeapon (arma temporal u.xw con tmpCard, se quita al final de la activación); next.attack{n}; round.endAtk{ranks,fc} (una vez por ronda al final de la activación de un Corps / Field Commander).
- Nuevas: Maximum Firepower, Coordinated Bombardment, I Am Fear, Z-6 Jetpack Rocket, Concussive Blast, Orbital Strike, Overwhelming Barrage.
- Sin hacer: Air Support (rango dudoso en el texto), Impromptu Immolation y Making His Way in the Galaxy (más cláusulas), Log Traps. Comprobar que la keyword de arma Beam está implementada (grep Beam en attack.js arriba).
- OJO: fuzz/combos no ejercitan estas cartas (las manos de la IA casi no las incluyen); la cobertura real son cardcmd.test.js.

## Bloque: fuzz2 (cartas de mando automatizadas), Beam X, Full Pivot
- js/fuzz2.test.js: ejércitos con Commander+Operative y manos que priorizan cartas c.auto (48 cartas distintas ejercitadas en 200 partidas, 0 fallos). AÑADIR a la regresión: `node fuzz2.test.js 60`.
- Fallo encontrado y corregido: la IA elegía cartas de unidad nombrada ya derrotada (ai.js filtra; si no queda ninguna válida usa force).
- Beam X: Attack.poolOptions(...,beam) (solo el arma Beam, sin alcance máximo); state: reserva adicional {target,choices,beam:true} validada (arma Beam ya usada, hasta X, defensor distinto a Range 1 del anterior); cardcmd: cadena Beam tras el ataque con arma de carta. Sin UI para Beam en ataques normales (solo 2 mejoras lo llevan: Twin Beam Cannons, Beam Turret) -> PENDIENTE UI. La IA no usa Beam.
- Full Pivot: pivot sin límite de 90°.
- Sin implementar: Master of the Force (falta el agotado de cartas Force), Teamwork, Override, Death From Above (terreno), Aid, Guidance.

## Bloque: cartas de Mejora con texto de reglas — diagnóstico y lote 1
- DIAGNÓSTICO (script del bloque; listado completo en /home/claude/x/upg_rest.txt): 473 mejoras vigentes; lo estructural (minis añadidas, armas, "this unit gains <keyword>" de la lista KWOK: 177 aplicadas) funciona, pero 97 keywords/fichas concedidas NO se aplican (Cache, Coordinate, Jump, fichas iniciales, iconos de mejora extra...) y 270 mejoras tienen texto de reglas adicional sin efecto (33 exhaust, 18 expend, 31 acciones de carta, 21 "al inicio de la activación", 20 "al atacar", 13 "al defender", resto variado).
- Infraestructura: attack.js upHas/upReady/upExhaust/upRecover (estado u.upx[nombre]='x' agotada / 'X' gastada; upHas exige mini viva si la carta añade minis). Recover endereza (state). Preguntas con texto propio: data.txt y data.optl (play.js los muestra para cualquier decisión). Evento upfx (popup). u.kwAct = keywords solo durante la activación.
- Lote 1 (12 cartas): Enhanced Combat Subroutines (Lethal 1), Reluctant Hero (Critical por Supresión), Tenacity (+1 rojo en Melee si herida), Barrage Generator / Overcharged Generator (agotar: dados + keyword con arma Fixed a distancia), Duck And Cover, Plo Koon (Squad Leader), Obi-Wan Kenobi (Squad Leader), Superior Equipment, Force Enhanced Defense, Stormtrooper/Weequay/Rebel Trooper Captain (S.cur.noSupp), Bo-Katan Kryze (Personnel), Clone Shock Trooper Pilot.
- Aproximación: Recover desde efectos de cartas (cmdOpt 'recover', Independent) aún no endereza mejoras -> PENDIENTE usar upRecover ahí también.

## Bloque: Mejoras lote 2
- KWOK ampliado (keywords concedidas por mejoras): Jump X, Exemplar, Cunning, Arsenal X, Guardian X: ..., Independent: ..., Coordinate: ..., Unhindered, Scale, Expert Climber, Death From Above, Fire Support, Aid, Guidance, Mechanized Infantry, Command Vehicle, Compel, Self-Preservation, Reposition, Full Pivot, Plodding, Barrage. "This unit gains" solo se aplica si empieza frase (antes capturaba frases condicionales).
- Cache: X N => u.cache + fichas iniciales; al final de ronda se conservan las no gastadas (supuesto: se gastan antes las fichas normales).
- Fire Support (2.0): Standby al recibir una Orden.
- Tablas de surge concedidas: u.surgeAtk / u.surgeDef (attack.js usa aSur/dSur dentro de resolve).
- Overcharged Blaster Packs / Tank Hunting Munitions: gastar (expend) al formar la reserva.
- upRecover también en Recover de cartas de mando e Independent.
- Pendiente de mejoras: Up Close and Personal, Offensive/Defensive Stance, Turbo-Charge, Burst of Speed, Force Absorb, Mission Objective, Clairvoyance, acciones de carta agotables (31), resto de /home/claude/x/upg_rest.txt.

## Bloque: Mejoras lote 3 — acciones de carta
- ICONOS (verificado en imágenes oficiales, /tmp/upa.png): el recuadro con flecha doblada + doble galón = [agotar] + [acción de carta GRATUITA]. Las notas "[card action x2]" de data.json son ese icono; "x1" es dudoso (Clone Specialist figuraba x1 y en la carta es el mismo icono). Galón simple = acción de carta normal (no visto aún en mejoras).
- state.js UPACT (tabla genérica) + upActCands; ucardActions devuelve también {name,free:true,key:'up:<n>',up:true} si la carta está lista y hay objetivo; doUcard agota y encola (efectos upAct/upActOpt en cardfx).
- Implementadas: Force Choke, Jedi Mind Trick, Electro Grappling Line, Sliced Comms, Force Guidance, Force Push (el que la usa resuelve el Speed-1 del enemigo), Clone Specialist, Wedge Antilles (pivot).
- Sin hacer de este grupo: Onward to Victory / Herbal Medicine (restaurar miniatura), Overclock / Limiter Override (AI), Din's Amban Rifle, Rebel/Stormtrooper Marksman, Ki-Adi-Mundi, Force Drain, Agent Kallus (HW), Caught in a Web, Targeting Relay y las de texto incompleto en data (Force Reflexes, Call to Arms, Specialists, Ascension Cables, Plo Koon piloto): hay que leer la carta.

## Bloque: Mejoras lote 4 (total ~37 mejoras con texto ya con efecto)
- OJO: upg_rest.txt recorta las frases "this unit gains..."; el texto completo está en data.json (u.txt).
- UPACT ampliada: ef 'self' {tok,kwAct,kwRound,supp}, chooseTok con opts, 'kiadi', 'drain'. Nuevas acciones: Stormtrooper Specialist, Rebel Trooper Specialist, Force Reflexes, Call to Arms, Plo Koon (piloto), Ascension Cables (Scale sin efecto aún), Ki-Adi-Mundi, Force Drain.
- Inicio de activación (efecto upStart con kind kwAct/kwRound/burst/transponder y expend): Beskad Duelist, Force Agility, Burst Of Speed (u.speedRound=3 + Immobilize en Fase Final; Engine.speedOf), Emergency Transponder (S.cur.fromPool). Force Absorb y Mission Objective se enderezan al inicio.
- Ataque/defensa: Force Absorb (aliada a Range 1 anula 1 impacto), Mission Objective (relanza 1 blanco si el defensor disputa un POI; no cubre "holding" Asset), Up Close and Personal (+1 Dodge tras ataque a distancia a Range 2).
- Sin hacer: Offensive/Defensive Stance y cartas que se voltean (Reconfigure, Battle Shield, Force Pike), Turbo-Charge e Imperial March (necesitan botón en el movimiento), Clairvoyance, Guild Member (fichas Bounty), Twin Blaster Cannons/Missile Pods (mitad de dados), Marksman, Din's Amban Rifle, Onward to Victory/Herbal Medicine, Overclock/Limiter Override, resto "otros".

## Bloque: Mejoras lote 5 — reglas estructurales de mejoras
- Listado fresco: /home/claude/x/upg_rest2.txt (255 mejoras con alguna frase sin efecto antes de este lote). Regenerar con el script del bloque (compara nombres citados en state/attack/cardfx).
- ARMAS AGOTABLES/GASTABLES (p.17) — faltaba: xw lleva upName/ex/cycle; al usarlas en la reserva la carta se agota/gasta (upExhaust) y poolOptions ya no las ofrece; Recover las endereza. Solo 4 mejoras con arma tienen ex en data.json (¿faltan marcas ex en datos? revisar con las cartas).
- Cycle: al final de la activación se enderezan las cartas Cycle no usadas en ella (S.cur.usedUp).
- Leader: la mini añadida por una mejora con "Leader." pasa a índice 0 (48 mejoras). Sidearm: Melee/Ranged (mini.sidearm): esa mini solo usa las armas de ese tipo de su propia carta. Noncombatant (mini.nc): no aporta armas y recibe heridas después que las demás no líder.
- "This unit has this keyword even if these miniatures are defeated": ya no pierde keywords al morir la mini (no se registra kwUp).
- Coraje +1 (u.cbonus), Velocidad ±1 (u.speedAdd, Engine.speedOf). Acciones concedidas "[card action] X" se guardan como "X (action)" para ucardActions/Jump. KWOK += Quick Thinking, Tough (Tough sin efecto aún).
- army.validate: ranuras extra concedidas por mejoras ("gains 1 Gear upgrade icon").
- OJO edición: NO meter comentarios // en mitad de una línea larga al parchear (se tragó el resto de la línea dos veces hoy). Usar /* */ o línea nueva completa.

## Bloque: Mejoras lote 6 — corrección y Repair/Treat
- CORRECCIÓN del lote 5: el campo `ex` de data.json indica que la CARTA tiene una habilidad agotable/gastable, NO que su arma se agote (p. ej. Plo Koon: el sable no agota la carta). El lote 5 agotaba la carta al usar el arma: corregido (xw.ex usa `up.wex`, que no existe aún en datos => ninguna arma se agota). Verificado en cartas oficiales 2.0 (/tmp/upw.png): MPL-57, DLT-19, HH-12, RPS-6 no llevan icono de agotar en el arma. Si alguna carta lo lleva en la barra del arma habrá que marcar `wex` a mano.
- Sidearm también en mejoras sin mini añadida (mini.sideUp). Tests nuevos: rules(leader/sidearm), rules(treat).
- Repair X: Capacity Y / Treat X: Capacity Y: u.caps (contador por carta), acción gratuita 'cap:<carta>' en ucardActions, efecto capTgt/capDo (quitar fichas o Restaurar). Restore (glosario): solo minis derrotadas en la ronda actual (m.old se marca al final de ronda), vuelven con (umbral-1) heridas, en cohesión.
- Tough: no está en el glosario extraído; sin efecto.

## Bloque: Mejoras lote 7 — acciones de carta gratuitas y normales
- ICONOS confirmados en carta (/tmp/upf.png): doble galón "»" solo = acción de carta GRATUITA sin agotar; flecha simple "➜" = acción de carta (cuesta 1 acción); recuadro flecha doblada+doble galón = agotar + gratuita. La anotación de data.json no siempre acierta (Backworld Medic figuraba [free action] y es acción normal).
- UPACT: campos exhaust:false, free:false, expend:true; ef 'toks' (fichas + supresión + elección posterior `may`), 'die' (1 dado rojo/negro con caras que hieren), 'medic', 'hatred'.
- Nuevas: Governor Pryce, Shriv Suurgav, Clone Commander Fox, Pirate Captain, Hunter, Rebel Marksman, Stormtrooper Marksman (caras según datos, sin verificar en carta), Whipcord Launcher (gastar), Backworld Medic, Hatred (+mejora de dados en Melee por herida).
- Sin verificar en carta: Clone Commander Fox (texto legado), Pirate Captain, Stormtrooper Marksman, Whipcord, Hatred.
- Recuento: ver salida del script (mejoras con efecto por nombre + Repair/Treat).

## Bloque: Mejoras lote 8
- /home/claude/x/upg_list.js: script que regenera upg_rest2.txt y el recuento (ejecutar `node upg_list.js` desde /home/claude/x).
- Nuevas: Clan Saxon/Kryze/Wren, Children of the Watch, Champion of the Watch (cambian u.aff; canBeIssued, Exemplar y Self-Preservation usan u.aff||def.aff), War Party Leader (Coraje +1), Jedi Guardian (Lethal 1 en Melee), Fire Control (mejora 2 dados de aliada a Range 1), Spotter Uplink (Sharpshooter 1), Tip of the Spear, Strict Orders (S.cur.strict: quitar 1 en vez de tirar en el Rally), Inspiring Presence (Coraje a Range 4), Frontline Commander (Dauntless a tropas a Range 1), Comms Jammer (canBeIssued), Tyrannical Taskmaster.
- En attack.js la línea `const ranged=...,bK,aK` se subió antes del bloque de mejoras del atacante (se usaba antes de definirse).
- Pendientes claros para próximos lotes: HQ Uplink / Hacked Comms / Infantry Support / Trusted Agent (emitir órdenes extra), Vigilance / Defend in Depth (conservar fichas), Unseen Saboteur / Platoon Commander / You're Not All the Same (Setup), Improvised Orders, Squadron Leader, Counterparts, Guild Member (Bounty), Flaws.

## Bloque: Mejoras lote 9 (recuento: 71 por nombre, 244 cubiertas por reglas generales, 158 con alguna frase pendiente)
- Tests nuevos rules(lotes 7-8): Fire Control, Comms Jammer, Clan Saxon (afiliación), Strict Orders.
- Nuevas: Coraje +1 con "and gains X" (Ursa Wren, The Armorer, Black Sun Vigo, Pyke Syndicate Capo, Imperial Officer), u.anyOrders (Tristan Wren, Shaak Ti: órdenes sin importar Afiliación), Jedi Training Master Duelist (Block/Outmaneuver + Critical 1 en Melee), Offensive Push (Tactical 1 toda la activación: aprox.), Stuck In, Into The Fray (auto), Forest Dwellers, Endurance (auto), Astromech (Dodge al acabar un Movimiento a Range 1 de un objetivo), Strike and Fade (movimiento gratuito tras atacar, agotar), Lying in Wait (Low Profile sin ficha de Orden), Dug In y Hit the Dirt (Cobertura con dados rojos), On the Hunt (auto +1 Aim), "must equip at least 1 Comms upgrade" en army.validate.
- upg_list.js considera sin efecto necesario: frases de Transport (no implementado), "has this rule even if", requisitos de constructor.
- "May" resuelto automáticamente (sin preguntar) en: Into The Fray, Endurance, On the Hunt, Force Enhanced Defense -> PENDIENTE convertir en pregunta si el usuario lo quiere.

## Bloque: Mejoras lote 10 (ver recuento en la salida de `node upg_list.js`)
- Nuevas: Crosshair (Critical 1 si la reserva solo lleva su arma), Fragmentation Grenades (surge->crítico con el arma en la reserva; aSur ahora es `let`), Saboteurs Dioxis/Sonic/Proton (Assault 1 a las demás armas a distancia), Asajj Ventress HW (mejora hasta 4 dados si el defensor está Suprimido: pregunta), General Grievous HW (hasta 3 dados por 1 Supresión: pregunta), Kraken, Chewbacca HW, Luke Skywalker HW (tras atacar: aliada a Range 2 quita hasta 2 Supresión), Katarn Pattern Armor (gastar: sufrir 1), Vibrosword (escudos contra Melee), Saxon's/Sabine's/Personal Combat Shield (recarga en Fase Final si no se usaron: U.shUsed), Double-Bladed Lightsaber, Repeating Blaster (Velocidad -1), Tech (Cache Aim 1 y Dodge 1).
- "May" convertidos en pregunta: Into The Fray, On the Hunt, Force Enhanced Defense. Endurance sigue automático (fin de la Fase de Activación).
- Tests rules(lotes 9-10): Imperial Officer, Double-Bladed Lightsaber, Katarn Pattern Armor.
- Chewbacca HW: solo la mitad de ataque del texto; Combat Armor (cambio de dado de defensa) sin hacer: mirar la carta.
- Pendientes notables: cartas Reconfigure / que se voltean, Turbo-Charge e Imperial March, Smoke, Emergency Stims, Extra Supplies, Counterparts, Flaws, órdenes extra (HQ Uplink...), Setup (Unseen Saboteur...), Force restantes, Pilot/Crew/Programming.

## Bloque: Mejoras lote 11 (recuento: 97 por nombre, 255 reglas generales, 121 con algo pendiente)
- Nuevas: Targeting Relay (Observación a enemigos a Range 4 con LOS), Lok Durd (armas Suppressive esta activación: S.cur.wkw), Despair (solo 1ª mitad: empeora 1 dado de defensa del enemigo trabado), Programmed Loyalty (solo órdenes de Commander), Battlemind (agotar: +2 mejoras; se endereza al final de su activación), Force Barrier (agotar: anula 1 crítico o hasta 2 impactos a aliada a Range 1), 327th Star Corps Elite Armor Pilots, Anger (solo heridas de ataques), Terror, Baron Rudor, Weequay/Pyke Syndicate/Black Sun Crew (ficha al inicio de la Fase de Activación; Pyke/Black Sun cambian u.aff), Frenzied Gunner, Unorthodox Tactician, Imperial TIE Pilot (+1 Velocidad), BARC gunners (-1).
- Sin prueba propia en este lote (solo regresión). Weequay Crew identifica "Pirate" por nombre de unidad (no hay afiliación en datos).
- Pendientes: órdenes extra (HQ Uplink, Seize The Initiative, Hacked Comms, Infantry Support, Trusted Agent), Setup (Unseen Saboteur, Platoon Commander, You're Not All the Same, Strike Team Leader), cartas que se voltean/Reconfigure, Turbo-Charge/Imperial March/Ryder Azadi, Smoke, Clairvoyance, Saber Throw, Tranquility, Annul, Helping Hand, Overclock/Limiter Override (AI), Veteran Clone Pilot, Unstable Astromech, Door Gunners, Emergency Stims, Extra Supplies, Counterparts, Flaws, Guild Member/"Bounty" Programming (fichas Bounty), Vigilance/Defend in Depth/Go for Broke (conservar fichas), Squadron Leader, Improvised Orders.

## Publicación 2026-11-16 (versión 1794806853-e793)
- `python3 build_pub.py` prepara todo: 993 imágenes en pack/p0..p5.json + pack/idx.json (carga perezosa por pack, shim en index.html con MutationObserver para <img> insertados por HTML), sw.js (cache legion-v7, 33 archivos), faq.json con fx actualizado.
- Publicado con publish_files mode=replace (33 archivos, 37 MB). Ya no hay imágenes sueltas en el artefacto.
- No volver a publicar hasta que el usuario lo diga. Siguiente: mejoras lote 12.

## Mejoras lote 12a (2026-11-16) — NO publicado
- cardfx.js: `orderFx` (efectos de recibir Orden; ahora también en Coordinate y órdenes a sí misma: Target/Defend/Fire Support/Disciplined/Tip of the Spear), `issueStep` (HQ Uplink agota, Seize The Initiative gasta, Trusted Agent gasta + elige Commander), hooks en `afterIssued` (Hacked Comms Unit, Infantry Support), `keepTokens` (Vigilance, Defend in Depth, Go for Broke → u.keepTok/u.keepSupp, aplicado en endPhase3), `upEndAct` (Extra Supplies; Emergency Stims: u.stims/u.stimsWait). Efectos: upSelfOrder, upTrusted, upVig, upKeep, upBroke, upSupplies.
- attack.js: ask 'upStim' (Emergency Stims, solo ataque enemigo, hasta 2).
- "allied unit" incluye a la propia unidad (el libro dice "other/another allied" cuando la excluye).
- Tests: rules.test.js bloque "lotes 11-12". Regresión completa verde (fuzz 60, fuzz2 60, combos, jsdom).
- Pendiente lote 12b: Defend in Depth (keywords Aid/Prepared Position/Spotter 1), Door Gunners, Unstable Astromech, cartas Setup (Unseen Saboteur, Platoon Commander, You're Not All the Same, Strike Team Leader); tests Battlemind/Force Barrier/Targeting Relay; luego cartas que se voltean, mandos lote 6, keywords.

## Mejoras lote 12b (2026-11-16) — NO publicado
- cardfx.js: `upSetup` (stage0 del setup, antes de Prepared Position): Unseen Saboteur, Platoon Commander, You're Not All the Same to Me (efecto upSetupKw → kwAdd) y Strike Team Leader (u.stl=uid del líder, opcional). `retinue` (inicio Fase de Activación, p.54): keyword Retinue + Strike Team Leader → elección Aim/Dodge (upActOpt). 
- attack.js Backup: una unidad Trooper con Retinue a la unidad defensora (o elegida por Strike Team Leader) puede dar Backup sin ser Corps.
- Tests: rules.test.js "lote 12b". Regresión completa verde.
- Pendiente: Platoon Commander (Surge mientras Engaged), Defend in Depth keywords (Aid, Spotter 1 acción), Door Gunners, Unstable Astromech; tests Battlemind/Force Barrier/Targeting Relay; cartas que se voltean; mandos lote 6; keywords restantes.

## Mejoras lote 12c (2026-11-16) — NO publicado
- Platoon Commander: Surge: hit / Surge: block mientras está Engaged si no los tiene (icono verificado en la carta; txt corregido en data.json).
- Door Gunners: tras una acción de Ataque en su activación sin usar el Mounted Blaster → decisión `freeatk` con data.only (cardfx.onlyUpChoices; respeta Fixed: Sides). army.js/builder.js: "Unit with Transport Only" y ranura Crew extra ("even if they do not have a ... slot").
- Unstable Astromech: upEndAct → upAstro (atk:<id> | move | skip) y después upAstroRoll (popup "Tirar", 3 dados negros, 1 Herida por hit/crit).
- Tests: rules.test.js "lote 12c" y "astromech". Regresión completa verde.
- OJO al parchear: c.index("}}") encontró un "}}" anterior dentro de la misma línea; usar anclas largas.
- Pendiente: Defend in Depth (Aid, Spotter 1 acción de carta); tests Battlemind/Force Barrier/Targeting Relay; cartas que se voltean (Reconfigure); mandos lote 6; keywords restantes. Regenerar upg_rest2.txt con `node upg_list.js`.

## Aid + tests lote 11 (2026-11-16) — NO publicado
- state.js `aidCheck` (tras cada apply compara fichas Aim/Dodge/Surge de las unidades con Aid con el estado previo; por cada ficha ganada → decisión `aid`: cederla a un aliado del tipo/Afiliación a Range 2 con LOS, +1 Supresión). u.aidRecv evita encadenar.
- Defend in Depth: sus keywords ya se aplicaban (Aid, Prepared Position, Spotter 1 acción); ahora Aid funciona.
- Tests nuevos: Aid, Targeting Relay, Battlemind, Force Barrier. Regresión verde.
- Siguiente: cartas que se voltean (Reconfigure), mandos lote 6, keywords restantes (Teamwork, Guidance, Override, Master of the Force, Death From Above, Scale/Unhindered/Climb, Transport).

## Cartas que se voltean (2026-11-16) — NO publicado
- state.js: FLIP (pares de caras, cada cara es una carta en data.json), flipPartner, flipUp (cambia índice en u.upgrades, minis.up, armas u.xw, keywords "This unit gains", velocidad, estado upx). Disparadores: Recover con Reconfigure (decisión upFlip) e inicio de Activación ("may flip this card"). mkX().flipUp.
- Pares: A280 Pistol/Rifle, E-11D Grenade Launcher/Focused Fire (dado blanco 1 verificado en carta), Battle Shield Wookiee Def/Off (Armor 1 y velocidad -1 solo en Defensiva; antes la velocidad -1 no se aplicaba), Offensive/Defensive Stance.
- Stances: Aim da 2 / no gasta Dodge; Dodge da 2 / no gasta Aim (ni Lethal).
- SIN la otra cara en los datos (pendiente, hay que sacarla del mod): DC-17m ICWS Config (dados "?2"), Force Pike Warrior, Cassian Andor (Heavy Weapon), J-19 Bo-Rifle (legacy).
- Tests: rules.test.js "voltear". Regresión verde.
- Siguiente: mandos lote 6; keywords Teamwork, Guidance, Override, Master of the Force, Death From Above, Scale/Unhindered/Climb, Transport.

## Mandos lote 6a (2026-11-16) — NO publicado
- cardcmd.js: `chainIssued` + efecto `cmdChain` (round.chain): Mechanized Incursion (cualquier Orden a un Vehículo aliado → Droid Trooper a Range 2 se emite Orden a sí mismo) y Synchronized Offensive (Vehículo con Orden de la carta → Clone Trooper a Range 2 recibe Orden del Commander nominado). Enganchado en state.js 'issue' (viaCard) y cardfx.afterIssued (cualquier otra Orden). Ahora 61/190 automatizadas.
- Descartadas por ahora (iconos inciertos "verify" o falta infraestructura): Hiding in Plain Sight/For the Tribe/Arboreal Assault (Ewok Commander obligatorio, sin unidades Ewok en datos), Debark/Weapons Are Our Religion (keywords de arma), I Smell Profit (icono Pirate), Get In Position/Defiance (icono de rango Wookiee).
- Siguiente: más mandos sencillos (We Are Mandalorians, Evasive Action, Wisdom of the Council...), keywords restantes.

## Infraestructura (16-nov 07:20)
- needCmd (Commander obligatorio: Ewok), wkRound (keywords de arma de ronda), Spur (spur:true en move, +1 Vel máx 3, 1 Supresión; botón en play.js), Inconspicuous (no atacar si Suprimida y hay otro objetivo), IA respeta cardNeed.
- Auto marcadas: Debark for Ground Assault, Weapons Are Our Religion, Hiding in Plain Sight, For the Tribe, Arboreal Assault (70 auto).
- Regla: confirmar SIEMPRE iconos en la imagen de la carta antes de automatizar.
- Pedido nuevo (07:18): contrastar todas las cartas con la web de AMG (Atomic Mass Games). NO publicado.

## Contraste con AMG (16-nov 07:35) — regla fija: hacerlo antes de cerrar cada bloque de cartas
- Fuente: https://www.atomicmassgames.com/swlegiondocs/ (PDFs en cdn.svc.asmodee.net; descargables desde el shell). Descargados en /home/claude/x/amg (14 PDFs de cartas, v1.2 / abr-2026), páginas OCR en amg/pg/*.png.txt (tesseract, 300dpi).
- Scripts: amg/cmp2.py (solapamiento trigramas), amg/win.py <commands|upgrades> "Nombre" (muestra texto mod vs AMG), amg/informe_amg.txt (222 cartas con recall<0.8: 20 comandos, 202 mejoras).
- Hallazgos: texto del mod usa redacción antigua ("friendly"→"allied", "Range 1/2"→icono, "Imperial Agent or Officer" etc.); Push/Assault/Ambush tienen texto placeholder; muchas cartas del mod no están en los PDFs de AMG (no reimpresas). OCR de 3 columnas es ruidoso: revisar mirando la imagen (Read de pg/*.png reducido) antes de cambiar nada.
- Pendiente: revisar los 20 comandos (empezar), luego mejoras; corregir txt en data.json con el texto AMG y comprobar que las reglas automáticas siguen válidas.

## Campo amg (07:50) — petición del usuario: distinguir internamente cartas oficiales en la web de AMG vs las que no (para un modo opcional)
- data.json: cada carta (commands, upgrades, units, battle) tiene `amg` true/false y `amgSrc` (PDF/página). Script: /home/claude/x/amg/flag.py (OCR de pg/*.png.txt; título difuso >=0.88 o trigramas de texto >=0.6). Lista de no-AMG: amg/no_amg.txt.
- Cifras provisionales: comandos 166/24, mejoras 288/202, unidades 160/74, batalla 39/28 (sí/no). Los `false` de unidades son poco fiables: las páginas de unidades están giradas y los PDF de Separatistas/Mercenarios/Ewoks/Mandalorianos no se leen bien; revisar a mano con Read sobre amg/pg/*.rot.png. NO usar `amg:false` para ocultar cartas hasta verificar.
- Hallazgos comandos (AMG v1.2, página Empire-4): We Need Reinforcements = "2 TROOPER UNITS: la unidad con esta orden gana Disengage esta Ronda" (el motor lo daba a todos los aliados: CORREGIR SPEC a issued); Debark for Ground Assault OK (icono Corps, 3 UNITS, Spur+Suppressive); Overwhelming Barrage: icono de unidad = Commander (triángulo con chevron) NO Corps, arma 4 dados ?, Beam 1, Blast, Critical 3, Immune: Deflect, Suppressive (verificar color de dado en la imagen); Drive Them Out texto OK salvo redacción.
- Pendiente: aplicar esas correcciones + resto de los 20 comandos; luego mejoras.

## Contraste AMG comandos — bloque 1 (07:55), regresión verde, copiado a bak
- Corregidos: We Need Reinforcements (issued Disengage, 2 TROOPER UNITS), Overwhelming Barrage (Commander), textos AMG de Debark, Drive Them Out. Verificados sin cambios de reglas (solo redacción): Turning the Tide, Tactical Planning, Leaders of the 501st.
- Siguiente: Maximum Firepower (Empire-2), A Beautiful Friendship (cmd_rebel-3), Z-6 Jetpack Rocket (Mercenary_Commands-3), Trained in Your Jedi Arts (SeparatistAlliance_Commands-3), Constantly Alert, Unrelenting Fire; luego mejoras con recall<0.8 (amg/informe_amg.txt). Previews legibles: python PIL resize 1275x1650 de amg/pg/<pagina>.png a /tmp.

## Contraste AMG comandos — bloque 2 (08:00)
- Verificados con imagen (PDF a color; dados: rojo/negro/blanco por color del rombo): Maximum Firepower (red4 OK), Z-6 Jetpack Rocket (red3 OK), Making His Way (red2+black1, melee-1 OK), Overwhelming Barrage (black4 OK), más Moment of Consideration, Deploy The Garrison, Annihilation Looms, Evasive Maneuvers, Imperial Discipline. Marcados amgChk='imagen v1.2'.
- Quedan sin página AMG (amg:false confirmado por no estar en los PDFs): Evasive Action, Wisdom of the Council, A Disturbance in the Force, etc. (ver amg/no_amg.txt).
- Pendiente: A Beautiful Friendship (cmd_rebel-3), Trained in Your Jedi Arts (Sep-3), Constantly Alert, Unrelenting Fire (Empire-4 visto: Constantly Alert = 3 UNITS, aim por cada enemigo a Range 1, si no ganó aim -> Standby: OK; Unrelenting Fire = 2 UNITS, enemigos no quitan más de 1 Supresión en Rally: OK); luego mejoras.

## Contraste AMG comandos — bloque 3 (08:10)
- Error de datos hallado y corregido: Trophy Lightsabers (Trained in Your Jedi Arts) = red1, black2, white1 (antes red1, black1, white2). Lección: verificar dados SIEMPRE en el PDF a color (pdftoppm sin -gray; recortar caja del arma).
- Páginas de comandos ya revisadas con imagen: Empire 1,2,4 · Rebel(cmd_rebel) 1,3 · Republic 3 · Mercenary 3 · Separatist 3. QUEDAN: Empire 3,5 · Rebel 2,4,5 · Republic 1,2,4,5 · Separatist 1,2,4 · Mercenary 1,2,4,5 (usar: pdftoppm -r 200 -f N -l N PDF /tmp/x; resize 1275x1650; Read).
- Luego: mejoras (recall<0.8) y unidades amg:false.

## Arreglo flag amg unidades (08:25)
- Páginas de unidades OCR con orientación automática (amg/orient.py -> pg/*.best.txt) + emparejado difuso por palabras (flag.py). Resultado: unidades 213 sí / 21 no (15 nombres distintos: Admiral Trench, Aqua Droids, General Tagge, Grand Admiral Thrawn, Grand Moff Tarkin, Ki-Adi-Mundi, LM-432 Crab Droid, Mace Windu, Paz Vizsla, Rebel Pathfinders, Savage Opress, Shaak Ti, TSMEU-6 Wheel Bikes, Weequay Pirates, Wet-Weather Gear Stormtroopers). Esos nombres NO aparecen en ningún OCR de los PDFs de AMG -> candidatos al modo opcional.
- Totales actuales (sí/no): comandos 170/20, mejoras 328/162, unidades 213/21, batalla 42/25 (batalla: misiones/despliegues/condiciones de Recon — verificar a mano, probablemente en DOC57_BattleCards pero OCR de títulos grandes falla).
- Pendiente: contraste de comandos por páginas (ver bloque 3), mejoras, y revisión de los `false` de mejoras/batalla.

## Contraste AMG comandos — bloque 4 (08:40)
- Páginas revisadas con imagen: + Empire 3 y 5 (todo coincide salvo erratas OCR del mod: Gunner Infantry! TACTICAL 7→1, Squadron On Me [4]→[1]). Se corrigieron en lote todos los "KEYWORD 7" -> 1 en comandos (OCR del mod) y [4]→[1] en You Hide Your Fear Well. Los "[n]" del texto son iconos de alcance leídos por OCR: verificar cada uno al ver su página.
- Quedan por ver: Rebel 2,4,5 · Republic 1,2,4 · Separatist 1,2 · Mercenary 1,2,4,5 (previews color en /tmp/c_*.png; si no están: pdftoppm -r 150 -f N -l N PDF /tmp/x).
- Rebel 2 revisada (Explosions!: arma Thermal Charge añadida, typo CRITICAL). Iconos de rango de Sacrifice/Legacy of Mandalore pendientes de zoom.
- Rebel 4 revisada: todo coincide. Quedan Rebel 5 · Republic 1,2,4 · Separatist 1,2 · Mercenary 1,2,4,5.
- Rebel 5 y Republic 1 revisadas (Air Support: SF no Corps en el texto; Combined Arms [4]->[1]). Iconos: bowtie=Special Forces confirmado de nuevo. Quedan: Republic 2,4 · Separatist 1,2 · Mercenary 1,2,4,5.
- Republic 2,4 y Separatist 1 revisadas. Orbital Strike: ahora Special Forces (SPEC+txt), dados red2/black2 OK. AI Coordination: texto rellenado (units pendiente de zoom). Quedan: Separatist 2 · Mercenary 1,2,4,5 · Republic 3 ya hecho.
- Iconos de rango VERIFICADOS contra tarjetas de unidad AMG: ala ancha=Commander (Poggle), triangulo+chevron=Operative (Maul/Ahsoka/K-2SO), pajarita=Special Forces, triangulo liso=Corps, hexagono alado=Support. Sacrifice: Commander u Operative dentro de [1] OK. Legacy of Mandalore: Commander, Operative o Special Forces. Orbital Strike corregido a Commander (antes Corps/SF erroneo).
- Separatist 2 contrastada: Force Choke dado white1 (era black1); textos Executions (Surge: Crit) y We Make Weapons. Quedan Mercenary 1,2,4,5.
- Mercenary 1,2 contrastadas: Ploy/Aggression/Discretion req=Mercenary Commander u Operative (antes Corps/SF); Gar Saxon textos SF; I Make the Rules Now pip 2 + Booby Trap red2,white2; Dioxis red1,white1; Seize [1]. NOTA: el campo req de comandos no se aplica en construccion de ejercito (pendiente). Quedan Mercenary 4,5.
- Contraste AMG de COMANDOS completo (Mercenary 4,5 hechas: Anti-Capture texto, Insolence Surge:Hit). Siguiente: mejoras, cartas de mejora (upgrades, informe_amg.txt) y cartas de batalla; pendiente: aplicar req de comandos en construccion de ejercito.
- Engine.cmdReqOk: req 'Mercenary <rangos>' aplicado en buildHand (test rules(req)). Siguiente: contraste AMG de mejoras (informe_amg.txt) y cartas de batalla.
- Mejoras (AMG): OCR invertido de nombres (pg/*.inv.txt, names.py). Clasificacion: 288 con texto ok (recall>=0.8), 65 con nombre hallado, 74 con texto parcial (62 promovidas a amg:true con amgChk 'pendiente de revisar imagen'), 63 desconocidas -> amgProv:true (NO ocultar). Total upgrades amg true/false = 390/100. Siguiente: revision VISUAL pagina a pagina de las 'pendiente de revisar imagen' (Generic 13,18,14; Republic 07,04; Rebel 10; Separatist 07; UpgradeCards 1-4) y de las amgProv; luego cartas de batalla.
- names2.py: OCR de la banda de nombre por carta (names_idx.json, upg_pages.json = nombre->pagina/posicion). Upgrades promovidas por nombre hallado; quedan provisionales las no halladas.
- Battle: Supply Run, Failed Negotiations, Coordinated Strike, Rapid Deployment, Strafing Run SI estan en DOC57 (OCR fallaba en titulos) -> amg true. amg false en battle = solo Blitz (fuera del motor). Mejoras provisionales (56) = no halladas por nombre en PDFs.
- Las 56 mejoras amgProv NO localizadas en PDFs (paginas revisadas Republic 2-5 = solo Personnel): se dejan provisionales sin ocultar. SIGUIENTE BLOQUE: palabras clave sin implementar en el motor: Override, Master of the Force, Transport (+ revisar Teamwork/Guidance/Death From Above/Scale/Unhindered/Climb contra reglamento y FAQ). Luego reversos flip (DC-17m, Force Pike Warrior, Cassian Andor, J-19) y Beam UI.
- Keywords Jedi implementadas: Master of the Force X (end activacion, eleccion), Ataru (2 ataques, +Dodge atacando, +Aim defendiendo), Juyo (+1 accion herido, max 2 Moves), Vaapad (dados blancos por herida max 3, ataque y defensa), Jar'Kai (gasta Dodge en melee). Tests rules(Jedi kw). PENDIENTE: Djem So, Shien, Soresu, Makashi (defensas de forma), Mandalorians Are Stronger Together, Climbing Vehicle, Swashbuckler, My Mood Is Based On Profit, We Fight for Our Family, Override, Transport.
- Keywords: Swashbuckler, Mandalorians Are Stronger Together, We Fight for Our Family, Djem So implementadas (tests rules(kw2)). attack.resolve devuelve dodgeSpent. PENDIENTE: Shien, Soresu, Makashi, Climbing Vehicle, My Mood Is Based On Profit, Override(AI), Transport, Master Storyteller, Weighed Down, etc.
- Keywords: Shien (heridas = surges de defensa con Deflect; sin heridas no hay Supresion), Soresu (relanzar defensa a distancia), Makashi (reducir Pierce 1 para anular Immune/Impervious; ask 'makashi' al atacante). Tests rules(forma Jedi). PENDIENTE: Override(AI), Transport, Climbing Vehicle, My Mood Is Based On Profit, Master Storyteller, Weighed Down; Soresu+Guardian (gastar Dodge antes de convertir) no implementado.
- Keywords: AI: Action (obligatoria si Suprimida/Vdmg/Vehiculo con mitad caidas; aiList en S.cur; bot respeta via aiForce), Override (choice aiOverride, ignora AI), Master Storyteller (ucard, X=ronda, +2 Surge), My Mood Is Based On Profit (xval=pips al revelar; courage X->1+cbonus; ukw sustituye X), Weighed Down (sin Jump con ficha Objetivo). Tests rules(AI/MS/Mood). PENDIENTE: Transport (setup + despliegue Speed-1), Climbing Vehicle (el motor no tiene Climb), revisar Teamwork, Guidance, Death From Above, Scale, Unhindered.
- Teamwork implementado (teamCheck diff de tokens aim/dodge, automatico con anuncio). NO viable aun: Unhindered/Scale/Death From Above/Climbing Vehicle (el motor no modela terreno dificil ni alturas, solo barricadas), Guidance (accion de carta: aliado hace accion gratuita no-ataque; falta flujo), Transport (setup+despliegue).
- Guidance (accion de carta; elige aliado del tipo a Range 2; accion gratuita aim/dodge/standby/recover/move, no ataque). Pendiente: Transport, terreno dificil/alturas.
- TERRENO (pedido del usuario 09:50): terrain.js (mv open/difficult/impassable, obstaculos con altura en pulgadas -> segmentos de 6", Climb speed1 max altura 1 / 2 con Expert Climber|Scale, Climbing Vehicle, notched no climb, Jump altura X, Repulsor atraviesa impasable, Unhindered/Scale/Jump ignoran dificil, apoyo completo Trooper, cohesion vertical = Silueta), doMove la usa (a.climb), LOS con elevacion (z0), Death From Above (attack.js), board dibuja dificil/impasable + altura, boton Climb en play.js, terreno de ejemplo ampliado, fuzz/sim con terreno. index.html y sw.js cargan terrain.js (cache v8). Pendiente: Scout ignora dificil en movimiento libre, IA no hace Climb, terreno por niveles (solo una altura por pieza), editor de terreno para el jugador.
- Transport (setup: elegir unidad Trooper aliada; ronda 1: al emitir orden al transporte puede emitir a la elegida (via 'coordinate'); al desplegar el transporte, la elegida despliega con Speed-1 medido desde su peana, u.transportFrom). Scout ignora terreno dificil (u.ignoreDiffOnce). Pendiente: IA Climb, reversos flip, Sacrifice/Legacy of Mandalore, mas cartas de mando.
- FAQ/reglas sobre terreno (instruccion usuario 10:25: no asumir, FAQ primero y luego reglas): 1 de altura = 6" es regla (Range Tool de segmentos de 6", p.9). FAQ: Speeder X mueve sobre/termina en terreno <= X; Hover: Air X ignora terreno <= X (incl. dificil); implementados en terrain.js. Niveles = piezas apiladas con altura absoluta (regla p.13: altura relativa al terreno donde esta la mini). Siluetas: plantillas del mod (small 1.65, large 2.707) para Troopers; Vehiculos altura de casco del mod (campo sil, 28/37; el resto usa 2.707 provisional). IA hace Climb (tryApply). Pendiente: Sacrifice/Legacy of Mandalore (automatizar: Legacy = Inspire 1 + aim/dodge al emitir orden a Cmdr/Op/SF; Sacrifice = Guardian 4 + defeat K-2SO), reversos flip, mas cartas de mando.

## Bloque no-asumir (16-nov)
- Direct/Entourage/Transport emitidos en paso Issue Orders (issueStep), sin analogía Coordinate; Legacy of Mandalore via issuerHook (carta y keywords); alturas casco LAAT por facción desde mod; 35+2 vehículos con sil del mod.
- Krennic Entourage test; Sacrifice automatizado (Guardian 4, derrota K-2SO, noRangedAt).
- Auditoría 16-nov: Master Storyteller incluye a sí mismo (reglamento p.8: "siempre está dentro de cualquier Alcance de sí mismo") OK; Guidance "another" excluye. Death From Above usa líder defensor OK. Hover: Ground LOS OK.
- PENDIENTE (sin dato): ancho/articulación de la Herramienta de Movimiento (mod usa mallas de URLs Steam no accesibles; reglamento no da medida); icono entre "allied" y "units" en Master Storyteller (OCR).
- Nuevo líder (reglamento p.~2538): lo elige el jugador (decisión newLeader, opts=minis vivas), la mini elegida conserva su posición (antes el motor elegía la más cercana y la movía); melee advance diferido hasta la decisión.
- Heridas (p.35): el jugador de la unidad elige miniatura en cada asignación (obligatoria la de más Heridas; líder solo si única; Noncombatant al final): attack.js resolve (kind 'wd#', 'wu*') y efectos de carta (woundPick). Antes el motor elegía por índice. Opción resolve({autoWound:true}) solo para tests directos. OJO: los greps de tests deben mirar el código de salida (un throw {ask} no contiene 'error').
- UI: tras tocar el destino de un Move se propone la formación y el jugador recoloca cada miniatura (círculos discontinuos) antes de confirmar (reglamento: el jugador coloca las miniaturas en Cohesión). Sin prueba en navegador real.
- Movimientos gratuitos (Reinforcements/Standby move): el jugador coloca las miniaturas (ans.pos). Cache: gastar primero fichas normales es una estrategia dominante (no se pregunta). Comentario AI medium/hard corregido.
- Beam X: UI (botón Beam, elegir hasta X objetivos a Range 1 de la anterior, Resolver) + test real de motor (Saber-Class Tank + Beam Turret).
- Reversos (16-nov, leídos de las imágenes del mod en assets5): DC-17m ICWS = Anti-Armor (1-2, 2 NEGROS [antes '?2'], Impact 1, Scatter) <-> Sniper (3-4, 1 rojo, High Velocity, Lethal 1; upgrade 490). Force Pike Warrior = cara A (melee, rojo1+negro1, Suppressive, voltear al declarar Move) <-> cara B (upgrade 491 'Force Pike Warrior (Attack)': icono OVERRUN, blanco2+negro1, Overrun 1, Suppressive; voltear al declarar Attack antes de Declarar Defensores). Motor: a.flip=[nombre] en move/attack (decide el jugador; botón en la UI). Bo-Rifle Staff/Blaster: pareja FLIP añadida, pero sus armas legacy siguen sin cargarse (nombres '(legacy)', dados de imagen 200px sin confirmar). Cassian Andor (Heavy Weapon): no localizado como reverso pendiente (A280 Pistol/Rifle ya emparejados).

## 2026-11-16 11:50 UTC
- Cassian Andor Black Ops (reverso de upg 398): imagen assets5/...E903693A...jpg; falta en data.json. Arma Black Ops: 2 dados rojos, icono de rango = mismo icono rojo que Ahsoka (melee) + "-2" sobre azul. Pendiente confirmar con usuario si es "Melee-2" (no se asume).
- amgChk: revisados 0,2,6,8 (texto OK). Dados con "?" (0,8) requieren confirmar color en imagen.
## 2026-11-16 12:10 UTC — Cassian Andor (Black Ops) + colores de dados
- upg 398 renombrada «Cassian Andor (Sniper Config)»; nueva upg 492 «Cassian Andor (Black Ops)» (img/g492.webp, arma Black Ops melee-2 red2: mismo icono que Han's DL-44 ya cargado como melee-2). FLIP pair añadido.
- Voltear al ser derrotada una miniatura: `defeatFlipAsk` (settle) ofrece upFlip al propietario (opción skip/flip).
- "This unit has X" ahora se trata como "gains" (Low Profile, Uncanny Luck…); `courDash` (Coraje "-") con helper `courOf` en attack.js y lecturas inline en el resto; flipUp intercambia cbonus/courDash.
- Dados leídos con zoom: Ahsoka white2,black2; Paz red1,white3,black2; Han black3; Twin Lightsabers black4,black4.
- PENDIENTE: Secret Mission NO implementado (R2-D2, Cassian): regla core.txt:4285 (token al inicio de Fase de Mando si completamente en Territorio enemigo; 1 VP en Fase Final al retirarlo). Black Ops: "una vez por Turno, +1 dado blanco por miniatura derrotada" aún sin motor.
- amgChk revisados: 0,2,6,8,13,15,18 OK.
- Regresión completa exit=0 (rules, attack, cardcmd, state, army, combos, geometry, los, mission, missionbuild, board, sim, fuzz, fuzz2). Backup en /home/claude/x/bak.
## 2026-11-16 12:35 UTC — Secret Mission + Black Ops dados
- Secret Mission implementado (core.txt:4285): `secretMissionGain` al inicio de la Fase de Mando (startCommand) si TODAS las miniaturas están completamente dentro de celdas de Territorio enemigo (rejilla 3" de S.mission.t; base vs celda con gap geométrico); ficha u.smTok/u.smEver (solo 1 por partida). `secretMissionScore` en endPhase2 tras Objetivo y Secundaria: unidades con ficha y DENTRO (cualquier parte) de Territorio enemigo → decisión smRemove (retirar = +1 VP). KWOK incluye Secret Mission.
- Black Ops: +1 dado blanco por miniatura derrotada, una vez por Turno (contador S.tseq incrementado en 'activate'; A.bopsTurn).
- Supuesto único a confirmar si el usuario lo desea: "Turno" = Activación (el contador sube al activar una unidad; los ataques Standby del rival cuentan en ese mismo Turno).
- Regresión completa exit=0, backup actualizado. amgChk revisados: 0,2,6,8,13,15,18.
## 2026-11-16 12:45 UTC — amgChk 20–47
- OK: 20(texto/dados; PUNTOS: imagen mod 28 vs datos impreso 25/errata 21 → discrepancia, sin resolver), 22, 29, 32, 37, 41, 46, 47 (dados corregidos a white3,black3).
- Despair (33): el rango "Range [?]" es ilegible en la imagen; sigue pendiente (preguntar al usuario).
## 2026-11-16 12:50 UTC — amgChk 49-83
- OK: 49,51,59,80,81,83 (Shaak Ti dado → red2 con zoom).
## 2026-11-16 12:55 UTC — amgChk 96-137
- OK: 96,126,127,133,134,137 (imagen=texto; dados Armorer red2,black2 y SHUKUR black3 confirmados).
## 2026-11-16 13:00 UTC — amgChk 147-176
- CORREGIDOS dados: Stolen RT-97C red1,white3 (antes black3); Mace Windu red2,black2 (antes white2). OK: 147,161,166,176.
## 2026-11-16 13:10 UTC — amgChk 190-226
- 190 (arma melee se llama "Overwhelm"), 203, 224, 226 OK; 212 dado → black4 (baja resolución); 195 legacy sin cargar.
## 2026-11-16 13:15 UTC — amgChk 234-301
- OK sin cambios: 234,246,254,258,288,301 (RPS-6 red1,white1,black1 confirmado).
## 2026-11-16 13:25 UTC — amgChk 310-341
- CORREGIDOS: 212 Missile Pod dado white4 (corrige mi lectura black4), 341 Anti-Armor Missile Pod white3 (ambos en imagen de baja resolución). OK: 310,326 (impreso 26/errata 20),328,331; 334 legacy.
## 2026-11-16 13:30 UTC — amgChk 342-447
- OK sin cambios: 342,387,390,417,447; 392 legacy.
## 2026-11-16 13:40 UTC — amgChk 458-481
- OK: 458,459,464,481. Rango ilegible (búsqueda web sin resultado): 472 (¿Range 3?), 473 (¿Range 5?), junto con 33 Despair (¿Range 2?). Preguntar al usuario.
## 2026-11-16 13:55 UTC — amgChk completado (118) y 53 "no hallada en PDF" empiezan a verificarse contra imagen
- 482 OK (iconos: ◭=Commander, ▲ con chevron=Operative).
- 31 Iden ID10: añadido Observe 1, dado white3. 64 C-3PO: añadido Calculate Odds, Distract card action x2, dado white1. 40 Long-Range Comlink: imagen 10 pts vs datos 5 (legacy). 66,71,85 OK.
- FUNCIONALIDAD PENDIENTE: las cartas Counterpart (Iden ID10, C-3PO...) NO están implementadas en el motor (no hay "Counterpart" en js). Revisar la regla en core.txt y las acciones asociadas.
## 2026-11-16 14:20 UTC — Counterpart (core.txt "COUNTERPART") implementado
- data: campo `cpw` (umbral de Heridas de la carta Counterpart) en upgrades 31(1), 64/188/210 C-3PO (2), 345 Omega (1), 411/441 Grogu (1). C-3PO: "[card action] Calculate Odds. [free action] Distract." (Distract = Free Card action según core.txt; el icono ▷▷ se interpreta así por la regla, no por el dibujo).
- state.applyUpgrades: la mejora con cpw añade 1 miniatura {cp:true, wt:cpw, up}; sus frases de palabras clave (Recharge 1, Shielded 1, Observe 1 (action), Calculate Odds (action)…) se aplican a la unidad con kwUp → al derrotar la Counterpart se pierden (lostUpgrades).
- attack.js: `woundOptions/wThr/optLabel/woundUnit` exportados y usados también por cardfx.wound/woundPick y resolve: la Counterpart puede recibir la Herida en vez de otra miniatura; DEBE recibirla si la Herida derrotaría a la última no-Counterpart; el líder recibe Heridas solo si es la única no-Counterpart; con Counterpart viva las Heridas se asignan de 1 en 1. replaceLeader/newLeader ignoran la Counterpart. poolOptions: la Counterpart solo usa armas de su carta.
- Test rules(counterpart) + regresión completa exit=0.
- PENDIENTE (palabras clave de Counterpart sin motor): Distract (free action, core.txt:3764), Hunted, Latent Power (core.txt:4112), I'm Part of the Squad Too (core.txt:3972), Small (core.txt:4956); ver si Mercenary: icono de afiliación afecta; Omega/Grogu tienen restricciones por unidad.

## Distract (C-3PO Counterpart)
- UPACT 'C-3PO…' acción gratuita (f:trooper, d12, LOS); ef 'distract' → S.distract; el objetivo debe atacar a la unidad si puede (state.js attack); pierde Inconspicuous (u.incLost) hasta endRound. upHas exige Counterpart viva (x.cpw).
- PENDIENTE (sin suponer): cláusula de elegibilidad de armas; Small, Hunted/Bounty, Latent Power, I'm Part of the Squad Too (necesitan confirmar glifos).

## Small (Counterpart)
- m.small en la mini Counterpart (texto "Small."); miniShape lo propaga; poolOptions rechaza el ataque si todas las minis con LOS son Small. Tests rules(small). Regresión completa OK.
- Test Black Ops hecho determinista (restaura defensor).

## Verificación imagen (lote 109,111,123,129,138,164)
- OK 109,111,123. PENDIENTES (usuario): dados 129 (rojo/blanco/negro?), dado 138 (?4), iconos defensa 164 (Combat Armor Rebel; también u85 Imperial).

## Verificación imagen (lote 129,138,173,185,236,251,265,280)
- Corregido 129 → white2,black1; 138 → black4 (lectura por contraste, sin rojo). OK 173,185,236,251,280. PENDIENTE 265: icono ranura (Comms?).

## Verificación imagen (lote 307-332)
- OK 307,315,317,319,332. PENDIENTE 311 (icono defensa de restricción; mismo problema que 164/85).

## Verificación imagen (lote 340-354)
- OK 343,352(red2,white2,black2 confirmado),354. 345 dado ?2→white2. PENDIENTES: 340 icono clan, 345 icono Mercenary, 350 glifos surge.

## Verificación imagen (lote 356-410)
- Dados corregidos por zoom: 356 red1,black1; 391 black3; 410 red1,white3,black2. OK 366,395,404.

## Verificación imagen (lote 411-421)
- OK 412,414(red2,white1),419(legacy 25 pts imagen; dato 21 = pts actuales),421. PENDIENTE 411 iconos, 420 iconos de tipo.

## Verificación imagen (lote 422-442)
- Corregidos: 422 red2,white3; 433 red1,black1; 434 black1; 442 puntos 5→8. PENDIENTES iconos restricción 432/433/434, Mercenary 441.
- Rectificado 442: puntos vuelven a 5 (PDF AMG DOC13) — conflicto con imagen del mod (8), pendiente del usuario.

## Verificación imagen (lote 461,469,484)
- 469 dado → black3; 461 OK; 484 pendiente iconos de afiliación.

## Dados '?' resueltos (17 armas de mejora, por imagen)
- 7 red2,white1; 14 black3; 39 black3; 62 red1,white3,black2; 82 black6; 115 black6; 116/119/177/358/359 black5; 130 black4; 143 black4; 240 red3; 273 black4; 285 red2; 305 black2. Ya no quedan '?' en armas de mejoras. (Rangos '4-#' en 14 y '1-∞' en 305: revisar parser.)
- Rangos corregidos por icono: 305 → 1-inf; 14 → 4-inf (antes "4+", que parseRange no entendía y daba 1-1). Pendiente: 8 armas de UNIDADES con rango marcado '?' ('melee?-1' x5, '1-2?' x3) por verificar contra imagen/PDF.

## Armas de unidades con '?' resueltas (imagen)
- Axe Woves (u5,154,211): Vibroknife & Pistol = melee-2, red2+white2 (antes 1-2?, red2+black2). Hondo Ohnaka (u21,73,127,173,227): Weequay's Cunning = melee-1, black3 (confirmado).

## Verificación armas de UNIDADES por imagen (script /tmp/mku.py N → /tmp/su.png, 9 cartas/lote, 21 lotes; /tmp/fixu.py setw(i,wi,**kw) aplica a las copias dup)
- Lote 0 (u0-8): Bo-Katan Dual Blaster Pistols 1-2→melee-2 (icono melee + "-2"); Weequay Pirates blaster += black1 (white1,black1). Resto OK.
- Lote 1 (u9-17): IG-11 E-11 → white2,black1; DLT-20A → white1,black2; Westar-35 (u11) 1-2→melee-2; Chewbacca (u14) Grenade Launcher →melee-2, 88i Twin Light Blaster →melee-3 (icono melee+"-N"). A-A5 sin armas OK. Resto OK.
- Lote 2 (u18-26): Fleet Troopers DH-17 y Ursa Wren Blaster Pistols → melee-2 (icono). Resto OK (Rebel Officer black1/black2 confirmado por zoom).
- Lote 3 (u27-35): Clan Kryze Veterans Blaster Pistols → melee-2; Han Solo (u35) DL-44 → melee-2, red1,white1,black1 (antes solo red1). Rebel Pathfinders (u31) carta recortada, A-300 = 2 diamantes claros = white2 OK. Resto OK.
- Lote 4 (u36-44): Westar-35 (u36) y Clan Wren Veterans pistols → melee-2; Sabine Wren (u37) Westar-35 → melee-2 y red1,white1,black1 (antes solo red1). Resto OK.
- Lote 5 (u45-53): todo OK, sin cambios.
- Lote 6 (u54-62): R2-D2 Electro-Shock '1'→melee-1; Black Sun Vigo Double Blaster →melee-2. Han & Chewie sin armas OK. Resto OK (Jyn A-180 red2,white1 confirmado).
- Lote 7 (u63-72): Iden Versio TL-50 → red2,white2,black1; Major Marquand Grenade Launcher → melee-2, 88 Twin Light Blaster → melee-3 y red1,white1,black1. Resto OK.
- Lote 8 (u74-84): todo OK, sin cambios.
- Lote 9 (u85-93): Imperial Probe Droid Light Blaster '1'→melee-1. Resto OK (dados 85/88/91 confirmados por zoom).
- Lote 10 (u94-103): LAAT Twin Laser Cannons → red2,black2; Bossk Frenzy → red1,white1,black2 (antes solo red1). Resto OK.
- Lote 11 (u104-119): Agent Kallus J-19 Bo-Rifle 1-2→melee-2. Jedi Knight General sin armas OK. Resto OK.
- Lote 12 (u120-131): Jedi Knight Lightsaber → red2,white3,black1 (antes solo red2); Ki-Adi-Mundi Lightsaber → red2,black2 (antes black1). Resto OK.
- Lote 13 (u132-142): todo OK, sin cambios.
- Lote 14 (u143-156): BARC Speeder Twin Blaster Cannon → red1,white1,black1 (antes solo red1). Jedi Knight (u151) sin armas OK. Resto OK.
- Lote 15 (u157-167): todo OK, sin cambios.
- Lote 16 (u170-181): todo OK, sin cambios (Wrist Rockets de B2 = alcance 1 confirmado).
- Lote 17 (u182-192): todo OK, sin cambios.
- Lote 18 (u193-204): todo OK, sin cambios.
- Lote 19 (u207-225): Paz Vizsla Vibroknife → red2,black2 (antes red2,white2). Resto OK.
- Lote 20 (u226-233, último): Mandalorian Leader Vibroknife → white2,black2 (antes solo white2; imagen borrosa pero ambos dados visibles). Resto OK.
- VERIFICACIÓN DE ARMAS DE UNIDADES COMPLETA (183 únicas). Fallos corrientes hallados: alcance melee-N transcrito como 1-N, dados de un color faltantes, claro/oscuro cambiados.

## Mejoras: fase "texto inequívoco" (tras verificar armas)
- upg_list.js regenerado: 476 vigentes, 90 con alguna frase pendiente (upg_rest2.txt). OJO: da falsos positivos (p.ej. Inspiring Presence ya está en mission.js; War Party Leader ya cubierto por regex de Coraje).
- Hecho: The Darksaber (Maul) "Treat this unit's rank as Commander" → u.rank='Commander' (state.js, test rules). 
- Siguiente candidatos de texto claro: Turbo-Charge (Velocidad 3 al mover, se gasta), Commanding Presence (órdenes a alcance 4), Command Control Array (Coordinate a Range 2), High-Speed Tracking (Blast vs Flying Vehicle), Improvised Orders, Smoke Grenades, Squadron Leader, Din's Amban Rifle.
- Lote 2 mejoras: Turbo-Charge (a.turbo en Move: Vel. 3 menos Immobilize, se gasta; botón en play.js, AI.moveTo extra.turbo; no con Withdraw/Jump/Reverse/Pivot/Climb; test), Command Control Array (Coordinate a Range 2, cardfx), High-Speed Tracking (Blast vs Flying Vehicle, attack.js; sin test propio).
- Commanding Presence / Long-Range Comlink: el reglamento actual (p.22) NO tiene requisito de alcance al emitir órdenes → sin efecto (texto heredado). No implementar.
- Pendientes lote 3: Improvised Orders, Smoke Grenades, Squadron Leader, Din's Amban Rifle, Veteran Clone Pilot, Tranquility, Overclock/Limiter Override, Saber Throw, Annul, Ryder Azadi.
- Lote 3 mejoras: Improvised Orders (tras drawToken: pregunta agotar → 2º token → elegir; el otro vuelve al pool; cardfx impOrdersAsk/impOrd/impPick; test). Smoke Grenades/Smoke Screen: NO hay mecánica de Smoke en el motor (token/keyword Smoke ausente) → trabajo mayor, requiere leer regla Smoke.
- Pendientes: Squadron Leader, Din's Amban Rifle, Veteran Clone Pilot, Tranquility, Overclock/Limiter Override, Saber Throw, Annul, Ryder Azadi, Smoke.
- Lote 4 mejoras: Ryder Azadi (a.ryder ±1 en Move, se agota; botón ciclo en play.js; AI.moveTo extra.ryder; test). 
- Diferidas (necesitan decisión de reglas o UI mayor): Din's Amban Rifle (Move + dado: requiere elegir destino en acción de carta), Tranquility (momento exacto tras Rally y relación con límite de acciones por Suprimida/Pánico: confirmar en reglamento), Squadron Leader/Veteran Clone Pilot/Saber Throw/Annul (reroll/fichas ajenas/Form Attack Pool/anulación de Force), Smoke (sin mecánica).
- SMOKE implementado (core p.55 + Remove Tokens): acción 'smoke' {pts, up:'Smoke Grenades'|null} en state.js (Smoke X por keyword = acción normal 1/activación; Smoke Grenades = acción libre, se gasta); fichas en S.smoke=[{x,y,r:0.5,owner}], completamente a Range 1 del líder, en LOS, sin terreno, sin solapar fichas S.objs ni otras de Humo; Cobertura +1 por ficha (defensor Trooper con líder a Range 1; atacante Trooper con líder a Range 1; cada ficha cuenta una vez; no a Vehículos); se retiran en endPhase3. UI: botón «Humo» (play.js) + dibujo en board.js. Tests rules(Smoke).
- AVISO tamaño ficha Humo: no hay dato (reglamento ni mod); se usa r=0.5 como otras fichas de activo. Cobertura sigue limitada a 2 como el resto del motor (confirmar en reglamento si el máximo 2 aplica a mejoras de Humo).
- Pendiente Smoke: carta de mando Smoke Screen (R2-D2: Smoke 1 libre al inicio de la siguiente Fase de Activación), la IA no usa Humo.

## Lote 5 (petición del usuario 18:15: implementar exactamente como dicen) — 6 mejoras
- Din's Amban Rifle: [card action x2] = 2 acciones (UPACT cost:2, free:false; ucardActions/doUcard con `cost`). Si no está Engaged puede hacer Move Vel.1 (place pend 'upActMove', opcional, con AI/validación); luego elige enemigo en LOS (sin límite de alcance) y tira 1 dado ATAQUE rojo: hit/crit → 1 Herida + 1 Supresión. Efecto de acciones UPACT extraído a runUpAct(). Datos: arma Amban Rifle rng 'melee-'→'melee' (imagen), C-3PO Clumsy Kick idem.
- Tranquility: doRally dividido en doRally (tiradas) → tranqAsk → doRally2 (Suprimida/Pánico/AI/Dauntless… se evalúan al empezar Make Actions, p.23). Ofrece agotar (dados blancos) o gastar (rojos); nº de dados = Coraje (+cbonus) de quien lleva la carta; block/surge quitan 1 Supresión a ambas unidades. Solo se ofrece si alguna de las dos tiene Supresión.
- Saber Throw: en buildPool, el jugador elige 1 arma Melee (melee o melee-N, ask 'saber…'); dados = ceil(n/2) POR COLOR (la carta muestra 3 dados con asterisco: rojo/blanco/negro) y la reserva gana sus keywords. INTERPRETACIÓN a confirmar: mitad por color vs mitad del total.
- Annul: attack.annulCands/annulCheck (Battlemind, Force Barrier, Force Absorb) y cardfx.annulGate/annul (acciones UPACT de Fuerza, upStart tipo Burst Of Speed/Force Agility, Tranquility). El rival elige 0-3 Supresión (solo si el Annul no está Suprimido, a Range 2 del usuario), tira esos dados rojos de defensa: algún block/surge cancela el efecto (la carta queda agotada igualmente). No cubre mejoras de Fuerza pasivas ni usos aún no implementados (Clairvoyance, Helping Hand, Force Choke).
- Squadron Leader: en Setup (upSetup) todas las unidades aliadas con el mismo nombre ganan ficha Squadron (u.squadron). En el paso de relanzar dados del ataque: 1 relanzamiento (dado elegido, distinto cada vez) por cada OTRA unidad aliada con ficha Squadron a Range 1 DEL ATACANTE, si el atacante tiene ficha y está a Range 1 de la unidad con la mejora (o es ella). INTERPRETACIÓN: «within Range 1» medido desde el atacante.
- Veteran Clone Pilot: al declarar ataque / ser defensor (piloto o Clone Trooper aliado a Range 1 y LOS del piloto) pregunta si agotar; pareja [piloto, Clone Trooper] puede gastar Aim/Dodge/Surge del otro (clones()); se endereza en la Fase Final. Si el piloto es el declarante, el jugador elige el Clone Trooper compañero (INTERPRETACIÓN).

## IA: decisiones opcionales por autoaprendizaje (petición 18:30)
- Antes: autoAnswer del motor respondía opcionales con reglas fijas ('use' siempre, 'attack' siempre, opts[0]…). Ahora ai.js pasa toda respuesta de pend (k:'choice' y k:'place' opcional) por AI2.decide: agrupa opciones por clase (ids u# → U), elige con media de victorias (prior 1/2) + bono UCB y exploración por nivel (easy .35, medium .12, hard .04). Tabla DEC en localStorage 'legion_aid'; learnDec(winner) tras cada partida (también nivel fácil). Cubre preguntas de ataque (atkAsk: Annul, VCP, Squadron, Battlemind, Force…), cartas, Tranquility, etc.
- Limitación: la clave no incluye contexto (ronda, distancia); atribución Monte Carlo por partida. Nivel fácil sigue generando acciones de turno con probabilidades fijas (aim .8, dodge .9…); medium/hard evalúan candidatas con W aprendido.
- Test: app/js/aidec.test.js
- IA: candidatos de movimiento con Turbo-Charge / Ryder Azadi (moveToward opt.turbo/ryder, 50 % de generarlos si la carta está lista); en medium/hard se eligen por el valor aprendido, no siempre. Humo (ficha) y Smoke Screen: IA aún no los usa.
- IA aprendida (petición 18:49/18:54): decisiones opcionales con contexto (ronda, distancia al enemigo) y suavizado hacia la media general; elección de objetivos/destinos/unidades de pends por simulación con W (AI2.refine). pick() ahora evalúa también elegir carta de mando, activar/robar ficha y órdenes (antes aleatorio). ai.enumerate genera candidatas sistemáticas: atacar a cada objetivo, cargar, retirarse (trabado) y alejarse, mover a 4 distancias, Turbo/Ryder, ir a cada POI/ficha de misión, acciones de carta secundaria, aim/dodge/recover/standby, acciones de mejora. Rasgos de valor 7→13: posición (distancia media, enemigos cerca, trabadas, ventaja numérica) y objetivos (cercanía a POI, POI en disputa). Entrenamiento corto (train.js 2 8): 75 % medium vs easy, sin mejora sobre pesos por defecto.
- Límite: la valoración es de 1 paso (sin ver la respuesta del rival), así que sacrificar unidades o forzar al rival solo se aprende de forma indirecta (VP proyectados + rasgos); un 2-ply real sería lo siguiente.
- IA nivel difícil: mirada de 2 pasos dentro de la activación (para las 3 mejores candidatas simula la mejor continuación: mover→cargar/atacar, apuntar→disparar…). Candidatas de Humo (Smoke X y Smoke Grenades) en ai.enumerate. Sigue sin ver la respuesta del rival (sacrificios/forzar decisiones del rival solo indirectos). Pendiente de medir en iPhone el tiempo por decisión en 'hard'. Smoke Screen (carta de mando) sigue sin implementar.
- Agile Climber: a.agile en move+climb → herramienta de Velocidad (maxSpeed) en vez de Speed-1; agota la carta; botón en play.js (solo con Climb activado). Test en rules.test.js.
- Tiempos IA (PC, partida completa 4 unidades): medium p95 37 ms/máx 566; hard p95 77 ms/máx 478 por decisión.
- AMBIGUO (preguntar al usuario, no asumir): Protector («cancel surge results with Guardian X as if they were hit results»: ¿los surge de los dados de ataque se cancelan como impactos con el límite X, o los surge de los dados de defensa del Guardian?). Commanding Presence / Long-Range Comlink: la edición actual no exige alcance al dar órdenes (p.22) → sin efecto.
- Onward to Victory / Herbal Medicine: UPACT cost 2, aliado «Ewok Trooper» (Ewok Slingers, Ewok Skirmishers, Logray, Wicket: identificado por nombre porque el dato no guarda afiliación; la nota de la carta pide verificar icono Ewok) a Range 1 y LOS, ef 'medic' (quitar 1 Herida/Veneno o restaurar 1 miniatura).
- Overclock: aliado con AI a Range 2 (d:12, sin LOS: el texto no la pide) → pend place 'ocMove' (Move Vel.2, opcional por si no hay destino legal; INTERPRETACIÓN: poder omitir) y luego +1 Inmovilización. Limiter Override: aliado con AI a Range 2; elige 1 efecto (quitar hasta 3 Supresión / 1 Inmovilización / ganar Aim o Dodge / enderezar 1 carta agotada).
- Agent Kallus (313): NO implementado; la carta tiene «[exhaust? card action x2]» con icono por verificar (¿agota o no?). Preguntar.
- Proven Tactician: aura de Reinforcements (cardfx startEnd, ronda 1): Corps aliados a Range 1 de la unidad con la mejora, ya comprobado en aura.test.js. (Quick Thinking y Exemplar ya salían del texto.)
- Saboteurs (Dioxis/Sonic): ya estaban en buildPool (Assault 1 a las demás armas a distancia).
- GUNSLINGER implementado (faltaba): extra:[{target,gun:true,choices:[1 arma]}] como defensor adicional con arma a distancia ya aportada a otra reserva, 1 vez por ataque, no con Beam (FAQ.kw Gunslinger). UI: botón «Gunslinger» (play.js modo 'gun'); IA lo enumera. Pendiente: Han Solo, Reckless Smuggler («solo esta miniatura añade armas al usar Gunslinger»).
- Twin Blaster Cannons (ISP)/Twin Missile Pods: upStart kind 'halve' al inicio de la activación (sin agotar), dados y valores de keyword a la mitad (redondeo arriba; los valores actuales son pares) y Gunslinger hasta fin de activación (S.cur.halve, kwAct). twin.test.js.
- Command and Control Uplink: la revelación pasa por sub 'uplinkWait' (pend 'uplink' use/skip por cada unidad con la carta), luego decidePriority() con S.pipAdj (-1 pip hasta fin de Ronda, también para My Mood Is Based On Profit). uplink.test.js.
- Pendiente de decisión: Clone Captain Rex («puede hacer 1 acción gratuita» tras derrotar: ¿qué acciones incluye? incluye Ataque/Move/acciones de carta); Han Solo (Gunslinger); Agent Kallus (exhaust?); Protector.

## 2026-11-16 (tarde) Protector, Kallus, Han Solo, Rex
- Protector (carta, icono verificado): crítico→impacto, agota; se endereza en Fase Final. Test protector.test.js.
- Agent Kallus (313): acción de carta ii (2 acciones), sin agotar; enemigo Engaged (base contra base, Trooper) gana 2 Inmovilización.
- Han Solo, Reckless Smuggler: con Gunslinger solo su miniatura añade armas.
- Clone Captain Rex: tras derrotar a una unidad enemiga con un ataque, 1 acción gratuita de cualquier acción básica (S.cur.freeGrant, spendAct); la repetición de acciones no-Move sigue limitada por S.cur.done. Test rex.test.js.
- Pendiente: Guardian restringido ("Guardian 2: unidad X") ignorado; Divine Influence; Smoke Screen; Overclock Move opcional; Ewok por nombre.
- Smoke Screen (carta de mando, texto verificado en imagen): parte 1 hecha (la unidad que recibe la Orden de R2-D2 puede hacer un Movimiento Velocidad 1; no aplica a R2-D2). Parte 2 HECHA: al inicio de la Fase de Activación el dueño elige (pend smokeFree) hacer la acción libre Smoke 1 de R2-D2 (el Comandante); S.smokeFree; acción {t:'smoke',card:'Smoke Screen',pts} válida en sub 'choose' hasta la primera activación/pase; UI botón + IA candidato; test smokescreen.test.js.
- Guardian "X: tipo/nombre" y Divine Influence: el reglamento NO define el calificador (":Republic unit", ":C-3PO"). Preguntado al usuario; no implementado (hoy el calificador se ignora).
- Guardian con calificador (confirmado por el usuario 20:18): «Guardian 2: Republic unit» = protege a todas las unidades de ese tipo (facción); «Guardian N» sin calificador protege a cualquiera. Divine Influence (C-3P0): las demás Trooper aliadas a Range 1+LOS de C-3PO ganan «Guardian 2: C-3PO»: C-3PO es quien las protege (Guardian 2, su dado de defensa) y cancela críticos como impactos (sin agotar). RE-CORREGIDO 20:29: el usuario describe de nuevo que las tropas protegen a C-3PO (Guardian 2: C-3PO = protegen a C-3PO); vigente esta: antes estaba al revés. Test divine.test.js. (Antes kwVal ignoraba por completo los Guardian calificados.)
- Mejoras (20:3x): «AI: X, Y» concedido por mejora se añade como UN keyword (Engagement Protocols → «AI: Attack, Move»); «This unit loses …» (T-Series Tactical Droid/Pilot, Lok Durd, Shaak Ti, Asajj/Grievous/Kraken «loses AI») → u.kwLost filtrado en ukw (excluye Afiliación y «until…»). Test loses.test.js. Siguiente de upg_rest2.txt: Chewbacca Co-Pilot (Tough en miniatura), Inspiring/Commanding Presence, Darksaber (Maul) rango Commander, DC-15 Critical 1, Dioxis/Sonic Saboteur, Combat Armor, Long-Range Comlink, Sabine Wren, Din Djarin, Clairvoyance…
- Medición IA difícil (servidor, ambos jugadores hard, partida seed 3 de sim): 233 pasos en 42,5 s = ~183 ms/paso de media (sin medir en iPhone; estimar 2-3x). Aceptable por acción; vigilar picos en el móvil.
- upg_rest2.txt tiene falsos pendientes (p.ej. Darksaber Maul ya implementada). Realmente sin implementar (grep): Inspiring Presence (alcance 4 Pánico con su Coraje), Commanding Presence (emitir órdenes a alcance 4), Dioxis/Sonic Saboteur (Assault 1 a otras armas a distancia del pool), Combat Armor (dado de defensa; icono por verificar), Din Djarin (This Is the Way → Surge).
- Combat Armor (Empire/Rebel): icono verificado en imágenes g85/g164 (cubo relleno = dado ROJO en lugar del cubo contorno = blanco; pierde Surge: block): u.defCol='red', u.noSurgeDef. Test en loses.test.js.
- Comprobado que YA estaban implementadas (falsos pendientes de upg_rest2): Inspiring Presence, Saboteurs (Assault 1), Darksaber (Maul) rango Commander.
- BLOQUEADO a la espera del usuario: (1) Commanding Presence: el texto extraído del reglamento (core2.txt l.2170) solo muestra 2 condiciones para emitir una Orden (no haber recibido Orden; coincidir con el tipo de la carta) y el resto falta; el motor no aplica ningún alcance al emitir. (2) This Is the Way X (Paz Vizsla, The Armorer, Din Djarin, Children/Champion of the Watch): sin implementar; «Move 1 or Recover 2» ambiguo.
- Clairvoyance (Force, expend): atacante o defensor puede gastarla (expend) en el paso de relanzar para relanzar TODOS sus dados; después no puede modificar más la tirada (se omiten Aim, Observation, Squadron Leader, Mission Objective y Marksman; en defensa Obi-Wan, Soresu, Uncanny Luck). Los surges se convierten como siempre. Test clair.test.js.
- Pendientes restantes de upg_rest2: Sabine Wren (ficha Graffiti: no existe el concepto de ficha Graffiti ni su efecto — texto no dice qué hace), Force Lift (legacy; barricadas), Long-Range Comlink (depende del alcance de órdenes), Wrecker (Omega Counterparts).

## Vista 3D (pedido usuario 20:57, "hazlo todo")
- Pipeline en /home/claude/x3d: convert.py (OBJ) + convert_unity.py (AssetBundles via UnityPy) -> out/glb; tools/opt.mjs (3500 tris, quantize, meshopt) -> out/glbopt; out/map3d.json -> app/models3d/map.json {u:{unitKey:[[ids por mini]]}, up:{UPGRADE NAME:[ids]}, m:{id:{h,w,y0}}, t:{id:[texHash]}}. Texturas magenta placeholder sustituidas por gris.
- app/models3d/g/*.glb (441, 21 MB) y t/*.jpg (330, 15 MB); vendor/ three r160 local (GLTFLoader, OrbitControls, MeshoptDecoder, BufferGeometryUtils, imports parcheados a ./three.module.js).
- js/view3d.js (ES module, carga diferida con import() desde Board.set3D). Mapeo: X=x motor, Z=y motor, rotation.y=-ang-PI/2 (modelos miran a -Z, ang=0 -> +x). Terreno extruido de S.terrain (h pulgadas), zonas de mision en textura canvas, POI/objetivos/humo/ghost, fichas como sprites, aro de peana por jugador (sel blanco, hl verde).
- Entrada: Board en modo v3 delega toWorld (raycast: modelo -> centro de la mini; suelo -> plano y=0), draw() llama v3.sync(); pan 2D/zoom desactivados; OrbitControls sobre el canvas original (opacity 0, encima). Botones index.html: 3D/2D, vista Inclinada/Cenital/Lateral, ⬇3D (precarga offline); sw.js v9 incluye view3d, vendor, map.json (modelos se cachean al usarse).
- Probado con Chrome headless (swiftshader): modelos con textura OK, toque sobre modelo devuelve su mini. Sin medir rendimiento en iPhone.
- Sin 3D: 2 unidades sin modelo (ninguna ahora: LAAT arreglado); minis añadidas por mejora usan up[NOMBRE] o, si no hay, la del tipo base.
- Auditoría 3D (21:50): 442/442 GLB cargan en navegador con meshopt; 234/234 unidades con modelo por miniatura; mejoras que añaden mini: todas con modelo salvo «Hunter» (Bad Batch) que NO existe en el mod (usa fallback del tipo). Claves de mejora normalizadas (sin paréntesis/coma; índice por mini añadida). M0197 (Yoda) tiene 2 primitivas sin textura (gris). sw.js v10.
- CORRECCIONES 3D (22:10): (1) opt.mjs hacía prune() y BORRABA TEXCOORD_0 -> todos los modelos salían de un solo color; ahora prune({keepAttributes,keepLeaves}) y UV en float (41 modelos tienen UV fuera de 0..1; solo se cuantiza POSITION/NORMAL). (2) ~92 modelos estaban descentrados respecto a su peana (offset del bundle, hasta 18"): map.m[id].o=[cx,ymin,cz] del slab inferior; view3d aplica mm.position=-o. (3) Shader BucketheadBits «Color Replacer» (53 materiales): convert_unity.py hornea el reemplazo SwapColor->_Color en la textura usando _SwapCutoff/_SwapSoftness (sim=1-dist, smoothstep); las magenta/verdes ya no se pintan de gris. (4) Materiales sin textura/Glow: extras.col y extras.glow (sables, ojos) -> view3d usa color / MeshBasic. (5) M0032 es Hunter (Hunter_tex/mat): up['HUNTER']=['M0032']. Auditoría: 442/442 cargan con UV. sw.js v11. models3d 45 MB.
- Lección: verificar el render final en three (no solo el splat de GLB crudos) tras cada paso de optimización.

## Auditoría 22:xx
- Cauldron: territorios R/B corregidos (maps/mkmaps.py + data.json); tests mission/missionbuild/edge OK.
- 234 unidades renderizadas en 3D con textura (hojas de contacto); oscuras solo Vader/Dark Troopers (legítimo).
- Elección de borde largo del jugador azul (edge) implementada + edge.test.js.
- Pendiente: terreno es demo fijo (t1 solapa POI de Payload); .7z contienen rocas/contenedores/sacos/tuberías de terreno (bundles sin usar) -> decidir con el usuario.
- sw.js v12.

## Terreno declarado/colocado + publicación 3D (16-nov, 22:4x)
- Paso de setup (antes del borde): `opts.terrainSetup` -> S.terrSetup, pends terrPick (elige pieza o 'done') / terrPlace (x,y,ang). Alternan p0/p1; acaba cuando ambos 'done'. Máx 14 piezas, cupo por tipo. checkPlace: dentro del campo, sin solapar piezas, >=1.5" de los POI (en su sitio y en el del borde opuesto).
- Catálogo (terrain.js CAT): 10 piezas del mod (rocas, repisas, contenedor, puente, sacos, tuberías; modelos S_*.glb en models3d/g, hull convexo de la huella). Reglas por pieza declaradas por mí (tipo/mov/cobertura/altura): revisables. Hangar Imperial (muros/pilares/foso) y texturas de Custom Maps: sus mallas no están en los archivos entregados -> no incluidos.
- IA: easy/medium/hard colocan (autoAnswer terrPick/terrPlace; ai2 aprende pick/place). Test: js/terrset.test.js.
- 3D: view3d dibuja t.key como modelo (rotation.y=-ang); ghost de colocación 2D/3D (BD.tghost).
- Publicación: build_pub.py (packs imágenes) + build_pub3d.py (packs pack/mN.json + m_idx.json, ~34 packs de 1.4MB); window.PK3 en index.html resuelve rutas models3d/* a blob; ⬇3D baja los packs. Artefacto publicado (v13). Publicar en tandas <64MiB.

## Publicación v18 (paquetes binarios)
- Paquetes .wasm (la extensión .bin/.dat/.glb se rechaza): pack/t*.wasm miniaturas, f*.wasm imágenes completas, m*.wasm modelos 3D ordenados por facción (≈6 MB por ejército). Índice: pack/idx2.json.
- Generador: build_pack2.py (sustituye a build_pub*.py; NO ejecutar los antiguos). Reescribe sw.js y pub_files.json.
- Las imágenes cargan primero la miniatura y suben a completa si el tamaño lo pide; fetch con reintentos y concurrencia limitada.
- Publicar en 3 tandas (m0-55, m56-111, resto+remove de packs antiguos y x/t.wasm); límite 64 MiB/llamada, 512 archivos.

## Campos de batalla 3D (16-nov, 23:0x)
- mkground.py: G_*.jpg en models3d/t (5 reales de Custom Maps: volcano, desert, desert2, city1, beach; 5 generadas: snow, jungle, mud, city2, hangar — el mod no entrega su imagen). Paquetes pack/g0-9.wasm (uno por textura).
- Selector #bg3 (solo 3D, localStorage g3d, window.GROUND3D); buildGround dibuja suelo con textura + rejilla/zonas translúcidas. Hangar: muros/pilares generados alrededor (mallas del mod ausentes). Pieza 'pit' (Foso, sin cobertura) en CAT.
- Rocas S_* con color x5.5 + emisivo para que no salgan negras. La mesa (new_table_v3.unity3d) no se dibuja.
- Campo de batalla del mod como opción de partida: menú «Campo de batalla (mapa del mod)» -> opts.ground -> S.ground (aleatorio si vacío). Hangar Imperial entra con su Foso ya colocado (mod: pos 27.5,1.9 -> campo 55.5,19.9) y cuenta en el cupo. #bg3 solo cambia la vista local (window.G3OVR; se reinicia al empezar partida).
- Terreno predefinido (23:1x): menú «Terreno»: 'preset' (por defecto) = cardfx.terrPreset (14 piezas en 7 parejas simétricas 180º, semilla = misión+campo, respeta POI/solapes; test js/terrpre.test.js) o 'declare' (reglamento). Anuncio por popup al empezar.
- IMPORTANTE: las distribuciones EXACTAS de escenografía del mod (cartuchos «Standard/Competitive Maps», GUIDs e451ae, e7b6f3, 90e744, b0e1fc, 918e4e, b87979, cbd273) NO están en el JSON entregado (solo «Custom Maps» y su Hangar). Los .unity3d de rocas/contenedor/etc. son piezas sueltas. Featured maps de swlegion/tts vienen vacíos. Para clonar el mod hace falta exportar esos cartuchos desde TTS (cada objeto lleva position/rotation en su LuaScript).
- Bespin (19-nov): TS_Save_1.json trae el mapa «Ciudad de las Nubes» con 20 piezas (5 muros, 6 jardineras, 4 bancos, 2 oficinas, 3 parques) + ~48 adornos sin nombre (suelo/borde y vegetación). Implementado como ground 'bespin': terrain.js BESPIN (campo=(posX+28, 18-posZ), ang=rotY), piezas ocultas b_* en CAT (hid:true), reglas de las descripciones del mod. Formas APROXIMADAS: las mallas .obj (38) no vienen; se piden desde Documents\My Games\Tabletop Simulator\Mods\Models. Adornos y suelo exacto sin hacer; suelo = textura generada G_bespin. mkground.py lo regenera.

## Bespin con mallas reales (19-nov)
- El CDN de Steam (steamusercontent-a.akamaihd.net/ugc/...) SÍ es accesible por curl: se pueden bajar mallas OBJ/texturas del JSON del mod.
- /home/claude/bsp/conv.py: lee objs.json (TS_Save_1), aplica la transformada TTS (escala, Euler ZXY, pos; campo x=posX+28, y=18-posZ, suelo y=posY-1.4), agrupa por textura -> models3d/bespin/BSP_*.glb + t_*.jpg (1,5 MB + 1,1 MB). Opt: x3d/tools/optb.mjs (meshopt). Suelo real G_bespin.jpg (textura BATTLEFIELD).
- terrain.js BESPIN: [tipo,x,y,ang,casco real,altura real]; make(...,ov) usa el casco real. view3d.bespinScenery() carga las mallas cuando ground==='bespin'; las piezas b_* ya no se extruyen.
- Pendiente: Hangar Imperial (muros/pilares/foso del JSON del mod), otros mapas (faltan guardados TTS del usuario), mesa new_table_v3, zip de máxima calidad.
- Sombras (PCFSoft 2048, luz direccional + ShadowMaterial sobre suelo) en view3d; req() marca meshes no transparentes/no Basic como emisores/receptores.

## Mapas del mod (22-nov)
- Extraídos de TS_Save (ts2..ts21) y Workshop (w*): ex/mc/mapconv.py (OBJ + AssetBundles vía UnityPy) -> out/<id>/raw_*.glb. Optimizados (optb.mjs, prefijo M_) en app/models3d/maps/<id>/ + suelo G_<id>.jpg en models3d/t. Registro app/js/maps.js (Maps.MAPS/ORDER; piezas con hull, altura, mov y cobertura). cardfx.terrPreset coloca las piezas si S.ground es un id de mapa; view3d.mapScenery las dibuja; selector en play.js. Test maps.test.js. Workshop: faltan mallas/suelos de cloud-3 (no entregados) -> suelo genérico.
- Mercenarios: los 32 ya tienen malla 3D real (map.json); los bundles ironsquadron duplican los existentes.

## 22-nov (cartas de mando Mercenary/otras)
- Fichas de Carga: objetos en S.objs con `chg:true` (Arm X / Detonate X). Detonación = unidad pseudo `chgA<id>` (token:true) que ataca con el arma de la carta; ver cardcmd.js (chgCheck/chgPick/chgDetonate/detWindow/mmArm) y flags `A.token` en attack.js.
- 22-nov tarde: I Make the Rules Now (Bane), Symbol of Rebellion (Graffiti) y las 3 cartas Flaw YA implementadas (ver AUDIT 61).
- Todas las demás cartas con fx:false del data.json tienen referencias en el código (el flag está desfasado).
- 22-nov (fin de ronda de auditoría): textos AMG verificados por cobertura OCR (sin discrepancias nuevas); mejoras con acción/disparo todas con código salvo Force Lift (legacy) y Nanny Programming (ambigua); cartas de mando bloqueadas: I Make the Rules Now, Symbol of Rebellion (Graffiti); cartas Flaw sin reglas de obtención. Pendientes de UI/datos que requieren decisión o pruebas en pantalla: selector de mano/ejército del invitado en red (el anfitrión define ambos ejércitos), emparejar fotos del Workshop con mapas, 5 variantes BETA de unidades. NO publicado: la última publicación es anterior a todo el trabajo del 19–22 nov.
- Auditoría 74: mecánicas nuevas This Is the Way / Nanny / Force Lift; pendientes conocidos: 5 variantes BETA, Force Lift sin altura (barricadas 2D), Commanding Presence/Long-Range Comlink sin efecto (sin rango de orden), 25 piezas de mapa sin modelo original.


## Service worker / modo sin conexión (IMPORTANTE)
`sw.js` se genera con `python3 tools/mk_sw.py` (sube la versión V; `--keep` para no subirla). Ejecutarlo tras cada build de paquetes
(los `pack/t*.wasm` cambian de nombre). No regenerar `sw.js` con otro script: la versión de este repo tiene instalación atómica y
caché persistente de paquetes; las anteriores dejaban la caché vacía si fallaba la red durante una actualización.

## Publicación 25-dic (pedida por el usuario: «Publica»)
Artefacto fb1c20de actualizado a sw legion-v516 (patch de los 14 archivos cambiados desde v410 + PDFs de reglas en docs/). Límite de 256 MiB por versión: en docs/ van reglamento, errata, specops, recon, tod, conquista, terreno, peligrosos y las cartas c_bright_tree, c_fuerzas_batalla, c_mandalorianos, c_mejoras_base, c_mejoras_pack, c_separatistas(no), c_sombras(no)… (ver list_files). Faltan en el artefacto por tamaño: c_imperio, c_rebeldes, c_republica, c_actualizacion_dev, c_mercenarios, c_batalla_mazos, c_separatistas, c_sombras, c_tour_of_duty (en el repo sí están).
