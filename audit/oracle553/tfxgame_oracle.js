// ORÁCULO 553: efectos en partida de Rasgos de arco de Tours (js/tfx.js settleFx/refresh) contra el texto de D.tours.arc_effects, probados en TODAS las unidades: Depleted («gains Wound 1»: una Herida al entrar, una sola vez), Embittered («otra unidad aliada a Range 3 derrotada → 2 Supresión»; no si está a más de Range 3 ni si es enemiga), Feared Not Respected («otras unidades aliadas a Range 1 tienen Indomitable»), Unity («Clone Trooper VR3: Coraje +1 mientras otra Clone Trooper a Range 1»).
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js'),TFX=require(J+'tfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||37)===0)ok=!ok;if(!ok)viol.push(m)};
const rebel=D.units.findIndex(u=>u.name==='Rebel Troopers'&&u.img&&!u.dup_of);
const stormId=D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of);
const AE=D.tours.arc_effects;
function game(list,tb){const S=E.newGame(D,[{faction:'Empire',units:list,hand:[]},{faction:'Rebel',units:tb||[{id:rebel}],hand:[]}],5);S.terrain=[];S.round=2;S.phase='activation';return S}
const ids=S=>Object.keys(S.units);
function place(S,id,x,y){S.units[id].deployed=true;S.units[id].minis.forEach((m,i)=>{m.x=x+(i%3)*1.1;m.y=y+Math.floor(i/3)*1.1;m.ang=0})}
const wOf=u=>{const d=D.units[u.def];return {tot:(d.w||1)*(d.nmini||1),w:d.w||1}};
const woundsOf=u=>u.minis.reduce((t,m)=>t+(m.dead?(D.units[u.def].w||1):(m.wounds||0)),0);
// 1) Depleted en todas las unidades
chk('texto Depleted',/gains Wound 1/.test(AE['Depleted']));let nd=0;
D.units.forEach((d,uid)=>{if(d.retired||d.old||d.dup_of!=null||!d.img||(d.w!=null&&isNaN(+d.w))||!/EMPIRE|REBEL|REPUBLIC|SEPARATIST|MERCENARY/.test(d.faction))return;
 let S;try{S=game([{id:uid,tours:{wound:1,sb:['Depleted'],comm:[]}}])}catch(e){chk(d.name+' newGame: '+e.message,false);return}
 const id=ids(S).find(k=>S.units[k].def===uid);place(S,id,10,10);place(S,ids(S).find(k=>k!==id),30,10);
 const ev=[];TFX.settleFx(D,S,ev);const U=S.units[id];tick('D');const{tot}=wOf(U);
 chk(d.name+' Depleted: 1 Herida (esperada '+Math.min(1,tot)+', hay '+woundsOf(U)+')',woundsOf(U)===1);
 chk(d.name+' Depleted: derrotada solo si total de Heridas = 1 (total '+tot+', defeated '+U.defeated+')',!!U.defeated===(tot===1));
 const w1=woundsOf(U);TFX.settleFx(D,S,[]);chk(d.name+' Depleted: solo una vez',woundsOf(U)===w1);nd++;
 // sin Depleted no hay herida
 const S2=game([{id:uid}]);const id2=ids(S2).find(k=>S2.units[k].def===uid);place(S2,id2,10,10);place(S2,ids(S2).find(k=>k!==id2),30,10);TFX.settleFx(D,S2,[]);chk(d.name+' sin Depleted: sin Heridas',woundsOf(S2.units[id2])===0)});
// 2) Embittered (Range 3 = 18")
{const mk=(dist,enemyDies)=>{const S=game([{id:stormId,tours:{atrait:'Embittered',trait:'Story Arc Defining Trait: Embittered',comm:[]}},{id:stormId}]);const[a,b]=ids(S).filter(k=>S.units[k].owner===0);S.units[a].tours.atrait='Embittered';S.units[a].tours.sb=[];
  place(S,a,10,10);place(S,b,10+dist,10);const e=ids(S).find(k=>S.units[k].owner===1);place(S,e,10,40);TFX.settleFx(D,S,[]);return{S,a,b,e}};
 for(const [dist,exp] of [[8,2],[16,2],[26,0],[34,0]]){const{S,a,b}=mk(dist);const supp0=S.units[a].tokens.suppression;S.units[b].defeated=true;S.units[b].minis.forEach(m=>m.dead=true);TFX.settleFx(D,S,[]);tick('E');chk('Embittered: aliada derrotada a '+dist+'" → +'+exp+' Supresión (hay +'+(S.units[a].tokens.suppression-supp0)+')',S.units[a].tokens.suppression-supp0===exp)}
 {const{S,a,e}=mk(8);const s0=S.units[a].tokens.suppression;S.units[e].defeated=true;S.units[e].minis.forEach(m=>m.dead=true);TFX.settleFx(D,S,[]);tick('E');chk('Embittered: enemiga derrotada no da Supresión',S.units[a].tokens.suppression===s0)}
 {const{S,a,b}=mk(8);S.units[b].defeated=true;S.units[b].minis.forEach(m=>m.dead=true);TFX.settleFx(D,S,[]);const s1=S.units[a].tokens.suppression;TFX.settleFx(D,S,[]);tick('E');chk('Embittered: la misma baja no cuenta dos veces',S.units[a].tokens.suppression===s1)}}
