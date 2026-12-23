const BL=n=>Array(n).fill("blank");
const UP=n=>{const i=D.upgrades.findIndex(u=>u.name===n);if(i<0)throw new Error('sin mejora '+n);return i};
const BASE_I=D.units.indexOf(bE);
// coloca una unidad (de la lista 'owner') con la mejora 'upName' con su miniatura 0 a 'gap' pulgadas (borde a borde) de la última miniatura de 'ref'
function holder(T,owner,not,ref,gap,upName,o){o=o||{};const id=ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated&&!T.units[i].order)||ids(T,owner).find(i=>!not.includes(i)&&!T.units[i].defeated);if(!id)return null;const U=T.units[id];U.def=BASE_I;U.deployed=true;U.defeated=false;U.upgrades=[UP(upName)];U.upx={};U.tokens=Object.assign({},U.tokens,{suppression:0});
 const rm=T.units[ref].minis.filter(m=>!m.dead);const last=rm[rm.length-1];U.minis.forEach((m,j)=>{m.dead=j>0;m.old=j>0;m.x=last.x+(o.dxx||0);m.y=o.above?rm[0].y-2*R_SMALL-gap:last.y+2*R_SMALL+gap;if(o.above)m.x=rm[0].x;m.ang=0});if(o.exh)U.upx[upName]='x';return id}
const upxOf=(r,id,n)=>(r.S.units[id].upx||{})[n];
const pickTxt=(re,val)=>q=>{if(re.test((q.data&&q.data.txt)||''))return typeof val==='function'?val(q):val;return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])};
// ===== FA: Force Absorb (carta de Fuerza, p.17 agotar): «Cuando una unidad aliada a Range 1 de esta unidad defiende contra un ataque a distancia, en Modificar dados de ataque puedes agotar la carta: cancela 1 impacto» =====
for(const atk of [['hit','hit','hit'],['hit'],['crit','crit'],['hit','crit','hit'],['blank','blank']])for(const gap of [0,5.9,6.1])for(const exh of [false,true])for(const ch of ['use','no'])for(const mode of ['ranged','melee']){
 let hid=null;const o={atk,def:BL(10),pre:(T,X,EN)=>{hid=holder(T,T.units[EN].owner,[X,EN],EN,gap,'Force Absorb',{exh})},pick:pickTxt(/Force Absorb/,ch)};
 const r=mode==='ranged'?rng(Object.assign(o,{w:{dice:{red:atk.length},kw:[]}})):melS(Object.assign(o,{w:{dice:{red:atk.length},kw:[]},dx:2*R_SMALL}));
 if(!r||!r.sum){V('ABSORB','sin resultado '+mode);continue}
 const h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;
 const gapOK=mode==='ranged'?gap<=6.001:true;
 // en melé la mini aliada a 'gap' puede quedar a Range 1 pero el ataque no es a distancia: no se aplica
 const can=mode==='ranged'&&gap<=6.001&&!exh&&h>0;const used=can&&ch==='use';
 const want=(h-(used?1:0))+c;
 chk('ABSORB',wd(r)===want,'Force Absorb '+mode+' dados '+atk.join(',')+' aliado a '+gap+'" agotada='+exh+' elección '+ch+': esperado '+want+' Heridas, motor '+wd(r));
 chk('ABSORB',(upxOf(r,hid,'Force Absorb')==='x')===(used||exh),'Force Absorb: estado agotada esperado '+(used||exh)+' (usada='+used+' previa='+exh+'), motor '+upxOf(r,hid,'Force Absorb'));
}
// enemigo del defensor (unidad del atacante) con Force Absorb no protege al defensor
{let hid=null;const r=rng({atk:['hit','hit'],def:BL(6),w:{dice:{red:2},kw:[]},pre:(T,X,EN)=>{hid=holder(T,T.units[X].owner,[X,EN],EN,2,'Force Absorb')}});chk('ABSORB',r&&wd(r)===2,'Force Absorb de la unidad del ATACANTE no debe proteger al defensor (Heridas '+(r&&wd(r))+')')}
// ===== FB: Force Barrier: «Cuando OTRA unidad Trooper aliada a Range 1 defiende contra un ataque a distancia, agota la carta: cancela 1 crítico o hasta 2 impactos» =====
for(const atk of [['hit','hit','hit','crit'],['hit','hit'],['hit'],['crit','crit'],['crit','hit'],['blank']])for(const gap of [0,5.9,6.1])for(const ch of ['c1','h2','no'])for(const dt of ['Trooper','Ground Vehicle'])for(const exh of [false,true]){
 let hid=null,seen=null;const o={atk,def:BL(10),w:{dice:{red:atk.length},kw:[]},dtype:dt,pre:(T,X,EN)=>{hid=holder(T,T.units[EN].owner,[X,EN],EN,gap,'Force Barrier',{exh})},pick:q=>{if(/Force Barrier/.test((q.data&&q.data.txt)||'')){seen=q.opts.slice();return ch==='h2'?(q.opts.find(x=>/^h/.test(x))||'no'):(q.opts.includes(ch)?ch:'no')}return q.opts&&(q.opts.find(x=>x!=='no'&&x!=='skip')||q.opts[0])}};
 const r=rng(o);if(!r||!r.sum){V('BARRIER','sin resultado');continue}
 const h=atk.filter(f=>f==='hit').length,c=atk.filter(f=>f==='crit').length;const can=dt==='Trooper'&&gap<=6.001&&!exh&&h+c>0;
 chk('BARRIER',can===!!seen,'Force Barrier '+dt+' aliado a '+gap+'" agotada='+exh+' '+atk.join(',')+': debe '+(can?'ofrecerse':'no ofrecerse')+', motor '+(seen?'la ofrece':'no la ofrece'));
 let wh=h,wc=c,used=false;if(can){if(ch==='c1'&&c>0){wc--;used=true}else if(ch==='h2'&&h>0){wh-=Math.min(2,h);used=true}}
 chk('BARRIER',wd(r)===wh+wc,'Force Barrier '+dt+' '+atk.join(',')+' gap '+gap+' elección '+ch+': esperado '+(wh+wc)+' Heridas, motor '+wd(r));
 chk('BARRIER',(upxOf(r,hid,'Force Barrier')==='x')===(used||exh),'Force Barrier: agotada esperada '+(used||exh)+', motor '+upxOf(r,hid,'Force Barrier'));
 if(can&&seen){const wantO=(c>0?['c1']:[]).concat(h>0?['h'+Math.min(2,h)]:[]);const ok=wantO.every(x=>seen.includes(x));chk('BARRIER',ok,'Force Barrier opciones '+seen.join('/')+' deben incluir '+wantO.join('/'))}}
