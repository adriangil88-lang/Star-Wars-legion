// ORÁCULO 693: Gunslinger ganado por Twin Missile Pods / Twin Blaster Cannons (ISP) al reducir el arma a la mitad (FAQ Gunslinger: defensor adicional con 1 arma a distancia ya aportada; 1 vez por ataque). Ataque real vía E.apply con extra:[{gun:true}].
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),At=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const UP=n=>D.upgrades.findIndex(u=>u.name===n);
function setup(up,use){const S=E.newGame(D,[{faction:'Empire',units:[{id:148,upgrades:[UP(up)]}],hand:[]},{faction:'Rebel',units:[{id:47},{id:47}],hand:[]}],4);
 for(const k of Object.keys(S.units))S.units[k].deployed=true;const a=S.players[0].units[0],t1=S.players[1].units[0],t2=S.players[1].units[1];
 S.units[a].minis.forEach(m=>{m.x=30;m.y=30;m.ang=0});S.units[t1].minis.forEach((m,i)=>{m.x=42;m.y=30+i*1.5;m.ang=0});S.units[t2].minis.forEach((m,i)=>{m.x=44;m.y=36+i*1.5;m.ang=0});
 S.round=1;S.phase='activation';S.turn=0;S.lastPass=[false,false];S.sub='choose';S.units[a].order={rank:D.units[148].rank,faceup:true};
 let r=E.apply(D,S,{t:'activate',p:0,uid:a});if(r.error)return{err:r.error};let st=r.state,g=0;
 while(st.pend&&st.pend[0]&&g++<8){const pd=st.pend[0];r=E.apply(D,st,{t:'decide',p:0,choice:pd.data&&pd.data.kind==='halve'?(use?'use':'skip'):pd.opts[0]});if(r.error)return{err:r.error};st=r.state}
 return{S:st,a,t1,t2}}
function widx(S,a,up){const W=At.weaponsOf(D,S.units[a]);return W.findIndex(w=>w.upName===up)}
function attack(o,extraGun,two){const {S,a,t1,t2}=o;const w=widx(S,a,o.up);if(w<0)return{err:'sin arma'};const po=At.poolOptions(D,S,a,t1);const e=po.eligible.find(e=>e.weapons.includes(w));if(!e)return{err:'arma no elegible'};
 const c1={mini:e.mini,weapon:w};const act={t:'attack',p:0,uid:a,target:t1,choices:[c1],extra:[{target:t2,gun:true,choices:two?[c1,c1]:[c1]}]};
 const r=E.apply(D,S,act);return r.error?{err:r.error}:{ev:r.events||r.state.log||[],ok:true,state:r.state}}
for(const up of ['Twin Missile Pods','Twin Blaster Cannons (ISP)']){
 {tick('Q');const o=setup(up,false);if(o.err){chk(up+' setup '+o.err,false)}else{o.up=up;const r=attack(o);chk(up+' SIN reducir: no tiene Gunslinger → rechaza defensor adicional: '+JSON.stringify(r.err||'aceptado'),!!r.err&&/Gunslinger/.test(r.err))}}
 {tick('Q');const o=setup(up,true);if(o.err){chk(up+' setup2 '+o.err,false)}else{o.up=up;const u=o.S.units[o.a];chk(up+' reducida: kwAdd Gunslinger',(u.kwAdd||[]).includes('Gunslinger'));tick('Q');const r=attack(o);chk(up+' reducida: defensor adicional con 1 arma aceptado: '+JSON.stringify(r.err||'ok'),!r.err&&r.ok)}}
 {tick('Q');const o=setup(up,true);if(!o.err){o.up=up;const r=attack(o,true,true);chk(up+' reserva Gunslinger con 2 armas rechazada: '+JSON.stringify(r.err||'aceptado'),!!r.err&&/1 arma|Gunslinger/.test(r.err))}else chk('setup3 '+o.err,false)}}
chk('cobertura '+JSON.stringify(cnt),cnt.Q===8);
console.log('ORÁCULO 693 (Gunslinger de armas Twin): '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,10).forEach(x=>console.log('  '+x.slice(0,420)));
console.log('UNVERIFIED: Gunslinger del Twin Blaster usa el arma reducida en ambos ataques; Force Enhanced Defense.');
