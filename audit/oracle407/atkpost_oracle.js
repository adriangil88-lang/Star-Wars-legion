// ORÁCULO 407: los efectos de mejora que dicen «cuando esta unidad ATACA / hace un ataque Ranged|Melee» (no «Attack action») se aplican en TODA ruta de ataque (básico y gratuitos de carta):
//  Up Close and Personal (+1 Dodge tras ataque Ranged a Range 2), Despair (1 Supresión a otras unidades enemigas a Half-Range del defensor tras ataque Melee), Eyes and Ears (2 Observation), Veteran Operators (Aim al caer el líder enemigo a Range 2).
//  (A) estático: ninguna de esas mejoras se implementa fuera de CardFx.atkPost; killHooks llama a atkPost; el ataque básico (state.js) llama a atkPost;
//  (B) dinámico: CardFx.killHooks (ruta de ataques gratuitos) con eventos de un ataque Ranged a Range ≤2 concede Dodge a Up Close and Personal, y con un Melee aplica Despair.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../../');global.window=global;
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%3===0))ok=!ok;if(!ok)V.push(l)};
for(const nm of ['Up Close and Personal','Despair','Eyes and Ears','Veteran Operators']){for(const f of ['state.js','cardfx.js','cardcmd.js','tfx.js']){const s=fs.readFileSync(R0+'js/'+f,'utf8');const re=new RegExp("upHas\\(D,\\w+,'"+nm+"'\\)","g");let m;
  while((m=re.exec(s))){const before=s.slice(0,m.index);const fnStart=before.lastIndexOf('function atkPost');const inAtkPost=fnStart>=0&&before.indexOf('\nfunction ',fnStart+10)<0&&f==='cardfx.js'&&before.length-fnStart<4500;
   const ls=before.lastIndexOf('\n')+1,le=s.indexOf('\n',m.index);const line=s.slice(ls,le);const setup=/voAim===undefined/.test(line);/* inicio de la primera Fase de Activación: no es un efecto de ataque */
   chk('A «'+nm+'» implementada fuera de CardFx.atkPost en '+f+':'+before.split('\n').length,inAtkPost||setup)}}}
{const s=fs.readFileSync(R0+'js/state.js','utf8');chk('A el ataque básico llama a CardFx.atkPost',/CardFx\.atkPost\(/.test(s));const c=fs.readFileSync(R0+'js/cardfx.js','utf8');chk('A killHooks (ataques gratuitos) llama a atkPost',/function killHooks[^\n]*atkPost\(/.test(c))}
const D=require(R0+'data/data.json');const E=require(R0+'js/state.js'),CF=require(R0+'js/cardfx.js'),AT=require(R0+'js/attack.js');
const up=n=>D.upgrades.findIndex(u=>u.name===n);const UC=up('Up Close and Personal');const ci=D.units.findIndex(u=>u.faction==='REPUBLIC'&&/Clone Trooper Infantry/.test(u.name)&&!u.retired&&u.img);
if(typeof CF.atkPost!=='function')chk('B CardFx.atkPost no existe',false);
else if(UC<0||ci<0)unv.push('Up Close/Clone no encontrados');else{
 const S=E.newGame(D,[{faction:'Republic',units:[{id:ci,upgrades:[UC]}],hand:[]},{faction:'Rebel',units:[{id:D.units.findIndex(u=>u.faction==='REBEL'&&u.rank==='Commander'&&u.img)}],hand:[]}],5,{mission:true,secondary:true});
 const id=S.players[0].units[0],foe=S.players[1].units[0],U=S.units[id],T=S.units[foe];U.deployed=T.deployed=true;
 const place=(u,x,y)=>u.minis.forEach((m,i)=>{m.x=x+i*0.9;m.y=y;m.ang=0});place(U,20,20);place(T,23,20);U.tokens.dodge=0;
 let ev=[];CF.killHooks(D,S,id,{events:[{t:'atkSum',atk:id,def:foe,hits:0,crits:0,ranged:true}]},ev);chk('B ataque gratuito Ranged a Range ≤2: Up Close and Personal da 1 Dodge',U.tokens.dodge===1);
 place(T,60,20);U.tokens.dodge=0;ev=[];CF.killHooks(D,S,id,{events:[{t:'atkSum',atk:id,def:foe,ranged:true}]},ev);chk('B ataque Ranged a mayor distancia: sin Dodge',U.tokens.dodge===0);
 place(T,23,20);U.tokens.dodge=0;ev=[];CF.killHooks(D,S,id,{events:[{t:'atkSum',atk:id,def:foe,ranged:false}]},ev);chk('B ataque Melee: Up Close and Personal no aplica',U.tokens.dodge===0)}
console.log('ORÁCULO 407 (efectos «cuando esta unidad ataca» en todas las rutas) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x.slice(0,220)));
console.log('UNVERIFIED: '+(unv.length+2)+' (Despair/Eyes and Ears/Veteran Operators solo por escaneo estático; las mejoras «Attack action» —327th Star Corps, Clone Shock Trooper Pilot, Door Gunners— se limitan a la acción de ataque y no se unifican; '+unv.join(';')+')');
