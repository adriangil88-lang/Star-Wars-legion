// ORÁCULO 1064: Gang Boss (Command Vehicle 2 solo para unidades Raiders) y Hondo Ohnaka en Ohnaka Gang (las unidades Raiders a Range 3 usan su Coraje) para el Pánico.
const J=require('path').resolve(__dirname,'../../js');const D=require(J+'/../data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js')),Mi=require(J+'/mission.js');
const MUT=process.env.MUT==='a';let n=0;const viol=[];const chk=(m,ok)=>{n++;if(MUT&&n%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
const ui=nm=>D.units.findIndex(u=>u.name===nm&&!u.dup_of);
const GB=D.upgrades.findIndex(u=>u.name==='Gang Boss');
const place=(S,id,x,y)=>{const u=S.units[id];u.deployed=true;u.minis.forEach((m,i)=>{m.x=x+(i%4)*1.1;m.y=y+Math.floor(i/4)*1.1;m.ang=0;m.dead=false})};
const TR=ui('Rebel Troopers'),TRUCK=D.units.findIndex(u=>u.name==='A-A5 Speeder Truck'&&u.faction==='MERCENARY'),HONDO=227;
// [etiqueta, host, mejoras, afiliación tropa, afiliación host, bf, coraje efectivo esperado con ayuda (null=ninguna ayuda), cbonus tropa, dist]
const cases=[
 ['Gang Boss, ambas Raiders',TRUCK,[GB],'Raiders','Raiders',null,2,0,10],
 ['Gang Boss, ambas Raiders fuera de Range 3',TRUCK,[GB],'Raiders','Raiders',null,0,0,24],
 ['Gang Boss, tropa de otra Afiliación (aunque coincida con el host)',TRUCK,[GB],'Pyke Syndicate','Pyke Syndicate',null,0,0,10],
 ['Camión sin Gang Boss (sin Command Vehicle)',TRUCK,[],'Raiders','Raiders',null,0,0,10],
 ['Hondo Ohnaka Gang, tropa Raiders (Coraje -1+1)',HONDO,[],'Raiders','Raiders','ohnaka',1,-1,10],
 ['Hondo Ohnaka Gang, tropa Raiders fuera de Range 3',HONDO,[],'Raiders','Raiders','ohnaka',0,-1,24],
 ['Hondo sin Battle Force Ohnaka',HONDO,[],'Raiders','Raiders',null,0,-1,10],
 ['Operativo que no es Hondo (Luke) en Ohnaka Gang, tropa Raiders',8,[],'Raiders','Raiders','ohnaka',0,-1,10],
 ['Hondo Ohnaka Gang, tropa no Raiders',HONDO,[],'Pyke Syndicate','Raiders','ohnaka',0,-1,10]];
for(const [lab,hid,ups,ta,ha,bf,helpC,cb,dist] of cases){
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:TR},{id:hid,upgrades:ups}],hand:[]},{faction:'Empire',units:[{id:ui('Stormtroopers')}],hand:[]}],3,{});
 const [t,h]=S.players[0].units;place(S,t,0,0);place(S,h,dist,0);S.units[t].aff=ta;S.units[h].aff=ha;S.units[t].cbonus=cb;if(bf)S.players[0].bf=bf;
 const base=D.units[S.units[t].def].courage+cb;
 for(const s of [0,1,2,3,4]){S.units[t].tokens.suppression=s;const c=Math.max(base,helpC);
  chk(lab+', sup '+s+': Pánico '+(s>=2*c)+' (Coraje efectivo '+c+')',Mi.panicked(D,S.units[t],S)===(s>=2*c))}}
console.log('ORÁCULO 1064 (Gang Boss y Hondo Ohnaka: Coraje para el Pánico): '+n+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,14).join('\n'):'SIN VIOLACIONES');
