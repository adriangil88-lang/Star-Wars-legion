// Reglas propias de «Operaciones Especiales» v1.1 (funciones puras; se enganchan al motor por fases).
(function(root){
const R={};
// Acciones: no se puede repetir la misma acción (incluido mover). Dash = move de velocidad 1, sin trepar.
R.actionKey=a=>a==='dash'?'dash':a;
R.canAct=(done,act)=>!done.includes(R.actionKey(act));
R.dash={speed:1,climb:false};
// Supresión: sin perder acciones; al atacar se quita 1 dado (rojo→negro→blanco) si está suprimida (fichas ≥ valor de Valor).
R.suppressed=(sup,courage)=>typeof courage==='number'&&sup>=courage;
R.suppDice=(colors,isSupp)=>{const c=colors.slice();if(!isSupp)return c;for(const k of['red','black','white']){const i=c.indexOf(k);if(i>=0){c.splice(i,1);break}}return c};
R.endPhaseKeepsSupp=true;
// Pánico: al superar fichas el Valor → 1 dado negro por ficha excedente (Crit/Hit = 1 herida); luego quedan fichas = Valor.
R.panic=(sup,courage,rollBlack)=>{if(typeof courage!=='number'||sup<=courage)return{panic:false,wounds:0,sup};let w=0;for(let i=0;i<sup-courage;i++){const f=rollBlack();if(f==='crit'||f==='hit')w++}return{panic:true,wounds:w,sup:courage}};
R.droidCanBeSuppressed=false; // Droid Trooper no se suprimen (sí ganan fichas y entran en pánico)
// Cobertura: el defensor convierte Surge de defensa en Block (ligera 1, pesada 2); no cancela resultados.
R.coverConvert=(faces,cover)=>{const n=cover==='heavy'?2:cover==='light'?1:0;let k=n;return faces.map(f=>(f==='surge'&&k-->0)?'block':f)};
R.noDifficultTerrain=true;
// Selección de color: 3 dados rojos; más Crit, luego Surge, luego Hit; si empatan se repite.
R.pickRed=(r0,r1)=>{const s=r=>[r.filter(x=>x==='crit').length,r.filter(x=>x==='surge').length,r.filter(x=>x==='hit').length];const a=s(r0),b=s(r1);for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]?0:1}return null};
// Covert Deploy: ficha de orden boca abajo; en cualquier End Step se revela y se despliega una unidad del rango correspondiente a 10".
R.covert={range:10};
// Pesos de keywords de arma redefinidos
R.critical=(faces,x)=>{let k=x;return faces.map(f=>(f==='surge'&&k-->0)?'crit':f)};
R.impact=(faces,x,armor)=>{if(!armor)return faces.slice();let k=x;return faces.map(f=>(f==='hit'&&k-->0)?'crit':f)};
R.pierce=(blocks,x)=>Math.max(0,blocks-x);
R.board={w:36,h:36,rounds:4,rangeInch:6};
if(typeof module!=='undefined')module.exports=R;else root.SpecOps=R;
})(typeof self!=='undefined'?self:this);
