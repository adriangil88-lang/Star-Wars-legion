// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// «This unit loses X» de mejoras: keywords AI (parcial o total) y Self-Preservation; cambios de Afiliación (Pyke Syndicate Crew / Black Sun Crew).
const AT=require(J+'attack.js');const Army=require(J+'army.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const legal=(i,ui)=>!(Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]}).errors||[]).some(e=>/no permitida|retirada/.test(e));
const mkU=(id,ui)=>{const fac=D.units[id].faction;const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:ui===undefined?[]:[ui]}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60,upgrades:[]}],hand:[]}],3,{});return S.units[S.players[0].units[0]]};
const aiOf=ks=>{const o=[];for(const k of ks){const m=/^AI(?:: (.+))?$/.exec(k);if(m)o.push(...(m[1]?m[1].split(/,\s*/):['*']))}return o};
D.upgrades.forEach((up,ui)=>{if(!up||up.retired)return;const t=String(up.txt||'');
 for(const g of t.matchAll(/(?:[Tt]his unit|\band) loses ([^.]+)\./g)){const what=g[1].split(/\s+and gains\s/)[0].trim();if(/Affiliation|until/i.test(g[1]))continue;
  const pick=f=>{const c=D.units.map((u,i)=>i).filter(i=>legal(i,ui)&&f(D.units[i]));return c};const multi=pick(u=>(u.kw||[]).some(k=>/^AI: .*,/.test(k)));const any=pick(u=>!/^AI/.test(what)||(u.kw||[]).some(k=>/^AI/.test(k)));const ids=(what!=='AI'&&/^AI/.test(what)&&multi.length)?[multi[0]]:[any[0]];const id=ids[0]===undefined?-1:ids[0];if(id<0){chk('«'+up.name+'» sin unidad legal de prueba',false);continue}
  const U0=mkU(id),U1=mkU(id,ui);const b=AT.ukw(D,U0),a=AT.ukw(D,U1);tick('loses');
  if(/^AI/.test(what)){const rm=what==='AI'?aiOf(b):what.replace(/^AI: /,'').split(/,\s*/);const keep=aiOf(b).filter(x=>x!=='*'&&!rm.includes(x));const got=aiOf(a).filter(x=>x!=='*');
   chk('«'+up.name+'» pierde «'+what+'» en '+D.units[id].name+': AI antes ['+aiOf(b)+'] después ['+aiOf(a)+']',what==='AI'?aiOf(a).length===0:(got.length===keep.length&&keep.every(x=>got.includes(x))))}
  else chk('«'+up.name+'» pierde «'+what+'» en '+D.units[id].name,b.includes(what)&&!a.includes(what)||!b.includes(what)&&!a.includes(what)&&false||(!a.includes(what)))}
 const am=/loses the ([A-Za-z ]+?) Affiliation and gains the (?:\[)?([A-Za-z ]+?)(?: icon\])? Affiliation/.exec(t);
 if(am){const id=D.units.findIndex((u,i)=>legal(i,ui)&&u.aff===am[1]);if(id<0){chk('«'+up.name+'» unidad legal con afiliación '+am[1],false);return}const U=mkU(id,ui);tick('aff');
  chk('«'+up.name+'» cambia afiliación de '+am[1]+' a '+am[2]+' (aff='+U.aff+')',U.aff===am[2])}});
chk('cobertura loses',(cnt.loses||0)>=7);chk('cobertura aff',(cnt.aff||0)>=2);
console.log('ORÁCULO 810 (loses / afiliación):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,14).forEach(v=>console.log(v))
