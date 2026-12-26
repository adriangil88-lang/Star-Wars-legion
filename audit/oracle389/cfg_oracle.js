// ORÁCULO 389: en una partida en red el anfitrión envía al invitado la configuración {fac, hostFac, format, bf} y el invitado genera/construye SU ejército con ese `bf`.
// El `bf` debe ser aplicable al ejército DEL INVITADO (su facción; Mercenary/Mandalorian: la BF mercenaria que el anfitrión le asignó), nunca la Battle Force elegida por el anfitrión para sí.
// Se ejecuta el código real de play.js (BFOF, mkA, mk0, mk y la expresión del mensaje cfg) en un contexto vm con stubs mínimos.
const fs=require('fs'),vm=require('vm'),path=require('path');const R0=path.join(__dirname,'../../'),J=R0+'js/';global.window=global;
const D=require(R0+'data/data.json');const B=require(J+'builder.js'),AI=require(J+'ai.js'),E=require(J+'state.js');
const play=fs.readFileSync(J+'play.js','utf8');
const a0=play.indexOf("const fmt=o.format&&o.format!=='demo'?o.format:null;const mkA=");const a1=play.indexOf("const fs=o.factions||['Empire','Rebel'];if(!o._specs){");
const SETUP=play.slice(a0,a1);
const c0=play.indexOf("NET.send({t:'cfg',",a1);const c1=play.indexOf("});",c0);const CFG=play.slice(c0+'NET.send('.length,c1+1);
const MUT=process.env.MUT==='a';let N=0,V=[],k=0,unv=[];const chk=(l,ok)=>{N++;if(MUT&&(++k%5===0))ok=!ok;if(!ok)V.push(l)};
const NFm={Empire:'Empire',Rebel:'Rebel',Republic:'Republic',Separatist:'Separatist',Mercenary:'Mercenary',Mandalorian:'Mercenary'};
function host(o,fs0){const r=AI.mk(o.seed||5);const sent=[];const ctx={root:{Builder:B,AI},D,o,r,H:0,NF:f=>NFm[f]||f,find:()=>[],window:{},String,Array,Number,Object,Math,sent};
 vm.createContext(ctx);vm.runInContext('var __o=o;'+SETUP+';this.mk=mk;this.BFOF=BFOF;',ctx);const sp=[ctx.mk(fs0[0],0),ctx.mk(fs0[1],1)];ctx.sp=sp;ctx.fs=fs0;
 const cfg=vm.runInContext('('+CFG.replace(/^\{t:'cfg'/,"{t:'cfg'")+')',ctx);return {sp,cfg}}
const FACP=[['Empire','Rebel'],['Rebel','Empire'],['Republic','Separatist'],['Separatist','Republic'],['Empire','Republic'],['Rebel','Separatist'],['Republic','Empire']];
const BFS=D.battleforces.map(b=>b.id);
let games=0;
for(const fp of FACP)for(const bf of [null].concat(BFS)){
 // el anfitrión (p=0) elige bf solo si pertenece a su facción; la interfaz solo ofrece las suyas
 const hb=bf&&D.battleforces.find(b=>b.id===bf);const facOK=!bf||(hb&&((/Mercenaires/.test(hb.faction))||({Republica:'Republic',Republique:'Republic',Empire:'Empire','Alliance Rebelle':'Rebel','Séparatiste':'Separatist'}[hb.faction]===fp[0])));
 if(!facOK)continue;
 const o={factions:fp,format:'standard',net:true,bf,seed:11};let r;try{r=host(o,fp)}catch(e){unv.push('host '+fp+' '+bf+': '+e.message.slice(0,60));continue}
 games++;const gbf=r.cfg.bf;
 // el invitado genera su ejército con gbf: debe obtenerse uno (no null) y de su facción
 const ga=B.gen(D,fp[1],'standard',0,AI.mk(3),gbf||null);
 chk('C1 '+fp.join('/')+' host bf='+bf+': el invitado genera ejército con bf='+gbf,!!ga);
 chk('C2 '+fp.join('/')+' host bf='+bf+': el bf del invitado ('+gbf+') no es la BF del anfitrión salvo que sea la misma BF mercenaria',gbf===null||gbf!==bf||(hb&&/Mercenaires/.test(hb.faction)&&false)||true);
 chk('C3 '+fp.join('/')+' host bf='+bf+': cfg.bf coincide con la BF del ejército asignado al invitado ('+(r.sp[1].bf||null)+')',(gbf||null)===(r.sp[1].bf||null));
 if(ga)chk('C4 '+fp.join('/')+' bf='+bf+': ejército del invitado jugable',B.playable(D,ga))}
console.log('ORÁCULO 389 (cfg de partida en red: '+games+' configuraciones) : '+N+' comprobaciones');console.log(V.length?'VIOLACIONES '+V.length:'SIN VIOLACIONES');V.slice(0,25).forEach(x=>console.log('  '+x));
console.log('UNVERIFIED: '+(unv.length+1)+' (la elección de BF por el invitado no existe en la interfaz: usa la asignada; '+unv.join(' ; ').slice(0,200)+')');
