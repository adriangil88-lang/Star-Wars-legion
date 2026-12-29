// ORÁCULO 870 (FAQ Cumbersome: «degrada cada dado de ataque del arma si la unidad ha hecho CUALQUIER Movimiento durante la misma Activación»)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),AT=require(J+'attack.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
const nm=n=>D.units.findIndex(u=>u.name===n&&!u.dup_of);
const FAC={EMPIRE:'Empire',REBEL:'Rebel',REPUBLIC:'Republic',SEPARATIST:'Separatist'};
const rollCols=(name,mode)=>{const id=nm(name);const S=E.newGame(D,[{faction:FAC[String(D.units[id].faction).toUpperCase()],units:[{id}],hand:[]},{faction:'Rebel',units:[{id:nm('Rebel Troopers')}],hand:[]}],3,{});
 for(const k in S.units)S.units[k].deployed=true;const X=S.players[0].units[0],Z=S.players[1].units[0];
 S.units[X].minis.forEach((m,i)=>{m.x=30;m.y=20+i*1.2;m.dead=false;m.ang=Math.PI/2});S.units[Z].minis.forEach((m,i)=>{m.x=30;m.y=32+i*1.2;m.dead=false});
 S.phase='activation';S.sub='acting';S.turn=0;S.units[X].order={rank:'Corps',faceup:true};S.cur={uid:X,actions:2,done:[],suppressed:false,needRally:false};
 if(mode==='std'){const u=S.units[X];const r=E.apply(D,S,{t:'move',p:0,uid:X,speed:D.units[id].speed,pos:u.minis.map(m=>({x:m.x,y:m.y+0.6,ang:m.ang}))});if(r.error)return 'ERR '+r.error;Object.assign(S,r.state)}
 if(mode==='free')S.cur.nMoves=1;
 const ch=AT.autoChoices(D,S,X,Z,true);const r=E.apply(D,S,{t:'attack',p:0,uid:X,target:Z,choices:ch});if(r.error)return 'ERR '+r.error;return (r.events.find(e=>e.t==='roll')||{col:[]}).col};
const cu='Mark II Medium Blaster Trooper';
const a=rollCols(cu,'none'),b=rollCols(cu,'std'),c=rollCols(cu,'free');
chk('sin mover: dados negros ('+a+')',Array.isArray(a)&&a.length>0&&a.every(x=>x==='black'));tick('none');
chk('tras un Movimiento estándar: dados degradados a blancos ('+b+')',Array.isArray(b)&&b.length>0&&b.every(x=>x==='white'));tick('std');
chk('tras un Movimiento libre/obligatorio (nMoves): degradados ('+c+')',Array.isArray(c)&&c.length>0&&c.every(x=>x==='white'));tick('free');
const n1=rollCols('Stormtroopers','none'),n2=rollCols('Stormtroopers','free');
chk('control sin Cumbersome: mover no cambia los colores ('+n1+' / '+n2+')',JSON.stringify(n1)===JSON.stringify(n2));tick('ctl');
console.log('ORÁCULO 870 (Cumbersome) : '+nchk+' comprobaciones '+JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length+'\n'+viol.join('\n'):'SIN VIOLACIONES');
