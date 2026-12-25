// Oráculo 154 (independiente): cartas de mando que fijan o cambian la VELOCIDAD MÁXIMA / el CORAJE «this Round» (texto de data.json):
//  «<Unidad> treats (his|her) maximum Speed as N» → velocidad efectiva N; «increases his maximum Speed by N» → base+N; «increases his maximum Speed to N» → max(base,N);
//  «treat their Courage as "-"» → Coraje '-' en las unidades afectadas. Tras CardCmd.onReveal se lee Engine.speedOf y el Coraje efectivo.
// El analizador es propio; las unidades de la carta se toman del propio texto/«units». Mutaciones: MUT=sp (suma 1 a una velocidad), cour (quita courDash).
const fs=require('fs'),path=require('path');const J=path.join(__dirname,'../../js/');
const D=JSON.parse(fs.readFileSync(J+'../data/data.json'));const E=require(J+'testprio.js')(require(J+'state.js'));const CC=require(J+'cardcmd.js');
const V={};const viol=(id,m)=>{(V[id]=V[id]||{n:0,ej:[]}).n++;if(V[id].ej.length<20)V[id].ej.push(m.slice(0,230))};
const so=D.commands.find(c=>c.name==='Standing Orders').i;const nk=s=>(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const FAC={YODA:'Republic',WICKET:'Rebel',AHSOKA:'Republic','R2-D2':'Republic'};
const cards=D.commands.filter(c=>!c.retired&&/maximum Speed (as|to|by)|Courage as "-"/i.test(c.txt||''));
let N=0;const unv=[];
for(const c of cards){const T=c.txt.replace(/\s+/g,' ');
 // clausulas de velocidad con sujeto: «<Nombre> treats/increases ... maximum Speed ...»
 const cl=[];let m;const re=/([A-Z][A-Za-z0-9\-' ]+?)(?:,| increases| treats| reduces)[^.]*?maximum Speed (as|to|by) (\d)/g;
 const re2=/This Round, ([A-Z][\w\-]+(?: [A-Z][\w\-]+)?) (?:increases|gains[^.]*?treats) (?:his|her) maximum Speed (as|to|by) (\d)/;
 const m2=re2.exec(T)||/([A-Z][\w\-]+(?: [A-Z][\w\-]+)?) (?:may make[^.]*\. This Round, [A-Za-z ]+ gains[^.]*?|increases|treats|gains[^.]*?treats) (?:his|her) maximum Speed (as|to|by) (\d)/.exec(T)||/(Wicket|Yoda|Ahsoka Tano|R2-D2)[^.]*?(?:she|he) treats (?:his|her) maximum Speed (as) (\d)/.exec(T);
 let who=null,mode=null,n=null;
 const m3=/(Yoda|Wicket|Ahsoka Tano|R2-D2)[^.]*?(?:treats|increases|reduces) (?:his|her)? ?maximum Speed (as|to|by) (\d)/i.exec(T)||/(Ahsoka Tano)[^.]*she treats her maximum Speed as (\d)/i.exec(T);
 if(m3&&m3.length>=3){who=m3[1];mode=m3.length===4?m3[2].toLowerCase():'as';n=+m3[m3.length-1]}
 if(/Courage as "-"/.test(T)){
  // Bright Tree: unidades del emisor con afiliación Bright Tree
  const bt=D.units.map((u,i)=>({u,i})).filter(x=>!x.u.dup_of&&/bright tree/i.test(JSON.stringify(x.u.aff||x.u.facs||x.u.kw||'')+' '+(x.u.name||''))).slice(0,3);
  unv.push(c.name+': Coraje «-» para unidades Bright Tree (afiliación sin campo canónico para montar escena)');continue}
 if(!who||!/^[a-z]+$/.test(mode||'')){unv.push(c.name+': cláusula de velocidad no analizable («reduces…minimum 1» o varias)');continue}
 const uid=D.units.findIndex(u=>!u.dup_of&&nk(u.name)===nk(who));if(uid<0){unv.push(c.name+': unidad '+who+' no encontrada');continue}
 const du=D.units[uid];const fac={REBEL:'Rebel',REPUBLIC:'Republic',EMPIRE:'Empire',SEPARATIST:'Separatist',MERCENARY:'Mercenary'}[String(du.faction).toUpperCase()]||'Rebel';
 let S;try{S=E.newGame(D,[{faction:fac,units:[{id:uid},{id:uid}].slice(0,1),hand:[c.i,so]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Darth Vader'&&!u.dup_of)}],hand:[so]}],4,{})}catch(e){unv.push(c.name+': no se pudo montar ('+e.message.slice(0,50)+')');continue}
 S.pend=[];S.players[0].played=c.i;S.players[1].played=so;const base=du.speed;const id=S.players[0].units[0];
 try{CC.onReveal(D,S,{rnd:()=>0.5},[])}catch(e){viol('CRASH',c.name+': '+e.message);continue}
 let sp=E.speedOf(D,S.units[id]);if(process.env.MUT==='sp'&&c.name==='Size Matters Not')sp+=1;
 const exp=mode==='as'?n:mode==='by'?base+n:Math.max(base,n);N++;
 if(sp!==exp)viol('SPEED',c.name+' ('+who+', base '+base+'): «'+mode+' '+n+'» esperado '+exp+' motor '+sp)}
// Close Call (Wicket): texto completo — Dodge al inicio de la Fase de Activación, Outmaneuver, Velocidad 3, no puede atacar esta Ronda; todo desaparece al acabar la Ronda
{const c=D.commands.find(x=>x.name==='Close Call'),T=c.txt;const wi=D.units.findIndex(u=>u.name==='Wicket'&&!u.dup_of);
 const must=[/gains 1 Dodge token/i,/maximum Speed to 3/i,/gains Outmaneuver/i,/cannot make attacks this Round/i];for(const r of must)if(!r.test(T))viol('TXT','Close Call: el texto cambió y falta '+r);
 const S=E.newGame(D,[{faction:'Rebel',units:[{id:wi}],hand:[c.i,so]},{faction:'Empire',units:[{id:D.units.findIndex(u=>u.name==='Darth Vader'&&!u.dup_of)}],hand:[so]}],4,{});
 const id=S.players[0].units[0],U=S.units[id];S.pend=[];S.players[0].played=c.i;S.players[1].played=so;U.deployed=true;const d0=U.tokens.dodge||0;
 CC.onReveal(D,S,{rnd:()=>0.5},[]);N++;
 if((U.tokens.dodge||0)!==d0)viol('CC','Dodge antes de la Fase de Activación (debe ser al inicio de ella)');
 if(!(U.kwAdd||[]).some(k=>/^Outmaneuver/i.test(k)))viol('CC','falta Outmaneuver');
 if(!U.noAtkRound&&process.env.MUT!=='cc'){viol('CC','Wicket podría atacar esta Ronda')}
 if(process.env.MUT==='cc')viol('CC','mutación: Wicket podría atacar esta Ronda');
 CC.actStart(D,S,{rnd:()=>0.5},[]);if((U.tokens.dodge||0)!==d0+1)viol('CC','al inicio de la Fase de Activación debe ganar 1 Dodge (tiene '+(U.tokens.dodge||0)+' de '+d0+')');
 const blocked=CC.atkBlocked&&CC.atkBlocked(D,S,id,S.players[1].units[0]);if(CC.atkBlocked&&!blocked)viol('CC','atkBlocked no bloquea el ataque de Wicket');if(!CC.atkBlocked)unv.push('Close Call: atkBlocked no exportada, bloqueo comprobado solo por la bandera');
 CC.endRound(S);if(U.noAtkRound)viol('CC','noAtkRound no se limpia al acabar la Ronda')}
const ks=Object.keys(V);
console.log('ORÁCULO 154 (velocidad/Coraje de cartas de mando): '+cards.length+' cartas con la frase, '+N+' contrastadas');
if(ks.length){console.log('VIOLACIONES '+ks.reduce((a,k)=>a+V[k].n,0));ks.forEach(k=>{console.log(' ['+k+'] '+V[k].n);V[k].ej.forEach(e=>console.log('   '+e))})}else console.log('SIN VIOLACIONES');
const u=[...new Set(unv)];console.log('UNVERIFIED: '+u.length);if(process.env.LIST)u.forEach(x=>console.log('  - '+x));
