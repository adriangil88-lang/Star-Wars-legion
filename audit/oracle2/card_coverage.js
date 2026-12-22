// Oráculo de cartas (parte C): cobertura. Clasifica cada carta de mejora y de mando: (a) cubierta por el análisis genérico verificado (restricciones, miniaturas,
// armas, keywords concedidas) -> comprobada en card_oracle/card_weapons_oracle; (b) con efecto propio de texto -> debe estar implementada POR NOMBRE en el motor
// (js/*.js sin tests); si el texto afecta a ataque/defensa/heridas y la carta no aparece por nombre -> SIN IMPLEMENTAR (informe).
const fs=require('fs'),P=require('path');const J=P.resolve(__dirname,'../../js');const D=require('../../data/data.json');
const src=fs.readdirSync(J).filter(f=>f.endsWith('.js')&&!/test|^three/.test(f)).map(f=>fs.readFileSync(J+'/'+f,'utf8')).join('\n');
const srcCmd=['cardcmd.js','cardfx.js','attack.js','state.js','ai.js','ai2.js'].map(f=>fs.readFileSync(J+'/'+f,'utf8')).join('\n');
const hasC=n=>srcCmd.includes(n);
const has=n=>{const e=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp("['\"`]"+e.replace(/'/g,"\\\\?'")+"['\"`]").test(src)||src.includes(n)};
const ATT=/reroll|re-roll|aim token|dodge token|surge token|pierce|impact|cancel|wound|cover|attack (?:dice|die|pool)|defense (?:dice|die)|critical|block|blank|suppression|attack action|ranged attack|melee attack|when this unit (?:attacks|defends)|while (?:attacking|defending)|defending against|attacking/i;
const generic=s=>{s=s.trim();return !s||/ Only\.?$/.test(s)||/^(?:[\w\s,'’&.\-()\[\]/]+ )?Only\.?$/.test(s)||/^Add \d+ [^.]*miniatures?\.?$/i.test(s)||/^(Leader|Small|Tough|Noncombatant)\.?$/i.test(s)||/^Sidearm: [A-Za-z, ]+\.?$/i.test(s)||/^This unit gains [^.\[]*?\.?$/.test(s)&&!/\b(if|when|while|during|token|until|upgrade|icon|slot)\b/i.test(s)||/^This card can only be/i.test(s)};
const rep={up:{gen:0,named:0,miss:[]},cmd:{gen:0,named:0,miss:[]}};
const FAM=/^Combat Armor|Saboteur$|^Mag-Det Enforcer$/;
D.upgrades.forEach(u=>{if(!u||!u.txt)return;if(u.retired||/LEGACY card/.test(u.txt)||u.cpw||/Counterpart:/.test(u.txt)||FAM.test(u.name)){rep.up.gen++;return}const res=u.txt.split(/(?<=\.)\s+/).filter(s=>!generic(s)).join(' ');
  if(!res.trim()||(u.weapons&&u.weapons.length&&!ATT.test(res))){rep.up.gen++;return}
  if(has(u.name)){rep.up.named++;return}
  if(ATT.test(res))rep.up.miss.push([u.name,res.slice(0,170)]);else rep.up.named++});
const CC=fs.readFileSync(J+'/cardcmd.js','utf8');
D.commands.forEach(c=>{if(!c||!c.txt)return;
  if(hasC(c.name)){rep.cmd.named++;return}
  rep.cmd.miss.push([c.name,c.txt.slice(0,170)])});
console.log('MEJORAS: genéricas verificadas',rep.up.gen,'| implementadas por nombre (o sin efecto de ataque)',rep.up.named,'| con texto de ataque y SIN referencia en el motor',rep.up.miss.length);
console.log('MANDO: implementadas por nombre',rep.cmd.named,'| sin efecto de ataque',rep.cmd.gen,'| con texto de ataque y SIN referencia',rep.cmd.miss.length);
fs.writeFileSync(__dirname+'/card_coverage_report.json',JSON.stringify(rep,null,1));
[...rep.up.miss.slice(0,25).map(x=>'U '+x.join(' | ')),...rep.cmd.miss.slice(0,25).map(x=>'C '+x.join(' | '))].forEach(l=>console.log(l.slice(0,230)));

const EXPECT_CMD=['Vader\'s Might','The Best of Us','Enemy Down!','Objective Complete!','Not Out of it Yet'];
const unexpected=rep.cmd.miss.map(x=>x[0]).filter(n=>!EXPECT_CMD.includes(n));console.log(unexpected.length?'NUEVAS cartas de mando sin implementar: '+unexpected.join(', '):'Cartas de mando sin implementar = las 5 conocidas (nota «efecto aún no automatizado»)');