// 3) Feared Not Respected (Range 1 = 6")
{const mk=dist=>{const S=game([{id:stormId,tours:{high:'Feared Not Respected',comm:[]}},{id:stormId}]);const[a,b]=ids(S).filter(k=>S.units[k].owner===0);place(S,a,10,10);place(S,b,10+dist,10);const e=ids(S).find(k=>S.units[k].owner===1);place(S,e,10+dist,14);TFX.refresh(D,S);return{S,a,b,e}};
 chk('texto Feared',/Indomitable/.test(AE['Feared Not Respected']));
 for(const [dist,exp] of [[3,true],[5,true],[11,false],[14,false]]){const{S,a,b,e}=mk(dist);tick('F');chk('Feared: aliada a '+dist+'" '+(exp?'tiene':'no tiene')+' Indomitable',At.hasK(D,S.units[b],/^Indomitable$/i)===exp);chk('Feared: la propia unidad no se da Indomitable por esto',!(S.units[a].kwTmp||[]).includes('Indomitable'));chk('Feared: enemiga no recibe Indomitable',!(S.units[e].kwTmp||[]).includes('Indomitable')||dist>6)}}
// 4) Unity (Clone Trooper VR3)
{const clone=D.units.findIndex(u=>!u.retired&&u.img&&u.dup_of==null&&/Clone Trooper/.test(u.type||'')&&u.courage!=null&&!isNaN(+u.courage));let clone2=D.units.findIndex((u,i)=>i!==clone&&u.rank!=='Commander'&&!u.retired&&u.img&&u.dup_of==null&&/Clone Trooper/.test(u.type||'')&&u.faction===D.units[clone].faction);
 if(clone2<0)clone2=clone;chk('Unity: hay unidades Clone Trooper',clone>=0);chk('texto Unity',/Courage by 1/.test(AE['Unity']));
 const f=D.units[clone].faction==='REPUBLIC'?'Republic':'Empire';
 for(const [dist,exp] of [[3,1],[5,1],[11,0],[14,0]]){const S=E.newGame(D,[{faction:f,units:[{id:clone,tours:{atrait:'Unity',comm:[]}},{id:clone2}],hand:[]},{faction:'Rebel',units:[{id:rebel}],hand:[]}],5);S.terrain=[];const[a,b]=ids(S).filter(k=>S.units[k].owner===0);place(S,a,10,10);place(S,b,10+dist,10);place(S,ids(S).find(k=>S.units[k].owner===1),10,40);TFX.refresh(D,S);tick('Y');chk('Unity: otra Clone Trooper a '+dist+'" → Coraje +'+exp+' (Coraje '+At.courOf(D,S.units[a])+')',At.courOf(D,S.units[a])===+D.units[clone].courage+exp)}
}
for(const k of ['D','E','F','Y'])chk('cobertura '+k+'='+cnt[k],(cnt[k]||0)>=(k==='D'?100:3));
console.log('ORÁCULO 553 (Tours en partida: Depleted en todas las unidades, Embittered, Feared Not Respected, Unity): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,16).forEach(x=>console.log('  '+x.slice(0,300)));
console.log('UNVERIFIED: unidades con Umbral de Herida «-» (Counterpart: Han & Chewie; Heridas por miniatura propias); Embittered dados blancos de ataque (= Supresión; efecto de combate); Unity con VR3; Feared Not Respected: «no usar su Coraje al determinar Pánico» (oráculos de Pánico 354-357); Depleted en unidades reclutadas a mitad de partida');
