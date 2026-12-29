// ORÁCULO 746 (Asignar ficha de Supresión al defensor: solo ataques a distancia con algún Hit/Crit TIRADO aunque luego se cancele; Suppressive +1; Vehicle/sin Courage no; Standby se pierde; Shien Mastery). Arnés 732.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;const fs=require('fs');
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
eval(fs.readFileSync(R+'audit/oracle741/atkfn.js','utf8'));
const RW=(k,n)=>['Missile Pods','2-4','red'+(n||6),'Fixed: Front'+(k?', '+k:'')];
const MW=(k,n)=>['Blade','melee','red'+(n||4),k||''];
const go=(o,w)=>atk(w||RW('',1),0,false,Object.assign({id:47,fac:'Rebel',afac:'Empire',nosd:true,atkr:0,defr:0.95,nA:1},o));
const S0=(r)=>r.supNow|0;
tick('base');chk('ataque a distancia con 1 acierto: +1 Supresión (sup '+S0(go({}))+')',S0(go({}))===1);
tick('base');chk('ataque a distancia sin ningún Hit/Crit tirado: 0 (sup '+S0(go({atkr:0.99}))+')',S0(go({atkr:0.99}))===0);
tick('base');chk('el acierto cancelado por los bloqueos cuenta igualmente (sup '+S0(go({defr:0}))+')',S0(go({defr:0}))===1);
tick('base');chk('1 acierto esquivado con Dodge cuenta igualmente (sup '+S0(go({dodge:1,dkw:[]}))+')',S0(go({dodge:1}))===1);
tick('base');chk('ataque cuerpo a cuerpo: no da Supresión (sup '+S0(go({ax:40.5,wname:'Blade'},MW('',1)))+')',S0(go({ax:40.5,wname:'Blade',nA:1},MW('',1)))===0);
tick('suppressive');chk('Suppressive: +1 adicional (sup '+S0(go({},RW('Suppressive',1)))+')',S0(go({},RW('Suppressive',1)))===2);
tick('suppressive');chk('Suppressive sin Hit/Crit: 0',S0(go({atkr:0.99},RW('Suppressive',1)))===0);
tick('suppressive');chk('Overwhelm sin Aim gastado: no suma (sup '+S0(go({},RW('Overwhelm',1)))+')',S0(go({},RW('Overwhelm',1)))===1);
tick('acum');chk('con 2 fichas previas gana 1 más (sup '+S0(go({sup:2}))+')',S0(go({sup:2}))===3);
tick('veh');chk('un Vehicle (AT-ST, sin Valentía) no gana Supresión',S0(go({id:83,fac:'Empire'}))===0);
tick('sb');{const r=go({sb:1});chk('la Supresión retira la ficha de Standby (standby '+r.sbNow+')',(r.sbNow|0)===0)}
tick('sb');{const r=go({sb:1,atkr:0.99});chk('sin Supresión conserva Standby (standby '+r.sbNow+')',(r.sbNow|0)===1)}
tick('shien');chk('Shien Mastery sin heridas: sin Supresión (sup '+S0(go({defr:0,dkw:['Shien Mastery']}))+')',S0(go({defr:0,dkw:['Shien Mastery']}))===0);
tick('shien');chk('Shien Mastery con heridas: sí (sup '+S0(go({dkw:['Shien Mastery']}))+')',S0(go({dkw:['Shien Mastery']}))===1);
chk('cobertura '+JSON.stringify(cnt),cnt.base===5&&cnt.suppressive===3&&cnt.acum===1&&cnt.veh===1&&cnt.sb===2&&cnt.shien===2);
console.log('ORÁCULO 746 (asignar Supresión): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(x=>console.log('  '+x));
