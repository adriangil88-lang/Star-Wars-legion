// Oráculo 305: textos de interfaz en español (js/*.js no-test, index.html, specops.html): tildes/ñ que faltan, signos ¿¡ sin pareja, espacios dobles, restos de depuración.
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../')+'/';const MUT=process.env.MUT==='a';
let N=0;const V=[],U=[];
function chk(m,ok){N++;if(MUT&&N%97===0)ok=!ok;if(!ok)V.push(m)}
const files=[...fs.readdirSync(R+'js').filter(f=>/\.js$/.test(f)&&!/\.test\.js$/.test(f)&&!/^(selfplay|train|trainworker)\.js$/.test(f)).map(f=>'js/'+f),'index.html','specops.html'];
// palabras españolas que SIEMPRE llevan tilde/ñ (forma sin tilde = error). Solo las no ambiguas.
const BAD={accion:'acción',acciones_:'',informacion:'información',configuracion:'configuración',ejercito:'ejército',ejercitos:'ejércitos',pagina:'página',minimo:'mínimo',maximo:'máximo',numero:'número',dano:'daño',danos:'daños',senal:'señal',anadir:'añadir',anade:'añade',tamano:'tamaño',camara:'cámara',rapido:'rápido',lenta:'',facil:'fácil',dificil:'difícil',turno_:'',victoria_:'',despues:'después',tambien:'también',ademas:'además',aqui:'aquí',asi:'así',mas:'',ultimo:'último',ultima:'última',proximo:'próximo',proxima:'próxima',activacion:'activación',posicion:'posición',seleccion:'selección',seleccionar_:'',descripcion:'descripción',opcion:'opción',opciones_:'',decision:'decisión',decisiones_:'',mision:'misión',misiones_:'',fase_:'',orden_:'',ordenes:'órdenes',habilidad_:'',energia:'energía',categoria:'categoría',aleatorio_:'',estrategia_:'',perdida:'',perdio:'perdió',gano:'ganó',empato:'empató',termino:'terminó',comenzo:'comenzó',elegir_:'',valido:'válido',invalido:'inválido',rotacion:'rotación',unica:'única',unico:'único',veces_:'',distancia_:'',alcance_:'',cuerpo_:'',jugador_:'',guardar_:'',partida_:'',menu:'menú',atras:'atrás',aprendizaje_:'',autoaprendizaje_:'',tutorial_:'',sonido_:'',vibracion:'vibración',resolucion:'resolución',conexion:'conexión',version:'versión',sesion:'sesión',reanudar_:'',copiar_:'',codigo:'código',codigos:'códigos',telefono:'teléfono',parametro:'parámetro',pais_:'',ayuda_:'',tactico:'táctico',tecnico:'técnico',basico:'básico',automatico:'automático',automatica:'automática',magico:'mágico',electronico:'electrónico',logica:'lógica',mecanica:'mecánica',rutina_:'',maquina:'máquina',vehiculo:'vehículo',vehiculos:'vehículos',artilleria:'artillería',infanteria:'infantería',caballeria:'caballería',mercenarios_:'',lider:'líder',lideres:'líderes',catalogo:'catálogo',metodo:'método',ultimas:'últimas',ultimos:'últimos'};
const bad=Object.keys(BAD).filter(k=>BAD[k]&&!k.endsWith('_')&&k!=='mas'&&k!=='asi'&&k!=='perdida');
const re=new RegExp('(^|[^A-Za-zÁÉÍÓÚáéíóúñÑüÜ_$.\\-/#0-9])('+bad.join('|')+')(?![A-Za-zÁÉÍÓÚáéíóúñÑ_0-9])','i');
// literales de texto
function lits(src){const out=[];const rx=/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1|<[^>]*>|>([^<>]{4,})</g;let m;while((m=rx.exec(src))){const t=m[2]!==undefined?m[2]:(m[3]||'');if(t&&t.length>=4&&/[A-Za-zÁ-ú]/.test(t)){const end=m.index+m[0].length;const le=src.indexOf('\n',end);out.push({t,rest:src.slice(end,le<0?end+300:Math.min(le,end+400))})}}return out}
chk('C0 detector: «la informacion» se detecta, «la información» no',re.test('la informacion')&&!re.test('la información')&&re.test('Cuando accion')&&!re.test('transaccion_x'));
let nlit=0;const seen=new Set();const hits=[];
for(const f of files){const src=fs.readFileSync(R+f,'utf8');
 for(const L of lits(src)){const t=L.t;
  if(/^(https?:|data:|[\w./-]+\.(js|json|png|jpg|webp|css|html|glb|wasm|mjs)\b)/.test(t))continue; // rutas
  if(!/ /.test(t)&&!/[¿¡?!.:]$/.test(t))continue;                                              // identificadores / claves
  if(/[;{}]/.test(t))continue;
  if(/[;{}=>]|function|return |=>|\bvar\b|\blet\b|\bconst\b|getElementById|querySelector|\.style\./.test(t)&&!/[¿¡]/.test(t)&&t.split(/\s+/).length<6)continue;
  nlit++;const key=f+'|'+t;if(seen.has(key))continue;seen.add(key);
  const m=t.replace(/<[^>]*>/g,' ').match(re);
  const ok=!m;chk('T1 '+f+': «'+t.slice(0,70)+'» sin tilde que falta ('+(m?m[2]:'')+')',ok);if(m)hits.push(f+': «'+t.slice(0,90)+'» → '+m[2]+' ⇒ '+BAD[m[2].toLowerCase()]);
  const q=(t.match(/¿/g)||[]).length,qc=(t.match(/\?/g)||[]).length;
  if(/¿/.test(t)&&qc<q)chk('T2 '+f+': ¿ sin ? (ni en el resto de la línea) «'+t.slice(0,60)+'»',L.rest.includes('?')||/\?/.test(L.rest));else if(/¿/.test(t))chk('T2 ¿ con ?',true);
  const e=(t.match(/¡/g)||[]).length,ec=(t.match(/!/g)||[]).length;if(/¡/.test(t)&&ec<e)chk('T3 '+f+': ¡ sin ! (ni en el resto de la línea) «'+t.slice(0,60)+'»',L.rest.includes('!'));
  chk('T4 '+f+(f==='js/maps.js'?' (datos del mod)':'')+': sin espacios dobles dentro de la frase «'+t.slice(0,50)+'»',!/[A-Za-zá-ú,.]  +[A-Za-zá-ú]/.test(t)||/<|\\n|`/.test(t)||f==='js/maps.js');
  if(/\b(TODO|FIXME|XXX|lorem ipsum|undefined|NaN|\[object Object\])\b/.test(t)&&!/typeof|===|!==|isNaN|\?undefined/.test(t))chk('T5 '+f+': resto de depuración «'+t.slice(0,60)+'»',false)}}
chk('Z1 se revisó un volumen razonable de textos (≥1500)',nlit>=1500);
chk('Z2 todos los archivos existen',files.every(f=>fs.existsSync(R+f)));
U.push('Revisadas '+nlit+' cadenas de '+files.length+' archivos con una lista de '+bad.length+' palabras que no pueden ir sin tilde; no es un corrector ortográfico completo');
hits.slice(0,25).forEach(h=>U.push('Posible tilde: '+h));
const out=['ORÁCULO 305 (textos de interfaz ES): '+N+' comprobaciones',V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES'];V.slice(0,40).forEach(v=>out.push('  '+v));
out.push('UNVERIFIED: '+U.length);if(process.env.LIST)U.forEach(u=>out.push('  - '+u.slice(0,230)));console.log(out.join('\n'));
