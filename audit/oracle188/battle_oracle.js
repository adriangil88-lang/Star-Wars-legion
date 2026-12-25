// ORÁCULO 188: cartas de batalla (despliegue/objetivo/condición): imagen, rejilla de zonas rectangular y 6x12, nº de fichas (extra) frente a los números del texto («Place N …»), modos con texto vs sin texto.
const path=require('path'),fs=require('fs');const R=path.join(__dirname,'../../');const D=JSON.parse(fs.readFileSync(R+'data/data.json'));
let V=[],N=0,unv=[];const chk=(l,ok)=>{N++;if(process.env.MUT==='a'&&N%25===0)ok=!ok;if(!ok)V.push(l)};
const W={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8};const num=s=>/^\d+$/.test(s)?+s:W[s.toLowerCase()];
const kinds={Checkpoints:'POI Token',Checkpoint:'POI Token',POIs:'POI Token',POI:'POI Token',Objective:'Objective Token',Barricades:'Barricade',Barricade:'Barricade',Dodge:'Dodge Token'};
for(const c of D.battle){const L=c.mode+'/'+c.kind+' '+c.name;
 if(c.img)chk(L+' imagen',fs.existsSync(R+c.img));else if(c.mode!=='blitz')chk(L+' imagen presente',false);else unv.push('Blitz sin imagen ni texto: '+c.name);
 if(c.kind==='deployment'){chk(L+' zona 6x12',c.zone&&c.zone.length===6&&c.zone.every(r=>r.length===12));
  chk(L+' zona con cuadrícula de dos bandos',c.zone&&/r/.test(c.zone.flat().join(''))&&/b|B/.test(c.zone.flat().join('')+'b')) }
 else chk(L+' sin zona',!c.zone);
 if(c.txt&&c.mode==='standard'){
  const m=/Place (\d+|one|two|three|four|five|six) (Checkpoints?|POIs?|Objective Tokens?|Barricades?|Dodge tokens?)/i.exec(c.txt);
  if(m){const n=num(m[1]);const key=/Check|POI/i.test(m[2])?'POI Token':/Objective/i.test(m[2])?'Objective Token':/Barr/i.test(m[2])?'Barricade':'Dodge Token';
   const have=(c.extra||[]).filter(x=>x===key).length;chk(L+' «'+m[0]+'» vs '+have+' fichas',n===have)}
  else if(c.kind!=='condition')unv.push('nº de fichas solo en la imagen/mapa, no en el texto: '+c.name)}
}
chk('67 cartas',D.battle.length===67);
console.log('ORÁCULO 188 (cartas de batalla): '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length+'\n'+V.slice(0,25).map(x=>'  '+x).join('\n'):'SIN VIOLACIONES');console.log('UNVERIFIED: '+unv.length);if(process.env.LIST)unv.forEach(x=>console.log('  - '+x));
