// ORÁCULO 824 (Herbal Medicine, Backworld Medic, Shriv Suurgav, Clone Commander Fox: efectos con elección opcional)
const R='/home/claude/star-wars-legion/',J=R+'js/';global.window=global;
const D=require(R+'data/data.json'),E=require(J+'state.js'),CF=require(J+'cardfx.js');
const MUT=process.env.MUT==='a';let nchk=0,viol=[];const cnt={};const tick=k=>cnt[k]=(cnt[k]||0)+1;const chk=(m,ok)=>{nchk++;if(MUT&&nchk%(+process.env.MOD||3)===0)ok=!ok;if(!ok)viol.push(m)};
let seed=13572468;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
// Territorio esperado desde la carta de mapa (convención de oráculo 7: jugador 0 en la mitad de y pequeña)
const bTop=name=>{const m=D.maps[name];let sy=0,n=0;m.t.forEach((r,j)=>{for(const c of r)if(c==='B'){sy+=j*3+1.5;n++}});return n?sy/n<m.H/2:true};
const rawCell=(name,x,y,blue)=>{const m=D.maps[name];const flip=(blue===0)!==bTop(name);const X=flip?m.W-x:x,Y=flip?m.H-y:y;const i=Math.min(Math.max(Math.floor(X/3),0),m.t[0].length-1),j=Math.min(Math.max(Math.floor(Y/3),0),m.t.length-1);return m.t[j][i]};
const allied=(name,x,y,p,blue)=>{const c=rawCell(name,x,y,blue);return c!=='.'&&((c==='B')===(p===blue))};
const Army=require(J+'army.js');const F=n=>n[0]+n.slice(1).toLowerCase();
const hostFor=(ui)=>{for(let i=0;i<D.units.length;i++){const u=D.units[i];if(!u||u.old||!u.nmini)continue;const r=Army.validate(D,{format:'standard',limit:2000,faction:null,units:[{id:i,upgrades:[ui]}]});if(!r.errors.some(e=>/no permitida|retirada|ranura|restric/i.test(e)))return i}return -1};
const UPN=n=>D.upgrades.find(x=>x.name===n&&!x.retired).i;const tk=(U,k)=>U.tokens[k]||0;
const wsum=U=>U.minis.reduce((s,m)=>s+(m.dead?0:(m.wounds||0)),0);
const run=(nm,allyIdFn,check,pre)=>{const ui=UPN(nm),id=hostFor(ui);if(id<0){tick('sinhost');chk(nm+': anfitrión legal',false);return}const fac=D.units[id].faction;
 const al=allyIdFn(fac);if(al<0){chk(nm+': aliado objetivo',false);return}
 const S=E.newGame(D,[{faction:F(fac),units:[{id,upgrades:[ui]},{id:al}],hand:[]},{faction:fac==='EMPIRE'?'Rebel':'Empire',units:[{id:fac==='EMPIRE'?47:60}],hand:[]}],3,{});S.format='standard';S.round=2;S.adv=[null,null];
 for(const q in S.units){const u=S.units[q];u.deployed=true;u.activated=false;u.minis.forEach(m=>{m.dead=false;m.ang=Math.PI/2;m.wounds=0})}
 const [uid,a1]=S.players[0].units;const pl=(q,x,y)=>S.units[q].minis.forEach((m,i)=>{m.x=x+i*1.15;m.y=y});pl(uid,20,20);pl(a1,20,24.5);pl(S.players[1].units[0],20,5);
 if(pre)pre(S.units[a1]);S.phase='activation';S.sub='acting';S.turn=0;S.cur={uid,actions:2,done:[],suppressed:false,needRally:false};S.units[uid].order={rank:'Commander',faceup:true};
 const a=E.ucardActions(D,S,uid).find(x=>x.name===nm||x.name.startsWith(nm.split(' ')[0]));if(!a){chk(nm+': acción disponible',false);return}
 tick('fx');let r=E.apply(D,S,{t:'ucard',p:0,uid,name:a.name});if(r.error){chk(nm+': ucard ('+r.error+')',false);return}
 const before=JSON.parse(JSON.stringify(r.state.units[a1]));let g=0;const seq=[];
 while(r.state.pend&&r.state.pend[0]&&g++<6){const pd=r.state.pend[0];seq.push(pd.k+':'+(pd.eff||''));
  const act=pd.k==='units'?{t:'decide',p:pd.p,uids:[a1]}:{t:'decide',p:pd.p,choice:(pd.opts||[]).find(o=>/^(1|skip|no)$/i.test(String(o)))===undefined?pd.opts[0]:pd.opts[0]};r=E.apply(D,r.state,act);if(r.error){seq.push('ERR '+r.error);break}}
 check(nm,before,r.state.units[a1],r.state,uid,seq)};
const trooper=fac=>D.units.findIndex(u=>u.faction===fac&&u.type.trim()==='Trooper'&&u.rank==='Corps'&&u.nmini>=3);
run('Herbal Medicine',()=>D.units.findIndex(u=>/Ewok/.test(u.name)&&u.type.trim()==='Trooper'&&u.nmini>=2),(nm,b,a,st,uid,seq)=>{chk(nm+': quita 1 Herida ('+wsum(b)+'→'+wsum(a)+') seq='+seq.join(','),wsum(a)===wsum(b)-1||(b.minis.filter(m=>m.dead).length-a.minis.filter(m=>m.dead).length)===1);chk(nm+': acción libre',st.cur.actions===2)},u=>{u.minis[0].wounds=1});
run('Backworld Medic',trooper,(nm,b,a,st,uid,seq)=>{const sup=tk(a,'suppression')-tk(b,'suppression');chk(nm+': quita 1 Herida ('+wsum(b)+'→'+wsum(a)+') seq='+seq.join(','),wsum(a)===wsum(b)-1);chk(nm+': Supresión 0..2 por dados defensa ('+sup+')',sup>=0&&sup<=2);chk(nm+': acción libre',st.cur.actions===2)},u=>{u.minis[0].wounds=1});
run('Shriv Suurgav',trooper,(nm,b,a,st,uid,seq)=>{chk(nm+': +1 Dodge ('+tk(b,'dodge')+'→'+tk(a,'dodge')+') seq='+seq.join(','),tk(a,'dodge')-tk(b,'dodge')===1);chk(nm+': Supresión 0..1 ('+(tk(a,'suppression')-tk(b,'suppression'))+')',tk(a,'suppression')-tk(b,'suppression')>=0&&tk(a,'suppression')-tk(b,'suppression')<=1)});
chk('cobertura',(cnt.fx||0)>=2);
console.log('ORÁCULO 824 (efectos con opción):',nchk,'comprobaciones',JSON.stringify(cnt));console.log(viol.length?'VIOLACIONES '+viol.length:'SIN VIOLACIONES');viol.slice(0,25).forEach(v=>console.log(v))
