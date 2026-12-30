/* Oráculo 1073: Independent: X (rulebook p.54: al inicio de la Fase de Activación, si la unidad no tiene ficha de Orden, puede ganar X fichas listadas o hacer la acción listada como acción gratuita). Para CADA unidad con Independent. */
const R='/home/claude/star-wars-legion',J=R+'/js';const D=require(R+'/data/data.json');
const E=require(J+'/testprio.js')(require(J+'/state.js'));const St=require(J+'/state.js');
let n=0,bad=0;const MOD=+process.env.MOD||2;let k=0;
function chk(m,ok){n++;if(process.env.MUT==='a'){k++;if(k%MOD===0)ok=!ok}if(!ok){bad++;console.log('  FALLO',m)}}
const tr=D.units.findIndex(u=>u.name==='Stormtroopers'&&!u.dup_of);const LIM=new Set();
function setup(i,fac,withOrder,deployed){const S=E.newGame(D,[{faction:fac,units:[{id:i,upgrades:[]}],hand:[]},{faction:'EMPIRE',units:[{id:tr,upgrades:[]}],hand:[]}],7,{});
 const id=Object.keys(S.units).find(x=>S.units[x].def===i&&S.units[x].owner===0);const u=S.units[id];
 u.deployed=!!deployed;u.minis.forEach((m,j)=>{m.x=20+j*1.5;m.y=20;m.ang=0;m.dead=false});u.order=withOrder?{rank:'Corps',faceup:true}:null;S.pend=[];return{S,u,id}}
const T=u=>Object.assign({aim:0,dodge:0,surge:0,standby:0},u.tokens||{});
D.units.forEach((d,i)=>{if(d.dup_of)return;const ind=(d.kw||[]).find(x=>/^Independent: /.test(x));if(!ind)return;const txt=ind.replace(/^Independent: /,'');const fac=d.faction;
 const nm=`${d.name} (${fac}) «${txt}»`;
 if(/X$/.test(txt)){LIM.add(nm);return}
 /* con Orden o sin desplegar: no pasa nada */
 for(const [wo,dep,lbl] of [[true,true,'con Orden'],[false,false,'sin desplegar']]){const c=setup(i,fac,wo,dep);const t0=T(c.u);St.independentStart(D,c.S,[]);const t1=T(c.u);
  chk(`${nm} ${lbl}: no debe actuar`,JSON.stringify(t0)===JSON.stringify(t1)&&c.S.pend.length===0)}
 const c=setup(i,fac,false,true);const t0=T(c.u);const ev=[];St.independentStart(D,c.S,ev);const t1=T(c.u);const dl=x=>t1[x]-t0[x];
 const opts=txt.split(' or ');
 if(opts.length>1){const q=c.S.pend.find(p=>p.eff==='indep');chk(`${nm}: elección con las opciones ${opts}`,!!q&&JSON.stringify(q.opts)===JSON.stringify(opts)&&['aim','dodge','surge','standby'].every(x=>dl(x)===0));
  if(q)for(const o of opts){const c2=setup(i,fac,false,true);const a0=T(c2.u);St.independentStart(D,c2.S,[]);const p2=c2.S.pend.find(p=>p.eff==='indep');
   const m=/^(Aim|Dodge|Surge|Standby) (\d+)$/.exec(o);const CF=require(J+'/cardfx.js');
   CF.resolve?0:0;
   try{const r=E.apply(D,c2.S,{t:'decide',p:0,choice:o});const a1=T(r.state.units[c2.id]);chk(`${nm}: elegir «${o}» da ${m[2]} ${m[1]}`,m&&a1[m[1].toLowerCase()]-a0[m[1].toLowerCase()]===+m[2])}catch(e){chk(`${nm}: elegir «${o}» (${e.message})`,false)}}
  return}
 const parts=txt.split(' and ');let ok=true;const exp={aim:0,dodge:0,surge:0,standby:0};let mv=false,rec=false;
 for(const p of parts){const m=/^(Aim|Dodge|Surge|Standby) (\d+)$/.exec(p);if(m)exp[m[1].toLowerCase()]+=+m[2];else if(p==='Move')mv=true;else if(p==='Recover')rec=true;else{LIM.add(nm);return}}
 for(const x of ['aim','dodge','surge','standby'])chk(`${nm}: ${x} +${exp[x]} (motor +${dl(x)})`,dl(x)===exp[x]);
 chk(`${nm}: Move gratuito ${mv?'ofrecido':'no ofrecido'}`,c.S.pend.some(p=>p.k==='place')===mv);
 if(rec){const c3=setup(i,fac,false,true);c3.u.tokens.suppression=2;St.independentStart(D,c3.S,[]);const lowered=(c3.u.tokens.suppression||0)<2||c3.S.pend.length>0;chk(`${nm}: Recover gratuito actúa sobre 2 Supresión`,lowered)}
});
console.log(`ORÁCULO 1073 (Independent por unidad): ${n} comprobaciones`);console.log(bad?`VIOLACIONES ${bad}`:'SIN VIOLACIONES');
if(LIM.size)console.log('LÍMITE Independent sin verificar (X sin definición en fuentes):',[...LIM].join(' | '));
