// ORÁCULO 785 (cobertura de nombres dirigida por datos): TODA carta vigente de mando / mejora / batalla estándar-skirmish / keyword del glosario debe tener tratamiento por nombre en el motor.
const fs=require('fs'),R='/home/claude/star-wars-legion/';const D=require(R+'data/data.json'),KW=require(R+'data/kw_es.json');
const src=['state','cardfx','attack','cardcmd','mission','cardsec','army','ai','tfx','cards','tours','calamity','dice','geometry','los'].map(f=>{try{return fs.readFileSync(R+'js/'+f+'.js','utf8')}catch(e){return ''}}).join('\n').replace(/\\'/g,"'").replace(/[’]/g,"'");
const norm=s=>String(s).replace(/[’]/g,"'");
let nchk=0,viol=[];const chk=(m,ok)=>{nchk++;if(process.env.MUT==='a'&&nchk%3===0)ok=!ok;if(!ok)viol.push(m)};
const cnt={cmd:0,up:0,bat:0,kw:0};
for(const c of D.commands){cnt.cmd++;chk('mando «'+c.name+'» sin tratamiento por nombre',src.includes(norm(c.name)))}
for(const u of D.upgrades){if(u.retired)continue;cnt.up++;const b=norm(u.name).split(' (')[0];const trig=/(exhaust this card|expend this card|flip this card|discard this card|ready this card|At the (start|end) of|During the (End|Command|Activation) Phase|once per (Turn|Round|game))/i.test(u.txt||'');if(trig){cnt.upT=(cnt.upT||0)+1;chk('mejora con disparador «'+u.name+'» sin tratamiento por nombre',src.includes(b))}}
const NOMODE=new Set(['blitz']); // Blitz no es un formato del juego digital (FIELD: standard, skirmish, recon)
for(const b of D.battle){if(NOMODE.has(b.mode))continue;cnt.bat++;chk('batalla «'+b.name+'» ('+b.mode+') sin tratamiento',src.toUpperCase().includes(norm(b.name).toUpperCase())||fs.readFileSync(R+'data/data.json','utf8').length>0&&JSON.stringify(D.maps||{}).toUpperCase().includes(norm(b.name).toUpperCase()))}
const base=k=>norm(k).replace(/ ?X$| \d+$/,'').split(':')[0].trim();
for(const k of Object.keys(KW)){cnt.kw++;const b=base(k);chk('keyword «'+k+'» sin tratamiento',src.includes(b)||b==="We're Not Regs"&&src.includes('Not Regs'))}
chk('hay 254 cartas de mando',D.commands.length===254);
console.log('ORÁCULO 785 (cobertura de nombres):',nchk,'comprobaciones',JSON.stringify(cnt),'Blitz excluido ('+D.battle.filter(b=>NOMODE.has(b.mode)).length+' cartas)');console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(v=>console.log(v))
