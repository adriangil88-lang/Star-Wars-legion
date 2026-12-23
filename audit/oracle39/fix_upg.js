// Limpia marcadores internos/dudosos del texto de mejoras (data.json.upgrades). Texto verificado contra la imagen de la carta.
const fs=require('fs');const P='../../data/data.json';const D=JSON.parse(fs.readFileSync(P,'utf8'));
const rep=(c,f,a,b)=>{if(c&&c[f]&&c[f].includes(a))c[f]=c[f].split(a).join(b)};
const by=n=>D.upgrades.find(u=>u.name===n&&!u.retired);
rep(by('The Armorer'),'txt','[Mandalorian Clan Kryze?/Armorer icon] Only.','[Armorer icon] Only.');
let c=by('Imperial Probe Droid');rep(c,'txt','[Droid Trooper? icon] Only: Corps, Special Forces, or Support Only.','[Empire icon] Only. Corps, Special Forces, or Support Only.');rep(c,'txt_es','Solo [icono de Droid Trooper?]: Corps, Special Forces o Support.','Solo [icono del Imperio]. Solo Corps, Special Forces o Support.');
c=by('Fragmentation Grenades');rep(c,'txt','"Surge: crit -> ... [surge icon : crit icon]"','"Surge: crit" [surge icon : crit icon]');
c=by('Weequay Pirate Squad');rep(c,'txt'," (sic: 'within [1] ... instead of within [1/2]')",'');
c=by('Smoke Grenades');rep(c,'txt_es','hace una acción gratuita de Smoke 1.','hace una [acción gratuita] Smoke 1.');
for(const u of D.upgrades)if(u.txt)u.txt=u.txt.replace(/; index says \d+\]/,']');
fs.writeFileSync(P,JSON.stringify(D,null,1));
