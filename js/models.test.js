const PK=new Set(Object.keys(JSON.parse(require('fs').readFileSync(__dirname+'/../pack/idx2.json')))); /* los .glb sueltos duplicados ya solo viven en pack/ */
// Figuras 3D: cada unidad con carta tiene modelo(s); nº de modelos = nº de miniaturas; todos los glb existen y están en map.m;
// y el mapa coincide con el catálogo del mod (unidades_y_modelos.csv de takras) cuando está disponible
const fs=require('fs'),path=require('path');const D=require('../data/data.json'),M=require('../models3d/map.json');let fail=0;const SINMODELO=new Set([242,243,244,245]);const ok=(c,m)=>{if(!c){console.log('FALLO',m);fail++}};
for(const [i,u] of D.units.entries()){if(!u.img||u.retired)continue;const L=M.u[u.key];if(!L&&SINMODELO.has(i)){console.log('AVISO #'+i+' '+u.name+': sin modelo 3D en el mod (se dibuja la base)');continue}ok(L&&L.length,`#${i} ${u.name} ${u.title||''}: sin modelo 3D`);if(!L)continue;
 ok(L.length===u.nmini||(u.nmini===0&&L.length>=1)||L.length>=1&&u.nmini===undefined,`#${i} ${u.name}: ${L.length} modelos ≠ ${u.nmini} miniaturas`);
 for(const l of L)for(const id of l){ok(M.m[id],`#${i} ${u.name}: ${id} sin entrada en map.m`);ok(fs.existsSync(path.join(__dirname,'../models3d/g',id+'.glb'))||PK.has('models3d/g/'+id+'.glb'),`#${i} ${u.name}: falta ${id}.glb`)}}
const csv='/home/claude/x3d/Legion_3D_00_Catalogo_y_OBJ/Legion_Modelos_3D/unidades_y_modelos.csv';
if(fs.existsSync(csv)){const nk=s=>s.toUpperCase().replace(/•/g,'').replace(/[^A-Z0-9]/g,'');const ours={};for(const k in M.u)ours[nk(k)]=new Set(M.u[k].flat());let n=0;
 for(const ln of fs.readFileSync(csv,'utf8').replace(/^﻿/,'').split(/\r?\n/).slice(1)){if(!ln)continue;const [un,,mods]=ln.split(';');const k=nk(un.replace(' · ',' '));if(!ours[k])continue;const cm=new Set(mods.split(',').map(s=>s.trim()));n++;ok(cm.size===ours[k].size&&[...cm].every(x=>ours[k].has(x)),`catálogo: ${un} modelos distintos`)}
 ok(n>=170,'catálogo: pocas coincidencias '+n);console.log('catálogo comparado:',n)}
console.log(fail?'models FALLOS '+fail:'models ok');process.exit(fail?1:0)
