// ORÁCULO 44 — Formato Recon (DOC13 Recon Rulebook, 30-abr-2025): ejército (puntos y rangos), campo 3'x3', jugador azul con dado rojo de defensa,
// construcción de misión al azar (1 Objetivo + 1 Secundario del azul, una Ventaja por jugador) y mapas/objetivos Recon. Esperados desde el TEXTO del PDF (recon_rules.txt).
// Env para mutaciones: DATA, ENGINE (ruta de js/), TXT.
const fs=require('fs'),path=require('path');const R0=path.join(__dirname,'../..');
const J=process.env.ENGINE||R0+'/js';
const D=JSON.parse(fs.readFileSync(process.env.DATA||R0+'/data/data.json','utf8'));
const TXT=fs.readFileSync(process.env.TXT||__dirname+'/recon_rules.txt','utf8').replace(/\s+/g,' ');
const AR=require(J+'/army.js'),B=require(J+'/builder.js'),Geo=require(J+'/geometry.js'),MB=require(J+'/missionbuild.js'),Mi=require(J+'/mission.js');
const E=require(J+'/testprio.js')(require(J+'/state.js'));
let n=0;const V=[],U=[];const ok=(c,m)=>{n++;if(!c)V.push(m)};
// ---------- 1. ejército: puntos y rangos desde el texto ----------
const F=AR.FORMATS.recon;ok(!!F,'FORMATS.recon existe');
const pts=/total point value of a Recon army cannot exceed (\d+)/.exec(TXT);ok(!!pts,'texto: límite de puntos');
ok(F.max===+pts[1]&&F.default===+pts[1],'Recon: límite de puntos '+F.max+'/'+F.default+' vs '+(pts&&pts[1]));
const RANKS=['Commander','Operative','Corps','Special Forces','Support','Heavy'];
const exp={};
for(const r of RANKS){const re=new RegExp(r+': Each army (must include exactly|may include up to|must include) (\\d+)(?:-(\\d+))? ');const m=re.exec(TXT);ok(!!m,'texto: regla de '+r);if(!m)continue;
 exp[r]=m[1].startsWith('must include exactly')?[+m[2],+m[2]]:m[1].startsWith('may')?[0,+m[2]]:[+m[2],+m[3]]}
for(const r of RANKS)ok(JSON.stringify(F.ranks[r])===JSON.stringify(exp[r]),'Recon: rango '+r+' '+JSON.stringify(F.ranks[r])+' vs texto '+JSON.stringify(exp[r]));
ok(Object.keys(F.ranks).every(r=>RANKS.includes(r)),'Recon: no admite otros rangos (Flier no figura en el texto): '+Object.keys(F.ranks));
// iconos de rango P O M N R Q en el orden Commander…Heavy
const ic=/ P O M N R Q /.test(TXT);ok(ic,'texto: iconos de rango P O M N R Q');
ok(Object.keys(F.ranks).join()===RANKS.join(),'orden de rangos '+Object.keys(F.ranks));
// ejércitos generados por el constructor automático: legales, ≤600, con los límites de rango (contados por separado, no con validate)
{let seed=20260101;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 for(const fac of ['Rebel','Empire','Republic','Separatist','Mercenary'])for(let k=0;k<6;k++){const a=B.gen(D,fac,'recon',600,rnd);if(!a){U.push('gen recon '+fac+' no encontró ejército');continue}
  const c={};let p=0;for(const e of a.units){const u=D.units[e.id];c[u.rank]=(c[u.rank]||0)+1;p+=u.points*(e.count||1)+(e.upgrades||[]).reduce((s,i)=>s+D.upgrades[i].points,0)}
  const nk_=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]/g,''),exr={};for(const e of a.units){const u=D.units[e.id];for(const kw of (u.kw||[])){const m1=/^Associate: (.+)$/i.exec(kw);if(m1){const t=nk_(m1[1]);if(a.units.some(o=>{const x=D.units[o.id];return x!==u&&(nk_(x.name)===t||nk_(x.name).includes(t)||t.includes(nk_(x.name)))}))exr[u.rank]=(exr[u.rank]||0)+1}const m2=/^Entourage: (.+)$/i.exec(kw);if(m2){const t=nk_(m2[1]);const h=a.units.map(o=>D.units[o.id]).find(x=>x!==u&&(nk_(x.name)===t||nk_(x.name).includes(t)||t.includes(nk_(x.name))));if(h)exr[h.rank]=(exr[h.rank]||0)+1}}} // Associate/Entourage: no cuentan para el máximo de su Rango
  ok(p<=600,fac+': '+p+' puntos > 600');for(const r of RANKS){const q=c[r]||0,qm=q-(exr[r]||0);ok(q>=exp[r][0]&&qm<=exp[r][1],fac+' k'+k+': '+q+' '+r+' fuera de '+JSON.stringify(exp[r]))}
  ok(!(c.Flier),fac+': Flier en Recon');ok(B.check(D,a).ok,fac+': validate rechaza su propio ejército')}}