// melé: no se aplica (solo ataques a distancia)
{const r=melS({atk:['hit','hit','crit'],def:BL(6),w:{dice:{red:3},kw:[]},pre:(T,X,EN)=>{holder(T,T.units[EN].owner,[X,EN],EN,2,'Force Barrier')}});chk('BARRIER',r&&wd(r)===3,'Force Barrier no actúa contra un ataque cuerpo a cuerpo (Heridas '+(r&&wd(r))+')')}
// ===== BM: Battlemind: «Cuando esta unidad o una unidad Trooper aliada a Range 1 ataca, puedes agotarla: mejora 2 dados de ataque. Al final de la Activación de esta unidad, puedes enderezarla» =====
const UPG={white:'black',black:'red',red:'red'};
function expectUp(cols,n){const c=cols.slice();let k=n;for(const from of ['black','white']){for(let i=0;i<c.length&&k>0;i++)if(c[i]===from&&UPG[from]!==from){c[i]=UPG[from];k--}}return c}
const cnt=(a)=>{const m={};a.forEach(x=>m[x]=(m[x]||0)+1);return JSON.stringify(Object.keys(m).sort().map(k=>k+m[k]))};
for(const pool of [{white:3},{black:2},{red:3},{white:1},{white:2,red:1},{black:1,red:2},{white:1,black:1}])for(const who of ['self','ally','allyFar','allyNoTrooper'])for(const ch of ['use','no'])for(const exh of [false,true]){
 let hid=null;const dd=Object.keys(pool).reduce((t,k)=>t+pool[k],0);
 const r=rng({atk:Array(dd).fill('blank'),def:BL(10),w:{dice:pool,kw:[]},aover:who==='allyNoTrooper'?{type:'Ground Vehicle'}:{},pre:(T,X,EN)=>{if(who==='self'){T.units[X].upgrades=[UP('Battlemind')];T.units[X].upx=exh?{Battlemind:'x'}:{};hid=X}else{hid=holder(T,T.units[X].owner,[X,EN],X,who==='allyFar'?6.5:3,'Battlemind',{exh,dxx:0});}},pick:pickTxt(/Battlemind/,ch)});
 if(!r||!r.roll||!r.roll[0]){V('BATTLEMIND','sin resultado');continue}
 const base=[];['red','black','white'].forEach(k=>{for(let i=0;i<(pool[k]||0);i++)base.push(k)});
 const can=!exh&&(who==='self'||who==='ally');const used=can&&ch==='use';
 const want=used?expectUp(base,2):base;
 chk('BATTLEMIND',cnt(r.roll[0].col)===cnt(want),'Battlemind '+who+' pool '+JSON.stringify(pool)+' agotada='+exh+' elección '+ch+': esperado '+cnt(want)+', motor '+cnt(r.roll[0].col));
 chk('BATTLEMIND',(upxOf(r,hid,'Battlemind')==='x')===(used||exh),'Battlemind '+who+': agotada esperada '+(used||exh)+', motor '+upxOf(r,hid,'Battlemind'));
}
// ===== AN: Anger: «Cuando esta unidad sufre 1 o más Heridas, tras resolver el efecto, gana 1 ficha de Aim» =====
for(const atk of [['blank'],['hit'],['hit','hit','hit'],['crit']])for(const aim0 of [0,2])for(const mode of ['ranged','melee']){
 const f=mode==='ranged'?rng:melS;const r=f({atk,def:BL(10),w:{dice:{red:Math.max(1,atk.length)},kw:[]},pre:(T,X,EN)=>{T.units[EN].upgrades=[UP('Anger')];T.units[EN].tokens.aim=aim0}});
 if(!r||!r.sum){V('ANGER','sin resultado');continue}const want=aim0+(wd(r)>0?1:0);
 const hw=atk.filter(x=>x!=='blank').length;chk('ANGER',wd(r)===hw,'Anger: Heridas '+wd(r)+' esperadas '+hw);
 chk('ANGER',(r.defU.tokens.aim||0)===want,'Anger '+mode+' '+hw+' Heridas con '+aim0+' Aim: esperado '+want+' Aim, motor '+(r.defU.tokens.aim||0));
}
