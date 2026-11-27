// Prueba de las 1400 combinaciones (Principal+Mapa x Secundario x Ventaja). Uso: node combos.test.js [parte] [partes]
const fs=require('fs'),D=require('../data/data.json'),E=require('./state.js'),AI=require('./ai.js'),assert=require('assert');
const norm=s=>s.toUpperCase().replace(/[^A-Z]/g,'');
const rows=fs.readFileSync(__dirname+'/../data/combos.csv','utf8').replace(/^﻿/,'').split(/\r?\n/).slice(1).filter(Boolean).map(l=>{const c=l.split(';');return {id:+c[0],pri:c[1],map:c[2],sec:c[3],adv:c[4],fac:c[5]}});
const MN=D.maps?Object.keys(D.maps):[];
const find=(fac,rank)=>D.units.filter(u=>(u.faction||'').toUpperCase()===fac&&u.rank===rank&&u.img&&!u.dup_of&&!/Vehicle/.test(u.type||'')&&(u.nmini||1)>=1);
function army(fac,r){const cmd=find(fac,'Commander').filter(u=>/Trooper|Operative|Commander/.test(u.type)||true);const corps=find(fac,'Corps');
 const c=cmd[Math.floor(r()*cmd.length)];const u=[c,corps[0],corps[Math.min(1,corps.length-1)],corps[Math.floor(r()*corps.length)]];
 return {faction:fac,units:u.map(x=>({id:D.units.indexOf(x)})),hand:AI.buildHand(D,fac,r)}}
const FACN={Generica:['EMPIRE','REBEL'],EMPIRE:['EMPIRE','REBEL'],REBEL:['EMPIRE','REBEL'],GAR:['REPUBLIC','SEPARATIST'],CIS:['REPUBLIC','SEPARATIST']};
function run(row){const r=AI.mk(row.id*13+1);const [fa,fb]=FACN[row.fac];
 const sp=[army(fa,r),army(fb,r)];const mine=row.fac==='Generica'?0:(row.fac==='EMPIRE'||row.fac==='GAR'?0:(row.fac==='REBEL'?1:1)); // la ventaja del CSV es de la facción indicada
 const mission=Object.keys(D.maps).length?row.pri.toUpperCase():row.pri.toUpperCase();
 const adv=[null,null];adv[mine]=row.adv;
 const S0=E.newGame(D,sp,row.id,{mission:norm(row.pri)&&String(row.pri).toUpperCase(),secondary:String(row.sec).toUpperCase(),advantage:adv});
 let S=S0,n=0;while(S.phase!=='over'&&n++<9000){let a=null;for(const p of[S.turn===null?0:S.turn,1-(S.turn===null?0:S.turn)]){a=AI.choose(D,S,p,'easy',r);if(a)break}
  if(!a)return {ok:false,why:'atascado '+S.phase+'/'+S.sub+' pend='+JSON.stringify(S.pend||[]).slice(0,160)};
  const res=E.apply(D,S,a);if(res.error)return {ok:false,why:'ERR '+res.error+' '+JSON.stringify(a).slice(0,120)};S=res.state}
 if(S.phase!=='over')return {ok:false,why:'no termina'};
 const okMap=norm(S.mission.name)===norm(row.pri),okSec=norm(S.sec.name)===norm(row.sec),okAdv=S.adv[mine]&&norm(S.adv[mine].name)===norm(row.adv);
 if(!okMap||!okSec||!okAdv)return {ok:false,why:'combinación mal aplicada '+S.mission.name+'/'+S.sec.name+'/'+(S.adv[mine]&&S.adv[mine].name)};
 return {ok:true,vp:S.vp.join('-')}}
const part=+process.argv[2]||0,parts=+process.argv[3]||1,lim=+process.argv[4]||rows.length;let bad=0,tot=0;const t0=Date.now();
for(const row of rows.slice(0,lim)){if(row.id%parts!==part)continue;tot++;let R;try{R=run(row)}catch(e){R={ok:false,why:'EXC '+e.message+(process.env.ST?e.stack:'')}}
 if(!R.ok){bad++;console.log('FALLA',row.id,row.pri,row.sec,row.adv,R.why)}}
console.log('parte',part,'/',parts,'probadas',tot,'fallos',bad,'seg',Math.round((Date.now()-t0)/1000));
if(bad)process.exitCode=1;
