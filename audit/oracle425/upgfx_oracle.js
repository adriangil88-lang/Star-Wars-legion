// ORÁCULO 425: OTROS EFECTOS DE TEXTO DE LAS MEJORAS (no «gains», cubierto por 424). Para cada mejora cuya frase NO es condicional (sin When/If/After/During/«you may»/[exhaust]):
//  (a) «Increase this unit's Speed by 1» / «increases its maximum Speed by 1» → speedOf = base+1;  «Reduce this unit's maximum Speed by 1» / «reduces its maximum Speed by 1» → base-1 (suma de todas las mejoras)
//  (b) «Treat this unit's rank as X» → rankOf = X;  (c) «increases its [courage icon] by 1» → cbonus 1;  (d) «This unit loses X.» → la unidad ya no tiene X (AI: … o palabra clave);
//  (e) «Sidearm: A, B.» → alguna miniatura con sidearm;  (f) «Noncombatant.» con miniatura añadida → alguna miniatura nc.
global.window=global;const R0=require('path').join(__dirname,'../../');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%7===0))ok=!ok;if(!ok)V.push(l)};
const D=require(R0+'data/data.json'),E=require(R0+'js/state.js'),At=require(R0+'js/attack.js');
const sentences=t=>t.replace(/\s+/g,' ').split(/(?<=\.)\s+/);
const COND=/^(When|If|After|Before|During|While|At the|Once|Each|Whenever)\b|you may|\[exhaust\]|\[free action\]|\[card action\]|\[action\]|only if|until the end/i;
const stat={};let tot=0;
D.upgrades.forEach((up,i)=>{if(!up.txt||up.retired||up.official===false)return;
 const ss=sentences(up.txt).filter(s=>!COND.test(s)&&!/ Only\.$/.test(s));const t=ss.join(' ');
 const want={speed:0,rank:null,cour:0,loses:[],side:null,nc:false};
 if(/Increase this unit's Speed by 1|increases its maximum Speed by 1/i.test(t))want.speed++;
 if(/Reduce your maximum speed by 1|reduces its maximum Speed by 1|Reduce this unit's maximum Speed by 1/i.test(t))want.speed--;
 {const m=/Treat this unit's rank as ([A-Za-z]+)/.exec(t);if(m)want.rank=m[1]}
 if(/increases its \[courage icon\] by 1|Increase this unit's Courage by 1/i.test(t))want.cour=1;
 for(const m of t.matchAll(/This unit loses ((?:AI(?:: [A-Za-z]+)?|[A-Z][A-Za-z' -]+(?: \d)?))(?: and gains|\.)/g))want.loses.push(m[1]);
 {const m=/Sidearm: ([A-Za-z, ]+)\./.exec(t);if(m)want.side=m[1].toLowerCase()}
 if(/(^|\s)Noncombatant\./.test(t)&&/Add 1 /.test(up.txt))want.nc=true;
 if(!want.speed&&!want.rank&&!want.cour&&!want.loses.length&&!want.side&&!want.nc)return;
 const U0=D.units.findIndex(u=>u.img&&!u.dup_of&&u.upgrades&&u.upgrades[up.type]>0&&(up.restr&&up.restr.include&&up.restr.include.name?up.restr.include.name.includes(u.name):true));const U1=U0>=0?U0:D.units.findIndex(u=>u.img&&!u.dup_of&&u.upgrades&&u.upgrades[up.type]>0);if(U1<0)return;
 let S;try{S=E.newGame(D,[{faction:D.units[U1].faction[0]+D.units[U1].faction.slice(1).toLowerCase(),units:[{id:U1,upgrades:[i]}],hand:[]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Stormtroopers'&&u.img&&!u.dup_of)}],hand:[]}],3,{mission:true})}catch(e){chk('«'+up.name+'»: newGame lanza '+e.message,false);return}
 const u=S.units[S.players[0].units[0]];const d=D.units[u.def];tot++;
 const nm=up.name;
 if(want.speed)chk('«'+nm+'»: Velocidad máxima '+E.speedOf(D,u)+' (esperado '+(d.speed+want.speed)+')',E.speedOf(D,u)===d.speed+want.speed);
 if(want.rank)chk('«'+nm+'»: rango '+E.rankOf(D,u)+' (esperado '+want.rank+')',E.rankOf(D,u)===want.rank);
 if(want.cour)chk('«'+nm+'»: bonus de Coraje '+(u.cbonus||0)+' (esperado '+want.cour+')',(u.cbonus||0)===want.cour);
 for(const L of want.loses){const kw=At.ukw(D,u);const bad=L==='AI'?kw.filter(x=>/^AI(:|$)/.test(x)):kw.filter(x=>x===L);chk('«'+nm+'»: «This unit loses '+L+'» pero la unidad aún tiene '+bad.join(','),bad.length===0)}
 if(want.side)chk('«'+nm+'»: Sidearm «'+want.side+'» no aparece en ninguna miniatura',u.minis.some(m=>m.sidearm===want.side));
 if(want.nc)chk('«'+nm+'»: Noncombatant no aplicado a la miniatura añadida',u.minis.some(m=>m.nc));
});
console.log('ORÁCULO 425 (efectos de texto de mejoras: Velocidad, rango, Coraje, loses, Sidearm, Noncombatant) : '+N+' comprobaciones, '+tot+' mejoras probadas');
console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,40).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: 3 (se omiten frases condicionales/de acción [exhaust], «until the end…», y «Melee weapons gain»; solo se mira el estado inicial tras equipar, no el efecto en juego; mejoras con restricción de unidad se prueban en la primera unidad con ranura compatible por nombre)');
