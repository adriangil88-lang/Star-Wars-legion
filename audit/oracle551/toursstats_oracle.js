// ORÁCULO 551: estadísticas que Tours of Duty modifica en partida para TODAS las unidades (armyEntries → newGame): Hopeful («aumenta su Coraje en 1; si es Vehicle, su Resiliencia en 1; si con ello igualara o superara su total de Heridas, pasa a "-"»), Feats of Valor («+1 Courage»), Field Modifications («+1 umbral de Herida y +1 Resiliencia si la tiene») — D.tours.arc_effects.Hopeful y data.tours.commendations. Esperado calculado aquí desde la carta de cada unidad (courage, res, w, nmini, type), sin reutilizar tours.js/attack.js.
// Para cada unidad no retirada: combinaciones de condecoraciones {}, Feats, Hopeful, Feats+Hopeful, Field Modifications, y Vehicle/Trooper según su tipo: Coraje efectivo (Attack.courOf), Resiliencia efectiva (state.vehicleDamage usa res + tours.res y resDash) y umbral de Herida de cada miniatura (minis[].wt).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),T=require(J+'tours.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||211)===0)ok=!ok;if(!ok)viol.push(m)};const tick=k=>cnt[k]=(cnt[k]||0)+1;
const isVeh=u=>/Vehicle$/.test(String(u.type||'').trim());
const base=(()=>{const Rg=T.newRegister('t','EMPIRE');Rg.cp=99999;const c=D.units.findIndex(u=>u.faction==='EMPIRE'&&u.rank==='Corps'&&!u.retired&&!(u.bul>=1)&&u.img);const d=T.addUnit(D,Rg,c,'',{}).dossier;return{Rg,d}})();
const entry=(uid,comm)=>{const d=JSON.parse(JSON.stringify(base.d));d.unit=uid;d.comm=comm;d.setbacks=[];const Rg=JSON.parse(JSON.stringify(base.Rg));Rg.dossiers=[d];return T.armyEntries(D,Rg,[d.id])[0]};
const rebel=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const CASES=[['ninguna',[]],['Feats',['Feats of Valor']],['Hopeful',['Hopeful']],['Feats+Hopeful',['Feats of Valor','Hopeful']],['Field Mod',['Field Modifications']],['Field Mod+Hopeful',['Field Modifications','Hopeful']]];
let units=0;
D.units.forEach((u,uid)=>{if(u.retired||u.old||u.dup_of!=null||!u.img)return;const fac=/EMPIRE|REBEL|REPUBLIC|SEPARATIST|MERCENARY/.test(u.faction)?u.faction:null;if(!fac)return;units++;
 const veh=isVeh(u),nm=u.nmini||1,w=u.w||1,totW=w*nm;
 for(const [lbl,comm] of CASES){const has=n=>comm.includes(n);
  let S;try{const e=entry(uid,comm);S=E.newGame(D,[{faction:'Empire',units:[Object.assign({},e,{id:uid})],hand:[]},{faction:'Rebel',units:[{id:rebel}],hand:[]}],1)}catch(err){chk(u.name+' '+lbl+': excepción '+err.message,false);continue}
  const id=Object.keys(S.units).find(k=>S.units[k].def===uid);const U=S.units[id];tick('U');
  // Coraje
  if(!veh&&u.courage!=null&&u.courage!==''&&u.courage!=='-'&&!isNaN(+u.courage)){let c=+u.courage+(has('Feats of Valor')?1:0)+(has('Hopeful')?1:0);const dash=has('Hopeful')&&c>=totW;const exp=dash?'-':c;tick('C');const got=At.courOf(D,U);chk(u.name+' ['+lbl+'] Coraje esperado '+exp+' (carta '+u.courage+', W '+totW+') motor '+got,got===exp||(!dash&&+got===+exp))}
  // Resiliencia (Vehicle)
  if(veh&&u.res!=null&&u.res!==''&&!isNaN(parseInt(u.res,10))){const add=(has('Field Modifications')?1:0)+(has('Hopeful')?1:0);const res=parseInt(u.res,10)+add;const dash=has('Hopeful')&&res>=w;const eff=U.tours.resDash?'-':parseInt(u.res,10)+(U.tours.res||0);tick('R');const exp=dash?'-':res;chk(u.name+' ['+lbl+'] Resiliencia esperada '+exp+' (carta '+u.res+', W '+w+') motor '+eff,eff===exp)}
  // Umbral de Herida (Field Modifications)
  if(has('Field Modifications')){tick('W');chk(u.name+' ['+lbl+'] umbral +1 en todas las miniaturas',U.minis.every(m=>m.wt===w+1))}else{chk(u.name+' ['+lbl+'] umbral sin cambio',U.minis.every(m=>m.wt===undefined||m.wt===w))}}});
for(const k of ['U','C','R','W'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=20);
console.log('ORÁCULO 551 (Tours of Duty: Coraje/Resiliencia/umbral de Herida por Hopeful, Feats of Valor, Field Modifications en todas las unidades): '+nchk+' comprobaciones '+JSON.stringify(cnt)+' unidades '+units);console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,330)));
console.log('UNVERIFIED: Hopeful en unidades sin Coraje numérico (Droid/Vehicle con «-»); Field Modifications en unidades con Resiliencia «-»; efectos de combate del Coraje «-» (inmunidad a Supresión); Resiliencia de la unidad con minis heterogéneas');
