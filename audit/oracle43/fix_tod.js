const fs=require('fs');const f=__dirname+'/../../data/data.json';const D=JSON.parse(fs.readFileSync(f,'utf8'));
const g=D.tours.agendas.find(a=>a.name==='Glorious Charge');g.page=18;g.pages=[18,19];
fs.writeFileSync(f,JSON.stringify(D,null,1));console.log('Glorious Charge -> page 18, pages [18,19]');
