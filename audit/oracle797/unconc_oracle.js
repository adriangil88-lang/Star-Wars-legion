// ORÁCULO 775 (Scrambled Orders: Comms Scrambler, acción Destroy y órdenes bloqueadas)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
// FAQ «Unconcerned»: «miniatures in the unit cannot be Repaired or Restored». Repair X (FAQ): «Remove a total of up to X Wound, Ion and/or Vehicle Damage tokens from the chosen unit or Restore up to X miniatures».
const AT=require(J+'attack.js'),GEO=require(J+'geometry.js');
for(let it=0;it<300;it++){const unc=it%2===0;const tgtDef=unc?76:182;
 const S=E.newGame(D,[{faction:'Empire',units:[{id:60,upgrades:[]},{id:unc?76:60,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});S.format='standard';S.round=2;S.rng=Math.floor(rnd()*4294967296);
 // el objetivo de control (no Unconcerned) es un Droid Trooper B1 aliado: se usa la facción Separatista
 const S2=unc?S:E.newGame(D,[{faction:'Separatist',units:[{id:170,upgrades:[]},{id:182,upgrades:[]}],hand:[]},{faction:'Empire',units:[{id:60,upgrades:[]}],hand:[]}],3,{});
 const SS=S2;SS.format='standard';SS.round=2;SS.rng=Math.floor(rnd()*4294967296);
 const [rid,tid]=SS.players[0].units;for(const k in SS.units){const u=SS.units[k];u.deployed=true;u.minis.forEach((m,i)=>{m.dead=false;m.x=20+i;m.y=18})}
 const T=SS.units[tid];const nm=T.minis.length;const dead=Math.floor(rnd()*2);const wnd=Math.floor(rnd()*2)+1;if(nm>1&&dead)T.minis[nm-1].dead=true;T.minis[0].wounds=wnd;T.tokens.ion=Math.floor(rnd()*2);
 const w0=AT.woundsOn(T),deadN=T.minis.filter(m=>m.dead).length;SS.phase='activation';SS.sub='choose';SS.turn=0;const ev=[];
 CF.effects.capTgt(D,SS,{rnd},{p:0,data:{kind:'Repair',x:2,name:'Repair 2: Capacity 1',src:rid}},{uids:[tid]},ev);tick(unc?'unc':'ctl');
 let st=SS,g=0;while(st.pend&&st.pend.length&&g++<6){const t=st.pend[0];const r=E.apply(D,st,{t:'decide',p:t.p,choice:(t.opts||[])[0]});if(r.error)break;st=r.state}
 const T2=st.units[tid];
 if(unc){chk('it'+it+' Unconcerned: no se Repara ni se Restaura (w '+w0+'→'+AT.woundsOn(T2)+', muertos '+deadN+'→'+T2.minis.filter(m=>m.dead).length+')',AT.woundsOn(T2)===w0&&T2.minis.filter(m=>m.dead).length===deadN&&(T2.tokens.ion||0)===(T.tokens.ion||0))}
 else{chk('it'+it+' control sin Unconcerned: sí se repara (w '+w0+'→'+AT.woundsOn(T2)+')',AT.woundsOn(T2)<w0||(T2.tokens.ion||0)<(S2===SS?0:99)||T2.minis.filter(m=>m.dead).length<deadN)}}
for(const k of ['unc','ctl'])chk('cobertura '+k,(cnt[k]||0)>50);
console.log('ORÁCULO 797 (Unconcerned: no Repair/Restore):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,8).forEach(v=>console.log(v))
