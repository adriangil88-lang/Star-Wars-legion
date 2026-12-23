const fs=require('fs');const f=__dirname+'/../../data/data.json';const D=JSON.parse(fs.readFileSync(f,'utf8'));
const g=D.upgrades[467];g.txt='Imperial Special Forces or Stormtroopers Only. Add 1 Gideon Hask miniature. This unit increases its Courage by 1 and gains Coordinate: Trooper. Leader.';
g.txt_es='Solo Imperial Special Forces o Stormtroopers. Añade 1 miniatura de Gideon Hask. Esta unidad aumenta su Coraje en 1 y gana Coordinate: Trooper. Leader.';g.note='iconos verificados con la imagen dev_467 (Dev Update nov-2026)';
const d=D.upgrades[27];d.note='restricción y coste de Repair verificados con la imagen dev_27 (Dev Update nov-2026): Repair 2: Capacity 1';
fs.writeFileSync(f,JSON.stringify(D,null,1));console.log('ok');
