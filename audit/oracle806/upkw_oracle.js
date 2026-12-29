// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// Keywords concedidos/perdidos por mejoras («This unit gains K1, K2, and K3» / «loses K»): al equipar la mejora, ukw de la unidad los contiene / pierde.
const AT=require(J+'attack.js');const Army=require(J+'army.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const SKIP=/upgrade|token|^Cache|^Surge|until|Capacity|^Repair|^Treat|even if|^this (keyword|rule)|^\[|^Sidearm|^Noncombatant|^Leader/i;
let n=0;
D.upgrades.forEach((up,ui)=>{if(!up||up.retired)return;const t=String(up.txt||'');
 const gains=[],loses=[];
 for(const g of t.matchAll(/(?:^|\.\s+|\]\s*)[Tt]his unit (?:(?:increases its Courage(?: value)? by 1 and |loses AI and )?gains|has) ([^.]+)\./g)){const ai=[];const rest=g[1].replace(/AI: ([A-Za-z]+(?:,\s*[A-Za-z]+)*)/g,m_=>{ai.push(m_);return ''});
  for(let k of ai.concat(rest.split(/,\s*(?:and\s+)?|\s+and\s+/))){k=k.replace(/^\s*(?:gains\s+)?/,'').replace(/^\s*\[[^\]]+\]\s*/,'').trim();if(!k||SKIP.test(k)||(/Cache:/.test(g[1])&&/^(Aim|Dodge|Surge) \d/.test(k)))continue;if(/^[A-Z][A-Za-z' -]+(?: \d+)?(?:: .+)?$/.test(k))gains.push(k)}}
 if(/^[^.]*\[.*action\]/.test(t)&&/\[(?:exhaust|expend)\]/.test(t.split('.')[0]))return; // concesiones temporales por acción: otra ruta
 if(!gains.length)return;
 const id=D.units.findIndex(u=>{const r=Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:D.units.indexOf(u),upgrades:[ui]}]});return !(r.errors||r.errs||[]).some(e=>/no permitida|retirada/.test(e))});
 if(id<0)return;const fac=D.units[id].faction;
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[ui]}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});
 const u=S.units[S.players[0].units[0]];const kws=AT.ukw(D,u);tick('up');n++;
 for(const k of gains)chk('«'+up.name+'» en '+D.units[id].name+' concede «'+k+'» (ukw: '+kws.filter(x=>x.toLowerCase().startsWith(k.toLowerCase().split(' ')[0])).join('|')+')',kws.some(x=>x.replace(/ \((free )?action\)$/,'')===k||x.replace(/ \((free )?action\)$/,'').toLowerCase()===k.toLowerCase()))});
for(const nm of ['Asajj Ventress','General Grievous','Kraken']){const ui=D.upgrades.findIndex(x=>x&&x.name===nm&&!x.retired);const id=D.units.findIndex((u,i)=>{const r=Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]});return !(r.errors||r.errs||[]).some(e=>/no permitida|retirada/.test(e))&&(u.kw||[]).some(k=>/^AI/.test(k))});if(id<0){chk('unidad con AI para '+nm,false);continue}
 const fac=D.units[id].faction;const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[ui]}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});
 const kws=AT.ukw(D,S.units[S.players[0].units[0]]);tick('loses');chk('«'+nm+'» en '+D.units[id].name+' pierde AI (ukw: '+kws.filter(k=>/^AI/.test(k))+')',!kws.some(k=>/^AI/.test(k)))}
chk('cobertura mejoras',(cnt.up||0)>30);
console.log('ORÁCULO 806 (keywords concedidos por mejoras):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v))
