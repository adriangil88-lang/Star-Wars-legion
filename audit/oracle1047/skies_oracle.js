// ORÁCULO 1047: Creedless «Rule the Skies» (Hoja de Battle Forces, Mandalorian Clans): «Reduce the points cost of Flying Vehicle units in this army by 10 points». En los datos actuales NO existe ninguna unidad de tipo Flying Vehicle (ni rango Flier), así que el efecto no tiene objetivo real; se verifica con una copia sintética de los datos donde una unidad pasa a tipo «Flying Vehicle»: −10 con Rule the Skies (y Mando + todos p/o Creedless), 0 sin él, sin Battle Force, o con la otra opción; las unidades que no son Flying Vehicle no cambian. UNVERIFIED (límite de fuente): «Your army may include 1 additional [icono] unit» — el icono se perdió en el PDF; no se implementa. 
const J=require('path').resolve(__dirname,'../../js');const fs=require('fs');
const D=JSON.parse(fs.readFileSync(J+'/../data/data.json'));const A=require(J+'/army.js');
const MUT=process.env.MUT==='a';let nchk=0;const viol=[];const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||5)===0)ok=!ok;if(!ok)viol.push(m)};
chk('datos: ninguna unidad Flying Vehicle (efecto sin objetivo real)',!D.units.some(x=>x&&!x.dup_of&&/Flying Vehicle/.test(x.type||'')));
chk('datos: ninguna unidad de rango Flier',!D.units.some(x=>x&&!x.dup_of&&x.img&&!x.old&&x.rank==='Flier'));
const E=JSON.parse(JSON.stringify(D));const fv=E.units.findIndex(x=>x.name==='LAAT/LE Patrol Transport'&&!x.dup_of&&x.img&&!x.old);E.units[fv].type='Flying Vehicle';
const bo=E.units.findIndex(x=>/^Bo-Katan/.test(x.name)&&x.faction==='MERCENARY'&&!x.dup_of&&x.img&&!x.old),war=E.units.findIndex(x=>x.name==='Mandalorian Warriors'&&!x.dup_of&&x.img&&!x.old);
const P=(bf,creed,ids)=>A.validate(E,{format:'standard',limit:3000,faction:null,battleForce:bf,creedless:creed,units:ids.map(id=>({id,upgrades:[]}))}).points;
const pf=E.units[fv].points;
chk('Flying Vehicle con Rule the Skies: −10',P('mando',['Rule the Skies'],[bo,fv])===E.units[bo].points+pf-10);
chk('sin Rule the Skies (otra opción): coste completo',P('mando',['Veterans'],[bo,fv])===E.units[bo].points+pf);
chk('sin creed: coste completo',P('mando',[],[bo,fv])===E.units[bo].points+pf);
chk('Rule the Skies no afecta a no-Flying (Warriors)',P('mando',['Rule the Skies'],[bo,war])===E.units[bo].points+E.units[war].points);
const aat=E.units.findIndex(x=>x.name==='AAT Battle Tank'&&!x.dup_of&&x.img&&!x.old);chk('Rule the Skies no afecta a otro Vehicle (AAT, Repulsor)',P('mando',['Rule the Skies'],[bo,aat])===E.units[bo].points+E.units[aat].points);
chk('Rule the Skies sin Battle Force Mando: coste completo',P(undefined,['Rule the Skies'],[bo,fv])===E.units[bo].points+pf);
console.log('ORÁCULO 1047 (Rule the Skies): '+nchk+' comprobaciones');console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,25).join('\n'):'SIN VIOLACIONES');