// validate rechaza ejércitos fuera de los límites (esperado calculado del texto)
{const mk=(rk,k)=>{const us=D.units.filter(u=>!u.dup_of&&u.img&&u.rank===rk&&u.faction==='REBEL');return {faction:'Rebel',format:'recon',limit:600,units:Array.from({length:k},(_,i)=>({id:us[i%us.length].id,upgrades:[],count:1}))}};
 const unitsOf=(rk)=>D.units.filter(u=>!u.dup_of&&u.img&&u.rank===rk&&u.faction==='REBEL').length;
 ok(!AR.validate(D,mk('Commander',2)).ok,'2 Commanders en Recon deben ser ilegales (exactamente 1)');
 ok(!AR.validate(D,{faction:'Rebel',format:'recon',limit:600,units:[]}).ok,'ejército vacío ilegal');}
// ---------- 2. campo 3'x3' ----------
ok(/Establish a 3.{0,3} x 3.{0,3} battlefield/.test(TXT),'texto: campo de 3\' x 3\'');
ok(JSON.stringify(Geo.FIELD.recon)==='[36,36]','Geo.FIELD.recon = '+JSON.stringify(Geo.FIELD.recon)+' (3 pies = 36")');
for(const k of Object.keys(D.maps).filter(k=>/^recon:/.test(k))){const m=D.maps[k];ok(m.W===36&&m.H===36&&m.t.length===12&&m.t.every(r=>r.length===12),k+': mapa 36x36 con rejilla 12x12 (casillas de 3")');
 ok(m.poi.every(p=>p[0]>0&&p[0]<36&&p[1]>0&&p[1]<36),k+': POI dentro del campo');ok(m.t.join('').split('').every(c=>'BR.'.includes(c)),k+': solo territorios B/R/neutral')}
