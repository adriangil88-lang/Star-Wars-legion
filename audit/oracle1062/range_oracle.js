// ORÁCULO 1062: alcance del Coraje compartido para el Pánico: Commander a Range 3 (18); «Inspiring Presence»: unidades aliadas a Range 4 (24) de la portadora usan su Coraje (también Operativos/no Commander); Disgraced (Tours): solo a Range 2 (12); Imperial Remnant (BF): máximo Range 2 (12). Medido con márgenes ±4 sobre el límite.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const IP=D.upgrades.findIndex(u=>u.name==='Inspiring Presence');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const TR=ui('Rebel Troopers');
// [etiqueta, host id, mejoras, kwAdd, bf, límite en pulgadas, courage host]
const hosts=[['Commander (sin mejora)',ui('Leia Organa'),[],[],null,18],['Commander + Inspiring Presence',ui('Leia Organa'),[IP],[],null,24],['Operativo + Inspiring Presence',46,[IP],[],null,24],['Operativo sin mejora',46,[],[],null,0],['Commander Disgraced',ui('Leia Organa'),[],['Disgraced'],null,12],['Commander + Inspiring Presence + Disgraced',ui('Leia Organa'),[IP],['Disgraced'],null,12],['Commander en Imperial Remnant',null,[],[],'remnant',12]];
for(const [lab,hid,ups,kw,bf,lim] of hosts){
 const hostId=hid===null?ui('Darth Vader'):hid;const hc=D.units[hostId].courage;
 for(const dist of lim?[lim-6,lim+6]:[8]){
  const spec={faction:bf==='remnant'?'Empire':'Rebel',units:[{id:bf==='remnant'?ui('Stormtroopers'):TR},{id:hostId,upgrades:ups}],hand:[]};if(bf)spec.bf=bf;
  const S=E.newGame(D,[spec,{faction:bf==='remnant'?'Rebel':'Empire',units:[{id:bf==='remnant'?ui('Rebel Troopers'):ui('Stormtroopers')}],hand:[]}],3,{});
  const [t,h]=S.players[0].units;place(S,t,0,0);place(S,h,dist,0);if(kw.length)S.units[h].kwAdd=kw.slice();
  const tc=D.units[S.units[t].def].courage;
  const should=lim>0&&dist<lim;
  for(const s of [2,3,4,5,6,7]){S.units[t].tokens.suppression=s;
   const helped=should&&typeof hc==='number'?Math.max(tc,hc):(should?Infinity:tc);
   chk(lab+' a '+dist+'" ('+(should?'dentro':'fuera')+'), Coraje base '+tc+', host '+hc+', sup '+s+': Pánico '+(s>=2*helped),Mi.panicked(D,S.units[t],S)===(s>=2*helped))}}}
console.log('ORÁCULO 1062 (alcance del Coraje compartido: Commander, Inspiring Presence, Disgraced, Remnant): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
