// Limpia restos de OCR en data/data.json (cartas de mando): texto, req y alcance de armas. Texto verificado contra la imagen de cada carta.
const fs=require('fs');const P='../../data/data.json';const D=JSON.parse(fs.readFileSync(P,'utf8'));
const rep=(c,f,a,b)=>{if(c[f]&&c[f].includes(a))c[f]=c[f].split(a).join(b)};
const by=n=>D.commands.find(c=>c.name===n&&!c.retired);
for(const c of D.commands){for(const f of['txt','txt_es']){if(c[f])c[f]=c[f].replace(/ _ /g,' ').replace(/^_ /,'').replace(/_BoMBARDMENT/,'BOMBARDMENT')}}
let c=by('The Empire Does Not Tolerate Failure');rep(c,'txt','Special Forces?/Corps? units','Special Forces or Corps units');rep(c,'txt_es','Special Forces?/Corps?','Special Forces o Corps');
c=by('Come and Prove It');rep(c,'txt','roll | extra','roll 1 extra');
c=by('Unexpected, but not Unwelcome');rep(c,'txt','a ~Aw or & unit','a Special Forces or Corps unit');rep(c,'txt_es','ataque a una unidad que','ataque a una unidad de Special Forces o Corps que');
c=by('The Phantom Menace');rep(c,'txt','and | enemy','and enemy');
c=by('A Simple Man');rep(c,'txt','by | toa maximum','by 1 to a maximum');
c=by('Z-6 Jetpack Rocket');rep(c,'txt',"‘Z-6 Jerpack Rocket | 3-4 BLAST. IMPACT 2",'Z-6 Jetpack Rocket, Range 3-4. BLAST. IMPACT 2');
c=by('Impromptu Immolation');rep(c,'txt',"‘IMPROMPTU IMMOLATION | 34-1 BLAST. SPRAY. SUPPRESSIVE",'IMPROMPTU IMMOLATION, Melee-1. BLAST. SPRAY. SUPPRESSIVE');rep(c,'txt_es','alcance 1-2','alcance Melee-1');
c=by('Coordinated Bombardment');rep(c,'txt','$4-8 IMMUNE','Range 4-∞. IMMUNE');rep(c,'txt','BOMBARDMENT Range','BOMBARDMENT, Range');rep(c,'txt_es','alcance 4-8','alcance 4-∞');
c=by('Return of the Jedi');rep(c,'txt','remove | Suppression','remove 1 Suppression');
c=by('Bring It Down!');rep(c,'txt','his > actions','his Card actions');rep(c,'txt','SuPPRESSIVE','SUPPRESSIVE');
c=by('The Sith Will Rule');rep(c,'txt','facedown & Order','facedown Operative Order');

c=by('Maximum Firepower');rep(c,'txt',"AT-AT Cannons 'e4-8",'AT-AT Cannons, Range 4-∞.');rep(c,'txt_es',"AT-AT Cannons 'e4-8",'AT-AT Cannons, alcance 4-∞.');
c=by('Concussive Blast');rep(c,'txt','GRENADE LAUNCHER #1-2','GRENADE LAUNCHER, Range 1-2.');rep(c,'txt_es','GRENADE LAUNCHER #1-2','GRENADE LAUNCHER, alcance 1-2.');
c=by('Blast Off!');rep(c,'txt','and > Jump 1','and [Card Action] Jump 1');rep(c,'txt_es','[acción] Jump 1','[Card Action] Jump 1');
c=by('Smoke Screen');rep(c,'txt','a 3) SmoKe 1 free action','a [Free Card Action] SMOKE 1 free action');
c=by('Size Matters Not');rep(c,'txt','#»Jump 1','[Card Action] Jump 1');rep(c,'txt','any of his 4 or }D up to 2 times','any of his [Card Action] or [Free Card Action] up to 2 times');rep(c,'txt_es','[acción] Jump 1','[Card Action] Jump 1');rep(c,'txt_es','cualquiera de sus acciones de carta hasta 2 veces','cualquiera de sus [Card Action] o [Free Card Action] hasta 2 veces');
c=by('Combined Arms');rep(c,'txt','his }} actions','his Card actions');
for(const nm of['Whipcord Launcher','Symbol of Rebellion']){c=by(nm);rep(c,'txt','free action. > ','free action. [Free Card Action] ');rep(c,'txt_es','acción gratuita. > ','acción gratuita. [Free Card Action] ')}
c=by('Yes, My Master');rep(c,'txt','« PERMANENT','• PERMANENT');
// req: nombres de unidad mal leídos por OCR
const names=[...new Set(D.units.map(u=>u.name))];const nz=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
const lcs=(A,B)=>{const dp=Array(B.length+1).fill(0);for(let i=1;i<=A.length;i++){let p=0;for(let j=1;j<=B.length;j++){const t=dp[j];dp[j]=A[i-1]===B[j-1]?p+1:Math.max(dp[j],dp[j-1]);p=t}}return dp[B.length]*2/(A.length+B.length)};
const MAN={'AGeEntT Katius':'Agent Kallus','Maut., A RIVAL':'Maul, A Rival','K-2S0':'K-2SO','KALANI OR KRAKEN':'KALANI OR KRAKEN'};
let n=0;for(const c of D.commands){if(!c.req||c.retired)continue;if(MAN[c.req]){if(c.req!==MAN[c.req]){c.req=MAN[c.req];n++}continue}
 const parts=c.req.split(/(,| & )/);const t0=parts[0];const ex=names.find(x=>nz(x)===nz(t0));if(ex){if(/[a-z][A-Z]|[A-Z][a-z][A-Z]/.test(t0)){parts[0]=ex;c.req=parts.join('');n++}continue}
 let b=null,bs=0;for(const x of names){const s=lcs(nz(t0),nz(x));if(s>bs){bs=s;b=x}}
 if(bs>=0.8&&/[a-z][A-Z]|[A-Z][a-z][A-Z]|Morr|Masor|Bap|Bos|Lanbo|Os[i1]|SuN|Copy|Ge/.test(t0)){parts[0]=b;c.req=parts.join('');n++}}
console.log('req corregidos',n);
fs.writeFileSync(P,JSON.stringify(D,null,1));
