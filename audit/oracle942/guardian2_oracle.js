// ORÁCULO 942: Guardian X (FAQ), Pierce contra sus dados, Guardian sobre defensor con Guardian y varios Guardians: «an allied Trooper unit within 1 and in LOS of a unit with Guardian X defends against a Ranged attack, it may cancel up to X hits in Modify Attack Dice. For each hit canceled, the Guardian unit rolls 1 defense die. After converting surges, gains 1 Suppression, then suffers 1 Wound for each Blank. A unit cannot use Guardian X if it has Suppression ≥ Courage... Deflect+Guardian: before converting Surge, the attacker suffers 1 Wound if at least 1 of the dice rolled with Guardian X rolled a Surge. Soresu: with Guardian X may spend 1 Dodge before converting surges and reroll all its defense dice (once).» Obi-Wan #158 (Guardian 3, Deflect, Soresu, valentía 3) protege a Phase I Clone Troopers #244; atacan Stormtroopers #103 (4 impactos a distancia). Dados de defensa por llamada: tirada del Guardian primero, luego la del defensor.
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),Dice=require(J+'dice.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let GS=[],ci=0,POOLS=[];Dice.rollDie=(r,k,c)=>({color:c,face:k==='atk'?'hit':'blank'});Dice.rollPool=(r,k,cs)=>{if(k==='atk'){ci=0;POOLS=[];return cs.map(c=>({color:c,face:'hit'}))}const f=GS[ci]||'blank';ci++;POOLS.push(cs.length);return cs.map(c=>({color:c,face:f}))};

const CB=80,CW=33,RB=47,ST=103,RG=242,OB=158,CW2=155,CL=244;
const mk=(atk,afac,dfac,defId,guards,melee)=>{const S=E.newGame(D,[{faction:afac,units:[{id:atk}],hand:[]},{faction:dfac,units:[{id:defId}].concat(guards.map(g=>({id:g}))),hand:[]}],3,{});for(const k in S.units)S.units[k].deployed=true;
 const X=S.players[0].units[0],Z=S.players[1].units[0],G=S.players[1].units.slice(1);const dy=melee?1:4;S.units[X].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10;m.ang=Math.PI/2;m.dead=false});S.units[Z].minis.forEach((m,i)=>{m.x=30+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false});G.forEach((g,j)=>S.units[g].minis.forEach((m,i)=>{m.x=36+j*3+i*1.2;m.y=10+dy;m.ang=-Math.PI/2;m.dead=false}));
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};return {S,X,Z,G}};
const wnd=(U,n0)=>{const live=U.minis.filter(m=>!m.dead);return n0-live.length+live.reduce((s,m)=>s+(m.wounds||0),0)};
const run=(c,choices,pick)=>{const n0={};[c.X,c.Z].concat(c.G).forEach(id=>n0[id]=c.S.units[id].minis.length);let r=E.apply(D,c.S,{t:'attack',p:0,uid:c.X,target:c.Z,choices});let g=0;const evs=(r.events||[]).slice();while(!r.error&&r.state&&r.state.pend&&r.state.pend.length&&g++<60){const pd=r.state.pend[0];const k=(pd.data&&pd.data.kind)||'';const ch=pick?pick(pd,k):undefined;r=E.apply(D,r.state,{t:'decide',p:pd.p,choice:ch===undefined?pd.opts[0]:ch});(r.events||[]).forEach(e=>evs.push(e))}
 if(r.error)return {err:r.error};const s=r.state;const o={err:null,wa:wnd(s.units[c.X],n0[c.X]),wb:wnd(s.units[c.Z],n0[c.Z]),wg:c.G.map(g=>wnd(s.units[g],n0[g])),pools:POOLS.slice(),gev:evs.filter(e=>e.t==='guardian').length};return o};