// los objetivos de Recon = 3 cartas de Objetivo de Escaramuza/Recon (mazo fijo)
const avail=Mi.available(D,'recon');ok(avail.length===3&&new Set(avail).size===3,'3 objetivos Recon distintos: '+avail);
for(const a of avail)ok(!!D.maps['recon:'+a],'mapa recon para '+a);
// ---------- 3. Setup 5: azul con 1 dado rojo de defensa ----------
ok(/rolls a red defense die\. If the result is a D, the player that rolled is the blue player\. Otherwise, the player that rolled is the red player/.test(TXT),'texto: regla del dado');
ok(/one set deck of Battle Cards/.test(TXT),'texto: un mazo fijo de Battle Cards');
ok(/randomly draws 1 Objective Card and 1 Secondary Objective Card/.test(TXT)&&/each player randomly draws their Advantage card/.test(TXT),'texto: Objetivo+Secundaria del azul, Ventaja de cada uno al azar');
{ // reconBuild con RNG dirigido: caras del dado rojo de defensa 3 Block, 1 Surge, 2 Blank
 const seq=v=>{let i=0;return()=>{if(i>=v.length)throw new Error('RNG agotado');return v[i++]}};
 const faces={0:'block',1:'block',2:'block',3:'surge',4:'blank',5:'blank'};
 for(let f=0;f<6;f++){const r=MB.reconBuild(seq([(f+.5)/6,.1,.1,.1,.1]),['o1'],['s1'],['a1'],['b1']);ok(r.die===faces[f],'cara '+f+': dado '+r.die+' vs '+faces[f]);ok(r.blue===(faces[f]==='block'?0:1),'cara '+f+': azul '+r.blue)}
 const obj=['o1','o2','o3'],sec=['s1','s2','s3'],a0=['x1','x2','x3'],a1=['y1','y2','y3'];let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
 let blues=[0,0],seenO=new Set(),seenS=new Set(),seenA=new Set(),seenB=new Set();
 for(let i=0;i<600;i++){const r=MB.reconBuild(rnd,obj,sec,a0,a1);blues[r.blue]++;ok(obj.includes(r.mission)&&sec.includes(r.secondary)&&a0.includes(r.advantage[0])&&a1.includes(r.advantage[1]),'cartas fuera de sus mazos');
  ok(typeof r.mission==='string'&&typeof r.secondary==='string','1 Objetivo y 1 Secundario');ok(r.advantage.length===2,'una Ventaja por jugador');seenO.add(r.mission);seenS.add(r.secondary);seenA.add(r.advantage[0]);seenB.add(r.advantage[1])}
 ok(blues[0]>240&&blues[1]>240,'azul equilibrado (1/2 Block): '+blues);ok(seenO.size===3&&seenS.size===3&&seenA.size===3&&seenB.size===3,'todas las cartas pueden salir');}
// motor: partida Recon con misión y sin azul fijado: el azul sale del dado registrado
{let cnt=[0,0],bad=0;const units=[0,1];
 for(let seed=1;seed<=120;seed++){const spec=f=>({faction:f,units:[{id:D.units.findIndex(u=>u.rank==='Commander'&&u.faction==='REBEL'&&!u.dup_of&&u.img)}],hand:[0,6,22,29,34,37,47]});
  const S=E.newGame(D,[spec('Rebel'),spec('Rebel')],seed,{format:'recon',mission:'BUNKER ASSAULT'});
  ok(S.format==='recon','formato recon en el estado');ok(['block','surge','blank'].includes(S.blueRoll),'el dado del azul queda registrado: '+S.blueRoll);
  ok(S.blue===(S.blueRoll==='block'?0:1),'seed '+seed+': dado '+S.blueRoll+' => azul '+S.blue);cnt[S.blue]++}
 ok(cnt[0]>40&&cnt[1]>40,'motor: azul equilibrado '+cnt);
 // en formato estándar el azul NO se decide con el dado rojo (4 dados negros)
 const S2=E.newGame(D,[{faction:'Rebel',units:[{id:0}],hand:[0,6,22,29,34,37,47]},{faction:'Rebel',units:[{id:0}],hand:[0,6,22,29,34,37,47]}],5,{format:'standard',mission:'BUNKER ASSAULT'});ok(S2.blueRoll===undefined,'estándar no usa el dado rojo')}
U.push('mazo fijo de Recon (Objetivos/Secundarios/Ventajas): las cartas Recon son imágenes sin texto; solo se comprueba el número (3 objetivos con mapa) y la mecánica de robo al azar');
U.push('regla de azul en Escaramuza (500 pts): no hay reglamento de Escaramuza en el pack; se mantiene la regla estándar de 4 dados negros');
U.push('Event Guidance de Recon (90 min + dados rojos): cubierto por el oráculo 26');
console.log('ORÁCULO 44 (formato Recon, DOC13): '+n+' comprobaciones');
if(process.env.LIST)for(const u of U)console.log('UNVERIFIED: '+u);
if(V.length){console.log('VIOLACIONES '+V.length);V.slice(0,40).forEach(v=>console.log(' - '+v))}else console.log('SIN VIOLACIONES');
