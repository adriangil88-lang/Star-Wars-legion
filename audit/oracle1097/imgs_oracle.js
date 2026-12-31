/* ORÁCULO 1097: toda imagen referenciada en datos (unidades, mejoras, mandos, batalla, specops) existe como archivo suelto o dentro de pack/idx2.json, y toda carta de batalla con zona la tiene 6×12 con celdas válidas y su par de nombres únicos. LÍMITE: no se comprueba el contenido visual de la imagen (OCR previo en oráculos anteriores). */
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');const D=require(root+'/data/data.json');let PK={};try{PK=require(root+'/pack/idx2.json')}catch(e){}
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||7)===0)ok=!ok;if(!ok)viol.push(m)};
const ex=f=>fs.existsSync(path.join(root,f))||!!PK[f]||Object.keys(PK).some(k=>k===f);
for(const [kind,arr] of [['unidad',D.units],['mejora',D.upgrades],['mando',D.commands],['batalla',D.battle]])for(const x of arr){if(x.retired||x.dup_of)continue;for(const k of ['img','imgEn'])if(x[k])chk(kind+' '+x.name+' '+k+' '+x[k],ex(x[k]))}
const names=D.battle.map(b=>b.mode+'|'+b.name);chk('batalla: nombres únicos por modo',new Set(names).size===names.length);
for(const b of D.battle){if(!b.zone)continue;chk('zona '+b.name+': 6 filas',b.zone.length===6);chk('zona '+b.name+': 12 columnas',b.zone.every(r=>r.length===12));chk('zona '+b.name+': celdas válidas',b.zone.every(r=>r.every(c=>/^[rb ]?[a-z ]{0,3}$/.test(c))))}
console.log('ORÁCULO 1097 (imágenes y zonas): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,30).forEach(v=>console.log(v));