const all=(c)=>c.S.units[c.X].minis.map((m,i)=>({mini:i,weapon:1}));
const pk=(gx,pz)=>(pd,k)=>/^gpierce/.test(k)?String(pz):(/^guard/.test(k)?String(gx):undefined);
/* 1. Pierce contra dados del Guardian: Cad Bane (Pierce 1) vs Rebel Troopers protegidos por Chewbacca #33 (Guardian 3, sin Immune: Pierce) */
GS=['block','block'];let c=mk(CB,'Empire','Rebel',RB,[CW],false);let r=run(c,[{mini:0,weapon:1}],pk(3,1));
chk('Guardian+Pierce: Cad Bane (Pierce 1, 4 dados) vs Chewbacca Guardian; usa 1 de Pierce contra los dados del Guardian (guardian ev '+r.gev+', pools '+JSON.stringify(r.pools)+', err '+r.err+')',!r.err&&r.gev===1);tick('pierceUse');
chk('Pierce cancela 1 Block del Guardian (que se trata como Blank) → el Guardian sufre 1 Herida (wg '+JSON.stringify(r.wg)+')',!r.err&&r.wg[0]===1);tick('pierceG');
chk('Pierce gastado contra el Guardian ya no queda para el defensor (wb '+r.wb+')',!r.err&&r.wb===0);tick('pierceNoDef');
GS=['block','block'];c=mk(CB,'Empire','Rebel',RB,[CW],false);r=run(c,[{mini:0,weapon:1}],pk(3,0));
chk('Guardian+Pierce no usado contra el Guardian: el Guardian no sufre Heridas (wg '+JSON.stringify(r.wg)+')',!r.err&&r.wg[0]===0);tick('pierceKeep');
chk('el Pierce sobrante sí se usa contra el defensor (impacto restante con Block cancelado): wb>0 (wb '+r.wb+')',!r.err&&r.wb>0);tick('pierceLeft');
GS=['block','block'];c=mk(CB,'Empire','Rebel',RB,[CW],false);let mxo=-1;r=run(c,[{mini:0,weapon:1}],(pd,k)=>{if(/^gpierce/.test(k))mxo=Math.max(...pd.opts.map(Number));return /^guard/.test(k)?'3':(/^gpierce/.test(k)?'1':undefined)});chk('Pierce contra Guardian: el máximo ofrecido es min(Pierce 1, Block del Guardian 3) = 1 (ofrecido '+mxo+')',!r.err&&mxo===1);tick('pierceMax');
/* 2. Guardian inmune a Pierce (Obi-Wan): el Pierce no puede cancelar sus Block */
GS=['block','block'];c=mk(CB,'Empire','Republic',CL,[OB],false);let asked=0;r=run(c,[{mini:0,weapon:1}],(pd,k)=>{if(/^gpierce/.test(k))asked++;return /^guard/.test(k)?'3':undefined});chk('Guardian con Immune: Pierce (Obi-Wan): no se ofrece Pierce contra sus dados y sufre 0 Heridas (asked '+asked+', wg '+JSON.stringify(r.wg)+')',!r.err&&asked===0&&r.wg[0]===0);tick('immPierce');
/* 3. Defensor con Guardian: otro Guardian no puede usarlo */
GS=['blank'];c=mk(ST,'Empire','Republic',CW2,[OB],false);r=run(c,c.S.units[c.X].minis.map((m,i)=>({mini:i,weapon:1})));
chk('Un unit no puede usar Guardian X si el defensor también tiene Guardian X (gev '+r.gev+', err '+r.err+')',!r.err&&r.gev===0);tick('defHasG');
/* 4. Varios Guardians: dos Royal Guards (Guardian 2) con 4 impactos */
GS=['block'];c=mk(RB,'Rebel','Empire',ST,[RG,RG],false);r=run(c,all(c),(pd,k)=>/^guard/.test(k)?'2':undefined);
chk('Dos Guardians (Guardian 2 cada uno) y 4 impactos: ambos actúan (gev '+r.gev+', pools '+JSON.stringify(r.pools)+', err '+r.err+')',!r.err&&r.gev===2);tick('two');
/* 5. Sin impactos que cancelar: Guardian no actúa (ataque sin hits) */
console.log('ORÁCULO 942 (Guardian: Pierce, defensor con Guardian, varios) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.slice(0,20).join('\n'):'SIN VIOLACIONES');
