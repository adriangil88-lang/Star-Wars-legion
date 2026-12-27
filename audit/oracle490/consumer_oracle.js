// ORÁCULO 490: TODA KEYWORD DE LOS DATOS TIENE CONSUMIDOR EN EL MOTOR.
//  C1 para cada keyword base distinta (sin X/calificador) de units[].kw y de las mejoras que las conceden, el nombre base aparece en algún js/ de juego (no tests) fuera de comentarios;
//  si no aparece, la keyword no tiene efecto implementado (UNVERIFIED listado / FALLO).
global.window=global;const R0=require('path').join(__dirname,'../../'),fs=require('fs');
const MUT=process.env.MUT==='a';let N=0,V=[],k=0;const chk=(l,ok)=>{N++;if(MUT&&(++k%11===0))ok=!ok;if(!ok&&V.length<60)V.push(l)};
const D=require(R0+'data/data.json');
const strip=s=>s.split('\n').map(l=>l.replace(/(^|\s)\/\/.*$/,'$1')).join('\n').replace(/\/\*[\s\S]*?\*\//g,'');
const SRC=fs.readdirSync(R0+'js').filter(f=>/\.js$/.test(f)&&!/test|bundle|^ui|^board|^cards\.js|^docs/.test(f)).map(f=>strip(fs.readFileSync(R0+'js/'+f,'utf8')).split('\n').filter(l=>!/^const KWOK=/.test(l)).join('\n')).join('\n');
const base=k=>k.replace(/\s*\(.*\)$/,'').replace(/:\s.*$/,'').replace(/\s+\d+$/,'').replace(/\s+X$/,'').trim();
const names=new Map();
for(const u of D.units){if(!u.img||u.dup_of)continue;for(const kw of u.kw||[]){const b=base(kw);if(!b)continue;if(!names.has(b))names.set(b,u.name)}}
for(const up of D.upgrades){for(const g of (up.txt||'').matchAll(/(?:^|[.\]]\s*)[Tt]his unit (?:gains|has) ([^.]+)\./g))for(let x of g[1].split(/,\s*(?:and\s+)?|\s+and\s+/)){x=x.replace(/^\s*\[[^\]]+\]\s*/,'').trim();if(/^[A-Z][A-Za-z' -]+( \d| X)?(:.*)?$/.test(x)&&x.split(' ').length<=4){const b=base(x);if(!names.has(b))names.set(b,'mejora '+up.name)}}}
for(const up of D.upgrades)if(up.cpw)for(const x of (up.txt||'').split(/\.\s+/).map(z=>z.trim().replace(/\.$/,'')))if(/^(Latent Power|Hunted)$/.test(x)&&!names.has(x))names.set(x,'Counterpart '+up.name);
const missing=[];let tested=0;
for(const [b,who] of names){tested++;const esc=b.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,".").replace(/ /g,'\\s+');const has=new RegExp(esc,'i').test(SRC);chk('keyword «'+b+'» ('+who+') tiene consumidor en el motor',has);if(!has)missing.push(b+' ('+who+')')}
chk('cobertura ('+tested+' keywords base)',tested>=100);
console.log('ORÁCULO 490 (consumidor de cada keyword) : '+N+' comprobaciones, '+tested+' keywords base, '+missing.length+' sin consumidor');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,30).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: presencia del nombre en el motor ≠ efecto correcto (eso lo verifican los oráculos por keyword 399–489)');
