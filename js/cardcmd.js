// Efectos de texto de las cartas de mando. Cada carta se describe con cláusulas; solo las cartas presentes en SPEC
// (texto completo cubierto) tienen el efecto automatizado. Elecciones del jugador -> cola S.pend (CardFx).
(function(root){
const req=n=>(typeof require!=='undefined')?require(n):null;
const CardFx=req('./cardfx.js')||root.CardFx, Attack=req('./attack.js')||root.Attack;
const Geo=req('./geometry.js')||root.Geo;
// unidades (propias u=1 / enemigas u=0) con alguna mini a distancia <= d pulgadas del líder de uid
function near(D,S,uid,d,own,pred){const u=S.units[uid];const li=u.minis.findIndex(m=>!m.dead);if(li<0||!u.deployed)return [];const lms=u.minis.map((m,i)=>m.dead?null:Attack.miniShape(D,u,i).shape).filter(Boolean); /* p.12: una unidad está «within» si CUALQUIER miniatura lo está (medido desde cualquier miniatura del origen, no solo el líder) */
 return Object.keys(S.units).filter(id=>{const V=S.units[id];return id!==uid&&(V.owner===u.owner)===!!own&&!V.defeated&&V.deployed&&(!pred||pred(D,V))&&V.minis.some((m,i)=>!m.dead&&lms.some(lm=>Geo.gap(lm,Attack.miniShape(D,V,i).shape)<=d+0.001))})}
/* nearSelf: como near() pero INCLUYE a la propia unidad (p.12: un objeto siempre está dentro de cualquier Range de sí mismo) — para textos «an allied unit within Range N of X» SIN «other/another» */
function nearSelf(D,S,uid,d,own,pred){const r=near(D,S,uid,d,own,pred),u=S.units[uid];if(own&&u&&!u.defeated&&u.deployed&&u.minis.some(m=>!m.dead)&&(!pred||pred(D,u)))r.unshift(uid);return r}
const key=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const typeOf=(D,u)=>(D.units[u.def].type||'').trim();
const FILT={geoWarrior:(D,u)=>key(D.units[u.def].name)===key('Geonosian Warriors'),smalltrooper:(D,u)=>/Trooper$/.test(typeOf(D,u))&&D.units[u.def].size==='small',trooper:(D,u)=>/Trooper$/.test(typeOf(D,u)),vehicle:(D,u)=>/Vehicle$/.test(typeOf(D,u)),
 supportHeavy:(D,u)=>['Support','Heavy'].includes(u.rank||D.units[u.def].rank),wookiee:(D,u)=>/Wookiee Trooper/.test(typeOf(D,u))};
FILT.ewokTrapper=(D,u)=>/Trooper$/.test(typeOf(D,u))&&/^Ewok /.test(D.units[u.def].name)&&u.minis.some(m=>!m.dead&&m.up!=null&&D.upgrades[m.up]&&D.upgrades[m.up].name==='Ewok Trapper');FILT.jump=(D,u)=>Attack.ukw(D,u).some(k=>/^Jump \d/i.test(k));FILT.speederSfCorps=(D,u)=>['Special Forces','Corps'].includes(rankU(D,u))&&Attack.ukw(D,u).some(k=>/^Speeder \d/i.test(k));FILT.supportHeavyVeh=(D,u)=>/Vehicle$/.test(typeOf(D,u))&&['Support','Heavy'].includes(rankU(D,u));FILT.sf=(D,u)=>rankU(D,u)==='Special Forces';FILT.pirate=(D,u)=>/Pirate/i.test(D.units[u.def].name)||(u.aff||D.units[u.def].aff)==='Pirates';FILT.droidTrooper=(D,u)=>/Droid Trooper/.test(typeOf(D,u));FILT.cloneTrooper=(D,u)=>/Clone Trooper/.test(typeOf(D,u));
FILT.clanSaxon=(D,u)=>(u.aff||D.units[u.def].aff)==='Clan Saxon';FILT.clanWren=(D,u)=>(u.aff||D.units[u.def].aff)==='Clan Wren';FILT.clanKryze=(D,u)=>(u.aff||D.units[u.def].aff)==='Clan Kryze';FILT.brightTree=(D,u)=>(u.aff||D.units[u.def].aff)==='Bright Tree';FILT.corpsTrooper=(D,u)=>/Trooper$/.test(typeOf(D,u))&&(u.rank||D.units[u.def].rank)==='Corps';FILT.empire=(D,u)=>(u.facOv||D.units[u.def].faction)==='EMPIRE';FILT.mandTrooper=(D,u)=>/Mandalorian Trooper/.test(typeOf(D,u));FILT.ewokTrooper=(D,u)=>/Trooper$/.test(typeOf(D,u))&&(u.aff||D.units[u.def].aff)==='Bright Tree';
const rankU=(D,u)=>u.rank||D.units[u.def].rank;FILT.corpsDroid=(D,u)=>/Droid Trooper/.test(typeOf(D,u))&&(u.rank||D.units[u.def].rank)==='Corps';
// condiciones de cláusula: quién emite la orden (Commander nominado) / estado de la unidad
const COND={issuerSFWookiee:(D,S,p,u)=>{const c=S.players[p].commander&&S.units[S.players[p].commander];return !!c&&rankU(D,c)==='Commander'&&/Wookiee Trooper/.test(typeOf(D,c))},
 wounded:(D,S,p,u)=>u.minis.some(m=>m.dead||m.wounds>0)};
const TOK={immobilize:'Inmovilización',observation:'Observation',aim:'Aim',dodge:'Dodge',surge:'Surge',standby:'Standby',suppression:'Supresión'};
// issued: al recibir una Orden con la carta. reveal: al revelarse (fichas/keywords a la unidad nombrada). who: nombre de unidad.
const SPEC={
 'Diversionary Tactics':{issued:[{tok:{dodge:1,observation:1}}]},
 'This Is Where the Fun Begins':{reveal:[{who:'Anakin Skywalker',kw:['Jump 2']}]},
 'Fearsome Oration':{issued:[{who:'Imperial Agent',kw:['Demoralize 2','Inspire 2']}]},
 'Flow of the Force':{issued:[{recover:true,tok:{aim:1,dodge:1,standby:1}}]},
 'Exterminate':{track:true,issued:[{who:'Super Tactical Command Droid',kw:['Demoralize 2']}]},
 'Full Throttle':{issued:[{tok:{dodge:1}}],round:{throttle:true}},
 'Mandalore Will Survive':{issued:[{choose:['unsupp','skip']}],round:{mws:true}},
 'A Higher Purpose':{reveal:[{who:'Bo-Katan Kryze',kw:['Barrage','Relentless'],nexts:[{when:'start',choose:['recover','skip']}]}]},
 'Revenge Is Not the Jedi Way':{reveal:[{who:'Ahsoka Tano',tok:{dodge:3},kw:["Jar'Kai Mastery"],kwLose:['Shien Mastery']}]},
 'You Are Beaten':{reveal:[{who:'Ahsoka Tano',kw:['Charge']}],round:{yab:true}},
 'Inexorable Advance':{issued:[{only:'corpsTrooper',wkwR:['Suppressive']}],round:{inex:true}},
 'Fear Will Keep Them in Line':{reveal:[{all:'empire',kw:['Demoralize 1']}]},
 'See You In Hell':{reveal:[{who:'Han Solo',tok:{aim:1,dodge:1},kw:['Disengage']}],round:{noSuppWho:'Han Solo'}},
 "I Go Where I'm Needed":{reveal:[{who:'Ahsoka Tano',kw:['Guardian 3','Disengage'],moveNow:3,speedSet:1}]},
 "This Party's Over":{issued:[{who:'Mace Windu',woundChoice:3}]},
 'Affirmative, General!':{skipOrders:3},
 'I Have Graphs AND the Command':{graphs:true,reveal:[{who:'General Tagge',lpMove:true}]},
 'Wookiee Life Debt':{},
 'I Smell Fear... and it Smells Good':{smell:true,round:{smell:true}},
 'We Shall Start With Revenge':{reveal:[{who:'Savage Opress',swr:true}]},
 "I'll Do it Myself!":{reveal:[{who:'General Grievous',idm:true}]},
 'Never Tell Me The Odds':{self:['Han & Chewie'],reveal:[{who:'Han & Chewie',nexts:[{when:'start',ntoStart:true},{when:'end',ntoEnd:true}]}]},
 'Both Hunter and Prey':{reveal:[{who:'The Armorer',nexts:[{when:'end',bhp:true}]}]},
 "That's Just Good Business":{round:{tjgb:true,noSuppWho:'Hondo Ohnaka'},reveal:[{who:'Hondo Ohnaka',nexts:[{when:'start',choose:['movefull','skip']}]}]},
 'Stories, So Many of Them True':{round:{stories:true}},
 'Unity Wins Wars':{round:{unity:true}},
 'Canny Adversary':{round:{canny:true}},
 'Architects of Their Own Destruction':{arch:true},
 'On Patrol':{track:true,issued:[{patrol:true}],round:{patrolDodge:true}},
 "I'm Sorry Master, I Didn't Catch That":{reveal:[{who:'Anakin Skywalker',kw:['Gunslinger'],chooseA:[['aim2','surge2']]}],round:{sorry:true}},
 'Tactical Download':{round:{tdl:true}},
 'Force of Will':{round:{fow:true}},
 "I Don't Believe in Chance":{track:true,issued:[{who:'Plo Koon',distract:2}],round:{chance:true}},
 'Boring Conversation Anyway':{self:['Han & Chewie','Leia Organa','Luke Skywalker']},
 'No Escape':{track:true},
 'Into the Breach':{reveal:[{who:'Obi-Wan Kenobi',nexts:[{when:'start',addWeapon:true}]}],round:{breach:true}},
 'Pincer Attack':{},
 'I Want You to Know Failure':{},
 'Honor and Strength':{},
 'Roger, Roger!':{issued:[{choose:['dodge','surge']}]},
 'My Ally Is the Force':{issued:[{tok:{dodge:1}}]},
 'Moment of Consideration':{issued:[{tok:{standby:1}}]},
 'Hold at Any Cost':{issued:[{only:'trooper',tok:{aim:1,standby:1}}]},
 'Courage of the Rebellion':{issued:[{choose:['recover','skip']}]},
 'Imperial Discipline':{issued:[{choose:['recover','skip']}]},
 'For the Cause':{issued:[{tok:{surge:1}}]},
 'Attack Of the Clones':{issued:[{choose:['surge','unsupp','skip']}]},
 'Smoke Screen':{issued:[{other:true,choose:['move','skip']}],smokeFree:true},
 'Unstoppable Advance':{issued:[{choose:['move','skip']}]},
 'No Time For Sorrows':{issued:[{choose:['move','skip']}]},
 'Aggressive Negotiations':{issued:[{choose:['move','aim','dodge','surge','skip']}]},
 'Speak Softly and Drive a Big Tank':{issued:[{choose:['movefull','aim','dodge','skip']}]},
 'Die at My Hand':{reveal:[{who:'Moff Gideon',tok:{aim:1,dodge:1},kw:['Relentless']}]},
 'I Like Those Odds':{reveal:[{who:'Din Djarin',tok:{aim:1}}],afterAtk:{atk:['Commander','Operative','Corps','Special Forces','Support','Heavy'],odds:true}},
 'A Simple Man':{actStart2:{who:'Boba Fett',d:6}},
 'Drive Them Out':{reveal:[{all:'vehicle',kw:['Demoralize 1']}],round:{drive:true}},
 'Swift Protector':{reveal:[{who:'Ahsoka Tano',kw:['Guardian 2']}],round:{swift:true}},
 'Crack Shot':{reveal:[{who:'Cassian Andor',tok:{aim:1},kw:['Gunslinger'],chooseNow:['suppression','skip'],next:{when:'start',freeAtk:true}}]},
 'Son of Skywalker':{round:{son:true}},
 'Not Out of it Yet':{reveal:[{who:'Han Solo',moveNow:1},{who:'Luke Skywalker',moveNow:1}],round:{pairTok:{a:'Han Solo',b:'Luke Skywalker',d:12,tok:{aim:1,dodge:1}}}}, // Han y Luke: Move Vel. 1 al revelar; esta Ronda, al empezar la Activación de uno a Range 2 del otro gana 1 Aim y 1 Dodge
 'Common Cause':{reveal:[{who:'Chewbacca',next:{when:'end',chain:{who:'Luke Skywalker'}}},{who:'Luke Skywalker',next:{when:'end',chain:{who:'Chewbacca'}}}]},
 'Somebody Has to Save Our Skins':{reveal:[{who:'Leia Organa',next:{when:'end',chainPick:{d:12}}}]},
 'Family Reunion':{reveal:[{who:'Ahsoka Tano',kw:['Teamwork: Sabine Wren'],next:{when:'start',moveOther:{who:'Sabine Wren',speed:2}}},{who:'Sabine Wren',next:{when:'start',moveOther:{who:'Ahsoka Tano',speed:2}}}]},
 'I Am a Jedi':{reveal:[{who:'Luke Skywalker',sdBlock:true,jedi:{d:6}}]},
 'I Rebel':{reveal:[{who:'Jyn Erso',next:{when:'start',kwAct:['Charge']}}],round:{rebel:true}},
 'Whistling Birds':{reveal:[{who:'Din Djarin',next:{when:'start',grantWB:true}}]},
 'We Do What We Do':{round:{bb:true}},
 'Armored Cavalry':{round:{cav:{who:'Major Marquand'}}},
 'You Have Something I Want':{actStart3:{who:'Imperial Dark Troopers'}},
 'Rebellions Are Built on Hope':{issued:[{only:'trooper',choose:['suppression','skip']}],dyn:[{scope:'all',only:'trooper',kw:['Danger Sense 2','Indomitable']}],round:{noSupp:true}},
 'Fear, Surprise, Intimidation':{reveal:[{who:'Count Dooku',kw:['Arsenal 2','Relentless'],wkw:['Versatile']}],afterAtk:{atk:[],fsi:true}},
 'You Disappoint Me':{issued:[{tok:{dodge:1}}],afterAtk:{atk:[],disap:true}},
 'The Jedi Shall Fall':{reveal:[{who:'Asajj Ventress',kw:['Jedi Hunter']}]},
 'Our Fate is in Your Hands':{reveal:[{who:'Padme Amidala',kw:['Danger Sense 2']}],actStart4:{who:'Padme Amidala',d:12}},
 'Double the Fall':{actStart5:{who:'Count Dooku',d:12}},
 'We Serve the Queen':{reveal:[{who:'Sun Fac',kw:['Coordinate: Geonosian Warriors'],kwLose:['Direct: Geonosian Warriors']},{all:'geoWarrior',kw:['Coordinate: Geonosian Warriors'],next:{when:'start',tokIfUp:{aim:1,dodge:1}}}]},
 'Brutal Enforcer':{reveal:[{who:'Sun Fac',kw:['Agile 1','Demoralize 1']}],actStart6:{who:'Sun Fac',d:12}},
 'The Sith Will Rule':{reveal:[{who:'Count Dooku',tok:{aim:1,dodge:1},next:{when:'end',sith:true}}]},
 'Trained in Your Jedi Arts':{reveal:[{who:'General Grievous',tok:{dodge:1},kw:['Disengage'],next:{when:'end',attack:{n:9}}}]},
 'Making His Way in the Galaxy':{reveal:[{who:'Boba Fett',nexts:[{when:'start',noAtk:true},{when:'end',noAtkOff:true,attack:{n:9}}]}]},
 'Knowledge and Defense':{reveal:[{who:'Obi-Wan Kenobi',kenobi:true}]},
 'ISB Investigation':{reveal:[{who:'Agent Kallus',isb:true}]},
 'Size Matters Sometimes':{reveal:[{who:'Chewbacca',sms:true}]},
 'Seize What Power We Can':{reveal:[{who:'Maul',seize:true}]},
 'Last Stand':{issued:[{ranks:['Commander','Operative'],kw:['Indomitable'],woundTok:3}]},
 'Volunteer Mission':{issued:[{ranks:['Commander','Operative','Special Forces'],kw:['Danger Sense 1'],chooseA:[['recover','skip'],['suppression','skip']]}]},
 'Size Matters Not':{reveal:[{who:'Yoda',kw:['Jump 1 (action)','Charge','Disengage'],speedSet:3,nexts:[{when:'start',cardDup:{cost:true,free:true}},{when:'end',cardDupOff:true}]}],round:{returnCard:'There Is No Try'}},
 'Bring It Down!':{reveal:[{who:'Clone Commander Cody',next:{when:'start',cardDup:{free:true}}}]},
 'Combined Arms':{reveal:[{who:'Clone Commander Cody',next:{when:'start',cardDup:{free:true}}}]},
 'Impromptu Immolation':{reveal:[{who:'R2-D2',r2move:true,nexts:[{when:'start',addWeapon:true}]}]},
 'They Too Will Suffer':{reveal:[{who:'Kalani',ttw:true},{who:'Kraken',ttw:true}]},
 'We Make Weapons':{issued:[{only:'corpsDroid',wmw:true}]},
 'Have I Ever Let You Down?':{dyn:[{scope:'issued',kw:[]}]},
 "I'm in Control":{reveal:[{who:'Cad Bane',next:{when:'start',control:true}},{who:'Cad Bane',next:{when:'end',control:true}}]},
 'This is the Way':{reveal:[{who:'Din Djarin',tok:{dodge:1},kw:['Relentless']}]},
 'Sorry About the Mess':{issued:[{who:'Han Solo',tok:{aim:1,dodge:1}}]},
 'General Skywalker':{reveal:[{who:'Anakin Skywalker',kw:['Inspire 2']}],issued:[{tok:{aim:1}}]},
 'Preservation Protocols':{issued:[{tok:{dodge:1},kw:['Disengage','Impervious']}]},
 'Evasive Maneuvers':{issued:[{only:'vehicle',tok:{dodge:1}}],reveal:[{all:'vehicle',kw:['Nimble']}]},
 'I Care Not for your Struggles':{issued:[{kw:['Dauntless']}]},
 'A Machine Made For Killing':{issued:[{tok:{aim:1},kw:['Demoralize 3','Steady']}]},
 'Pulse Scan':{reveal:[{who:'Iden Versio',tok:{aim:1},kw:['Sharpshooter 2'],next:{when:'end',tok:{dodge:1,standby:1}}}]},
 "We're Not Programmed":{reveal:[{who:'Clone Captain Rex',tok:{surge:2},kw:['Inspire 2'],next:{when:'start',choose:['recover','skip']}}]},
 'A New Beginning':{issued:[{only:'smalltrooper',choose:['aim','dodge']}],reveal:[{who:'Ahsoka Tano',kw:['Inspire 2'],next:{when:'start',recover:true}}]},
 'Master Of Evil':{reveal:[{who:'Darth Vader',tok:{dodge:1},next:{when:'start',aura:{d:12,own:0,only:'trooper',tok:{suppression:3}}}}]},
 'General Kenobi':{issued:[{tokPer:{surge:'alliesWithin6'}}]},
 'Crush Them!':{issued:[{tokPer:{surge:'enemyDefeated'}}]},
 'Supreme Commander':{reveal:[{who:'General Grievous',kw:['Ruthless']}],issued:[{tok:{surge:1},tokNear:{d:6,los:true,only:'trooper',tok:{surge:1}}}]},
 'Full of Surprises':{issued:[],reveal:[{who:'Luke Skywalker',tok:{dodge:1}}]},
 'Reckless Diversion':{},
 'Ruthless Tactics':{},
 'Hello There!':{reveal:[{who:'Obi-Wan Kenobi',kw:['Nimble']}],enemyTok:{who:'Obi-Wan Kenobi',d:12,choose:['aim','dodge','standby','surge']}},
 'Trust Goes Both Ways':{reveal:[{who:'Jyn Erso',kw:['Inspire 2']}],issued:[{only:'trooper',notWho:'Jyn Erso',kw:['Teamwork: Jyn Erso']}]},
 'Gunner, Infantry!':{reveal:[{who:'Major Marquand',kw:['Tactical 1'],wkw:['Suppressive'],next:{when:'start',speedDown:1}}]},
 'Marked For Elimination':{issued:[{who:'Gar Saxon',tok:{aim:2},pickEnemy:{ranks:['Commander','Operative'],tok:{observation:4,suppression:2}}}]},
 'At Last':{reveal:[{who:'Maul',tok:{aim:1},kw:['Jedi Hunter'],next:{when:'start',choose:['wound1','skip']}}]},
 'Face Me!':{reveal:[{who:'Agent Kallus',kw:['Hold the Line']}]},
 'Fight Another Day':{reveal:[{who:'Gar Saxon',kw:['Outmaneuver']},{all:'sf',kw:['Outmaneuver']}],issued:[{tok:{dodge:1}}]},
 'Leaders of the 501st':{},
 'Independent Programming':{reveal:[{who:'IG-88',kwPerm:['Independent: Dodge 1']}]},
 'Tactical Strike':{},
 'Reptilian Rampage':{reveal:[{who:'Bossk',next:{when:'start',kwAct:['Double Attack'],choose:['woundmove','skip']}}]},
 'Anti-Capture Protocols':{reveal:[{who:'IG-11',kw:['Self-Destruct 4']}]},
 'Duel of the Fates':{reveal:[{who:'Maul',tok:{dodge:1},kw:['Disengage']}]},
 'The Phantom Menace':{},
 'You Hide Your Fear Well':{reveal:[{who:'Seventh Sister',kw:['Demoralize 1']}]},
 'Aggression':{},
 'Discretion':{},
 'Log Traps':{actAtk:{only:'ewokTrapper'}},
 'Air Support':{round:{endAtk:{ranks:['Commander'],fc:true}}},
 'Mechanical Carnage':{reveal:[{who:'IG-11',carnage:true}]},
 'Come and Prove It':{reveal:[{who:'Fifth Brother',kw:['Indomitable']},{who:'Seventh Sister',kw:['Indomitable']}]},
 'His Eminence':{reveal:[{who:'Maul',eminence:true}]},
 'A Disturbance in the Force':{dyn:[{scope:'issued',kw:['Danger Sense 1','Indomitable']}],round:{disturbance:true}},
 'Wisdom of the Council':{wisdom:true},
 'We Are Mandalorians':{issued:[{kw:['Inspire 2'],choose:['move','skip']}],dyn:[{scope:'issued',kw:[]}]},
 'The Empire Does Not Tolerate Failure':{issued:[{ednf:true}]},
 'Insolence?! We are Pirates!':{},
 'Make the Impossible Possible':{reveal:[{who:'Sabine Wren',kw:['Steady']}]},
 'Vengeful Strike':{actStartVs:{who:'Rook Kast',d:12},round:{vs:true}},
 'Out of the Shadows':{round:{ots:true}}, // falta (UNVERIFIED): DIVULGE Infiltrate a hasta 2 unidades [Children of the Watch]
 'No One Threatens Our Family':{dyn:[{scope:'all',only:'clanWren',anyOrder:true,kw:['Guardian 1: Clan Wren']}]}, // el Aim tras usar Guardian está en attack.js
 'Sneaky Scouting':{reveal:[{who:'Wicket',pickNear:{d:12,max:2,tok:{observation:2}}}]}, // el gasto de Observation (Surge→Hit) está en attack.js
 'Luminous Beings Are We':{reveal:[{who:'Yoda',tok:{aim:2,dodge:2,surge:2},noAtkRound:true}]}, // Yoda gana 2 Aim/2 Dodge/2 Surge y no ataca esta Ronda (gasto de fichas por aliados a Alcance 3 y retorno de Size Matters Not: sin automatizar)
 'Close Formation':{dyn:[{scope:'all',only:'clanKryze',nearOf:'clanKryze',nearD:6,anyOrder:true,kw:['Precise 1','Outmaneuver']}]},
 'Courageous Counterattack':{round:{cc:true}},
 'Close Call':{reveal:[{who:'Wicket',kw:['Outmaneuver'],speedTo:3,noAtkRound:true}],actStartTok:{who:'Wicket',tok:{dodge:1}}}, // texto: al inicio de la Fase de Activación +1 Dodge; hasta el final de la Ronda su Velocidad máxima pasa a ser 3 (si es menor) y Outmaneuver; no puede hacer ataques esta Ronda
 'We Protect Our Own':{issued:[{choose:['aim','dodge']}]},
 'Death Before Defeat':{issued:[{choose:['aim','surge']}]},
 'Aerial Assault':{issued:[{only:'jump',kw:['Jump 2 (action)']}],dyn:[{scope:'all',only:'jump',kw:['Death From Above']}]},
 'Evasive Action':{evasive:true,dyn:[{scope:'all',anyOrder:true,only:'supportHeavyVeh',nearOf:'speederSfCorps',nearD:12,kw:['Nimble']}]},
 'Recon Division':{reveal:[{all:'trooper',kw:['Observe 1'],recon:true}]},
 'Focused on the Kill':{reveal:[{who:'IG-88',focus:true}]},
 'AI Coordination':{issued:[{tok:{standby:1}}]},
 'Victory or Death!':{issued:[{tok:{aim:1}}],reveal:[{who:'Gar Saxon',kw:['Indomitable']},{all:'sf',kw:['Indomitable']}]},
 'Blast Off!':{reveal:[{who:'R2-D2',speedPlus:1,kw:['Disengage','Jump 1']}],issued:[{who:'R2-D2',tok:{dodge:1,suppression:1}}]},
 'I Smell Profit':{reveal:[{all:'pirate',kw:['Eyes on the Prize: Low Profile, Nimble']}]},
 'Turning The Tide':{reveal:[{all:'supportHeavy',kw:['Inspire 2']}]},
 'Flexible Strategy':{issued:[{only:'trooper',choose:['unsupp','move','skip']},{only:'vehicle',choose:['aim','dodge','skip']}]},
 'Constantly Alert':{issued:[{tokPer:{aim:'enemiesWithin6'},orElse:{standby:1}}]},
 'Covert Observation':{oppIssued:{tok:{suppression:1}}},
 'Annihilation Looms':{reveal:[{everyone:'trooper',tok:{suppression:2},lateTok:{suppression:1}}]},
 'Daring Defense':{issued:[{only:'wookiee',cond:'issuerSFWookiee',kw:['Demoralize 1']}]},
 'YHWARGGHHHHHHHHHH!':{issued:[{only:'wookiee',cond:'issuerSFWookiee',kw:['Demoralize 1']}]},
 'MROWGH GHRRMROWRIG!':{issued:[{only:'wookiee',cond:'issuerSFWookiee',kw:['Agile 1']}]},
 'Grroooogrrraaaawrrrrrrrrmph':{issued:[{cond:'issuerSFWookiee',condU:'wounded',tok:{aim:1,dodge:1,surge:1}}]},
 'We Need Reinforcements':{issued:[{kw:['Disengage']}]},
 'Covering Fire':{afterAtk:{atk:['Corps'],ranged:true,give:'dodge'}},
 'Coordinated Fire':{afterAtk:{atk:['Corps'],ranged:true,needAim:true,give:'aim'}},
 'Unrelenting Assault':{afterAtk:{atk:['Corps'],ranged:true,needAim:true,give:'aim'}},
 'Pinned Down':{afterAtk:{atk:['Support','Heavy'],returnOrder:true}},
 'Tactical Planning':{afterAtk:{atk:['Support','Special Forces'],returnOrder:true}},
 'Deploy The Garrison':{actStart:{pick:2,only:'trooper',tok:{standby:1}}},
 'Unrelenting Fire':{round:{rallyCap:1}},
 'Sabotaged Communications':{},
 'Lead from the Front':{issued:[{rank:'Commander',pickNear:{d:6,max:3,choose:['aim','dodge']}}]},
 'Return of the Jedi':{issued:[{who:'Luke Skywalker',tok:{dodge:1}}],reveal:[{who:'Luke Skywalker',next:{when:'start',pickAura:{d:18,only:'trooper'}}}]},
 'Symbol of Rebellion':{reveal:[{who:'Sabine Wren',next:{when:'start',recover:true}}]},
 'Witch Magick':{reveal:[{who:'Maul',cleanse:['poison','immobilize'],heal:2,next:{when:'start',recover:true}}]},
 "I'm Your Worst Nightmare":{reveal:[{who:'Cad Bane',kw:['Uncanny Luck 2','Double Attack']}]},
 'Fear And Dead Men':{reflect:'Darth Vader'},
 'Delaying Tactics':{oppPick:{notRank:'Commander'}},
 'New Ways To Motivate Them':{allyStart:{only:'trooper',notWho:'Darth Vader',choose:['woundAct','skip']}},
 'Maximum Firepower':{reveal:[{who:'General Veers',nexts:[{when:'end',attack:{n:1}}]}]},
 'Coordinated Bombardment':{reveal:[{who:'Leia Organa',nexts:[{when:'end',attack:{n:3}}]}]},
 'I Am Fear':{reveal:[{who:'Asajj Ventress',nexts:[{when:'start',recover:true},{when:'end',attack:{n:1}}]}]},
 'Z-6 Jetpack Rocket':{reveal:[{who:'Boba Fett',nexts:[{when:'start',addWeapon:true}]}]},
 'Concussive Blast':{reveal:[{who:'Iden Versio',nexts:[{when:'start',recover:true,addWeapon:true}]}]},
 'Orbital Strike':{round:{endAtk:{ranks:['Commander'],fc:true}}},
 'Overwhelming Barrage':{round:{endAtk:{ranks:['Commander']}}},
 'Mechanized Incursion':{round:{chain:{only:'vehicle',pick:'droidTrooper',d:12,issuer:'self',anyOrder:true}}},
 'Synchronized Offensive':{round:{chain:{only:'vehicle',pick:'cloneTrooper',d:12,issuer:'commander'}}},
 'Notorious Scoundrels':{reveal:[{returnPick:'HAN SOLO'}]},
 'There Is No Try':{issued:[{tok:{dodge:1},kw:['Outmaneuver','Relentless']}],round:{returnCard:'Luminous Beings Are We'}},
 'Get In Position':{issued:[{only:'wookiee',cond:'issuerSFWookiee',kw:['Agile 1']}]},
 'Defiance':{issued:[{cond:'issuerSFWookiee',condU:'wounded',tok:{aim:1,dodge:1,surge:1}}]},
 'Debark for Ground Assault':{issued:[{only:'corpsTrooper',kw:['Spur'],wkw:['Suppressive']}]},
 'Weapons Are Our Religion':{issued:[{kw:['Charge']}],reveal:[{all:'mandTrooper',wkw:['Versatile']}]},
 'In the Trenches':{issued:[{tok:{aim:1},kw:['Steady']}]},
 'Ferocious Leadership':{ferocious:true},
 'Relentless Resistance':{dyn:[{scope:'issued',kw:[]}],afterAtk:{atk:[],relres:true}},
 'Creeping Barrage':{creeping:true},
 'Over the Top':{overtop:true},
 'Crashing Counterattack':{crash:true},
 'Hiding in Plain Sight':{needCmd:'ewok',issued:[{kw:['Inconspicuous']}]},
 'For the Tribe':{needCmd:'ewok',issued:[{kw:['Dauntless','Relentless'],choose:['recover','skip']}]},
 'Arboreal Assault':{needCmd:'ewok',issued:[{only:'ewokTrooper',wkw:['Suppressive','Immobilize 1']}],afterAtk:{atk:['Special Forces'],returnOrder:true}},
 'Unexpected, but not Unwelcome':{issued:[{recover:true}]},
 'I Am No Jedi':{reveal:[{who:'Ahsoka Tano',kw:['Agile 1']}]},
 'Squadron, On Me':{round:{squad:{who:'Major Marquand'}}},
 'Implacable':{round:{impl:{who:'Darth Vader',n:0}}},
 'Sacrifice':{reveal:[{who:'K-2SO',kw:['Guardian 4']}],round:{sacr:{who:'K-2SO',ranks:['Commander','Operative']}}},
 'Legacy of Mandalore':{reveal:[{who:'Sabine Wren',kw:['Inspire 1']}],round:{issuerTok:{who:'Sabine Wren',ranks:['Commander','Operative','Special Forces'],choose:['aim','dodge']}}},
 'Lying in Wait':{reveal:[{who:'Bossk',kw:['Sharpshooter 1'],enemyEnd:{tok:{aim:1}}}]}
};
const has=name=>!!SPEC[name];
function give(S,uid,tok,ev,card){const u=S.units[uid];const parts=[];for(const t in tok){if(tok[t]>0){if(t==='suppression'){const b=u.tokens.suppression;CardFx.addSupp(give.D,S,uid,tok[t],ev);if(u.tokens.suppression===b)continue}else u.tokens[t]=(u.tokens[t]||0)+tok[t];parts.push(tok[t]+' '+TOK[t])}}
 if(parts.length)ev.push({t:'cmdfx',card,unit:uid,txt:'gana '+parts.join(' y ')})}
function addWkwR(S,uid,kws,ev,card){const u=S.units[uid];u.wkRoundR=(u.wkRoundR||[]).concat(kws);ev.push({t:'cmdfx',card,unit:uid,txt:'sus armas a distancia ganan '+kws.join(', ')+' esta ronda'})}
function addWkw(S,uid,kws,ev,card){const u=S.units[uid];u.wkRound=(u.wkRound||[]).concat(kws);ev.push({t:'cmdfx',card,unit:uid,txt:'sus armas ganan '+kws.join(', ')+' esta ronda'})}
function addKw(S,uid,kws,ev,card){const u=S.units[uid];kws.forEach(k=>{(u.kwAdd=u.kwAdd||[]).push(k);(u.kwRound=u.kwRound||[]).push(k)});ev.push({t:'cmdfx',card,unit:uid,txt:'gana '+kws.join(', ')+' esta ronda'})}
function byName(D,S,p,who){const k=key(who);return S.players[p].units.filter(id=>!S.units[id].defeated&&key(D.units[S.units[id].def].name)===k)}
function onReveal(D,S,X,ev){give.D=D;const b=S.blue||0;[b,1-b].forEach(p=>{const P=S.players[p];if(P.played===null)return;const c=D.commands[P.played],sp=SPEC[c.name];permPlay(D,S,p,c,ev);if(c.name===IMR)baneCard(D,S,p,ev);if(sp&&sp.round&&sp.round.tdl){const ck='tdl'+p,any=S.players[p].units[0];if(!S.units[ck]&&any)S.units[ck]={owner:p,def:S.units[any].def,defeated:true,deployed:false,minis:[],tokens:{aim:4,dodge:4,surge:0,suppression:0},cardTok:true,tdl:true,order:null};ev.push({t:'cmdfx',card:c.name,txt:'se colocan 4 Aim y 4 Dodge en la carta'})}
  if(sp&&sp.round){const ex=(S.cmdRound||[]).find(q=>q.p===p&&q.card===c.name&&q.iss&&!q.merged);if(ex)Object.assign(ex,sp.round,{merged:true});else (S.cmdRound=S.cmdRound||[]).push(Object.assign({p,card:c.name},sp.round))}if(sp&&sp.dyn)for(const d of sp.dyn)(S.cmdDyn=S.cmdDyn||[]).push({p,card:c.name,anyOrder:!!d.anyOrder,scope:d.scope,only:d.only||null,nearOf:d.nearOf||null,nearD:d.nearD,kw:d.kw.slice(),issued:[]});if(!sp||!sp.reveal)return;
  for(const cl of sp.reveal){if(cl.returnPick){const cand=P.discard.filter(i=>new RegExp(cl.returnPick,'i').test(D.commands[i].units||'')&&i!==P.played);const nm=[...new Set(cand.map(i=>D.commands[i].name))];if(nm.length)CardFx.push(S,{k:'choice',p,eff:'cmdReturn',opts:nm,data:{card:c.name,txt:c.name+': elige una Carta de Mando del descarte para devolverla a tu mano'}});else ev.push({t:'cmdfx',card:c.name,unit:null,txt:'no hay Cartas de Mando que devolver'});continue}
  if(cl.everyone){for(const id in S.units){const U=S.units[id];if(U.defeated||!U.deployed||!FILT[cl.everyone](D,U))continue;const tk=Object.assign({},cl.tok);if(cl.lateTok&&S.round>=4)for(const t in cl.lateTok)tk[t]=(tk[t]||0)+cl.lateTok[t];give(S,id,tk,ev,c.name)}continue}
  for(const id of (cl.all?S.players[p].units.filter(x=>!S.units[x].defeated&&FILT[cl.all](D,S.units[x])):byName(D,S,p,cl.who))){if(cl.lpMove&&Attack.upHas(D,S.units[id],'Logistical Prowess'))CardFx.siAsk(S,p,id,c.name+' (Logistical Prowess)');if(cl.tok)give(S,id,cl.tok,ev,c.name);if(cl.kw)addKw(S,id,cl.kw,ev,c.name);if(cl.pickNear){const cand=near(D,S,id,cl.pickNear.d,0);if(cand.length)CardFx.push(S,{k:'units',p,eff:'cmdGiveEnemy',cand,min:0,max:Math.min(cl.pickNear.max,cand.length),data:{tok:cl.pickNear.tok,card:c.name,txt:c.name+': elige hasta '+cl.pickNear.max+' unidades enemigas a Alcance 2 de '+D.units[S.units[id].def].name+': cada una gana '+Object.entries(cl.pickNear.tok).map(([k,v])=>v+' '+(TOK[k]||k)).join(', ')}});else ev.push({t:'cmdfx',card:c.name,unit:id,txt:'no hay unidades enemigas a Alcance 2'})}if(cl.moveNow&&S.units[id].deployed)CardFx.push(S,{k:'place',p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:cl.moveNow,card:c.name}});if(cl.r2move)(S.cmdRound=S.cmdRound||[]).push({p,card:c.name,r2move:id});if(cl.ttw&&!(S.cmdRound||[]).some(r=>r.ttw&&r.p===p))(S.cmdRound=S.cmdRound||[]).push({p,card:c.name,ttw:true});if(cl.speedTo){const Us=S.units[id];Us.speedRound=Math.max(Math.max(0,D.units[Us.def].speed+(Us.speedAdd||0)),cl.speedTo);ev.push({t:'cmdfx',card:c.name,unit:id,txt:'su Velocidad máxima aumenta hasta '+Us.speedRound+' esta Ronda'})}if(cl.noAtkRound){S.units[id].noAtkRound=true;ev.push({t:'cmdfx',card:c.name,unit:id,txt:'no puede hacer ataques esta Ronda'})}if(cl.speedSet){const Us=S.units[id];Us.speedRound=cl.speedSet;ev.push({t:'cmdfx',card:c.name,unit:id,txt:'su Velocidad máxima pasa a ser '+cl.speedSet+' esta Ronda'})}if(cl.idm)idmStart(D,S,p,id,c.name,ev);if(cl.swr)swrStart(D,S,p,id,c.name,ev);if(cl.seize){const ck='ctok'+p;if(!S.units[ck]){S.units[ck]={owner:p,def:S.units[id].def,defeated:true,deployed:false,minis:[],tokens:{aim:1,surge:3,dodge:0,suppression:0},cardTok:true,maul:id,order:null};ev.push({t:'cmdfx',card:c.name,unit:id,txt:'se colocan 1 Aim y 3 Surge en la carta; los Mercenarios aliados pueden gastarlos y se añadirán fichas cuando enemigos a Range 1 de Maul gasten Aim, Dodge o Surge'})}}if(cl.sms){const yy=near(D,S,id,6,1,(D_,V)=>key(D_.units[V.def].name)==='YODA').find(y=>S.units[y].deployed);if(yy&&smsPlace(D,S,id,yy)){S.units[yy].noMoveRd=S.round;(S.cmdRound=S.cmdRound||[]).push({p,card:c.name,sms:{chew:id,yoda:yy}});ev.push({t:'cmdfx',card:c.name,unit:yy,txt:'Yoda se coloca en contacto de peana con Chewbacca; no podrá hacer Moves esta Ronda y seguirá a Chewbacca'})}}if(cl.isb){CardFx.push(S,{k:'choice',p,eff:'isbNum',opts:['1','2','3','4'],data:{card:S.players[p].played,txt:c.name+': declara un número de pips; el rival aparta boca arriba las cartas de su mano con ese número'}})}if(cl.kenobi){const nk=near(D,S,id,6,1,FILT.trooper).length;if(nk)give(S,id,{dodge:nk},ev,c.name);S.units[id].guardMelee=S.round;ev.push({t:'cmdfx',card:c.name,unit:id,txt:'puede usar Guardian X contra ataques cuerpo a cuerpo esta Ronda'})}if(cl.sdBlock){S.units[id].sdRd=S.round;ev.push({t:'cmdfx',card:c.name,unit:id,txt:'gana Surge de defensa: Block esta Ronda'})}if(cl.jedi){(S.cmdRound=S.cmdRound||[]).push({p,card:c.name,jediNo:id,blocked:[]});const cand=near(D,S,id,cl.jedi.d,0,FILT.trooper);if(cand.length)CardFx.push(S,{k:'units',p,eff:'jediPick',cand,min:0,max:Math.min(2,cand.length),data:{card:c.name,uid:id,txt:c.name+': elige hasta 2 unidades Trooper enemigas a Range 1; no podrán atacar esta Ronda'}})}if(cl.kwLose){const U6=S.units[id];for(const k of cl.kwLose){(U6.kwLost=U6.kwLost||[]).push(k);(U6.kwLostRound=U6.kwLostRound||[]).push(k)}ev.push({t:'cmdfx',card:c.name,unit:id,txt:'pierde '+cl.kwLose.join(', ')+' esta Ronda'})}if(cl.chooseNow)CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:cl.chooseNow.slice(),data:{uid:id,card:c.name,txt:c.name+': ¿ganas 1 ficha de Supresión?'}});if(cl.wkw)addWkw(S,id,cl.wkw,ev,c.name);if(cl.eminence){const U8=S.units[id];U8.tokens.dodge=(U8.tokens.dodge||0)+1;ev.push({t:'cmdfx',card:c.name,unit:id,txt:'Maul gana 1 ficha de Esquiva'});for(const side of[0,1])for(const t of near(D,S,id,6,side===U8.owner,FILT.trooper))give(S,t,{suppression:1},ev,c.name);(S.cmdRound=S.cmdRound||[]).push({p,card:c.name,eminence:id})}if(cl.focus){const U9=S.units[id];U9.focusWt=D.units[U9.def].w||1;U9.minis.forEach(m=>{m.wt=999});ev.push({t:'cmdfx',card:c.name,unit:id,txt:'IG-88 no será derrotado al alcanzar su umbral de Heridas (lo será al inicio de la Fase Final si lo iguala o supera)'})}if(cl.recon){(S.cmdRound=S.cmdRound||[]).push({p,card:c.name,recon:true})}if(cl.carnage){const U7=S.units[id];(U7.kwLost=U7.kwLost||[]).push('Gunslinger');(U7.kwLostRound=U7.kwLostRound||[]).push('Gunslinger');U7.carnage='armed';ev.push({t:'cmdfx',card:c.name,unit:id,txt:'pierde Gunslinger esta ronda; su próximo ataque alcanzará a todos a Range 2'})}if(cl.kwPerm){(S.units[id].kwAdd=S.units[id].kwAdd||[]).push(...cl.kwPerm);ev.push({t:'cmdfx',card:c.name,unit:id,txt:'gana '+cl.kwPerm.join(', ')+' (permanente)'})}if(cl.speedPlus){const U=S.units[id];U.speedRound=(U.speedRound||Math.max(0,D.units[U.def].speed+(U.speedAdd||0)))+cl.speedPlus;ev.push({t:'cmdfx',card:c.name,unit:id,txt:'aumenta su Velocidad máxima en '+cl.speedPlus+' esta ronda'})}if(cl.enemyEnd)(S.cmdRound=S.cmdRound||[]).push({uid:id,p,card:c.name,enemyEnd:cl.enemyEnd});if(cl.cleanse){cl.cleanse.forEach(t=>{S.units[id].tokens[t]=0})}if(cl.heal&&Attack.woundsOn(S.units[id])>0){const w=Math.min(cl.heal,Attack.woundsOn(S.units[id]));const o=[];for(let k=w;k>=1;k--)o.push('heal'+k);o.push('skip');CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:o,data:{uid:id,card:c.name}})}if(cl.next)(S.cmdNext=S.cmdNext||[]).push(Object.assign({uid:id,p,card:c.name},cl.next));for(const nx of cl.nexts||[])(S.cmdNext=S.cmdNext||[]).push(Object.assign({uid:id,p,card:c.name},nx))}}})}
// Cartas con "cada vez que <unidad> emite una Orden a una unidad de rango X esta Ronda": el emisor gana la ficha elegida (Legacy of Mandalore). Vale para las Órdenes de la carta y para las de keywords (Coordinate, Direct, Transport...)
function issuerHook(D,S,p,issuer,id){const I=S.units[issuer],V=S.units[id];if(!I||!V||I.defeated||I.owner!==p)return;
 for(const r of S.cmdRound||[]){const t=r.issuerTok;if(!t||r.p!==p)continue;if(key(D.units[I.def].name)!==key(t.who)||!t.ranks.includes(rankU(D,V)))continue;CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:t.choose.slice(),data:{uid:issuer,card:r.card}})}}
function onIssue(D,S,X,p,card,uids,ev){give.D=D;
 bfFriend(D,S,p);
 {const oc=S.players[1-p].played!==null&&D.commands[S.players[1-p].played],os=oc&&SPEC[oc.name];if(os&&os.oppIssued)for(const id of uids)give(S,id,os.oppIssued.tok,ev,oc.name)}
 for(const d of S.cmdDyn||[])if(d.p===p&&d.card===card.name)d.issued.push(...uids);
 {const PP=S.players[p];if(card.name==='Independent Programming'||(PP.perm||[]).some(i=>D.commands[i].name==='Independent Programming'))for(const id of uids)if(PP.commander===id&&key(D.units[S.units[id].def].name)===key('IG-88'))give(S,id,{aim:1},ev,'Independent Programming')}
 const sp=SPEC[card.name];
 if(permOn(D,S,p,'Fear Will Keep Them in Line'))for(const id of uids){const u=S.units[id];if(u&&FILT.empire(D,u)&&!(u.kwRound||[]).includes('Demoralize 1'))addKw(S,id,['Demoralize 1'],ev,'Fear Will Keep Them in Line')}
 if(sp&&sp.track){let r=(S.cmdRound=S.cmdRound||[]).find(q=>q.p===p&&q.card===card.name);if(!r){r={p,card:card.name};S.cmdRound.push(r)}(r.iss=r.iss||[]).push(...uids)}
 for(const id of uids)issuerHook(D,S,p,S.players[p].commander,id);
 if(sp&&sp.creeping){for(const id of S.players[p].units){const u=S.units[id];if(!u||u.defeated||!u.deployed)continue;const ty=String(D.units[u.def].type).trim(),rk=rankU(D,u);
   if(rk==='Commander'||rk==='Operative')CardFx.push(S,{k:'place',p,eff:'cbSmoke',uid:id,r:0,optional:true,c:{},data:{uid:id,speed:0,name:'Creeping Barrage'}});
   if(/Emplacement Trooper/.test(ty)||/Ground Vehicle$/.test(ty)){const cand=near(D,S,id,24,0,(DD,V)=>/Trooper$/.test(String(DD.units[V.def].type).trim())&&Attack.losUnits(DD,S,id,Object.keys(S.units).find(k=>S.units[k]===V)));if(cand.length)CardFx.push(S,{k:'units',p,eff:'cbSupp',cand,min:0,max:1,data:{uid:id}})}}}
 if(sp&&sp.crash){for(const id of uids){const u=S.units[id];if(!u||u.defeated||!u.deployed)continue;const fewer=S.vp[p]<S.vp[1-p];const opts=['move','attack'].concat(fewer?['both']:[],['skip']);
   CardFx.push(S,{k:'choice',p,eff:'ccPick',opts,data:{uid:id,txt:card.name+': '+D.units[u.def].name+' puede hacer una acción de Move o de Ataque (solo armas Melee)'+(fewer?'; como tienes menos VP, puede hacer ambas':''),optl:{move:'Acción de Move',attack:'Acción de Ataque (solo Melee)',both:'Move y Ataque (solo Melee)',skip:'Nada'}}})}}
 if(sp&&sp.ferocious){const set=new Set();for(const o of S.players[p].units){const W=S.units[o];if(!W||W.defeated||!W.deployed||!/Wookiee Trooper/.test(String(D.units[W.def].type)))continue;if(near(D,S,o,6,1).some(x=>uids.includes(x)))set.add(o)} // Range 1 medido desde el líder de la unidad Wookiee (la que gana la ficha) hasta cualquier miniatura de la unidad con Orden
  for(const o of set){const V=S.units[o];if(V.minis.some(m=>m.dead)||Attack.woundsOn(V)>0){give(S,o,{surge:1,dodge:1},ev,card.name)}else CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:['surge','dodge'],data:{uid:o,card:card.name,txt:card.name+': '+D.units[V.def].name+' gana 1 Surge o 1 Dodge'}})}}
 if(!sp||!sp.issued)return;
 for(const id of uids){const u=S.units[id];for(const cl of sp.issued){
   if(cl.only&&!FILT[cl.only](D,u))continue;if(cl.who&&key(D.units[u.def].name)!==key(cl.who))continue;if(cl.notWho&&key(D.units[u.def].name)===key(cl.notWho))continue;if(cl.other&&id===S.players[p].commander)continue;if(cl.cond&&!COND[cl.cond](D,S,p,u))continue;if(cl.rank&&rankU(D,u)!==cl.rank)continue;if(cl.ranks&&!cl.ranks.includes(rankU(D,u)))continue;if(cl.condU&&!COND[cl.condU](D,S,p,u))continue;
   if(cl.ednf){let r=(S.cmdRound=S.cmdRound||[]).find(q=>q.ednf&&q.p===p&&q.card===card.name);if(!r){r={p,card:card.name,ednf:{uids:[],vp:false}};S.cmdRound.push(r)}if(!r.ednf.uids.includes(id))r.ednf.uids.push(id)}
   if(cl.recover)recoverU(D,S,id,ev,card.name);if(cl.tok)give(S,id,cl.tok,ev,card.name);if(cl.kw)addKw(S,id,cl.kw,ev,card.name);if(cl.wkw)addWkw(S,id,cl.wkw,ev,card.name);if(cl.wkwR)addWkwR(S,id,cl.wkwR,ev,card.name);
   if(cl.woundTok){const nW=Math.min(cl.woundTok,Attack.woundsOn(u));for(let i=0;i<nW;i++)CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:['aim','dodge','suppression'],data:{uid:id,card:card.name,txt:card.name+': ficha '+(i+1)+'/'+nW+' (1 por Herida, máx. '+cl.woundTok+')'}})}
   if(cl.woundChoice)CardFx.push(S,{k:'choice',p,eff:'pwoundN',opts:['0','1','2','3'].slice(0,cl.woundChoice+1),data:{uid:id,card:card.name,txt:card.name+': Mace Windu puede sufrir 1-'+cl.woundChoice+' Herida(s) (más dados con Vaapad Mastery)'}});
   if(cl.patrol)CardFx.push(S,{k:'choice',p,eff:'patrol',opts:['use','skip'],data:{uid:id,card:card.name,txt:card.name+': '+D.units[u.def].name+' puede hacer un Move de Velocidad 1 y después una acción Observe 4'}});
   if(cl.distract)CardFx.push(S,{k:'choice',p,eff:'distractN',opts:['use','skip'],data:{uid:id,card:card.name,n:cl.distract,txt:card.name+': '+D.units[u.def].name+' puede hacer '+cl.distract+' acciones libres Distract'}});
   if(cl.chooseA)for(const o of cl.chooseA)CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:o.slice(),data:{uid:id,card:card.name}});
   if(cl.wmw&&u.order)CardFx.push(S,{k:'choice',p,eff:'wmwUse',opts:['use','skip'],data:{uid:id,card:card.name,txt:card.name+': ¿devuelves su ficha de Orden a la reserva para reanimar 1 miniatura (sin Heridas) y quitar 1 Supresión?'}});
   if(cl.pickEnemy){const cand=Object.keys(S.units).filter(x=>{const V=S.units[x];return V.owner!==p&&!V.defeated&&V.deployed&&cl.pickEnemy.ranks.includes(rankU(D,V))});if(cand.length)CardFx.push(S,{k:'units',p,eff:'cmdGiveEnemy',cand,min:1,max:1,data:{tok:cl.pickEnemy.tok,card:card.name,txt:card.name+': elige una unidad enemiga ('+cl.pickEnemy.ranks.join(' o ')+') que gana '+Object.entries(cl.pickEnemy.tok).map(e=>e[1]+' '+(TOK[e[0]]||e[0])).join(' y ')}})}
   if(cl.tokNear)for(const o of near(D,S,id,cl.tokNear.d,1,(DD,V)=>(!cl.tokNear.only||FILT[cl.tokNear.only](DD,V))&&(!cl.tokNear.los||Attack.losUnits(DD,S,id,Object.keys(S.units).find(k=>S.units[k]===V)))))give(S,o,cl.tokNear.tok,ev,card.name);
   if(cl.tokPer){const tk={};for(const t in cl.tokPer){if(cl.tokPer[t]==='enemyDefeated')tk[t]=S.players[1-p].units.filter(x=>S.units[x].defeated).length;if(cl.tokPer[t]==='alliesWithin6')tk[t]=near(D,S,id,6,1).length;if(cl.tokPer[t]==='enemiesWithin6')tk[t]=near(D,S,id,6,0).length}if(cl.orElse&&!Object.values(tk).some(v=>v>0))give(S,id,cl.orElse,ev,card.name);else give(S,id,tk,ev,card.name)}
   if(cl.pickNear){const cand=near(D,S,id,cl.pickNear.d,1);if(cand.length)CardFx.push(S,{k:'units',p,eff:'cmdPickOpt',cand,min:0,max:Math.min(cl.pickNear.max,cand.length),data:{choose:cl.pickNear.choose,card:card.name}})}
   if(cl.choose){let opts=cl.choose.slice();if(!(u.tokens.suppression>0))opts=opts.filter(o=>o!=='unsupp');
    CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts,data:{uid:id,card:card.name}})}}}}
/* Cadena de Órdenes (Mechanized Incursion, Synchronized Offensive): al recibir una Orden un Vehículo aliado, el jugador elige una unidad a Range 2 que recibe otra Orden */
// A Beautiful Friendship (PERMANENT): cuando un Commander Ewok emite Órdenes, puede elegir una unidad Rebel aliada a Range 1 de él y emitirle una Orden; cuando un Commander Rebel emite Órdenes, lo mismo con una unidad Ewok (Afiliación Bright Tree)
const isEwok=(D,u)=>(u.aff||D.units[u.def].aff)==='Bright Tree',isRebel=(D,u)=>(u.facOv||D.units[u.def].faction)==='REBEL';
function yabOK(D,S,uid){const U=S.units[uid];return !!U&&nameIs(D,U,'Ahsoka Tano')&&(S.cmdRound||[]).some(r=>r.yab&&r.p===U.owner&&r.yabDef)}
function bfCands(D,S,p){const cid=S.players[p].commander,C=cid&&S.units[cid];if(!C||C.defeated||!C.deployed||(D.units[C.def].rank||C.rank)!=='Commander'||!permOn(D,S,p,'A Beautiful Friendship'))return [];
 const ok=(D_,V)=>(isEwok(D,C)&&isRebel(D,V))||(isRebel(D,C)&&isEwok(D,V));return near(D,S,cid,6,1,ok).filter(id=>{if(S.units[id].order)return false;S.bfOk=id;try{return CardFx.canBeIssued(D,S,id,cid)}finally{delete S.bfOk}})}
function bfFriend(D,S,p){const cand=bfCands(D,S,p);if(cand.length)CardFx.push(S,{k:'units',p,eff:'bfOrder',cand,min:0,max:1,data:{card:'A Beautiful Friendship',issuer:S.players[p].commander,txt:'A Beautiful Friendship: tu Commander puede emitir una Orden a una unidad aliada a Range 1 (Ewok↔Rebel). Elige la unidad o ninguna.'}})}
CardFx.effects.bfOrder=(D,S,X,pd,ans,ev)=>{for(const id of (ans.uids||[]).slice(0,1)){const T=S.units[id];if(!T||T.defeated||T.order)continue;if(!bfCands(D,S,pd.p).includes(id))continue;T.order={rank:rankU(D,T),faceup:true};ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'recibe una Orden del Commander'});CardFx.orderFx(D,S,id,ev);CardFx.afterIssued(D,S,X,id,ev)}};
function chainIssued(D,S,uid,viaCard){const u=S.units[uid];if(!u||u.defeated||!u.deployed)return;const p=u.owner;
 for(const r of S.cmdRound||[]){const ch=r.chain;if(!ch||r.p!==p||r.used&&ch.once)continue;if(!!ch.anyOrder===!!viaCard)continue;if(ch.only&&!FILT[ch.only](D,u))continue;
  const issuer=ch.issuer==='commander'?S.players[p].commander:null;
  const cand=near(D,S,uid,ch.d,1,FILT[ch.pick]).filter(id=>!S.units[id].order&&CardFx.canBeIssued(D,S,id,issuer||id));
  if(cand.length)CardFx.push(S,{k:'units',p,eff:'cmdChain',cand,min:1,max:1,data:{card:r.card,issuer:issuer||null,src:uid}})}}
CardFx.effects.cmdChain=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const T=S.units[id];if(!T||T.defeated||T.order)continue;T.order={rank:rankU(D,T),faceup:true};ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'recibe una Orden'+(pd.data.issuer?' del Commander nominado':' (se la emite a sí misma)')});CardFx.orderFx(D,S,id,ev);CardFx.afterIssued(D,S,X,id,ev)}};
CardFx.effects.cmdReturn=(D,S,X,pd,ans,ev)=>{const P=S.players[pd.p];const i=P.discard.findIndex(x=>D.commands[x].name===ans.choice);if(i<0)return;const [id]=P.discard.splice(i,1);P.hand.push(id);ev.push({t:'cmdfx',card:pd.data.card,unit:null,txt:'devuelve «'+ans.choice+'» a tu mano'})};
/* Inicio de la Fase Final: cartas que devuelven otra carta del descarte a la mano (There Is No Try -> Luminous Beings Are We) */
function endStart(D,S,ev){for(const r of S.cmdRound||[]){if(!r.returnCard)continue;const P=S.players[r.p];const i=P.discard.findIndex(x=>D.commands[x].name===r.returnCard);if(i>=0){const [id]=P.discard.splice(i,1);P.hand.push(id);ev.push({t:'cmdfx',card:r.card,unit:null,txt:'«'+r.returnCard+'» vuelve a tu mano'})}}}
CardFx.effects.cmdSacr=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id)return;const U=S.units[pd.data.uid];if(!U||U.defeated)return;CardFx.wound(D,S,pd.data.uid,999,ev,null);(S.noRangedAt=S.noRangedAt||[]).push(id);ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'K-2SO se sacrifica: los enemigos no pueden hacer ataques a distancia contra esta unidad hasta el final de la Ronda'})};
CardFx.effects.cmdPickOpt=(D,S,X,pd,ans,ev)=>{(ans.uids||[]).slice().reverse().forEach(id=>{if(pd.data.unsupp){const u=S.units[id];if(u.tokens.suppression>0){u.tokens.suppression--;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'quita 1 Supresión'})}}else CardFx.push(S,{k:'choice',p:pd.p,eff:'cmdOpt',opts:pd.data.choose.slice(),data:{uid:id,card:pd.data.card}})})};
CardFx.effects.cmdOppPick=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const T=S.units[id];if(T&&T.order&&T.order.faceup){S.players[T.owner].pool.push(T.order.rank);T.order=null;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'devuelve su ficha de Orden a la reserva'})}}};
CardFx.effects.isbNum=(D,S,X,pd,ans,ev)=>{const n=+ans.choice,Q=S.players[pd.p],O=S.players[1-pd.p];if(!(n>=1))return;const mv=O.hand.filter(i=>i!==O.played&&D.commands[i].pip===n);O.hand=O.hand.filter(i=>!mv.includes(i));O.aside=(O.aside||[]).concat(mv);Q.isb={round:S.round,card:pd.data.card};ev.push({t:'cmdfx',card:'ISB Investigation',txt:'declara '+n+' pips: el rival aparta boca arriba '+(mv.length?mv.map(i=>D.commands[i].name).join(', '):'ninguna carta')+' hasta que juegue una carta en una Ronda posterior'})};
CardFx.effects.caMove=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],T=S.units[id];if(!T||T.defeated)return;CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:1,card:pd.data.card}})};
CardFx.effects.wmwUse=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated||!u.order)return;const rk=u.order.rank||rankU(D,u);u.order=null;S.players[u.owner].pool.push(rk);let rs=0;const dead=u.minis.filter(m=>m.dead);CardFx.effects.capDo(D,S,X,{p:u.owner,data:{uid:pd.data.uid,x:1,kind:'x',name:pd.data.card,nw:true}},{choice:'restore'},ev);if(u.tokens.suppression>0)u.tokens.suppression--;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'devuelve su Orden a la reserva'+(dead.length?', reanima 1 miniatura sin Heridas (tú eliges dónde colocarla)':'')+' y quita 1 Supresión'})};
CardFx.effects.implShuffle=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;const rk=u.order?u.order.rank:rankU(D,u);ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'sufre 1 Herida y baraja su ficha de Orden en la reserva'});CardFx.wound(D,S,pd.data.uid,1,ev,null);if(!u.defeated){u.order=null;S.players[u.owner].pool.push(rk)}};
CardFx.effects.cmdOpt=(D,S,X,pd,ans,ev)=>{give.D=D;const u=S.units[pd.data.uid],c=ans.choice,card=pd.data.card;if(c==='skip'||!u||u.defeated)return;
 if(/^heal\d$/.test(c)){let n=+c.slice(4);for(const m of u.minis){if(m.dead||!n)continue;const k=Math.min(n,m.wounds||0);m.wounds-=k;n-=k}ev.push({t:'cmdfx',card,unit:pd.data.uid,txt:'quita '+c.slice(4)+' Herida(s)'});return}
 if(c==='woundAct'){CardFx.wound(D,S,pd.data.uid,1,ev,null);if(!u.defeated&&S.cur&&S.cur.uid===pd.data.uid){S.cur.actions++;ev.push({t:'cmdfx',card,unit:pd.data.uid,txt:'sufre 1 Herida y gana 1 acción'})}return}
 if(TOK[c])return give(S,pd.data.uid,{[c]:1},ev,card);
 if(/^(aim|dodge|surge)2$/.test(c))return give(S,pd.data.uid,{[c.slice(0,-1)]:2},ev,card);
 if(c==='unsuppall'){u.tokens.suppression=0;ev.push({t:'cmdfx',card,unit:pd.data.uid,txt:'quita todas sus fichas de Supresión'});return}
 if(c==='recover'){recoverU(D,S,pd.data.uid,ev,card);return}
 if(c==='woundmove'){CardFx.wound(D,S,pd.data.uid,1,ev,null);ev.push({t:'cmdfx',card,unit:pd.data.uid,txt:'sufre 1 Herida y hace una acción de Movimiento gratuita'});if(!S.units[pd.data.uid].defeated)CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:D.units[S.units[pd.data.uid].def].speed,card}});return}
 if(c==='wound1'){CardFx.wound(D,S,pd.data.uid,1,ev,null);ev.push({t:'cmdfx',card,unit:pd.data.uid,txt:'sufre 1 Herida'});return}
 if(c==='unsupp'){u.tokens.suppression=Math.max(0,u.tokens.suppression-1);ev.push({t:'cmdfx',card,unit:pd.data.uid,txt:'quita 1 Supresión'});return}
 if(c==='move'||c==='movefull')CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:c==='move'?1:D.units[u.def].speed,card}})};
CardFx.effects.vmTgt=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[])CardFx.push(S,{k:'place',p:pd.p,eff:'vmPlace',uid:id,r:0,c:{},data:{card:pd.data.card}})};
CardFx.effects.vmPlace=(D,S,X,pd,ans,ev)=>{const u=S.units[pd.uid];if(!u||u.defeated)return;const li=u.minis.findIndex(m=>!m.dead);const L=u.minis[li];const pos=(ans.pos&&ans.pos.length===u.minis.length)?ans.pos:CardFx.formation(D,u,ans.x,ans.y,L.ang||0);
 u.minis.forEach((m,i)=>{if(!m.dead){m.x=pos[i].x;m.y=pos[i].y;m.ang=pos[i].ang}});ev.push({t:'cmdfx',card:pd.data.card,unit:pd.uid,txt:'es recolocada con la Fuerza'});
 if(u.owner!==pd.p){const Dc=req('./dice.js')||root.Dice;const n=u.minis.filter(m=>!m.dead).length;const fs=Dc.rollPool(X.rnd,'def',Array(n).fill('white')).map(d=>d.face);const w=fs.filter(f=>f==='block'||f==='surge').length;
  ev.push({t:'cmdfx',card:pd.data.card,unit:pd.uid,txt:'dados blancos de defensa → '+fs.join(', ')+': '+w+' Herida(s)'});if(w>0)CardFx.wound(D,S,pd.uid,w,ev,null)}};
CardFx.effects.incapTgt=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const V=S.units[id];if(!V||V.defeated)continue;CardFx.addSupp(D,S,id,3,ev);ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'gana 3 Supresión'});
 const rk=rankU(D,V);if(rk!=='Corps')continue; // ▲ = Corps
 if(V.activated)continue;const P=S.players[V.owner];
 if(V.order&&V.order.faceup){V.order.faceup=false;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'su Orden se voltea boca abajo'})}
 else if(!V.order){const i=P.pool.indexOf('Corps');if(i>=0){P.pool.splice(i,1);V.order={rank:'Corps',faceup:false};ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'recibe una Orden Corps boca abajo de su Reserva de Órdenes'})}}}};
CardFx.effects.squadPivot=(D,S,X,pd,ans,ev)=>{const U=S.units[pd.uid];if(!U||U.defeated||!U.deployed)return;if(!ans.skip&&isFinite(ans.x)){const li=U.minis.findIndex(m=>!m.dead);const L=U.minis[li];let d=Math.atan2(ans.y-L.y,ans.x-L.x)-L.ang;d=Math.atan2(Math.sin(d),Math.cos(d));d=Math.max(-Math.PI/2,Math.min(Math.PI/2,d));const na=L.ang+d;U.minis.forEach(m=>{if(!m.dead)m.ang=na});ev.push({t:'cmdfx',card:pd.data.card,unit:pd.uid,txt:'hace un Pivote gratuito'})}
 CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.uid,r:0,optional:true,c:{},data:{speed:1,card:pd.data.card}})};
CardFx.effects.cmdMove=(D,S,X,pd,ans,ev)=>{if(!ans.skip){ev.push({t:'cmdfx',card:pd.data.card,unit:pd.uid,txt:'se mueve'});X.moveFree(D,S,pd.uid,ans,pd.data.speed,ev,pd.data.jump?{jump:true}:pd.data.withdraw?{withdraw:true}:null)}if(pd.data.then==='observe4'&&S.units[pd.uid]&&!S.units[pd.uid].defeated)observe4(D,S,pd.p,pd.uid,pd.data.card,ev)};

// ---- armas impresas en cartas de mando ----
function upD(s){const d={};for(const p of String(s).split(',')){const m=/^(red|black|white)(\d)$/.exec(p.trim());if(m)d[m[1]]=(d[m[1]]||0)+ +m[2]}return d}
function cardWeapon(D,card){const c=D.commands.find(x=>x.name===card);const w=c&&c.weapons&&c.weapons[0];return w?{n:w[0],rng:w[1],dice:upD(w[2]),kw:String(w[3]||'').split(/,\s*/).filter(Boolean),minis:null,tmpCard:card}:null}
function withWeapon(D,S,uid,card,fn){const u=S.units[uid];const w=cardWeapon(D,card);if(!w)return null;(u.xw=u.xw||[]).push(w);const idx=Attack.weaponsOf(D,u).length-1;let r;try{r=fn(idx)}finally{const k=u.xw.indexOf(w);if(k>=0)u.xw.splice(k,1)}return r}
function cardTargets(D,S,uid,card,excl,beamLast){return withWeapon(D,S,uid,card,idx=>Object.keys(S.units).filter(t=>{const T=S.units[t];if(T.owner===S.units[uid].owner||T.defeated||!T.deployed||(excl||[]).includes(t))return false;
  if(beamLast){const L=S.units[beamLast];if(!L.minis.some((m,i)=>!m.dead&&T.minis.some((n,j)=>!n.dead&&Geo.gap(Attack.miniShape(D,L,i).shape,Attack.miniShape(D,T,j).shape)<=6.001)))return false}
  const po=Attack.poolOptions(D,S,uid,t,false,false,!!beamLast);return po.ok&&po.eligible.some(el=>el.weapons.includes(idx))}))||[]}
function offerAttack(D,S,p,uid,card,left,excl,roundIdx,beamLast){const u=S.units[uid];if(!u||u.defeated||!u.deployed||left<=0)return false;const ts=cardTargets(D,S,uid,card,excl,beamLast);if(!ts.length)return false;
 CardFx.push(S,{k:'choice',p,eff:'cmdAtk',opts:ts.map(t=>'atk:'+t).concat(['skip']),data:{uid,card,left,excl:excl||[],roundIdx:roundIdx===undefined?-1:roundIdx,beamLast:beamLast||null}});return true}
CardFx.effects.cmdAtk=(D,S,X,pd,ans,ev)=>{const m=/^atk:(.+)$/.exec(String(ans.choice||''));if(!m)return;const d=pd.data,t=m[1];if(d.roundIdx>=0&&S.cmdRound&&S.cmdRound[d.roundIdx])S.cmdRound[d.roundIdx].used=true;
 const r=withWeapon(D,S,d.uid,d.card,idx=>{const po=Attack.poolOptions(D,S,d.uid,t,false,false,!!d.beamLast);const el=po.ok&&po.eligible.find(e=>e.weapons.includes(idx));if(!el)return null;const pc=po.melee&&X.meleeContacts?X.meleeContacts(D,S):null;const rr=Attack.resolve(D,S,X.rnd,d.uid,t,[{mini:el.mini,weapon:idx}],{beam:!!d.beamLast});if(rr&&!rr.error&&pc)rr.prevC=pc;return rr});
 if(!r||r.error)return;ev.push({t:'cmdfx',card:d.card,unit:d.uid,txt:'ataca con el arma de la carta'},...r.events);
 CardFx.killHooks(D,S,d.uid,r,ev,X);
 for(const e of r.events){if(e.t==='suppress'&&CardFx.onSuppressed&&S.adv)CardFx.onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated'&&CardFx.onDefeated&&S.adv)CardFx.onDefeated(null,D,S,e.unit,d.uid,ev)}
 // Beam X del arma de la carta: hasta X ataques adicionales en cadena (Range 1 del último defensor)
 const bw=cardWeapon(D,d.card),bx=bw&&Attack.kwVal(bw.kw,'Beam');
 if(d.beamLast)offerAttack(D,S,pd.p,d.uid,d.card,d.left-1,d.excl.concat([t]),-1,t);
 else{offerAttack(D,S,pd.p,d.uid,d.card,d.left-1,d.excl.concat([t]),-1);if(bx)offerAttack(D,S,pd.p,d.uid,d.card,bx,d.excl.concat([t]),-1,t)}};
// efectos diferidos "At the start/end of X's next Activation": se resuelven una vez y se descartan (también al acabar la ronda)
function recoverU(D,S,uid,ev,card){CardFx.recoverFx(D,S,uid,ev);ev.push({t:'cmdfx',card,unit:uid,txt:'hace una acción de Recuperación'})}
function onAim(D,S,uid,ev){const u=S.units[uid],P=S.players[u.owner];if(P.played===null||D.commands[P.played].name!=='Take That, Clankers!')return;if(!(u.order&&u.order.faceup)||!FILT.cloneTrooper(D,u))return;u.rngPlus=true;ev.push({t:'cmdfx',card:'Take That, Clankers!',unit:uid,txt:'sus armas a distancia aumentan su alcance máximo en 1 (hasta 4) hasta el final de la Activación'})}
function standbyGone(D,S,uid,ev){const u=S.units[uid];if(!u||!(u.tokens.standby>0))return;if(!(S.cmdRound||[]).length)return;const P=S.players[u.owner];if(P.played===null||D.commands[P.played].name!=='A Disturbance in the Force')return;
 if(!(D.units[u.def].upgrades&&D.units[u.def].upgrades.Force>0)&&!(u.upgrades||[]).some(i=>D.upgrades[i]&&D.upgrades[i].type==='Force'))return;
 CardFx.push(S,{k:'choice',p:u.owner,eff:'cmdOpt',opts:['aim','dodge'],data:{uid,card:'A Disturbance in the Force',txt:'A Disturbance in the Force: gasta/pierde Standby; gana 1 ficha de Aim o de Dodge'}})}
function reconKeep(D,S,uid){const u=S.units[uid];if(!u||u.defeated||!(u.tokens.observation>0))return false;for(const r of S.cmdRound||[]){if(!r.recon||r.p===u.owner)continue;if(S.players[r.p].units.some(id=>{const v=S.units[id];return v&&!v.defeated&&v.deployed&&Attack.losUnits(D,S,uid,id)}))return true}return false}
// You Would Question Me? (Permanent): espejo Aim/Dodge entre Fifth Brother y Seventh Sister + Immobilize opcional del otro para +1 ficha
function questionCheck(D,S0,S,ev){if(!S||!S.units||!S0.units||S.over)return;let fb=null,ss=null,pl=null;
 for(const p of[0,1]){const P=S.players[p];if(!permOn(D,S,p,'You Would Question Me?'))continue;for(const id of P.units){const n=key(D.units[S.units[id].def].name);if(n===key('Fifth Brother'))fb=id;else if(n===key('Seventh Sister'))ss=id}pl=p}
 if(pl===null||!fb||!ss||S.units[fb].defeated||S.units[ss].defeated)return;
 const gains=[];for(const [a,b] of[[fb,ss],[ss,fb]]){const u=S.units[a],o=S0.units[a];if(!o)continue;for(const tok of['aim','dodge']){const g=(u.tokens[tok]||0)-(o.tokens[tok]||0)-((u.qRecv&&u.qRecv[tok])||0);if(g>0)gains.push([a,b,tok,g])}}
 for(const id of[fb,ss])delete S.units[id].qRecv;
 for(const [a,b,tok,g] of gains){const mirror=tok==='aim'?'dodge':'aim';
  if(a===fb){const t=S.units[b];t.tokens[mirror]=(t.tokens[mirror]||0)+g;(t.qRecv=t.qRecv||{})[mirror]=((t.qRecv||{})[mirror]||0)+g;ev.push({t:'cmdfx',card:'You Would Question Me?',unit:b,txt:'Seventh Sister gana '+g+' ficha(s) de '+TOK[mirror]})}
  CardFx.push(S,{k:'choice',p:pl,eff:'questionImm',opts:['use','skip'],data:{first:a,other:b,tok,txt:'You Would Question Me?: ¿'+D.units[S.units[b].def].name+' gana 1 ficha de Immobilize para que '+D.units[S.units[a].def].name+' gane 1 ficha adicional de '+TOK[tok]+'?'}})}}
CardFx.effects.questionImm=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const o=S.units[pd.data.other],f=S.units[pd.data.first];if(!o||!f||o.defeated||f.defeated)return;o.tokens.immobilize=(o.tokens.immobilize||0)+1;f.tokens[pd.data.tok]=(f.tokens[pd.data.tok]||0)+1;(f.qRecv=f.qRecv||{})[pd.data.tok]=((f.qRecv||{})[pd.data.tok]||0)+1;ev.push({t:'cmdfx',card:'You Would Question Me?',unit:pd.data.other,txt:'gana 1 Immobilize; la otra unidad gana 1 '+TOK[pd.data.tok]+' adicional'})};
function focusEnd(D,S,ev){for(const id in S.units){const u=S.units[id];if(!u.focusWt||u.defeated)continue;const w=u.minis.reduce((t,m)=>t+(m.dead?0:(m.wounds||0)),0);if(w>=u.focusWt){u.minis.forEach(m=>{m.dead=true});u.defeated=true;u.order=null;ev.push({t:'cmdfx',card:'Focused on the Kill',unit:id,txt:'IG-88 tiene Heridas ≥ su umbral al inicio de la Fase Final: es derrotado'},{t:'defeated',unit:id});if(CardFx.onDefeated)CardFx.onDefeated(null,D,S,id,null,ev)}}}
function focusLock(D,S,atkId,defId){const A=S.units[atkId],B=S.units[defId];if(!A||!B||!(B.tokens.bounty>0))return false;return !!A.focusWt&&permOn(D,S,A.owner,'Focused on the Kill')}
function eminence(D,S,uid,ev){const U=S.units[uid];if(!U||!FILT.trooper(D,U))return false;for(const r of S.cmdRound||[]){if(!r.eminence||r.p!==U.owner)continue;const m=S.units[r.eminence];if(!m||m.defeated||!m.deployed)continue;if(near(D,S,r.eminence,6,true,(D_,V)=>V===U).length){U.emRound=S.round;ev.push({t:'cmdfx',card:r.card,unit:uid,txt:'omite Rally y no puede ser Suprimida ni Entrar en Pánico'});return true}}return false}
function onMoveEnd(D,S,X,uid,ev){smsFollow(D,S,uid,ev);moveEndP(D,S,X,uid,ev);{const U0=S.units[uid],old=U0&&U0.prevPos;if(U0)delete U0.prevPos;baneMove(D,S,X,uid,old,ev)}const rr=onMoveEnd0(D,S,X,uid,ev);detWindow(D,S,uid);return rr}
function onMoveEnd0(D,S,X,uid,ev){const U=S.units[uid];if(!U||U.defeated||!U.deployed||!U.order||!U.order.faceup||!FILT.vehicle(D,U))return;
 for(const r of S.cmdRound||[]){if(!r.drive||r.used||r.p!==U.owner)continue;const cand=near(D,S,uid,3,0);if(!cand.length)continue;r.used=true; // Drive Them Out
  CardFx.push(S,{k:'units',p:r.p,eff:'driveOut',cand,min:1,max:1,data:{card:r.card,uid,txt:r.card+': elige 1 unidad enemiga a Range 1/2: tira 1 dado blanco de defensa por miniatura; 1 Herida por cada bloqueo o surge'}})}}
CardFx.effects.driveOut=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];const T=S.units[id];if(!T||T.defeated)return;const n=T.minis.filter(m=>!m.dead).length;let w=0;const fs=[];
 for(let i=0;i<n;i++){const f=CardFx.rollWhiteDef?CardFx.rollWhiteDef(X.rnd):(()=>{const r=Math.floor(X.rnd()*6);return r<1?'block':r<2?'surge':'blank'})();fs.push(f);if(f!=='blank')w++}
 ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'tirada de '+n+' dado(s) blanco(s) de defensa → '+fs.join(', ')+': '+w+' Herida(s)'});if(w>0)CardFx.wound(D,S,id,w,ev,pd.data.uid)};
function swiftDodge(D,S,defId){const B=S.units[defId];if(!B||B.defeated||!FILT.smalltrooper(D,B))return false;for(const r of S.cmdRound||[]){if(!r.swift||r.p!==B.owner)continue;for(const id of byName(D,S,r.p,'Ahsoka Tano')){if(id===defId)continue;const A=S.units[id];if(!A||A.defeated||!A.deployed)continue;if(A.minis.some((m,i)=>!m.dead&&B.minis.some((n,j)=>!n.dead&&Geo.gap(Attack.miniShape(D,A,i).shape,Attack.miniShape(D,B,j).shape)<=6.001)))return true}}return false}
function noSupp(D,S,uid){const U=S.units[uid];if(U&&U.emRound===S.round&&(S.cmdRound||[]).some(r=>r.eminence&&r.p===U.owner))return true;if(U&&(S.cmdRound||[]).some(r=>r.noSuppWho&&r.p===U.owner&&nameIs(D,U,r.noSuppWho)))return true;if(!U||!U.order||!U.order.faceup||!FILT.trooper(D,U))return false;return (S.cmdRound||[]).some(r=>r.noSupp&&r.p===U.owner)}
function handThing(D,S,defId){const B=S.units[defId];if(!B||B.defeated)return false;const P=S.players[B.owner];if(!P.hand.some(i=>D.commands[i].name==='The Hand Thing'))return false;const Los=(typeof require!=='undefined')?require('./los.js'):root.Los;
 for(const g of S.players[B.owner].units){const G=S.units[g];if(!G||G.defeated||!G.deployed)continue;const gi=G.minis.findIndex(m=>m.cp&&!m.dead&&D.upgrades[m.up]&&/^Grogu/.test(D.upgrades[m.up].name));if(gi<0)continue;
  const gm=Attack.miniShape(D,G,gi),W=Attack.worldOf(D,S);if(B.minis.some((m,i)=>{if(m.dead)return false;const bm=Attack.miniShape(D,B,i);return Geo.gap(gm.shape,bm.shape)<=6.001&&Los.hasLOS(gm,bm,W)}))return true}return false}
function onAct(D,S,X,uid,when,ev){give.D=D;if(when==='end')actEndP(D,S,uid,ev);if(when==='start'){chanceStart(D,S,uid,ev);smellAct(D,S,uid,ev)}
 if(when==='start'){const U0_=S.units[uid];if(U0_){storiesStart(D,S,uid,ev);fowStart(D,S,uid,ev);if(U0_.bhp2){U0_.bhp2=false;if(S.cur)S.cur.actions=Math.max(0,S.cur.actions-1);ev.push({t:'cmdfx',card:'Both Hunter and Prey',unit:uid,txt:'su segunda Activación: 1 acción menos'})}}}
 if(when==='start'){const U=S.units[uid],P=S.players[U.owner];if(U.carnage==='armed')U.carnage='live';const c=P.played!==null&&D.commands[P.played],sp=c&&SPEC[c.name];if(sp&&sp.allyStart){const f=sp.allyStart;
   if(U.order&&U.order.faceup&&(!f.only||FILT[f.only](D,U))&&(!f.notWho||key(D.units[U.def].name)!==key(f.notWho)))CardFx.push(S,{k:'choice',p:U.owner,eff:'cmdOpt',opts:f.choose.slice(),data:{uid,card:c.name}})}}
 if(when==='end'){const U=S.units[uid];if(U.xw)U.xw=U.xw.filter(w=>!w.tmpCard); // armas temporales de carta: solo durante la activación
  (S.cmdRound||[]).forEach((r,ri)=>{if(!r.endAtk||r.used||r.p!==U.owner||U.defeated)return;const rk=rankU(D,U);const fc=Attack.hasK(D,U,/^Field Commander/);if(r.endAtk.ranks.includes(rk)||(r.endAtk.fc&&fc))offerAttack(D,S,r.p,uid,r.card,1,[],ri)})}
 if(when==='start'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(!r.pairTok||r.p!==U.owner||U.defeated)continue; // Not Out of it Yet
   const pt=r.pairTok,mine=key(D.units[U.def].name);const other=mine===key(pt.a)?pt.b:mine===key(pt.b)?pt.a:null;if(!other)continue;
   if(byName(D,S,r.p,other).some(o=>{const O=S.units[o];return O&&!O.defeated&&O.deployed&&near(D,S,uid,pt.d,1).includes(o)}))give(S,uid,pt.tok,ev,r.card)}
 if(when==='start'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(!r.rebel||r.used||r.p===U.owner||U.defeated)continue; // I Rebel
   for(const j of byName(D,S,r.p,'Jyn Erso')){const J=S.units[j];if(!J||J.defeated||!J.deployed)continue;if(!U.minis.some((m,i)=>!m.dead&&J.minis.some((n,k)=>!n.dead&&Geo.gap(Attack.miniShape(D,U,i).shape,Attack.miniShape(D,J,k).shape)<=12.001)))continue;if(!Attack.losUnits(D,S,j,uid))continue;
    CardFx.push(S,{k:'choice',p:r.p,eff:'rebelAct',opts:['use','skip'],data:{uid:j,ri:S.cmdRound.indexOf(r),card:r.card,txt:r.card+': una unidad enemiga a Range 2 empieza su Activación. ¿Jyn Erso gana 1 Supresión para hacer un Movimiento y luego un Ataque gratuitos?'}});break}}
 if(when==='start'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(!r.cav||r.p!==U.owner||U.defeated||!FILT.vehicle(D,U))continue; // Armored Cavalry
   for(const m of byName(D,S,r.p,r.cav.who)){if(m===uid)continue;const M=S.units[m];if(!M||M.defeated||!M.deployed)continue;const opts=['skip'];
    if(!U.deployed)opts.push('dodge');else{const li=M.minis.findIndex(q=>!q.dead);if(li<0||!near(D,S,m,6,1).includes(uid))continue;const mm=M.minis[li],sh=U.minis.map((q,i)=>q.dead?null:{shape:Attack.miniShape(D,U,i).shape}).filter(Boolean);
     if(Attack.inArc(mm,sh,'Front',mm.ang))opts.push('dodge');if(Attack.inArc(mm,sh,'Sides',mm.ang))opts.push('aim');if(Attack.inArc(mm,sh,'Rear',mm.ang))opts.push('move')}
    if(opts.length>1)CardFx.push(S,{k:'choice',p:r.p,eff:'cavOpt',opts:Array.from(new Set(opts)),data:{uid,card:r.card,txt:r.card+': elige 1 efecto (Frente/indesplegada: Dodge · Lado: Aim · Trasera: Movimiento de Velocidad 1)',optl:{dodge:'Ganar Dodge',aim:'Ganar Aim',move:'Movimiento Vel. 1',skip:'Ninguno'}}});break}}
 if(when==='start'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(r.impl&&r.p===U.owner&&!U.defeated&&key(D.units[U.def].name)===key(r.impl.who)){r.impl.n++; // Implacable
   give(S,uid,{dodge:1},ev,r.card);if(r.impl.n===2&&S.cur&&S.cur.uid===uid){S.cur.actions=Math.max(0,S.cur.actions-1);ev.push({t:'cmdfx',card:r.card,unit:uid,txt:'en su 2ª Activación realiza 1 acción menos'})}}}
 if(when==='end'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(r.impl&&r.impl.n===1&&r.p===U.owner&&!U.defeated&&key(D.units[U.def].name)===key(r.impl.who))CardFx.push(S,{k:'choice',p:r.p,eff:'implShuffle',opts:['use','skip'],data:{uid,card:r.card,txt:r.card+': ¿sufre 1 Herida para barajar su ficha de Orden en la reserva?'}})}
 if(when==='start'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(r.squad&&!r.used&&r.p===U.owner&&!U.defeated&&key(D.units[U.def].name)===key(r.squad.who)){r.used=true; // Squadron, On Me: al inicio de la siguiente Activación de Marquand
   const cand=near(D,S,uid,6,1,(D2,V)=>/Vehicle$/.test(D2.units[V.def].type||'')&&V.deployed);for(const id of cand)CardFx.push(S,{k:'place',p:r.p,eff:'squadPivot',uid:id,r:0,optional:true,c:{},data:{card:r.card}})}}
 if(when==='end'&&S.cmdRound)for(const r of S.cmdRound){if(r.sacr&&!r.used&&r.p===S.units[uid].owner&&!S.units[uid].defeated&&key(D.units[S.units[uid].def].name)===key(r.sacr.who)){r.used=true; // Sacrifice: al final de la siguiente Activación de K-2SO
   const cand=near(D,S,uid,6,1,(D2,V)=>r.sacr.ranks.includes(rankU(D2,V))).filter(id=>Attack.standbyOk(D,S,uid,id,99));if(cand.length)CardFx.push(S,{k:'units',p:r.p,eff:'cmdSacr',cand,min:0,max:1,data:{uid,card:r.card}})}}
 if(when==='end'&&S.cmdRound)for(const r of S.cmdRound){if(r.enemyEnd&&S.units[uid].owner!==r.p&&!S.units[r.uid].defeated)give(S,r.uid,r.enemyEnd.tok,ev,r.card)}
 if(when==='start'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(r.ednf&&r.p===U.owner&&!U.defeated&&r.ednf.uids.includes(uid))CardFx.push(S,{k:'choice',p:r.p,eff:'ednfAim',opts:['use','skip'],data:{uid,card:r.card,txt:r.card+': ¿ganar 2 fichas de Aim? Si al final de la Activación no ha derrotado a ninguna unidad enemiga, sufrirá 2 Heridas.',optl:{use:'Ganar 2 Aim',skip:'No'}}})}
 if(when==='end'&&S.cmdRound)for(const r of S.cmdRound){const U=S.units[uid];if(r.ednf&&U&&r.p===U.owner&&U.ednfOn){U.ednfOn=false;if(!U.defeated&&!U.ednfKill){CardFx.wound(D,S,uid,2,ev,null);ev.push({t:'cmdfx',card:r.card,unit:uid,txt:'no derrotó a ninguna unidad enemiga: sufre 2 Heridas'})}U.ednfKill=false}}
 if(!S.cmdNext||!S.cmdNext.length)return;const keep=[];for(const n of S.cmdNext){if(n.uid!==uid||n.when!==when){keep.push(n);continue}
  if(S.units[uid].defeated)continue;if(n.tok)give(S,uid,n.tok,ev,n.card);if(n.aura)for(const t of near(D,S,uid,n.aura.d,n.aura.own,n.aura.only?FILT[n.aura.only]:null))give(S,t,n.aura.tok,ev,n.card);if(n.speedDown){const U9=S.units[uid],cur=Math.max(0,D.units[U9.def].speed+(U9.speedAdd||0)),d=Math.min(n.speedDown,Math.max(0,cur-1));if(d>0){U9.speedAdd=(U9.speedAdd||0)-d;U9.speedAct=(U9.speedAct||0)-d;ev.push({t:'cmdfx',card:n.card,unit:uid,txt:'reduce su Velocidad máxima en '+d+' durante esta activación'})}}if(n.kwAct){const U8=S.units[uid];n.kwAct.forEach(k=>{(U8.kwAdd=U8.kwAdd||[]).push(k);(U8.kwAct=U8.kwAct||[]).push(k)});ev.push({t:'cmdfx',card:n.card,unit:uid,txt:'gana '+n.kwAct.join(', ')+' durante esta activación'})}if(n.choose)CardFx.push(S,{k:'choice',p:n.p,eff:'cmdOpt',opts:n.choose.slice(),data:{uid,card:n.card}});if(n.recover)recoverU(D,S,uid,ev,n.card);if(n.control&&S.units[uid].tokens.suppression>0){const k=S.units[uid].tokens.suppression;CardFx.push(S,{k:'choice',p:n.p,eff:'ctrlN',opts:Array.from({length:k+1},(_,i)=>String(i)),data:{uid,card:n.card,txt:n.card+': ¿cuántas fichas de Supresión quita Cad Bane? (otra unidad a Range 2 gana 1 por cada una)'}})}if(n.tokIfUp&&S.units[uid].order&&S.units[uid].order.faceup)give(S,uid,n.tokIfUp,ev,n.card);if(n.grantWB&&S.cur&&S.cur.uid===uid){S.cur.wb=true;ev.push({t:'cmdfx',card:n.card,unit:uid,txt:'gana la acción Whistling Birds durante esta activación'})}
  if(n.ntoStart&&holdsPoi(D,S,uid)){give(S,uid,{aim:2},ev,n.card);const U7=S.units[uid];['Marksman'].forEach(k=>{(U7.kwAdd=U7.kwAdd||[]).push(k);(U7.kwAct=U7.kwAct||[]).push(k)});ev.push({t:'cmdfx',card:n.card,unit:uid,txt:'gana Marksman durante esta activación'})}
  if(n.ntoEnd&&holdsPoi(D,S,uid)){give(S,uid,{dodge:2},ev,n.card);if((S.units[uid].tokens.suppression||0)>0)CardFx.push(S,{k:'choice',p:n.p,eff:'cmdOpt',opts:['unsuppall','skip'],data:{uid,card:n.card,txt:n.card+': ¿quitas todas sus fichas de Supresión?'}})}
  if(n.bhp)CardFx.push(S,{k:'choice',p:n.p,eff:'bhpUse',opts:['use','skip'],data:{uid,card:n.card,txt:n.card+': ¿La Armera sufre 1 Herida para barajar su ficha de Orden en la reserva (podrá activarse otra vez con 1 acción menos)?'}});
  if(n.cardDup)S.units[uid].cardDup=n.cardDup;if(n.cardDupOff)S.units[uid].cardDup=false;
  if(n.noAtk)S.units[uid].noAtkAct=true;if(n.noAtkOff)S.units[uid].noAtkAct=false;
  if(n.sith){const v=byName(D,S,n.p,'Asajj Ventress').find(id=>{const V=S.units[id];return !V.defeated&&V.deployed&&!V.activated&&!(V.order&&!V.order.faceup)});if(v)CardFx.push(S,{k:'choice',p:n.p,eff:'sithAct',opts:['ok'],data:{uid:v,card:n.card,txt:n.card+': Asajj Ventress se activa ahora (no tiene Orden boca abajo)'}})}
  if(n.chain){const t=byName(D,S,n.p,n.chain.who).find(id=>{const V=S.units[id];return id!==uid&&!V.defeated&&V.deployed&&!V.activated&&V.order&&V.order.faceup});if(t)CardFx.push(S,{k:'choice',p:n.p,eff:'chainAct',opts:['use','skip'],data:{uid:t,card:n.card,txt:n.card+': ¿activa '+D.units[S.units[t].def].name+' ahora?'}})}
  if(n.chainPick){const cand=near(D,S,uid,n.chainPick.d,1,(D2,V)=>!V.activated&&V.order&&V.order.faceup);if(cand.length)CardFx.push(S,{k:'units',p:n.p,eff:'chainPick',cand,min:0,max:1,data:{card:n.card,txt:n.card+': puedes elegir una unidad aliada a Range 2 con Orden boca arriba: se activa'}})}
  if(n.moveOther){for(const t of byName(D,S,n.p,n.moveOther.who))if(t!==uid&&!S.units[t].defeated&&S.units[t].deployed)CardFx.push(S,{k:'place',p:n.p,eff:'cmdMove',uid:t,r:0,optional:true,c:{},data:{speed:n.moveOther.speed,card:n.card}})}if(n.freeAtk&&S.units[uid].deployed&&S.units[uid].minis.some(m=>!m.dead&&m.x!==null&&m.x!==undefined)){const op=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===n.p||E_.defeated||!E_.deployed)continue;if(Attack.autoChoices(D,S,uid,eid))op.push('atk:'+eid)}if(op.length>1)CardFx.push(S,{k:'choice',p:n.p,eff:'freeatk',opts:op,data:{uid,txt:n.card+': ¿haces una acción de Ataque gratuita?'}})}if(n.addWeapon){const w=cardWeapon(D,n.card);if(w){(S.units[uid].xw=S.units[uid].xw||[]).push(w);ev.push({t:'cmdfx',card:n.card,unit:uid,txt:'gana el arma '+w.n+' durante esta activación'})}}if(n.attack)offerAttack(D,S,n.p,uid,n.card,n.attack.n,[],-1);if(n.pickAura){const cand=nearSelf(D,S,uid,n.pickAura.d,1,n.pickAura.only?FILT[n.pickAura.only]:null).filter(t=>S.units[t].tokens.suppression>0);if(cand.length)CardFx.push(S,{k:'units',p:n.p,eff:'cmdPickOpt',cand,min:0,max:cand.length,data:{unsupp:true,card:n.card}})}if(n.choose)CardFx.push(S,{k:'choice',p:n.p,eff:'cmdOpt',opts:n.choose.slice(),data:{uid,card:n.card}})}
 S.cmdNext=keep}
function noteDefeats(D,S,ev){if(!S.cur||!S.cur.uid||!S.units[S.cur.uid])return;const U=S.units[S.cur.uid];
 for(const e of ev){if(e.t!=='defeated'||e.ednfSeen)continue;e.ednfSeen=1;const V=S.units[e.unit];if(!V||V.owner===U.owner)continue;U.ednfKill=true;
  if(['Special Forces','Corps'].includes(rankU(D,V)))for(const r of S.cmdRound||[])if(r.ednf&&r.p===U.owner&&r.ednf.uids.includes(S.cur.uid))r.ednf.vp=true}}
function ednfVp(D,S,ev){for(const r of S.cmdRound||[]){if(r.ednf&&r.ednf.vp&&!r.ednf.paid){r.ednf.paid=true;S.vp[r.p]+=1;ev.push({t:'vp',p:r.p,n:1,why:r.card})}}}
function endRound(S){for(const id in S.units){const u=S.units[id];u.cardDup=false;if(u.cardTok){delete S.units[id];continue}u.noAtkAct=false;u.noAtkRound=false;if(u.smsKw){const i=(u.kwAdd||[]).indexOf('Deflect');if(i>=0)u.kwAdd.splice(i,1);u.smsKw=false}if(u.kwBB){for(const k of u.kwBB){const i=(u.kwAdd||[]).indexOf(k);if(i>=0)u.kwAdd.splice(i,1)}u.kwBB=null}if(u.bbSp){u.speedAdd=(u.speedAdd||0)-u.bbSp;u.bbSp=0}u.bbSupp=false}S.noRangedAt=[];S.distract=[];for(const id in S.units)S.units[id].incLost=false;S.cmdNext=[];S.cmdRound=[];S.cmdDyn=[];for(const id in S.units){const u=S.units[id];if(u.kwDyn&&u.kwDyn.length){for(const k of u.kwDyn){const i=(u.kwAdd||[]).indexOf(k);if(i>=0)u.kwAdd.splice(i,1)}u.kwDyn=[]}}}
// palabras clave "mientras la unidad tenga una ficha de Orden bocarriba": se recalculan en cada settle
// Eyes on the Prize: X (glosario): mientras el líder está a Half-Range de una ficha de Objetivo o la sostiene, la unidad tiene las palabras clave indicadas
function refreshEyes(D,S){const At=req('./attack.js')||root.Attack;const toks=[...((S.mission&&S.mission.poi)||[]).filter(q=>!q.destroyed).map(q=>({x:q.x,y:q.y,r:q.r||1})),...(S.objs||[]).filter(o=>o.kind==='sec'&&!o.holder).map(o=>({x:o.x,y:o.y,r:o.r||0.5}))];
 for(const id in S.units){const u=S.units[id];const ks=u.defeated?[]:At.ukw(D,u).filter(k=>/^Eyes on the Prize: /i.test(k));
  let want=[];if(ks.length&&u.deployed){const li=u.minis.findIndex(m=>!m.dead),near=li>=0&&toks.some(o=>Geo.gap(At.miniShape(D,u,li).shape,{t:'c',x:o.x,y:o.y,r:o.r})<=3.001);
   if(near||(u.holds&&u.holds.length))for(const k of ks)want.push(...k.replace(/^Eyes on the Prize: /i,'').split(/,\s*|\s+and\s+/).map(x=>x.trim()).filter(Boolean))}
  const cur=u.kwEyes||[];if(cur.join('|')===want.join('|'))continue;for(const k of cur){const i=(u.kwAdd||[]).indexOf(k);if(i>=0)u.kwAdd.splice(i,1)}u.kwAdd=(u.kwAdd||[]).concat(want);u.kwEyes=want}}
function seizeFeed(D,S,uid,tok){if(!['aim','dodge','surge'].includes(tok))return;const U=S.units[uid];if(!U||U.cardTok)return;for(const id in S.units){const V=S.units[id];if(!V.cardTok||V.owner===U.owner)continue;const M=S.units[V.maul];if(!M||M.defeated||!M.deployed)continue;if(M.minis.some((a,i)=>!a.dead&&U.minis.some((b,j)=>!b.dead&&Geo.gap(Attack.miniShape(D,M,i).shape,Attack.miniShape(D,U,j).shape)<=6.001))){V.tokens[tok]=(V.tokens[tok]||0)+1}}}
// They Too Will Suffer: al final de la Fase de Mando el rival devuelve a su reserva la Orden boca arriba de una unidad Corps/SF/Support/Heavy
function endCommand(D,S,ev){for(const r of S.cmdRound||[]){if(!r.ttw||r.done)continue;r.done=true;const o=1-r.p;const cand=S.players[o].units.filter(id=>{const V=S.units[id];return V&&!V.defeated&&V.deployed&&V.order&&V.order.faceup&&['Operative','Special Forces','Support','Heavy'].includes(rankU(D,V))});
  ev.push({t:'cmdfx',card:r.card,txt:'el rival debe devolver a su reserva la Orden boca arriba de una de sus unidades Operative, Special Forces, Support o Heavy'+(cand.length?'':' (no tiene ninguna)')});if(cand.length)CardFx.push(S,{k:'units',p:o,eff:'ttwReturn',cand,min:1,max:1,data:{card:r.card,txt:r.card+': devuelve a tu reserva la Orden boca arriba de una unidad Operative, Special Forces, Support o Heavy'}})}}
CardFx.effects.ttwReturn=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],V=S.units[id];if(!V||V.defeated||!V.order)return;const rk=V.order.rank||rankU(D,V);V.order=null;S.players[V.owner].pool.push(rk);ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'devuelve su Orden a la reserva'})};
CardFx.effects.ttwRank=(D,S,X,pd,ans,ev)=>{S.ttwDraw={p:pd.data.drawer,rank:ans.choice==='skip'?null:ans.choice};if(ans.choice!=='skip')ev.push({t:'cmdfx',card:pd.data.card,txt:'obliga al rival a robar una ficha de rango '+ans.choice})};
function smsPlace(D,S,cid,yid){const C=S.units[cid],Y=S.units[yid];const ci=C.minis.findIndex(m=>!m.dead),yi=Y.minis.findIndex(m=>!m.dead);if(ci<0||yi<0)return false;const L=C.minis[ci],M=Y.minis[yi];const ck=Geo.baseKey(D.units[C.def]),yk=Geo.baseKey(D.units[Y.def]);const rr=(Geo.baseShape(ck,0,0,0).r||1)+(Geo.baseShape(yk,0,0,0).r||1)+0.002;const occ=[];for(const id in S.units){const O=S.units[id];if(O.defeated||!O.deployed)continue;O.minis.forEach((mm,k)=>{if(mm.dead||(id===yid&&k===yi))return;occ.push(Geo.baseShape(Geo.baseKey(D.units[O.def]),mm.x,mm.y,mm.ang))})}
 const a0=Math.atan2(M.y-L.y,M.x-L.x);for(let k=0;k<24;k++){const a=a0+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/12;const x=L.x+Math.cos(a)*rr,y=L.y+Math.sin(a)*rr;const sh=Geo.baseShape(yk,x,y,M.ang||0);if(!Geo.inField(sh,S.format))continue;if(occ.some(o=>Geo.overlap(sh,o)))continue;M.x=x;M.y=y;return true}return false}
// Size Matters Sometimes: Yoda aliado en contacto de peana con Chewbacca (activo esta Ronda)
function smsPair(D,S,cid){for(const r of S.cmdRound||[]){if(!r.sms||r.sms.chew!==cid)continue;const C=S.units[cid],Y=S.units[r.sms.yoda];if(!C||!Y||C.defeated||Y.defeated||!Y.deployed)continue;if(C.minis.some((a,i)=>!a.dead&&Y.minis.some((b,j)=>!b.dead&&Geo.inContact(Attack.miniShape(D,C,i).shape,Attack.miniShape(D,Y,j).shape))))return r.sms.yoda}return null}
function smsFollow(D,S,uid,ev){for(const r of S.cmdRound||[]){if(!r.sms||r.sms.chew!==uid)continue;const C=S.units[uid],Y=S.units[r.sms.yoda];if(!C||!Y||C.defeated||Y.defeated||!Y.deployed)continue;if(smsPlace(D,S,uid,r.sms.yoda))ev.push({t:'cmdfx',card:r.card,unit:r.sms.yoda,txt:'Yoda se recoloca en contacto de peana con Chewbacca'})}}
function smsRefresh(D,S){for(const r of S.cmdRound||[]){if(!r.sms)continue;const U=S.units[r.sms.chew];if(!U)continue;const want=!!smsPair(D,S,r.sms.chew);if(want&&!U.smsKw){(U.kwAdd=U.kwAdd||[]).push('Deflect');U.smsKw=true}else if(!want&&U.smsKw){const i=(U.kwAdd||[]).indexOf('Deflect');if(i>=0)U.kwAdd.splice(i,1);U.smsKw=false}}}
function bbRefresh(D,S){const act=(S.cmdRound||[]).filter(r=>r.bb);for(const id in S.units){const U=S.units[id];if(!U||!(U.kwBB||U.bbSp||U.bbSupp)&&!act.length)continue;const mine=act.some(r=>r.p===U.owner&&!U.defeated&&key(D.units[U.def].name)===key('The Bad Batch'));
  const has=n=>mine&&U.minis.some(m=>!m.dead&&m.up!==undefined&&m.up!==null&&D.upgrades[m.up]&&D.upgrades[m.up].name.indexOf(n)===0);
  const want=[];if(has('Tech'))want.push('Tactical 1');if(has('Echo'))want.push('Reliable 1');if(has('Crosshair'))want.push('Precise 1');if(has('Omega'))want.push('Inspire 1');
  const cur=U.kwBB||[];if(cur.join('|')!==want.join('|')){for(const k of cur){const i=(U.kwAdd||[]).indexOf(k);if(i>=0)U.kwAdd.splice(i,1)}U.kwAdd=(U.kwAdd||[]).concat(want);U.kwBB=want}
  const sp=has('Hunter')?1:0;if(sp!==(U.bbSp||0)){U.speedAdd=(U.speedAdd||0)+sp-(U.bbSp||0);U.bbSp=sp}U.bbSupp=has('Wrecker')}}
function ccRefresh(D,S){const act=(S.cmdRound||[]).filter(r=>r.cc);for(const id in S.units){const u=S.units[id];if(!u||u.cardTok)continue;const want=!u.defeated&&u.deployed!==false&&act.some(r=>r.p===u.owner)&&FILT.brightTree(D,u)&&!!(u.order&&u.order.faceup);if(want&&!u.ccDash){u.ccDash=true;if(!u.courDash)u.courDash=true;else u.ccKeep=true}else if(!want&&u.ccDash){u.ccDash=false;if(!u.ccKeep)u.courDash=false;u.ccKeep=false}}}
function refreshDyn(D,S){try{ccRefresh(D,S)}catch(e){}try{bbRefresh(D,S)}catch(e){}try{smsRefresh(D,S)}catch(e){}try{refreshEyes(D,S)}catch(e){}try{refreshLeaders(D,S)}catch(e){}if(!(S.cmdDyn&&S.cmdDyn.length)&&!S._hadDyn)return;S._hadDyn=!!(S.cmdDyn&&S.cmdDyn.length);for(const id in S.units){const u=S.units[id];const want=[];if(!u.defeated)for(const d of S.cmdDyn||[]){if(d.p!==u.owner)continue;if(!d.anyOrder&&!(u.order&&u.order.faceup))continue;if(d.scope==='issued'&&!d.issued.includes(id))continue;if(d.only&&!FILT[d.only](D,u))continue;if(d.nearOf&&!near(D,S,id,d.nearD,1,FILT[d.nearOf]).length)continue;want.push(...d.kw)}
  const cur=u.kwDyn||[];if(cur.join('|')===want.join('|'))continue;for(const k of cur){const i=(u.kwAdd||[]).indexOf(k);if(i>=0)u.kwAdd.splice(i,1)}u.kwAdd=(u.kwAdd||[]).concat(want);u.kwDyn=want}}
// tras resolver un ataque de una unidad del jugador p
function afterAttack(D,S,X,p,uid,target,info,ev){detWindow(D,S,uid);afterAttackP(D,S,X,p,uid,target,info,ev);
 if((S.cmdRound||[]).some(r=>r.ots&&r.p===p)){const A0=S.units[uid],T0=S.units[target];if(A0&&T0&&!A0.token&&T0.owner!==p&&!T0.defeated&&T0.deployed&&(A0.aff||D.units[A0.def].aff)==='Children of the Watch'&&T0.order&&T0.order.faceup){ // Out of the Shadows: tras el ataque, la ficha de Orden boca arriba del defensor se baraja en su reserva y gana 1 Supresión
  const P0=S.players[T0.owner];T0.order=null;T0.activated=false;P0.pool.push(rankU(D,T0));shuffleX(P0.pool,X.rnd);give(S,target,{suppression:1},ev,'Out of the Shadows');ev.push({t:'cmdfx',card:'Out of the Shadows',unit:target,txt:'su ficha de Orden se baraja en la reserva y gana 1 Supresión'})}}for(const r of S.cmdRound||[]){if(!r.ednf||r.p!==p||!r.ednf.uids.includes(uid))continue;for(const e of (info.events||[])){if(e.t!=='defeated'||!S.units[e.unit]||S.units[e.unit].owner===p)continue;if(S.units[uid])S.units[uid].ednfKill=true;if(['Special Forces','Corps'].includes(rankU(D,S.units[e.unit])))r.ednf.vp=true}}for(const r of S.cmdRound||[]){if(r.r2move===uid&&S.units[uid]&&!S.units[uid].defeated&&S.units[uid].deployed)CardFx.push(S,{k:'place',p,eff:'cmdMove',uid,r:0,optional:true,c:{},data:{speed:D.units[S.units[uid].def].speed,card:r.card}})}{const Ua=S.units[uid];if(Ua&&Ua.caSpent){Ua.caSpent=false;const cd=near(D,S,uid,6,1,FILT.cloneTrooper);if(cd.length)CardFx.push(S,{k:'units',p,eff:'caMove',cand:cd,min:0,max:1,data:{card:'Combined Arms',txt:'Combined Arms: un Clone Trooper aliado a Range 1 del Vehículo puede hacer un Move de Velocidad 1'}})}}{const pd_=1-p;for(const d of S.cmdDyn||[]){if(d.card!=='Have I Ever Let You Down?'||d.p!==pd_||!d.issued.includes(target)||!(info.wounds>0))continue; // Have I Ever Let You Down?
  const T=S.units[target],A=S.units[uid];if(!T||!A||A.defeated||!A.deployed)continue;
  for(const cd of byName(D,S,pd_,'Clone Commander Cody')){const C=S.units[cd];if(!C||C.defeated||!C.deployed||cd===uid)continue;
   const w=(a,b,r)=>a.minis.some((m,i)=>!m.dead&&b.minis.some((n,j)=>!n.dead&&Geo.gap(Attack.miniShape(D,a,i).shape,Attack.miniShape(D,b,j).shape)<=r+0.001));
   if(!(cd===target||w(C,T,6))||!w(C,A,24)||!Attack.losUnits(D,S,cd,uid)||!Attack.autoChoices(D,S,cd,uid))continue;
   CardFx.push(S,{k:'choice',p:pd_,eff:'freeatk',opts:['skip','atk:'+uid],data:{uid:cd,txt:d.card+': una unidad con tu Orden de esta carta sufrió Heridas. ¿Clone Commander Cody ataca a la unidad atacante?'}});break}}}
{{const P0=S.players[p],U0=S.units[uid],T1=S.units[target];if(P0.played!==null&&D.commands[P0.played].name==='Ruthless Tactics'&&info.ranged&&U0&&U0.order&&U0.order.faceup&&T1&&!T1.defeated){T1.tokens.observation=(T1.tokens.observation||0)+1;ev.push({t:'cmdfx',card:'Ruthless Tactics',unit:target,txt:'gana 1 Observation'})}}const Q=S.players[1-p];const oc=Q.played!==null&&D.commands[Q.played],os=oc&&SPEC[oc.name];const T0=S.units[target];
  if(os&&os.reflect&&T0&&T0.owner===1-p&&key(D.units[T0.def].name)===key(os.reflect)&&info.wounds>0&&!S.units[uid].defeated){ev.push({t:'cmdfx',card:oc.name,unit:uid,txt:'sufre '+info.wounds+' Herida(s)'});CardFx.wound(D,S,uid,info.wounds,ev,target)}}
 const P=S.players[p];if(P.played===null)return;const c=D.commands[P.played],sp=SPEC[c.name];
 if(sp&&sp.round&&sp.round.son){const r=(S.cmdRound||[]).find(q=>q.son&&q.p===p);const A0=S.units[uid];if(r&&!r.used&&A0&&!A0.defeated&&key(D.units[A0.def].name)===key('Luke Skywalker')&&!info.oddsFree){r.used=true; // Son of Skywalker: 1er ataque de la Ronda
  const op=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===A0.owner||E_.defeated||!E_.deployed)continue;if(Attack.autoChoices(D,S,uid,eid))op.push('atk:'+eid)}
  if(op.length>1)CardFx.push(S,{k:'choice',p,eff:'freeatk',opts:op,data:{uid,txt:c.name+': ¿haces una acción de Ataque gratuita?'}})}}
 if(!sp||!sp.afterAtk)return;const A=S.units[uid],T=S.units[target],f=sp.afterAtk;
 if(f.relres){const dy=(S.cmdDyn||[]).find(q=>q.p===p&&q.card===c.name);if(!dy||!dy.issued.includes(uid)||!A||A.defeated||S.rrTurn===S.tseq)return;S.rrTurn=S.tseq;give(S,uid,{surge:2},ev,c.name);if(T&&!T.defeated)give(S,target,{observation:2},ev,c.name);return}
 if(f.fsi||f.disap){const A1=S.units[uid],T1=S.units[target];if(!A1||A1.defeated||!T1||key(D.units[A1.def].name)!==key('Count Dooku'))return;
  if(f.fsi){if(!T1.defeated)give(S,target,{suppression:2},ev,c.name);return} // Fear, Surprise, Intimidation
  if(info.ranged&&!T1.defeated&&/Trooper$/.test((D.units[T1.def].type||'').trim()))CardFx.push(S,{k:'place',p,eff:'cmdMove',uid:target,r:0,optional:true,c:{},data:{speed:2,card:c.name}});return} // You Disappoint Me
 if(f.odds){ // I Like Those Odds: tras el Ataque de Din Djarin, puede atacar a una unidad distinta (1 vez por acción de Ataque)
  if(!A||A.defeated||key(D.units[A.def].name)!==key('Din Djarin')||info.oddsFree||!(S.cur&&S.cur.uid===uid))return;const tag=(S.cur.done||[]).length;if(S.cur.oddsAt===tag)return;S.cur.oddsAt=tag;
  const op=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===A.owner||E_.defeated||!E_.deployed||eid===target)continue;if(Attack.autoChoices(D,S,uid,eid))op.push('atk:'+eid)}
  if(op.length>1)CardFx.push(S,{k:'choice',p,eff:'freeatk',opts:op,data:{uid,txt:c.name+': ¿atacas a una unidad distinta?'}});return}
 if(!A||A.defeated||!f.atk.includes(rankU(D,A)))return;if(f.ranged&&!info.ranged)return;if(f.needAim&&!(info.aimSpent>0))return;
 if(f.give){const cand=near(D,S,uid,12,1);if(cand.length)CardFx.push(S,{k:'choice',p,eff:'cmdGive',opts:cand.concat(['skip']),data:{tok:f.give,card:c.name}})}
 if(f.returnOrder&&T&&!T.defeated&&T.order&&T.order.faceup){S.players[T.owner].pool.push(T.order.rank);T.order=null;ev.push({t:'cmdfx',card:c.name,unit:target,txt:'devuelve su ficha de Orden a la reserva'})}}
CardFx.effects.otPick=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id||!S.units[id]||S.units[id].defeated)return;const p=pd.p,cm=S.players[p].commander;const opts=['move'];
 if(cm&&S.units[cm]&&!S.units[cm].defeated&&!S.units[id].order&&CardFx.canBeIssued(D,S,id,cm))opts.unshift('order');opts.push('skip');
 CardFx.push(S,{k:'choice',p,eff:'otAct',opts,data:{uid:id,card:pd.data.card,txt:pd.data.card+': '+D.units[S.units[id].def].name+' puede recibir una Orden del Commander nominado o hacer un Move de Velocidad 1',optl:{order:'Recibir una Orden',move:'Move de Velocidad 1',skip:'Nada'}}})};
CardFx.effects.otAct=(D,S,X,pd,ans,ev)=>{const id=pd.data.uid,u=S.units[id],p=pd.p;if(!u||u.defeated||ans.choice==='skip')return;
 if(ans.choice==='order'){CardFx.effects.coordinate(D,S,X,{p,data:{src:S.players[p].commander}},{uids:[id]},ev);return}
 if(ans.choice==='move'){ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'hace un Move de Velocidad 1'});CardFx.push(S,{k:'place',p,eff:'irrMove',uid:id,r:0,optional:true,c:{},data:{speed:1,name:pd.data.card}})}};
CardFx.effects.cmdGive=(D,S,X,pd,ans,ev)=>{give.D=D;if(ans.choice==='skip'||!S.units[ans.choice]||S.units[ans.choice].defeated)return;give(S,ans.choice,{[pd.data.tok]:1},ev,pd.data.card)};
// al empezar la Fase de Activación
function actStart(D,S,X,ev){const b=S.blue||0;[b,1-b].forEach(p=>{const P=S.players[p];if(P.played===null)return;const c=D.commands[P.played],sp=SPEC[c.name];
  if(sp&&sp.arch)archStart(D,S,p,c.name,ev);
  if(sp&&sp.graphs)graphsStart(D,S,p,ev);
  if(sp&&sp.smell)smellStart(D,S,p,c.name,ev);
  if(sp&&sp.oppPick){const cand=S.players[1-p].units.filter(id=>{const u=S.units[id];return !u.defeated&&u.order&&u.order.faceup&&rankU(D,u)!==sp.oppPick.notRank});if(cand.length)CardFx.push(S,{k:'units',p:1-p,eff:'cmdOppPick',cand,min:1,max:1,data:{card:c.name}})}
  if(sp&&sp.overtop){const sc=S.players[p].units.filter(id=>{const u=S.units[id];return u&&!u.defeated&&u.deployed&&['Commander','Operative'].includes(rankU(D,u))});
   for(const id of sc){CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:['aim','dodge'],data:{uid:id,card:c.name,txt:c.name+': '+D.units[S.units[id].def].name+' gana 1 Aim o 1 Dodge'}})}
   for(const id of sc){const cand=nearSelf(D,S,id,12,1);if(cand.length)CardFx.push(S,{k:'units',p,eff:'otPick',cand,min:0,max:1,data:{src:id,card:c.name,txt:c.name+': elige una unidad aliada a Range 2 de '+D.units[S.units[id].def].name+' (puede recibir una Orden del Commander nominado o hacer un Move de Velocidad 1)'}})}}
  if(sp&&sp.smokeFree){const R2=S.players[p].commander&&S.units[S.players[p].commander];if(R2&&!R2.defeated&&R2.deployed)CardFx.push(S,{k:'choice',p,eff:'smokeFree',opts:['use','skip'],data:{uid:S.players[p].commander,card:c.name,txt:c.name+': R2-D2 puede hacer una acción libre Smoke 1 ahora (antes de la primera activación)',optl:{use:'Hacer Smoke 1 (libre)',skip:'No hacerla'}}})}
  if(sp&&sp.enemyTok)for(const id of byName(D,S,p,sp.enemyTok.who)){const n=near(D,S,id,sp.enemyTok.d,0).length;for(let i=0;i<n;i++)CardFx.push(S,{k:'choice',p,eff:'cmdOpt',opts:sp.enemyTok.choose.concat(['skip']),data:{uid:id,card:c.name,txt:c.name+': puedes ganar 1 ficha por cada unidad enemiga a Range '+sp.enemyTok.d/6+' ('+(i+1)+'/'+n+')'}})}
  if(sp&&sp.actAtk){const cand=S.players[p].units.filter(id=>{const u=S.units[id];return !u.defeated&&u.deployed&&FILT[sp.actAtk.only](D,u)});if(cand.length)CardFx.push(S,{k:'units',p,eff:'cmdAtkUnit',cand,min:0,max:1,data:{card:c.name,txt:c.name+': ¿qué unidad hace el ataque con el arma de la carta? (puedes no hacerlo)'}})}
  if(sp&&sp.actStart2){for(const id of byName(D,S,p,sp.actStart2.who)){const U=S.units[id];if(!U||U.defeated||!U.deployed)continue; // A Simple Man
    if(U.order&&U.order.faceup){const cand=nearSelf(D,S,id,sp.actStart2.d,1);if(cand.length)CardFx.push(S,{k:'units',p,eff:'simpleMan',cand,min:0,max:1,data:{card:c.name,txt:c.name+': una unidad aliada a Range 1 de Boba Fett puede hacer un Movimiento de Velocidad 1'}})}
    else{give(S,id,{aim:1},ev,c.name);U.rngRd={r:S.round,cap:5};addKw(S,id,['Marksman'],ev,c.name);ev.push({t:'cmdfx',card:c.name,unit:id,txt:'+1 alcance a sus armas a distancia (máx. 5) y Marksman esta Ronda'})}}}
  if(sp&&sp.actStart3){const cand=S.players[p].units.filter(id=>{const u=S.units[id];return !u.defeated&&u.deployed&&u.order&&u.order.faceup&&key(D.units[u.def].name)===key(sp.actStart3.who)}); // You Have Something I Want
   if(cand.length)CardFx.push(S,{k:'units',p,eff:'yhTgt',cand,min:1,max:1,data:{card:c.name,txt:c.name+': elige una unidad Imperial Dark Troopers con Orden boca arriba: se retira y se coloca a más de Range 2 de unidades enemigas'}})}
  if(sp&&sp.actStart4){for(const id of byName(D,S,p,sp.actStart4.who)){const Pm=S.units[id];if(!Pm||Pm.defeated||!Pm.deployed)continue; // Our Fate is in Your Hands
    for(const t of nearSelf(D,S,id,sp.actStart4.d,1,FILT.trooper)){const n=S.units[t].tokens.suppression||0;if(n>0)CardFx.push(S,{k:'choice',p,eff:'fateSupp',opts:Array.from({length:n+1},(_,i)=>String(i)),data:{uid:t,padme:id,card:c.name,txt:c.name+': ¿cuántas fichas de Supresión quita esta unidad? (Padmé gana 1 Supresión y 1 Dodge, máx. 2, por cada una)'}})}}}
  if(sp&&sp.actStart5){for(const id of byName(D,S,p,sp.actStart5.who)){const Dk=S.units[id];if(!Dk||Dk.defeated||!Dk.deployed||!(Dk.order&&Dk.order.faceup))continue; // Double the Fall
    const cand=near(D,S,id,sp.actStart5.d,0).filter(t=>S.units[t].order);if(cand.length)CardFx.push(S,{k:'choice',p,eff:'dtfUse',opts:['use','skip'],data:{uid:id,card:c.name,txt:c.name+': ¿Count Dooku devuelve su Orden a tu reserva para devolver las Órdenes de hasta 2 unidades enemigas a Range 2?'}})}}
  if(sp&&sp.actStartVs){for(const id of byName(D,S,p,sp.actStartVs.who)){const Rk=S.units[id];if(!Rk||Rk.defeated||!Rk.deployed)continue; // Vengeful Strike: Rook Kast y otra unidad [Clan Saxon] aliada a Range 2 ganan 1 Standby
    give(S,id,{standby:1},ev,c.name);const rr=(S.cmdRound||[]).find(q=>q.p===p&&q.card===c.name);if(rr)rr.vsU=[id];const cand=near(D,S,id,sp.actStartVs.d,1,FILT.clanSaxon);if(cand.length)CardFx.push(S,{k:'units',p,eff:'vsPick',cand,min:1,max:1,data:{rook:id,card:c.name,txt:c.name+': elige otra unidad [Clan Saxon] aliada a Range 2 de Rook Kast: ambos ganan 1 Standby'}})}}
  if(sp&&sp.actStartTok){for(const id of byName(D,S,p,sp.actStartTok.who)){const U_=S.units[id];if(U_&&!U_.defeated&&U_.deployed)give(S,id,sp.actStartTok.tok,ev,c.name)}} // «al inicio de la Fase de Activación» (Close Call)
  if(sp&&sp.actStart6){for(const id of byName(D,S,p,sp.actStart6.who)){const Sf=S.units[id];if(!Sf||Sf.defeated||!Sf.deployed)continue; // Brutal Enforcer
    const cand=near(D,S,id,sp.actStart6.d,1,FILT.geoWarrior);if(cand.length)CardFx.push(S,{k:'units',p,eff:'brutalPick',cand,min:0,max:Math.min(2,cand.length),data:{card:c.name,txt:c.name+': elige hasta 2 unidades Geonosian Warriors a Range 2 de Sun Fac: cada una puede hacer una acción Jump 3'}})}}
  if(sp&&sp.wisdom){const Dc=req('./dice.js')||root.Dice;const fs=Dc.rollPool(X.rnd,'atk',['red','red','red','red','red']).map(d=>d.face);const n={o:fs.filter(f=>f==='crit'||f==='surge').length,h:fs.filter(f=>f==='hit').length,b:fs.filter(f=>f==='blank').length};
   ev.push({t:'cmdfx',card:c.name,unit:null,txt:c.name+': tirada de 5 dados rojos de ataque → '+fs.join(', ')});
   const mine=S.players[p].units.filter(id=>{const u=S.units[id];return !u.defeated&&u.deployed});
   const ord=mine.filter(id=>{const u=S.units[id];return (u.facOv||D.units[u.def].faction)==='REPUBLIC'&&!(u.order&&u.order.faceup)});
   if(n.o&&ord.length)CardFx.push(S,{k:'units',p,eff:'wisdomOrder',cand:ord,min:Math.min(n.o,ord.length),max:Math.min(n.o,ord.length),data:{card:c.name,txt:c.name+': emite '+Math.min(n.o,ord.length)+' Orden(es) a unidades Republic sin Orden boca arriba'}});
   const sup=mine.filter(id=>S.units[id].tokens.suppression>0);if(n.h&&sup.length)CardFx.push(S,{k:'units',p,eff:'wisdomSupp',cand:sup,min:0,max:Math.min(n.h,sup.length),data:{card:c.name,txt:c.name+': hasta '+n.h+' unidad(es) aliada(s) quitan 1 Supresión'}});
   if(n.b&&mine.length)CardFx.push(S,{k:'units',p,eff:'wisdomBlank',cand:mine,min:0,max:Math.min(n.b,mine.length),data:{card:c.name,txt:c.name+': hasta '+n.b+' unidad(es) aliada(s) ganan 1 Aim o 1 Dodge'}})}
  if(sp&&sp.evasive){const cand=S.players[p].units.filter(id=>{const u=S.units[id];return !u.defeated&&FILT.speederSfCorps(D,u)});if(cand.length)CardFx.push(S,{k:'units',p,eff:'evasiveOrder',cand,min:0,max:Math.min(2,cand.length),data:{card:c.name,txt:c.name+': elige hasta 2 unidades Special Forces/Corps con Speeder X: cada una se emite una Orden y gana Outmaneuver esta Ronda'}})}
  if(!sp||!sp.actStart)return;const f=sp.actStart;
  const cand=S.players[p].units.filter(id=>{const u=S.units[id];return !u.defeated&&u.deployed&&u.order&&u.order.faceup&&(!f.only||FILT[f.only](D,u))});if(cand.length)CardFx.push(S,{k:'units',p,eff:'cmdPick',cand,min:0,max:Math.min(f.pick,cand.length),data:{tok:f.tok,card:c.name}})})}
CardFx.effects.chainAct=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated||u.activated||!(u.order&&u.order.faceup))return;S.forced={p:pd.p,uid:pd.data.uid};S.turn=pd.p;S.sub='choose';ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'se activa ahora (debe activarse a continuación)'})};
CardFx.effects.sithAct=(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated||u.activated)return;S.forced={p:pd.p,uid:pd.data.uid,free:true,sith:true};S.turn=pd.p;S.sub='choose';ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'se activa ahora (debe activarse a continuación)'})};
CardFx.effects.chainPick=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(id)CardFx.effects.chainAct(D,S,X,{p:pd.p,data:{uid:id,card:pd.data.card}},{choice:'use'},ev)};
CardFx.effects.jediPick=(D,S,X,pd,ans,ev)=>{const r=(S.cmdRound||[]).find(q=>q.jediNo===pd.data.uid&&q.card===pd.data.card);if(!r)return;for(const id of ans.uids||[]){r.blocked.push(id);ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'no puede hacer ataques hasta el final de la Ronda'})}};
CardFx.effects.rebelAct=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const r=(S.cmdRound||[])[pd.data.ri];const J=S.units[pd.data.uid];if(!r||r.used||!J||J.defeated)return;r.used=true;give.D=D;give(S,pd.data.uid,{suppression:1},ev,pd.data.card);
 CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:D.units[J.def].speed,card:pd.data.card}});
 CardFx.push(S,{k:'choice',p:pd.p,eff:'rebelAtk',opts:['use','skip'],data:{uid:pd.data.uid,card:pd.data.card,txt:pd.data.card+': ¿Jyn Erso hace ahora un Ataque gratuito?'}})};
CardFx.effects.rebelAtk=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const J=S.units[pd.data.uid];if(!J||J.defeated)return;const op=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===J.owner||E_.defeated||!E_.deployed)continue;if(Attack.autoChoices(D,S,pd.data.uid,eid))op.push('atk:'+eid)}if(op.length>1)CardFx.push(S,{k:'choice',p:pd.p,eff:'freeatk',opts:op,data:{uid:pd.data.uid,txt:pd.data.card+': ataque gratuito'}})};
CardFx.effects.wclTgt=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const T=S.units[id];if(!T||T.defeated)continue;give.D=D;give(S,id,{immobilize:2,suppression:2},ev,'Whipcord Launcher')}};
CardFx.effects.wbTgt=(D,S,X,pd,ans,ev)=>{const Dc=req('./dice.js')||root.Dice;for(const id of ans.uids||[]){const T=S.units[id];if(!T||T.defeated)continue;const n=T.minis.filter(m=>!m.dead).length;const fs=Dc.rollPool(X.rnd,'atk',Array(n).fill('white')).map(d=>d.face);const w=fs.filter(f=>f!=='blank').length;
  ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'tirada de '+n+' dado(s) blanco(s) de ataque → '+fs.join(', ')+': '+w+' Herida(s)'});if(w>0)CardFx.wound(D,S,id,w,ev,pd.data.uid)}};
CardFx.effects.cavOpt=(D,S,X,pd,ans,ev)=>{give.D=D;const c=ans.choice,u=S.units[pd.data.uid];if(c==='skip'||!u||u.defeated)return;if(c==='move'){CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:1,card:pd.data.card}});return}give(S,pd.data.uid,{[c]:1},ev,pd.data.card)};
CardFx.effects.ysmTgt=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],T=S.units[id];if(!T||T.defeated)return;give.D=D;
 if(T.owner!==pd.p){give(S,id,{suppression:3},ev,pd.data.card);return}
 CardFx.push(S,{k:'choice',p:pd.p,eff:'ysmAct',opts:['move','attack','skip'],data:{uid:id,card:pd.data.card,txt:pd.data.card+': ¿Movimiento o Ataque gratuito con esta unidad?',optl:{move:'Movimiento gratuito',attack:'Ataque gratuito',skip:'Ninguno'}}})};
CardFx.effects.ysmAct=(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||u.defeated||ans.choice==='skip')return;
 if(ans.choice==='move'){CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:D.units[u.def].speed,card:pd.data.card}});return}
 const op=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===u.owner||E_.defeated||!E_.deployed)continue;if(Attack.autoChoices(D,S,pd.data.uid,eid))op.push('atk:'+eid)}if(op.length>1)CardFx.push(S,{k:'choice',p:pd.p,eff:'freeatk',opts:op,data:{uid:pd.data.uid,txt:pd.data.card+': ataque gratuito'}})};
CardFx.effects.yhTgt=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],u=S.units[id];if(!u||u.defeated)return;u.deployed=false;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'se retira del campo de batalla (conserva sus fichas)'});
 CardFx.push(S,{k:'place',p:pd.p,eff:'yhPlace',uid:id,r:0,optional:false,c:{},data:{card:pd.data.card}})};
CardFx.effects.yhPlace=(D,S,X,pd,ans,ev)=>{const u=S.units[pd.uid];if(!u||u.defeated)return;const li=u.minis.findIndex(m=>!m.dead);const L=u.minis[li];const pos=(ans.pos&&ans.pos.length===u.minis.length)?ans.pos:CardFx.formation(D,u,ans.x,ans.y,L.ang||0);
 u.minis.forEach((m,i)=>{if(!m.dead){m.x=pos[i].x;m.y=pos[i].y;m.ang=pos[i].ang}});u.deployed=true;if(u.order)u.order.faceup=false;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.uid,txt:'es colocada de nuevo y su Orden se voltea boca abajo'})};
CardFx.effects.fateSupp=(D,S,X,pd,ans,ev)=>{const k=+ans.choice||0,u=S.units[pd.data.uid],pm=S.units[pd.data.padme];if(!k||!u||u.defeated||!pm||pm.defeated)return;give.D=D;const n=Math.min(k,u.tokens.suppression||0);u.tokens.suppression-=n;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'quita '+n+' Supresión'});
 const b=pm.tokens.suppression||0;give(S,pd.data.padme,{suppression:n},ev,pd.data.card);const g=(pm.tokens.suppression||0)-b;const dd=Math.max(0,Math.min(g,2-(pm.tokens.dodge||0)));if(dd>0)give(S,pd.data.padme,{dodge:dd},ev,pd.data.card)};
CardFx.effects.dtfUse=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const Dk=S.units[pd.data.uid];if(!Dk||Dk.defeated||!Dk.order)return;S.players[Dk.owner].pool.push(Dk.order.rank);Dk.order=null;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'devuelve su Orden a la reserva'});
 const cand=near(D,S,pd.data.uid,12,0).filter(t=>S.units[t].order);if(cand.length)CardFx.push(S,{k:'units',p:pd.p,eff:'dtfTgt',cand,min:0,max:Math.min(2,cand.length),data:{card:pd.data.card,txt:pd.data.card+': elige hasta 2 unidades enemigas a Range 2: devuelven su Orden a la reserva'}})};
CardFx.effects.dtfTgt=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const T=S.units[id];if(!T||T.defeated||!T.order)continue;S.players[T.owner].pool.push(T.order.rank);T.order=null;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'devuelve su Orden a la reserva'})}};
CardFx.effects.brutalPick=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[])CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:3,jump:true,card:pd.data.card}})};
CardFx.effects.ctrlN=(D,S,X,pd,ans,ev)=>{const k=+ans.choice||0,u=S.units[pd.data.uid];if(!k||!u||u.defeated)return;const n=Math.min(k,u.tokens.suppression||0);u.tokens.suppression-=n;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'quita '+n+' Supresión'});
 const cand=near(D,S,pd.data.uid,12,0).concat(near(D,S,pd.data.uid,12,1)).filter(x=>x!==pd.data.uid);if(cand.length)for(let i=0;i<n;i++)CardFx.push(S,{k:'units',p:pd.p,eff:'ctrlTgt',cand,min:1,max:1,data:{uid:pd.data.uid,card:pd.data.card,txt:pd.data.card+': elige otra unidad a Range 2 de Cad Bane: gana 1 Supresión ('+(i+1)+'/'+n+')'}})};
CardFx.effects.ctrlTgt=(D,S,X,pd,ans,ev)=>{give.D=D;for(const id of ans.uids||[]){const T=S.units[id];if(!T||T.defeated)continue;const b=T.tokens.suppression||0;give(S,id,{suppression:1},ev,pd.data.card);
  if((T.tokens.suppression||0)>b&&T.owner!==S.units[pd.data.uid].owner&&FILT.trooper(D,T)&&!(T.tokens.immobilize>0))give(S,id,{immobilize:1},ev,pd.data.card)}};
CardFx.effects.simpleMan=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[])CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:1,card:pd.data.card}})};
CardFx.effects.ednfAim=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const u=S.units[pd.data.uid];if(!u||u.defeated)return;give.D=D;give(S,pd.data.uid,{aim:2},ev,pd.data.card);u.ednfOn=true;u.ednfKill=false};
CardFx.effects.evasiveOrder=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(!u||u.defeated)continue;addKw(S,id,['Outmaneuver'],ev,pd.data.card);if(u.order&&u.order.faceup)continue;u.order={rank:rankU(D,u),faceup:true};ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'se emite una Orden a sí misma'});CardFx.orderFx(D,S,id,ev);CardFx.afterIssued(D,S,X,id,ev)}};
CardFx.effects.wisdomOrder=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(!u||u.defeated||(u.order&&u.order.faceup))continue;u.order={rank:rankU(D,u),faceup:true};ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'recibe una Orden'});CardFx.orderFx(D,S,id,ev);CardFx.afterIssued(D,S,X,id,ev)}};
CardFx.effects.wisdomSupp=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(u&&u.tokens.suppression>0){u.tokens.suppression--;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'quita 1 Supresión'})}}};
CardFx.effects.wisdomBlank=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[])CardFx.push(S,{k:'choice',p:pd.p,eff:'cmdOpt',opts:['aim','dodge'],data:{uid:id,card:pd.data.card,txt:pd.data.card+': gana 1 ficha de Aim o de Dodge'}})};
CardFx.effects.cmdAtkUnit=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[])offerAttack(D,S,pd.p,id,pd.data.card,1,[],-1)};
CardFx.effects.smokeFree=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;S.smokeFree={p:pd.p,uid:pd.data.uid};ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'R2-D2 puede colocar su ficha de Humo (acción libre Smoke 1): coloca la ficha antes de la primera activación'})};
CardFx.effects.cmdGiveEnemy=(D,S,X,pd,ans,ev)=>{give.D=D;(ans.uids||[]).forEach(id=>give(S,id,pd.data.tok,ev,pd.data.card))};
CardFx.effects.cmdPick=(D,S,X,pd,ans,ev)=>{give.D=D;(ans.uids||[]).forEach(id=>give(S,id,pd.data.tok,ev,pd.data.card))};
// ---- Divulge / Permanent (glosario): Divulge se revela en el paso indicado (aquí «Resolve Setup Effects»); la carta no se juega y vuelve a la mano al final del paso, salvo Permanent, que se queda en juego.
const DIV={
 'Sneak Attack':{pend:'sneak'},
 'Out of the Shadows':{pend:'ots'},
 'Darkness Descends':{who:'Darth Vader',kw:['Infiltrate'],perm:true},
 'The Phantom Menace':{who:'Maul',kw:['Infiltrate']},
 'Corellian Spike':{who:'Lando Calrissian',kw:['Infiltrate','Incognito']},
 'Diplomatic Cover':{who:'Padmé Amidala',kw:['Infiltrate','Secret Mission'],perm:true},
 'This Is Where the Fun Begins':{who:'Anakin Skywalker',kw:['Prepared Position']},
 'Yes, My Master':{who:'Asajj Ventress',forced:true,perm:true,pend:'ventress'},
 'Do Not Underestimate Our Means':{pend:'dnuom'},
 'I Make the Rules Now':{who:'Cad Bane',kw:[],pend:'bane'},
 'Moment of Triumph':{who:'Darth Vader',kw:['Guardian 4: Grand Moff Tarkin'],perm:true,forced:true,noPlay:true},
 'We Must Wait and Watch':{perm:true,pend:'wmw',noPlay:true},
 'We Shape Ourselves':{pend:'wss'},
 'Fear Will Keep Them in Line':{perm:true}};
const PERM_PLAY={'See You In Hell':{who:'Han Solo',kw:['Unconcerned','Unstoppable']},'Go, There Are Too Many...':{who:'Paz Vizsla',kw:['Stationary'],wkw:['Versatile'],tok:{standby:1}},'Darkness Descends':{who:'Darth Vader',kw:['Reliable 2']},'Diplomatic Cover':{who:'Padmé Amidala',kw:['Inspire 1']},'A Beautiful Friendship':{who:'Wicket',kw:['Teamwork: Leia Organa']}};
const MUST1={'Darkness Descends':'Darth Vader','Diplomatic Cover':'Padmé Amidala','I Make the Rules Now':'Cad Bane'};
const isPerm=name=>!!(DIV[name]&&DIV[name].perm)||name==="Go, There Are Too Many..."||name==='See You In Hell'||name==='Wookiee Life Debt'||name==='Leaders of the 501st'||name==='You Would Question Me?'||name==='A Beautiful Friendship'||name==='Merciless Munitions'||name==='Explosions!'||name==='Independent Programming'||name==='Focused on the Kill';
// cartas de la mano divulgables (unidad nombrada presente en el ejército)
function divulgeList(D,S,p){const P=S.players[p];return P.hand.filter(i=>{const n=D.commands[i].name,d=DIV[n];if(!d)return false;if(d.who&&!byName(D,S,p,d.who).length)return false;return true})}
// juego normal de una carta Permanent: efectos permanentes si no fue divulgada
function permPlay(D,S,p,card,ev){if(card.name===EXP){S.expOn=S.expOn||[false,false];S.expOn[p]=true;S.expArm={p,round:S.round};ev.push({t:'cmdfx',card:EXP,txt:'Sabine Wren gana Arm 2: Thermal Charge esta Ronda y Detonate 2: Thermal Charge hasta el final de la partida'})}if(card.name===MMN){S.mmOn=S.mmOn||[false,false];S.mmOn[p]=true;S.mmArm={p,round:S.round};ev.push({t:'cmdfx',card:MMN,txt:'Bossk gana Arm 1 esta Ronda y Detonate 1 hasta el final de la partida'})}const P=S.players[p],pp=PERM_PLAY[card.name];if(!pp||(P.divd||[]).includes(card.name))return;for(const id of byName(D,S,p,pp.who)){const u=S.units[id];pp.kw.forEach(k=>(u.kwAdd=u.kwAdd||[]).push(k));if(pp.wkw)u.wkPerm=(u.wkPerm||[]).concat(pp.wkw);if(pp.tok)give(S,id,pp.tok,ev,card.name);ev.push({t:'cmdfx',card:card.name,unit:id,txt:'gana '+pp.kw.join(', ')+' (permanente)'})}}
// Modificadores de ataque de cartas de mando «esta Ronda» (Form Attack Pool / Roll Attack Dice)
function Dg(){return Dg.D}
function selfIssue(D,S,p,card){const sp=SPEC[card.name];if(!sp||!sp.self)return [];const ks=sp.self.map(x=>key(x));return S.players[p].units.filter(id=>{const u=S.units[id];return u&&!u.defeated&&!u.order&&ks.includes(key(D.units[u.def].name))})}

/* ======== Cartas de mando personales: ganchos del motor de ataque ======== */
const MIS=()=>req('./mission.js')||root.Mission;
const pname=(D,S,p)=>{const P=S.players[p];return P&&P.played!==null&&P.played!==undefined?D.commands[P.played].name:null};
const unm=(D,u)=>D.units[u.def].name;
function sState(D,S,id){const U=S.units[id];if(!U)return {sup:false,pan:false};const pc=MIS().panicCourage(D,U,S);if(pc===null||pc===undefined||!(pc>0))return {sup:false,pan:false};const t=U.tokens.suppression||0;const po=MIS().panicCourage(D,U,S,true);return {sup:t>=po,pan:t>=2*pc}} // Suppressed: Coraje propio (+bonos); el Coraje de un Commander a Range 3 solo vale al comprobar el Pánico (reglamento)
const issuedWith=(S,p,card,id)=>(S.cmdRound||[]).some(r=>r.p===p&&r.card===card&&(r.iss||[]).includes(id));
const nameIs=(D,u,n)=>key(unm(D,u))===key(n);
// No Escape: (a) el defensor de una unidad que recibió Orden con la carta no puede gastar Dodge ni Surge; (b) mientras una unidad enemiga esté Engaged con una que recibió la Orden, no gasta Aim, Dodge ni Surge
function noEscapeDef(D,S,atkId,defId){const A=S.units[atkId];return !!A&&pname(D,S,A.owner)==='No Escape'&&issuedWith(S,A.owner,'No Escape',atkId)}
function engagedLock(D,S,uid){const U=S.units[uid];if(!U||!U.deployed)return false;const q=1-U.owner;if(pname(D,S,q)!=='No Escape')return false;
 for(const id of (S.cmdRound||[]).filter(r=>r.p===q&&r.card==='No Escape').flatMap(r=>r.iss||[])){const E=S.units[id];if(E&&!E.defeated&&E.deployed&&Attack.isEngaged(D,S,E)&&gapU(D,U,E)<=0.01)return true}return false}
function pincer(D,S,atkId,defId){const A=S.units[atkId],B=S.units[defId];if(!A||!B||pname(D,S,A.owner)!=='Pincer Attack'||!FILT.vehicle(D,A))return false;
 return S.players[A.owner].units.some(id=>{const V=S.units[id];return id!==atkId&&V&&!V.defeated&&V.deployed&&FILT.vehicle(D,V)&&gapU(D,V,B)<=6.001&&Attack.losUnits(D,S,id,defId)})}
function boring(D,S,atkId){const A=S.units[atkId];if(!A||pname(D,S,A.owner)!=='Boring Conversation Anyway')return false;const hc=S.players[A.owner].units.find(id=>{const u=S.units[id];return u&&!u.defeated&&u.deployed&&nameIs(D,u,'Han & Chewie')});
 if(nameIs(D,A,'Han & Chewie'))return true;if(!hc||!(nameIs(D,A,'Leia Organa')||nameIs(D,A,'Luke Skywalker')))return false;return gapU(D,A,S.units[hc])<=12.001&&Attack.losUnits(D,S,hc,atkId)}
function vaapadRed(D,S,uid){const U=S.units[uid];return !!U&&pname(D,S,U.owner)==="This Party's Over"&&nameIs(D,U,'Mace Windu')&&Attack.isEngaged(D,S,U)}
// modificadores de la carta de CUALQUIERA de los dos jugadores (ataque y defensa)
function atkMods2(D,S,atkId,defId,po,ev){const A=S.units[atkId],B=S.units[defId];const r={upg:0,down:0,aim:0,addW:0,kws:[]};if(!A||!B||A.token)return r;const p=A.owner,q=B.owner;
 const say=(card,u,t)=>ev.push({t:'cmdfx',card,unit:u,txt:t});
 const cA=pname(D,S,p),cB=pname(D,S,q);
 if(cA==='I Want You to Know Failure'&&FILT.empire(D,A)&&!(B.order&&!B.order.faceup)){A.tokens.aim=(A.tokens.aim||0)+1;say(cA,atkId,'gana 1 Aim (el defensor no tiene Orden boca abajo)')}
 if(cA==="I'll Do it Myself!"&&nameIs(D,A,'General Grievous')){let n=0;for(const t of ['aim','dodge','surge','standby']){n+=B.tokens[t]||0;B.tokens[t]=0}if(n)say(cA,defId,'quita del defensor todas las fichas de Aim, Dodge, Surge y Standby ('+n+')')}
 if(cA==='Honor and Strength'){const c=S.players[p].commander;if(c&&c!==atkId&&S.units[c]&&!S.units[c].defeated&&S.units[c].deployed&&!sState(D,S,c).sup&&FILT.mandTrooper(D,A)&&gapU(D,A,S.units[c])<=12.001){r.upg+=2;say(cA,atkId,'mejora 2 dados de ataque (Commander nominado cerca y sin Supresión/Pánico)')}}
 if(cB==='Honor and Strength'){const c=S.players[q].commander;if(c&&S.units[c]&&!S.units[c].defeated&&S.units[c].deployed&&!sState(D,S,c).sup&&gapU(D,A,S.units[c])<=6.001){r.down+=1;say(cB,atkId,'empeora 1 dado de ataque (a Range 1 del Commander nominado enemigo)')}}
 if(cA==='Courageous Counterattack'&&FILT.brightTree(D,A)&&/Trooper$/.test(typeOf(D,A).trim())&&A.order&&A.order.faceup){const n=A.minis.reduce((t,m)=>t+(m.dead?1:(m.wounds||0)),0);if(n>0){r.addW=n;say(cA,atkId,'añade '+n+' dado(s) blanco(s) de ataque (Heridas y miniaturas derrotadas previamente)')}}
 if(cA==='A Higher Purpose'&&nameIs(D,A,'Bo-Katan Kryze')&&Attack.isEngaged(D,S,A)){r.kws.push('Pierce 1');say(cA,atkId,'sus armas ganan Pierce 1 (Engaged)')}
 return r}

// --- ganchos tras Move / ataque / Pánico de las cartas personales ---
function moveEndP(D,S,X,uid,ev){const U=S.units[uid];if(!U||U.defeated||!U.deployed)return;
 for(const r of S.cmdRound||[]){if(r.p!==U.owner)continue;
  if(r.throttle&&FILT.vehicle(D,U))give(S,uid,{surge:1},ev,r.card);
  if(r.breach&&nameIs(D,U,'Obi-Wan Kenobi')&&(S.mission&&MIS().contestingPoi(D,S,uid)))give(S,uid,{aim:1,dodge:1},ev,r.card)}
 tjgbMelee(D,S,uid,ev)}
function freeAtkOffer(D,S,p,uid,card,ev){const op=['skip'];for(const eid in S.units){const E_=S.units[eid];if(E_.owner===p||E_.defeated||!E_.deployed)continue;if(Attack.autoChoices(D,S,uid,eid))op.push('atk:'+eid)}if(op.length>1)CardFx.push(S,{k:'choice',p,eff:'freeatk',opts:op,data:{uid,txt:card+': ¿haces una acción de Ataque gratuita?'}})}
function afterAttackP(D,S,X,p,uid,target,info,ev){const A=S.units[uid];if(!A)return;sorryAfter(D,S,p,uid,ev);
 for(const r of S.cmdRound||[]){if(r.p!==p)continue;
  if(r.card==='Exterminate'&&!r.used&&(r.iss||[]).includes(uid)&&(info.events||[]).some(e=>e.t==='defeated'&&S.units[e.unit]&&S.units[e.unit].owner!==p)){r.used=true;if(!A.defeated&&A.deployed)freeAtkOffer(D,S,p,uid,r.card,ev)}
  if(r.yab&&nameIs(D,A,'Ahsoka Tano')){if((info.events||[]).some(e=>e.t==='defeated'&&S.units[e.unit]&&S.units[e.unit].owner!==p)&&!r.yabDef){r.yabDef=true;if(!A.defeated&&A.deployed&&S.cur&&S.cur.uid===uid)CardFx.push(S,{k:'place',p,eff:'cmdMove',uid,r:0,optional:true,c:{},data:{speed:D.units[A.def].speed||2,card:r.card}})}
   const T=S.units[target];if(info.ranged===false&&T&&!T.defeated&&T.deployed&&Attack.isEngaged(D,S,T))CardFx.push(S,{k:'place',p:T.owner,eff:'cmdMove',uid:target,r:0,optional:true,c:{},data:{speed:1,withdraw:true,card:r.card}})}
  if(r.mws&&!A.defeated&&A.deployed&&A.order&&A.order.faceup&&FILT.mandTrooper(D,A))CardFx.push(S,{k:'place',p,eff:'cmdMove',uid,r:0,optional:true,c:{},data:{speed:1,card:r.card}})}}
function onPanic(D,S,uid,ev){const U=S.units[uid];if(!U)return;for(const r of S.cmdRound||[]){if(!r.inex||r.p===U.owner)continue;
 for(const id of S.players[r.p].units){const V=S.units[id];if(V&&!V.defeated&&V.deployed&&FILT.corpsTrooper(D,V))CardFx.push(S,{k:'place',p:r.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:1,card:r.card}})}}}

/* ======== Cartas personales (2): Fase de Activación, fichas en carta y seguimiento de fichas ======== */
const holdsPoi=(D,S,uid)=>{const M=S.mission,U=S.units[uid];if(!M||!M.poi||!U||U.defeated||!U.deployed)return false;return M.poi.some(q=>!q.destroyed&&(q.holder===uid||MIS().contesting(D,S,q).some(a=>a.includes(uid))))};
const findOwn=(D,S,p,n)=>S.players[p].units.map(i=>S.units[i]).find(u=>u&&!u.defeated&&u.deployed&&nameIs(D,u,n));
const shuffleX=(arr,rnd)=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}};
CardFx.effects.patrol=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:1,card:pd.data.card,then:'observe4'}})};
function observe4(D,S,p,uid,card,ev){const cand=Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==p&&!V.defeated&&V.deployed&&!V.cardTok&&Attack.standbyOk(D,S,uid,id,18.001)});if(cand.length)CardFx.push(S,{k:'units',p,eff:'ucardTgt',cand,min:1,max:1,data:{name:'Observe',x:4,src:uid}})}
CardFx.effects.distractN=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;distractNext(D,S,pd.p,pd.data.uid,pd.data.card,pd.data.n,ev)};
function distractNext(D,S,p,uid,card,n,ev){if(n<=0)return;const done=(S.distract||[]).filter(x=>x.src===uid).map(x=>x.tgt);const cand=Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==p&&!V.defeated&&V.deployed&&!V.cardTok&&!done.includes(id)&&/Trooper$/.test(D.units[V.def].type.trim())&&Attack.standbyOk(D,S,uid,id,12.001)});if(!cand.length)return;CardFx.push(S,{k:'units',p,eff:'distractPick',cand,min:1,max:1,data:{uid,card,n}})}
CardFx.effects.distractPick=(D,S,X,pd,ans,ev)=>{CardFx.effects.ucardTgt(D,S,X,{p:pd.p,data:{name:'Distract',x:1,src:pd.data.uid}},ans,ev);distractNext(D,S,pd.p,pd.data.uid,pd.data.card,pd.data.n-1,ev)};
CardFx.effects.bhpUse=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const id=pd.data.uid,U=S.units[id];if(!U||U.defeated)return;CardFx.wound(D,S,id,1,ev,null);if(U.defeated)return;const P=S.players[U.owner];U.order=null;U.activated=false;P.pool.push(rankU(D,U));shuffleX(P.pool,X.rnd);U.bhp2=true;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'sufre 1 Herida y su ficha de Orden se baraja en la reserva; podrá activarse otra vez con 1 acción menos'})};
// Stories, So Many of Them True
function storiesStart(D,S,uid,ev){const U=S.units[uid];if(!U||!U.deployed)return;for(const r of S.cmdRound||[]){if(!r.stories||r.p!==U.owner)continue;const H=findOwn(D,S,r.p,'Hondo Ohnaka');if(!H||!(H.order&&H.order.faceup)||sState(D,S,H.uid).pan)continue;if(H.uid!==uid&&gapU(D,U,H)>6.001)continue;
  CardFx.push(S,{k:'choice',p:r.p,eff:'storiesUse',opts:['use','skip'],data:{hid:H.uid,uid,card:r.card,txt:r.card+': ¿Hondo Ohnaka gana 1 Supresión para que '+D.units[U.def].name+' gane 1 Aim, 1 Dodge o 1 Surge?'}})}}
CardFx.effects.storiesUse=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const H=S.units[pd.data.hid],U=S.units[pd.data.uid];if(!H||H.defeated||!U||U.defeated)return;CardFx.addSupp(D,S,pd.data.hid,1,ev);CardFx.push(S,{k:'choice',p:pd.p,eff:'cmdOpt',opts:['aim','dodge','surge'],data:{uid:pd.data.uid,card:pd.data.card,txt:pd.data.card+': la unidad gana 1 Aim, 1 Dodge o 1 Surge'}})};
// That's Just Good Business: primera vez que Hondo se traba en melee con una unidad enemiga
const GREEN=['aim','dodge','surge','standby'];
function tjgbMelee(D,S,uid,ev){const U=S.units[uid];if(!U||!nameIs(D,U,'Hondo Ohnaka'))return;for(const r of S.cmdRound||[]){if(!r.tjgb||r.used||r.p!==U.owner)continue;
 const cands=Object.keys(S.units).filter(id=>{const E=S.units[id];return E.owner!==U.owner&&!E.defeated&&E.deployed&&!E.cardTok&&Attack.isEngaged(D,S,E)&&gapU(D,U,E)<=0.01});if(!cands.length)continue;r.used=true;
 if(cands.length>1){CardFx.push(S,{k:'units',p:U.owner,eff:'tjgbPick',cand:cands,min:1,max:1,data:{uid,card:r.card,txt:r.card+': Hondo está en melee con varias unidades enemigas: elige la unidad que recibe su Supresión y a la que roba las fichas verdes'}});continue}
 tjgbApply(D,S,uid,cands[0],r.card,ev)}}
CardFx.effects.tjgbPick=(D,S,X,pd,ans,ev)=>{const e=(ans.uids||[])[0];if(e&&S.units[e]&&S.units[pd.data.uid])tjgbApply(D,S,pd.data.uid,e,pd.data.card,ev)};
function tjgbApply(D,S,uid,eid,card,ev){const U=S.units[uid],E=S.units[eid],r={card};{
 const sp=U.tokens.suppression||0;U.tokens.suppression=0;if(sp>0)CardFx.addSupp(D,S,eid,sp,ev); // la unidad enemiga gana la Supresión por la vía normal (un Vehículo / unidad sin Coraje no puede ganarla)
 const got=[];for(const t of GREEN){const n=E.tokens[t]||0;if(n>0){E.tokens[t]=0;U.tokens[t]=(U.tokens[t]||0)+n;got.push(n+' '+t)}}
 ev.push({t:'cmdfx',card:r.card,unit:uid,txt:'Hondo traslada '+sp+' Supresión al enemigo y roba sus fichas verdes ('+(got.join(', ')||'ninguna')+')'})}}
// Architects of Their Own Destruction
function archStart(D,S,p,card,ev){const cand=Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==p&&!V.defeated&&V.deployed&&!V.cardTok});if(cand.length)CardFx.push(S,{k:'units',p,eff:'archPick',cand,min:1,max:1,data:{card}})}
CardFx.effects.archPick=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],V=S.units[id];if(!V||V.defeated)return;const q=V.owner,Q=S.players[q];
 if(!(V.order&&V.order.faceup)){const rk=rankU(D,V),ix=Q.pool.indexOf(rk);if(ix>=0&&!V.order){Q.pool.splice(ix,1);V.order={rank:rk,faceup:true};ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'recibe una Orden boca arriba de la reserva del oponente'})}}
 (S.cmdRound=S.cmdRound||[]).push({p:pd.p,card:pd.data.card,arch:id,first:true,locked:false});ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'unidad elegida: si el oponente no la activa primero, no podrá activarse con Orden boca arriba hasta que no le queden otras opciones'})};
function archCheck(D,S,p,uid){for(const r of S.cmdRound||[]){if(!r.arch||r.p===p||!r.locked||r.arch!==uid)continue;const P=S.players[p];const noTok=!(P.pool||[]).length&&!(P.ctok||[]).length;
 const other=P.units.some(id=>{const u=S.units[id];return id!==uid&&u&&!u.defeated&&!u.activated&&u.order&&u.order.faceup});if(!(noTok&&!other))return r.card+': esa unidad no puede activarse con una Orden boca arriba mientras haya otras opciones'}return null}
function archNote(D,S,p,uid){for(const r of S.cmdRound||[]){if(!r.arch||r.p===p||!r.first)continue;r.first=false;if(r.arch!==uid)r.locked=true}}
// seguimiento de fichas tras cada acción: Unity Wins Wars, Canny Adversary, Force of Will
function tokWatch(D,S0,S,ev){wldClean(S);if(!S||!S0||!S.units||!S0.units||S.over||!(S.cmdRound||[]).length)return;
 for(const r of S.cmdRound){
  if(r.unity&&S.tseq!==undefined&&r.unityT!==S.tseq){for(const id of S.players[r.p].units){const U=S.units[id],V=S0.units[id];if(!U||!V||U.defeated||!U.deployed||(U.facOv||D.units[U.def].faction)!=='REPUBLIC')continue;
    const t=['aim','dodge'].find(k=>(U.tokens[k]||0)>(V.tokens[k]||0));if(!t)continue;const cand=near(D,S,id,12,1,(DD,W)=>Attack.ukw(DD,W).some(k=>/^Mercenary\b/i.test(k)));r.unityT=S.tseq;if(cand.length)CardFx.push(S,{k:'units',p:r.p,eff:'unityPick',cand,min:0,max:1,data:{tok:t,card:r.card,txt:r.card+': puedes elegir una unidad aliada Mercenary a Range 2: gana 1 ficha de '+(TOK[t]||t)}});break}}
  if(r.canny&&S0.phase==='activation'&&S.phase==='activation'&&S0.round===S.round){const T=findOwn(D,S,r.p,'General Tagge');if(T){for(const id in S.units){const U=S.units[id],V=S0.units[id];if(!U||!V||U.owner===r.p||U.defeated||!U.deployed||U.cardTok)continue;
     if(!['aim','dodge','surge'].some(k=>(V.tokens[k]||0)>(U.tokens[k]||0)))continue;if(gapU(D,U,T)>24.001)continue;
     if(Attack.upHas(D,T,'Logistical Prowess'))CardFx.push(S,{k:'choice',p:r.p,eff:'cannyTok',opts:['aim','dodge','surge'],data:{uid:T.uid,card:r.card,txt:r.card+': un enemigo a Range 4 de General Tagge gastó fichas. Añade 1 Aim, 1 Dodge o 1 Surge a Logistical Prowess'}});
     if(Attack.losUnits(D,S,T.uid,id))give(S,id,{observation:1},ev,r.card)}}}
  if(r.vsU){for(const id of r.vsU){const U=S.units[id],V=S0.units[id];if(!U||!V||U.defeated)continue;if((U.tokens.standby||0)<(V.tokens.standby||0)){give.D=D;give(S,id,{aim:1,dodge:1},ev,r.card)}}} // Vengeful Strike: al gastar o retirar Standby gana 1 Aim y 1 Dodge
  if(r.fow){const K=findOwn(D,S,r.p,'Ki-Adi-Mundi'),K0=K&&S0.units[K.uid];if(K&&K0){let n=0;for(const nm in (K.upx||{})){if(!K.upx[nm]||(K0.upx||{})[nm]===K.upx[nm])continue;if(Attack.isForceUp(D,nm))n++}if(n>0)give(S,K.uid,{surge:n},ev,r.card)}}}}
CardFx.effects.vsPick=(D,S,X,pd,ans,ev)=>{give.D=D;const rr=(S.cmdRound||[]).find(q=>q.vsU&&q.card===pd.data.card);for(const id of ans.uids||[]){give(S,id,{standby:1},ev,pd.data.card);if(rr)rr.vsU.push(id)}};
CardFx.effects.unityPick=(D,S,X,pd,ans,ev)=>{give.D=D;for(const id of ans.uids||[])give(S,id,{[pd.data.tok]:1},ev,pd.data.card)};
CardFx.effects.cannyTok=(D,S,X,pd,ans,ev)=>{const u=S.units[pd.data.uid];if(!u||!/^(aim|dodge|surge)$/.test(ans.choice))return;u.cache=u.cache||{};u.cache[ans.choice]=(u.cache[ans.choice]||0)+1;u.tokens[ans.choice]=(u.tokens[ans.choice]||0)+1;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'Logistical Prowess gana 1 '+ans.choice})};
// Force of Will: al inicio del Rally de Ki-Adi-Mundi
function fowStart(D,S,uid,ev){const U=S.units[uid];if(!U||!nameIs(D,U,'Ki-Adi-Mundi'))return;for(const r of S.cmdRound||[]){if(!r.fow||r.p!==U.owner)continue;const cand=near(D,S,uid,12,1,(DD,V)=>(V.tokens.suppression||0)>0).concat((U.tokens.suppression||0)>0?[uid]:[]);if(cand.length)CardFx.push(S,{k:'units',p:r.p,eff:'fowPick',cand,min:0,max:Math.min(3,cand.length),data:{uid,card:r.card,txt:r.card+': elige hasta 3 unidades aliadas a Range 2 de Ki-Adi-Mundi: cada una quita hasta 2 Supresión; él gana 1 Supresión y puede enderezar 1 mejora de Fuerza por cada una quitada'}})}}
CardFx.effects.fowPick=(D,S,X,pd,ans,ev)=>{const K=S.units[pd.data.uid];if(!K||K.defeated)return;const L=(ans.uids||[]).filter(id=>{const V=S.units[id];return V&&!V.defeated&&(V.tokens.suppression||0)>0});if(!L.length)return;S.fowAcc=0;
 L.forEach((id,i)=>CardFx.push(S,{k:'choice',p:pd.p!==undefined?pd.p:S.units[pd.data.uid].owner,eff:'fowN',opts:Array.from({length:Math.min(2,S.units[id].tokens.suppression)+1},(_,j)=>String(Math.min(2,S.units[id].tokens.suppression)-j)),data:{uid:pd.data.uid,tgt:id,card:pd.data.card,last:i===L.length-1,txt:pd.data.card+': ¿cuántas fichas de Supresión quita '+D.units[S.units[id].def].name+' (hasta 2)? Ki-Adi-Mundi gana 1 Supresión por cada una'}}))};
CardFx.effects.fowN=(D,S,X,pd,ans,ev)=>{const K=S.units[pd.data.uid],V=S.units[pd.data.tgt];if(V&&!V.defeated){const k=Math.max(0,Math.min(2,V.tokens.suppression||0,parseInt(ans.choice,10)||0));V.tokens.suppression-=k;S.fowAcc=(S.fowAcc||0)+k}
 if(!pd.data.last)return;const n=S.fowAcc||0;S.fowAcc=0;if(!K||K.defeated||n<=0)return;
 ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'se quitan '+n+' Supresión; Ki-Adi-Mundi gana '+n+' Supresión y endereza hasta '+n+' mejoras de Fuerza agotadas'});CardFx.addSupp(D,S,pd.data.uid,n,ev);
 let left=n;for(const nm in (K.upx||{})){if(left<=0)break;if(K.upx[nm]==='x'&&Attack.isForceUp(D,nm)){delete K.upx[nm];left--;ev.push({t:'upfx',unit:pd.data.uid,up:nm,txt:'se endereza'})}}};

/* ======== Cartas personales (3): Divulge/Permanent, selección y efectos especiales ======== */
const permOn=(D,S,p,name)=>{const P=S.players[p];return (P.perm||[]).some(i=>D.commands[i].name===name)||(P.played!==null&&P.played!==undefined&&D.commands[P.played].name===name)};
function noPlay(name){const d=DIV[name];return !!(d&&d.noPlay)}
function selectBlocked(D,S,p,cardIdx){const n=D.commands[cardIdx].name;if(noPlay(n))return '«'+n+'» no puede elegirse en la Fase de Mando (solo se Divulga)';
 if(n==='Go, There Are Too Many...'){const paz=findOwn(D,S,p,'Paz Vizsla');if(!paz||near(D,S,paz.uid,12,0).length<2)return '«'+n+'» solo puede elegirse si Paz Vizsla está a Range 2 de 2 o más unidades enemigas'}
 return null}
const chewOn=(D,S,p)=>S.players[p].units.some(id=>{const u=S.units[id];return u&&!u.defeated&&u.deployed&&(nameIs(D,u,'Chewbacca')||Attack.upHas(D,u,'Chewbacca'))});
// Divulge con elección (We Must Wait and Watch / We Shape Ourselves)
function divPend(D,S,p,pend,name){
 if(pend==='wmw'){const cand=S.players[p].units.filter(id=>{const u=S.units[id];return u&&!u.defeated&&FILT.empire(D,u)});if(cand.length)CardFx.push(S,{k:'units',p,eff:'kwAll',cand,min:Math.min(3,cand.length),max:Math.min(3,cand.length),data:{kw:'Reinforcements',card:name,txt:name+': elige 3 unidades aliadas Empire; ganan Reinforcements esta partida'}})}
 if(pend==='wss'){CardFx.push(S,{k:'choice',p,eff:'wssTok',opts:['aim','dodge'],data:{card:name,optl:{aim:'2 unidades Mandalorian ganan Cache: Aim 1',dodge:'2 unidades Mandalorian ganan Cache: Dodge 1'},txt:name+': elige un efecto'}})}}
CardFx.effects.wssTok=(D,S,X,pd,ans,ev)=>{if(!/^(aim|dodge)$/.test(ans.choice))return;const cand=S.players[pd.p].units.filter(id=>{const u=S.units[id];return u&&!u.defeated&&FILT.mandTrooper(D,u)});if(cand.length)CardFx.push(S,{k:'units',p:pd.p,eff:'wssPick',cand,min:Math.min(2,cand.length),max:Math.min(2,cand.length),data:{tok:ans.choice,card:pd.data.card,txt:pd.data.card+': elige 2 unidades aliadas Mandalorian: ganan Cache: '+ans.choice+' 1'}})};
CardFx.effects.wssPick=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const u=S.units[id];if(!u)continue;u.cache=u.cache||{};u.cache[pd.data.tok]=(u.cache[pd.data.tok]||0)+1;u.tokens[pd.data.tok]=(u.tokens[pd.data.tok]||0)+1;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'gana Cache: '+pd.data.tok+' 1 (esta partida)'})}};
// Activación enemiga terminada: On Patrol, We Must Wait and Watch
function actEndP(D,S,uid,ev){const U=S.units[uid];if(!U||U.defeated)return;
 for(const r of S.cmdRound||[]){if(r.patrolDodge&&r.p!==U.owner&&U.deployed)for(const id of S.players[r.p].units){const V=S.units[id];if(V&&!V.defeated&&V.deployed&&/Creature Trooper/.test(typeOf(D,V))&&gapU(D,V,U)<=12.001)CardFx.push(S,{k:'choice',p:r.p,eff:'cmdOpt',opts:['dodge','skip'],data:{uid:id,card:r.card,txt:r.card+': una unidad enemiga terminó su Activación a Range 2 de '+D.units[V.def].name+': puede ganar 1 Dodge'}})}}
 const q=1-U.owner,Q=S.players[q];if(U.deployed&&(Q.perm||[]).some(i=>D.commands[i].name==='We Must Wait and Watch')){const cand=Q.units.filter(id=>{const V=S.units[id];return V&&!V.defeated&&V.deployed&&!sState(D,S,id).pan&&gapU(D,V,U)<=12.001});if(cand.length)CardFx.push(S,{k:'choice',p:q,eff:'wmwDiscard',opts:['use','skip'],data:{enemy:uid,txt:'We Must Wait and Watch: una unidad enemiga terminó su Activación. ¿Descartas la carta para que una unidad aliada cercana haga un Move o un Ataque gratuito?'}})}}
CardFx.effects.wmwDiscard=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const P=S.players[pd.p],i=(P.perm||[]).findIndex(c=>D.commands[c].name==='We Must Wait and Watch');if(i<0)return;const U=S.units[pd.data.enemy];if(!U)return;const c=P.perm.splice(i,1)[0];P.discard.push(c);
 const cand=P.units.filter(id=>{const V=S.units[id];return V&&!V.defeated&&V.deployed&&!sState(D,S,id).pan&&gapU(D,V,U)<=12.001});ev.push({t:'cmdfx',card:'We Must Wait and Watch',txt:'la carta se descarta'});
 if(cand.length)CardFx.push(S,{k:'units',p:pd.p,eff:'wmwPick',cand,min:1,max:1,data:{txt:'We Must Wait and Watch: elige la unidad aliada que hará un Move o un Ataque gratuito'}})};
CardFx.effects.wmwPick=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id)return;CardFx.push(S,{k:'choice',p:pd.p,eff:'wmwAct',opts:['move','attack','skip'],data:{uid:id,optl:{move:'Move gratuito',attack:'Ataque gratuito',skip:'Nada'},txt:'We Must Wait and Watch: ¿Move o Ataque gratuito?'}})};
CardFx.effects.wmwAct=(D,S,X,pd,ans,ev)=>{const id=pd.data.uid;if(ans.choice==='move')CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:D.units[S.units[id].def].speed,card:'We Must Wait and Watch'}});else if(ans.choice==='attack')freeAtkOffer(D,S,pd.p,id,'We Must Wait and Watch',ev)};
// Inicio de la Fase de Activación: I Have Graphs AND the Command
function graphsStart(D,S,p,ev){const T=findOwn(D,S,p,'General Tagge');if(T)CardFx.push(S,{k:'place',p,eff:'cmdMove',uid:T.uid,r:0,optional:true,c:{},data:{speed:2,card:'I Have Graphs AND the Command'}})}
// I'm Sorry Master: Move de Velocidad 2 tras el ataque; I Don't Believe in Chance: Plo Koon se mueve
function sorryAfter(D,S,p,uid,ev){const U=S.units[uid];if(!U||U.defeated||!U.deployed||!nameIs(D,U,'Anakin Skywalker'))return;for(const r of S.cmdRound||[])if(r.sorry&&r.p===p)CardFx.push(S,{k:'place',p,eff:'cmdMove',uid,r:0,optional:true,c:{},data:{speed:2,card:r.card}})}
function chanceStart(D,S,uid,ev){const U=S.units[uid];if(!U||!U.deployed)return;for(const r of S.cmdRound||[]){if(!r.chance||r.p!==U.owner||!(r.iss||[]).includes(uid))continue;const plo=findOwn(D,S,r.p,'Plo Koon');if(!plo||plo.uid===uid||gapU(D,U,plo)>12.001)continue;CardFx.push(S,{k:'place',p:r.p,eff:'cmdMove',uid:plo.uid,r:0,optional:true,c:{},data:{speed:1,card:r.card}})}}
// This Party's Over: Mace Windu puede sufrir 1-3 Heridas
CardFx.effects.pwoundN=(D,S,X,pd,ans,ev)=>{const n=+ans.choice||0;if(n>0&&S.units[pd.data.uid]&&!S.units[pd.data.uid].defeated){CardFx.wound(D,S,pd.data.uid,n,ev,null);ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'sufre '+n+' Herida(s)'})}};
// I'll Do it Myself!: una unidad Droid Trooper aliada a Range 1 sufre 1 Herida y Grievous gana Tactical 1
function idmStart(D,S,p,gid,card,ev){const cand=near(D,S,gid,6,1,(DD,V)=>/Droid Trooper/.test(typeOf(DD,V)));if(cand.length)CardFx.push(S,{k:'units',p,eff:'idmPick',cand,min:0,max:1,data:{gid,card,txt:card+': puedes elegir una unidad Droid Trooper aliada a Range 1 de General Grievous: sufre 1 Herida y él gana Tactical 1'}})}
CardFx.effects.idmPick=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0];if(!id||!S.units[id])return;CardFx.wound(D,S,id,1,ev,null);const G=S.units[pd.data.gid];if(G&&!G.defeated)addKw(S,pd.data.gid,['Tactical 1'],ev,pd.data.card)};
// We Shall Start With Revenge
function swrStart(D,S,p,sid,card,ev){const U=S.units[sid];if(!U)return;const mx=Math.min(S.round||1,Math.max(0,U.minis.filter(m=>!m.dead).reduce((t,m)=>t+Math.max(0,(m.wt||D.units[U.def].w||1)-(m.wounds||0)-0),0)-1));const opts=[];for(let i=0;i<=Math.max(0,mx);i++)opts.push(String(i));
 CardFx.push(S,{k:'choice',p,eff:'swrWound',opts,data:{sid,card,txt:card+': Savage Opress puede sufrir hasta '+Math.max(0,mx)+' Herida(s) (1 Aim por cada Herida que tenga)'}})}
CardFx.effects.swrWound=(D,S,X,pd,ans,ev)=>{give.D=D;const U=S.units[pd.data.sid],n=+ans.choice||0;if(!U||U.defeated)return;if(n>0)CardFx.wound(D,S,pd.data.sid,n,ev,null);if(U.defeated)return;const w=Attack.woundsOn(U);if(w>0)give(S,pd.data.sid,{aim:w},ev,pd.data.card);
 const M=findOwn(D,S,pd.p,'Maul');if(M){const mw=Attack.woundsOn(M);if(mw>0)give(S,M.uid,{aim:mw},ev,pd.data.card)}
 const P=S.players[pd.p];const cards=P.discard.filter(i=>{const c=D.commands[i];return key(c.req||'')==='MAUL'||/^MAUL\b/i.test(c.units||'')&&!/SAVAGE/i.test(c.units||'')});if(cards.length)CardFx.push(S,{k:'choice',p:pd.p,eff:'swrBack',opts:cards.map(String).concat(['skip']),data:{card:pd.data.card,optl:Object.fromEntries(cards.map(i=>[String(i),D.commands[i].name])),txt:pd.data.card+': elige una carta de mando de Maul en tu descarte para devolverla a tu mano'}})};
CardFx.effects.swrBack=(D,S,X,pd,ans,ev)=>{if(ans.choice==='skip')return;const P=S.players[pd.p],i=+ans.choice,k=P.discard.indexOf(i);if(k<0)return;P.discard.splice(k,1);P.hand.push(i);ev.push({t:'cmdfx',card:pd.data.card,txt:'vuelve a tu mano: '+D.commands[i].name})};
// I Smell Fear... and it Smells Good
function smellStart(D,S,p,card,ev){const cand=Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==p&&!V.defeated&&V.deployed&&!V.cardTok});if(cand.length)CardFx.push(S,{k:'units',p,eff:'smellPick',cand,min:0,max:Math.min(2,cand.length),data:{card,txt:card+': elige hasta 2 unidades enemigas: cada una gana 1 ficha de Ploy'}})}
CardFx.effects.smellPick=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){const V=S.units[id];if(!V)continue;V.tokens.ploy=(V.tokens.ploy||0)+1;ev.push({t:'cmdfx',card:pd.data.card,unit:id,txt:'gana 1 ficha de Ploy'})}};
function smellAct(D,S,uid,ev){const U=S.units[uid];if(!U||!U.deployed)return;for(const r of S.cmdRound||[]){if(!r.smell||r.p!==U.owner)continue;const cand=Object.keys(S.units).filter(id=>{const V=S.units[id];return V.owner!==r.p&&!V.defeated&&V.deployed&&(V.tokens.ploy||0)>0});if(cand.length)CardFx.push(S,{k:'units',p:r.p,eff:'smellTgt',cand,min:0,max:1,data:{card:r.card,txt:r.card+': puedes elegir una unidad enemiga con ficha de Ploy (quita 1): pierde 1 ficha verde, gana 2 Supresión o su Orden boca arriba se baraja en su reserva'}})}}
CardFx.effects.smellTgt=(D,S,X,pd,ans,ev)=>{const id=(ans.uids||[])[0],V=S.units[id];if(!V)return;V.tokens.ploy=Math.max(0,(V.tokens.ploy||0)-1);const opts=[],optl={};for(const t of GREEN)if((V.tokens[t]||0)>0){opts.push('g:'+t);optl['g:'+t]='Pierde 1 '+t}opts.push('supp');optl.supp='Gana 2 Supresión';if(V.order&&V.order.faceup){opts.push('ord');optl.ord='Su Orden boca arriba se baraja en su reserva'}
 CardFx.push(S,{k:'choice',p:pd.p,eff:'smellFx',opts,data:{tgt:id,card:pd.data.card,optl,txt:pd.data.card+': elige el efecto sobre '+D.units[V.def].name}})};
CardFx.effects.smellFx=(D,S,X,pd,ans,ev)=>{const V=S.units[pd.data.tgt];if(!V||V.defeated)return;const c=ans.choice;if(/^g:/.test(c)){const t=c.slice(2);V.tokens[t]=Math.max(0,(V.tokens[t]||0)-1);ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.tgt,txt:'pierde 1 '+t})}else if(c==='supp')CardFx.addSupp(D,S,pd.data.tgt,2,ev);else if(c==='ord'){const Q=S.players[V.owner];Q.pool.push(V.order.rank);V.order=null;shuffleX(Q.pool,X.rnd);ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.tgt,txt:'su Orden se baraja en la reserva'})}};
// Affirmative, General!: por cada Orden no emitida, una unidad Clone Trooper República sin Orden boca arriba hace un Move de Velocidad 1 y puede quitar 1 Supresión
const skipMax=card=>{const sp=SPEC[card.name];return sp&&sp.skipOrders||0};
function afterSkip(D,S,p,card,skipped,ev){if(skipped<=0)return;const cand=S.players[p].units.filter(id=>{const u=S.units[id];return u&&!u.defeated&&u.deployed&&FILT.cloneTrooper(D,u)&&(u.facOv||D.units[u.def].faction)==='REPUBLIC'&&!(u.order&&u.order.faceup)});if(!cand.length)return;const n=Math.min(skipped,cand.length);
 CardFx.push(S,{k:'units',p,eff:'affPick',cand,min:n,max:n,data:{card:card.name,txt:card.name+': elige '+n+' unidad(es) Clone Trooper distintas sin Orden boca arriba: cada una puede hacer un Move de Velocidad 1 y quitar hasta 1 Supresión'}})}
CardFx.effects.affPick=(D,S,X,pd,ans,ev)=>{for(const id of ans.uids||[]){CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:id,r:0,optional:true,c:{},data:{speed:1,card:pd.data.card}});if((S.units[id].tokens.suppression||0)>0)CardFx.push(S,{k:'choice',p:pd.p,eff:'cmdOpt',opts:['unsupp','skip'],data:{uid:id,card:pd.data.card,txt:pd.data.card+': ¿quitas 1 Supresión?'}})}};
// Wookiee Life Debt (Declare Defender)
function wldAsk(D,S,atkId,defId,ev,ask){const B=S.units[defId];if(!B||!ask||!permOn(D,S,B.owner,'Wookiee Life Debt')||!chewOn(D,S,B.owner))return;
 const H=findOwn(D,S,B.owner,'Han & Chewie');if(!H)return;const ok=defId===H.uid||((nameIs(D,B,'Leia Organa')||nameIs(D,B,'Luke Skywalker'))&&gapU(D,B,H)<=6.001);if(!ok)return;
 if(ask('wld',['use','no'],{txt:'Wookiee Life Debt: ¿'+D.units[B.def].name+' gana 1 Supresión para tener Armor 1 y que Han & Chewie tengan Guardian 2 hasta que se resuelva el ataque?',optl:{use:'Ganar 1 Supresión',no:'No'}},true)!=='use')return;
 CardFx.addSupp(D,S,defId,1,ev);(B.kwTmp=B.kwTmp||[]).push('Armor 1');B.kwTmpW=(B.kwTmpW||[]).concat(['Armor 1']);if(H.uid!==defId){(H.kwTmp=H.kwTmp||[]).push('Guardian 2');H.kwTmpW=(H.kwTmpW||[]).concat(['Guardian 2'])}
 ev.push({t:'cmdfx',card:'Wookiee Life Debt',unit:defId,txt:'gana 1 Supresión: Armor 1'+(H.uid!==defId?' y Han & Chewie ganan Guardian 2':'')+' hasta que se resuelva el ataque'})}
function wldClean(S){for(const id in S.units){const u=S.units[id];if(!u.kwTmpW)continue;for(const k of u.kwTmpW){const i=(u.kwTmp||[]).indexOf(k);if(i>=0)u.kwTmp.splice(i,1)}delete u.kwTmpW}}
function atkMods(D,S,atkId,defId,po,ev,ask){Dg.D=D;const A=S.units[atkId],B=S.units[defId],p=A.owner;if(A.token)return null;const P=S.players[p];if(P.played===null)return null;const card=D.commands[P.played].name,nm=u=>D.units[u.def].name;const add=[];let aSur=null;
 const say=t=>ev.push({t:'cmdfx',card,unit:atkId,txt:t});
 const faceup=u=>u&&!u.defeated&&u.deployed&&u.order&&u.order.faceup;
 const find=n=>S.players[p].units.map(i=>S.units[i]).find(u=>!u.defeated&&key(nm(u))===key(n));
 const idOf=u=>Object.keys(S.units).find(k=>S.units[k]===u);
 const within=(a,b,d)=>{const U=S.units[a],V=S.units[b];if(!U.deployed||!V.deployed)return false;return U.minis.some((m,i)=>!m.dead&&V.minis.some((n,j)=>!n.dead&&Geo.gap(Attack.miniShape(D,U,i).shape,Attack.miniShape(D,V,j).shape)<=d+0.001))};
 if(card==='You Underestimate My Power'&&key(nm(A))===key('Anakin Skywalker')&&B.order&&!B.order.faceup){for(let i=0;i<6;i++)add.push('white');say('añade 6 dados blancos a la reserva')}
 if(card==='I Am No Jedi'&&key(nm(A))===key('Ahsoka Tano')){const n=Math.min(3,A.tokens.dodge||0);for(let i=0;i<n;i++)add.push('white');if(n)say('añade '+n+' dados blancos (1 por ficha de Dodge)')}
 if(card==='The Jedi Shall Fall'&&ask&&key(nm(A))===key('Asajj Ventress')){const mx=4;const n=+ask('jsf',['0','1','2','3','4'],{txt:'The Jedi Shall Fall: ¿cuántas fichas de Supresión ganas antes de tirar? (1 Dodge por cada una, máx. 4)',optl:{0:'Ninguna',1:'1',2:'2',3:'3',4:'4'}},true);if(n>0){const sb_=A.tokens.suppression||0;CardFx.addSupp(Dg(),S,atkId,n,ev);const g_=(A.tokens.suppression||0)-sb_;if(g_>0){A.tokens.dodge=(A.tokens.dodge||0)+g_;say('gana '+g_+' Supresión y '+g_+' Dodge')}}}
 if(card==='Rule with Respect'&&!po.melee){const bf=find('Boba Fett');if(faceup(bf)){const bid=idOf(bf);if((bid===atkId||within(atkId,bid,6))&&(bid===atkId||Attack.losUnits(D,S,bid,atkId))){add.push('black');say('Boba Fett: añade 1 dado negro a una reserva')}}}
 if(card==='Call Me Captain'&&atkId!==undefined){const rx=find('Clone Captain Rex');if(faceup(rx)){const rid=idOf(rx);if(rid!==atkId&&within(rid,defId,12)&&Attack.losUnits(D,S,rid,defId)&&S.cur&&!S.cur.callCapt){S.cur.callCapt=true;for(let i=0;i<3;i++)add.push('red');say('Rex: añade 3 dados rojos a la reserva (una vez por Activación)')}}}
 if(card==='Let the Executions Begin!'&&rankU(D,A)==='Corps'&&/Trooper$/.test(typeOf(D,A))){const pg=find('Poggle the Lesser');if(pg){const gid=idOf(pg);if(within(gid,defId,12)&&Attack.losUnits(D,S,gid,defId)){aSur='crit';say('gana Surge: Crit durante este ataque')}}}
 if(card==='We Are Mandalorians'&&(S.cmdDyn||[]).some(d=>d.card===card&&d.p===p&&d.issued.includes(atkId))){let x=0;for(const id of S.players[p].units){const V=S.units[id];if(id===atkId||!V||V.defeated||!V.deployed||!/Mandalorian Trooper/.test(typeOf(D,V))||!within(atkId,id,12))continue;x+=V.tokens.suppression||0}x=Math.min(5,x);if(x>0){for(let i=0;i<x;i++)add.push('black');say('añade '+x+' dados negros (1 por Supresión en otras unidades Mandalorian Trooper aliadas a Range 2)')}}
 if(card==='Insolence?! We are Pirates!'&&ask&&/Trooper$/.test(typeOf(D,A))&&FILT.pirate(D,A)){const h=find('Hondo Ohnaka');if(h&&h.deployed&&key(nm(h))!==key(nm(A))){const hid=idOf(h);if(hid!==atkId&&!sState(D,S,hid).sup&&within(hid,atkId,12)&&Attack.losUnits(D,S,hid,atkId)&&ask('insolence',['use','no'],{txt:'Insolence?! We are Pirates!: ¿Hondo Ohnaka gana 1 Supresión para que la unidad atacante gane Surge: Hit durante este ataque?',optl:{use:'Hondo gana 1 Supresión',no:'No'}},true)==='use'){const hb_=h.tokens.suppression||0;CardFx.addSupp(Dg(),S,hid,1,ev);if((h.tokens.suppression||0)>hb_){if(!aSur)aSur='hit';say('Hondo Ohnaka gana 1 Supresión: la unidad gana Surge: Hit durante este ataque')}}}}
 const kws=[];
 if(card==='Bring It Down!'&&ask&&(B.tokens.observation||0)>0&&(FILT.trooper(D,B)||FILT.vehicle(D,B))){const kk=FILT.trooper(D,B)?'Suppressive':'Impact 1';if(ask('bidObs',['use','no'],{txt:'Bring It Down!: ¿gastar 1 ficha de Observation del defensor para que el ataque gane '+kk+'?',optl:{use:'Gastar y ganar '+kk,no:'No'}},true)==='use'){B.tokens.observation--;kws.push(kk);say('gasta 1 Observation: el ataque gana '+kk)}}
 if(card==='Combined Arms'&&ask&&FILT.vehicle(D,A)&&(B.tokens.observation||0)>0&&ask('caObs',['use','no'],{txt:'Combined Arms: ¿gastar 1 ficha de Observation del defensor? Tras el ataque, un Clone Trooper aliado a Range 1 podrá hacer un Move de Velocidad 1.',optl:{use:'Gastar',no:'No'}},true)==='use'){B.tokens.observation--;A.caSpent=true;say('gasta 1 Observation: tras el ataque un Clone Trooper aliado a Range 1 podrá moverse')}
 if(card==='Ruthless Tactics'&&ask&&(B.tokens.observation||0)>0&&ask('ruthObs',['use','no'],{txt:'Ruthless Tactics: ¿gastar 1 ficha de Observation del defensor para que la reserva gane Suppressive?',optl:{use:'Gastar y ganar Suppressive',no:'No'}},true)==='use'){B.tokens.observation--;kws.push('Suppressive');say('gasta 1 Observation: la reserva gana Suppressive')}
 return add.length||aSur||kws.length?{add,aSur,kws}:null}
// Reckless Diversion: las unidades enemigas del jugador que la juega deben atacar a una unidad Trooper con Orden boca arriba, si pueden
function mustTarget(D,S,uid,targets){const A=S.units[uid];if(!A)return null;const Q=S.players[1-A.owner];if(Q.played===null||D.commands[Q.played].name!=='Reckless Diversion')return null;
 const isT=id=>{const V=S.units[id];return V&&V.owner===1-A.owner&&!V.defeated&&V.deployed&&/Trooper$/.test(typeOf(D,V))&&V.order&&V.order.faceup};
 const able=Object.keys(S.units).filter(isT).some(id=>{const r=Attack.poolOptions(D,S,uid,id,false,false,false);return r&&r.ok});
 if(!able)return null;for(const t of targets)if(t&&!isT(t))return 'Reckless Diversion: debe atacar a una unidad Trooper con Orden boca arriba';return null}
// Face Me!: las unidades Trooper enemigas Engaged con Agent Kallus no pueden Moverse salvo para Pivotar
function pivotOnly(D,S,uid){const U=S.units[uid];if(!U||!U.deployed)return false;const Q=S.players[1-U.owner];if(Q.played===null||D.commands[Q.played].name!=='Face Me!')return false;if(!/Trooper$/.test(typeOf(D,U)))return false;
 for(const kid of byName(D,S,1-U.owner,'Agent Kallus')){const K=S.units[kid];if(!K.deployed)continue;for(let i=0;i<U.minis.length;i++){if(U.minis[i].dead)continue;const a=Attack.miniShape(D,U,i).shape;for(let j=0;j<K.minis.length;j++){if(K.minis[j].dead)continue;if(Geo.inContact(a,Attack.miniShape(D,K,j).shape))return true}}}return false}
// Fight Another Day: Gar Saxon no puede emitir Órdenes a unidades aliadas que no estén a Range 1 de él
function issueBlocked(D,S,uid,issuer){const U=S.units[uid];if(!U)return false;if(U.noOrderRd===S.round)return true;const P=S.players[U.owner];if(P.played===null||D.commands[P.played].name!=='Fight Another Day')return false;const is0=issuer||P.commander;if(!is0||is0===uid)return false;const G=S.units[is0];if(!G||key(D.units[G.def].name)!==key('Gar Saxon'))return false;return gapU(D,U,G)>6.001}
function gapU(D,U,V){let g=1e9;for(let i=0;i<U.minis.length;i++){if(U.minis[i].dead)continue;for(let j=0;j<V.minis.length;j++){if(V.minis[j].dead)continue;g=Math.min(g,Geo.gap(Attack.miniShape(D,U,i).shape,Attack.miniShape(D,V,j).shape))}}return g}
// Leaders of the 501st (Permanent): unidades aliadas a Range 2 de Anakin Skywalker y/o Clone Captain Rex ganan Indomitable
function motActive(D,S,p){return permOn(D,S,p,'Moment of Triumph')}
// Moment of Triumph: mientras Tarkin disputa un POI fuera del Territorio aliado, las unidades Trooper aliadas a Range 2 de él tienen Disciplined 1
function refreshMot(D,S){for(const p of [0,1]){const act=motActive(D,S,p);let T=null;if(act&&S.mission&&S.mission.poi){const t=byName(D,S,p,'Grand Moff Tarkin').map(i=>S.units[i]).find(u=>u&&u.deployed&&!u.defeated);if(t&&S.mission.poi.some(q=>!q.destroyed&&MIS().contesting(D,S,q).some(a=>a.includes(t.uid))&&MIS().terrOfPoi(S,q,p)!=='ally'))T=t}
  for(const id of S.players[p].units){const u=S.units[id];if(!u)continue;const want=!!T&&!u.defeated&&u.deployed&&/Trooper$/.test(typeOf(D,u))&&(id===T.uid||gapU(D,u,T)<=12.001);
   if(want&&!u.kwMot){(u.kwAdd=u.kwAdd||[]).push('Disciplined 1');u.kwMot=true}else if(!want&&u.kwMot){const i=(u.kwAdd||[]).indexOf('Disciplined 1');if(i>=0)u.kwAdd.splice(i,1);u.kwMot=false}}}}
/* The Darksaber (Bo-Katan): «Allied Mandalorian Trooper units gain Mandalorians Are Stronger Together» (aura mientras la unidad con la mejora siga en juego) */
function refreshDarksaber(D,S){const MK='Mandalorians Are Stronger Together';for(const p of [0,1]){const on=S.players[p].units.some(id=>{const U=S.units[id];return U&&!U.defeated&&U.deployed&&Attack.upHas(D,U,'The Darksaber (Bo-Katan)')});
 for(const id of S.players[p].units){const u=S.units[id];if(!u)continue;const want=on&&!u.defeated&&/Mandalorian Trooper/.test(typeOf(D,u));if(want&&!u.dsKw){u.dsKw=true;if(!Attack.hasK(D,u,new RegExp('^'+MK+'$','i'))){(u.kwAdd=u.kwAdd||[]).push(MK);u.dsAdd=true}}else if(!want&&u.dsKw){u.dsKw=false;if(u.dsAdd){const i=(u.kwAdd||[]).indexOf(MK);if(i>=0)u.kwAdd.splice(i,1);u.dsAdd=false}}}}}
function refreshLeaders(D,S){try{refreshDarksaber(D,S)}catch(e){}try{refreshMot(D,S)}catch(e){}for(const p of [0,1]){const P=S.players[p];const act=(P.perm||[]).some(i=>D.commands[i].name==='Leaders of the 501st')||(P.played!==null&&D.commands[P.played].name==='Leaders of the 501st');
  const ls=act?[...byName(D,S,p,'Anakin Skywalker'),...byName(D,S,p,'Clone Captain Rex')].filter(id=>S.units[id].deployed):[];
  for(const id of P.units){const u=S.units[id];if(!u)continue;const want=!u.defeated&&u.deployed&&ls.some(l=>l===id||gapU(D,u,S.units[l])<=12.001);
   if(want&&!u.kwLead){(u.kwAdd=u.kwAdd||[]).push('Indomitable');u.kwLead=true}else if(!want&&u.kwLead){const i=(u.kwAdd||[]).indexOf('Indomitable');if(i>=0)u.kwAdd.splice(i,1);u.kwLead=false}}}}
// Duel of the Fates: mientras Maul está Engaged con una unidad enemiga, esa unidad no puede gastar fichas de Aim, Dodge, Standby ni Surge
function tokLocked(D,S,uid){const U=S.units[uid];if(!U||!U.deployed)return false;if(engagedLock(D,S,uid))return true;const Q=S.players[1-U.owner];if(Q.played===null||D.commands[Q.played].name!=='Duel of the Fates')return false;
 for(const mid of byName(D,S,1-U.owner,'Maul')){const M=S.units[mid];if(M.deployed&&Attack.isEngaged(D,S,M)&&gapU(D,U,M)<=0.01)return true}return false}
// The Phantom Menace: Maul no puede atacar y las unidades enemigas que no estén a Range 2 de Maul no pueden atacarle
function atkBlocked(D,S,atkId,defId){const A=S.units[atkId],B=S.units[defId];if(!A||!B||A.token)return null;if(A.noAtkRound)return (A.noAtkRound===true?'Carta de mando':'Carta de mando')+': esta unidad no puede hacer ataques esta Ronda';const nM=u=>key(D.units[u.def].name)==='MAUL';
 for(const r of S.cmdRound||[]){if(r.jediNo===atkId)return r.card+': Luke Skywalker no puede hacer ataques esta Ronda';if(r.blocked&&r.blocked.includes(atkId))return r.card+': esta unidad no puede hacer ataques esta Ronda'}
 if(A.noAtkAct&&S.cur&&S.cur.uid===atkId)return 'Making His Way in the Galaxy: no puede hacer acciones de Ataque en esta Activación';
 const PA=S.players[A.owner];if(PA.played!==null&&D.commands[PA.played].name==='The Phantom Menace'&&nM(A))return 'The Phantom Menace: Maul no puede hacer ataques esta Ronda';
 const PB=S.players[B.owner];if(PB.played!==null&&D.commands[PB.played].name==='The Phantom Menace'&&nM(B)&&gapU(D,A,B)>12.001)return 'The Phantom Menace: solo pueden atacar a Maul las unidades enemigas a Range 2';return null}
// You Hide Your Fear Well: cada vez que una unidad enemiga Suppressed a Range 1 de Seventh Sister gasta Aim para repetir dados, repite 1 dado menos
function aimPenalty(D,S,atkId){const A=S.units[atkId];if(!A||!sState(D,S,atkId).sup)return 0;const Q=S.players[1-A.owner];if(Q.played===null||D.commands[Q.played].name!=='You Hide Your Fear Well')return 0;
 return byName(D,S,1-A.owner,'Seventh Sister').some(id=>S.units[id].deployed&&gapU(D,A,S.units[id])<=6.001)?1:0}
// ---------- Merciless Munitions: fichas de Carga (Arm X / Detonate X) ----------
const MMN='Merciless Munitions',Los=req('./los.js')||root.Los;
const EXP='Explosions!';
const CHGC={[MMN]:{who:'Bossk',type:'Dioxis Charge',arm:1,det:1,poison:true,on:'mmOn',armKey:'mmArm'},[EXP]:{who:'Sabine Wren',type:'Thermal Charge',arm:2,det:2,poison:false,on:'expOn',armKey:'expArm'}}; // Arm X: coloca X fichas de Carga; Detonate X: detona hasta X fichas del tipo (Reglas, glosario)
const chgUnits=(D,S,p,cfg)=>byName(D,S,p,cfg.who).filter(id=>{const u=S.units[id];return u&&u.deployed&&!u.defeated});
function expArmOk(D,S,uid){const U=S.units[uid];if(!U||U.defeated||!U.deployed||!S.expArm||S.expArm.p!==U.owner||S.expArm.round!==S.round)return false;return nameIs(D,U,'Sabine Wren')}
const mmBossk=(D,S,p)=>byName(D,S,p,'Bossk').filter(id=>{const u=S.units[id];return u&&u.deployed&&!u.defeated});
function mmArmOk(D,S,uid){const U=S.units[uid];if(!U||U.defeated||!U.deployed||!S.mmArm||S.mmArm.p!==U.owner||S.mmArm.round!==S.round)return false;return key(D.units[U.def].name)==='BOSSK'}
function chgCheck(D,S,pd,ans){const U=S.units[pd.data.uid];if(!U||U.defeated)return 'unidad';const x=ans.x,y=ans.y,r=0.5;const li=U.minis.findIndex(m=>!m.dead);if(li<0)return 'sin líder';
 const L=Attack.miniShape(D,U,li),tk={id:'chg',x,y,shape:{t:'c',x,y,r},h:0.5};
 if(Geo.gap(L.shape,tk.shape)>6.001)return 'fuera de Range 1 del líder';
 const [W,H]=Geo.FIELD[S.format];if(x-r<0||y-r<0||x+r>W||y+r>H)return 'fuera del campo';
 if(!Los.hasLOS(L,tk,Attack.worldOf(D,S)))return 'sin LOS al líder';
 for(const o of S.objs||[]){if(o.x===undefined||o.holder)continue;if(Math.hypot(o.x-x,o.y-y)<(o.r||0.5)+r-0.001)return 'solapa un Objetivo/Ventaja/ficha de Carga'}
 for(const q of ((S.mission&&S.mission.poi)||[])){if(!q.destroyed&&Math.hypot(q.x-x,q.y-y)<1+r-0.001)return 'solapa un Objetivo'}
 for(const id in S.units){const O=S.units[id];if(O.defeated||!O.deployed)continue;const kk=Geo.baseKey(D.units[O.def]);for(const m of O.minis){if(!m.dead&&Geo.gap(Geo.baseShape(kk,m.x,m.y,m.ang),tk.shape)<0.001)return 'solapa una miniatura'}}
 return null}
function chgPick(D,S,r,pd){const U=S.units[pd.data.uid];const li=U.minis.findIndex(m=>!m.dead);let best=null,bs=-1e9;for(let t=0;t<80;t++){const a=r()*6.2832,d=Math.sqrt(r())*6,q={x:Math.round((U.minis[li].x+Math.cos(a)*d)*2)/2,y:Math.round((U.minis[li].y+Math.sin(a)*d)*2)/2};if(chgCheck(D,S,pd,q))continue;let sc=r();for(const id in S.units){const V=S.units[id];if(V.defeated||!V.deployed)continue;if(V.minis.some((m,i)=>!m.dead&&Geo.gap({t:'c',x:q.x,y:q.y,r:0.5},Attack.miniShape(D,V,i).shape)<=6.001))sc+=V.owner===U.owner?-1:1}if(sc>bs){bs=sc;best=q}}return best}
// ataque de área de una ficha de Carga contra cada unidad (aliada o enemiga) con LOS y a Range 1
function chgDetonate(D,S,X,tid,ev){const T=(S.objs||[]).find(o=>o.id===tid&&o.chg);if(!T)return;const CARD=T.card||MMN,cfg=CHGC[CARD];const src=S.units[T.src]||S.units[chgUnits(D,S,T.owner,cfg)[0]];if(!src)return;
 const pid='chgA'+tid;const w=cardWeapon(D,CARD);w.area=true;
 S.units[pid]={uid:pid,def:src.def,owner:T.owner,token:true,deployed:true,defeated:false,minis:[{x:T.x,y:T.y,ang:0,dead:false}],tokens:{aim:0,dodge:0,standby:0,surge:0,suppression:0,poison:0,ion:0,immobilize:0},xw:[w],kwAdd:[],kwLost:[],ups:[],order:null,wounds:0};
 ev.push({t:'cmdfx',card:CARD,unit:T.src,txt:'detona una ficha de Carga ('+cfg.type+'): ataque de área a Range 1'});
 try{for(const id of Object.keys(S.units)){if(id===pid)continue;const V=S.units[id];if(!V||V.token||V.defeated||!V.deployed)continue;
  const po=Attack.poolOptions(D,S,pid,id,false,false,false);if(!po.ok||!po.eligible.length)continue;
  const r=Attack.resolve(D,S,X.rnd,pid,id,[{mini:po.eligible[0].mini,weapon:0}],{});if(!r||r.error)continue;ev.push(...r.events);
  if(cfg.poison&&!V.defeated&&FILT.trooper(D,V)&&!/Droid/.test(typeOf(D,V))){V.tokens.poison=(V.tokens.poison||0)+1;ev.push({t:'cmdfx',card:MMN,unit:id,txt:'defiende contra Dioxis Charge: gana 1 ficha de Veneno'})}
  for(const e of r.events){if(e.t==='suppress'&&CardFx.onSuppressed&&S.adv)CardFx.onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated'&&CardFx.onDefeated&&S.adv)CardFx.onDefeated(null,D,S,e.unit,T.src,ev)}}}
 finally{delete S.units[pid]}
 S.objs=S.objs.filter(o=>o!==T)}
// ventana de Detonate tras ataque/Movimiento/acción de la unidad uid: primero el jugador que NO controla esa unidad
function openDet(D,S,p,CARD,left){const cfg=CHGC[CARD];if(left<1||!S[cfg.on]||!S[cfg.on][p]||!chgUnits(D,S,p,cfg).length)return;const toks=(S.objs||[]).filter(o=>o.chg&&o.owner===p&&(o.card||MMN)===CARD);if(!toks.length)return;
  CardFx.push(S,{k:'choice',p,eff:'chgDet',opts:toks.map(o=>'det:'+o.id).concat(['skip']),data:{card:CARD,left,txt:'Detonate '+cfg.det+': '+cfg.type+' — ¿detonar una ficha de Carga aliada? (te quedan '+left+')',optl:Object.assign({skip:'No detonar'},...toks.map(o=>({['det:'+o.id]:'Detonar la ficha en ('+Math.round(o.x)+', '+Math.round(o.y)+')'})))}})}
function detWindow(D,S,uid){const U=S.units[uid];if(!U||U.token||!(S.mmOn||S.expOn))return;const order=[1-U.owner,U.owner];
 for(const p of order)for(const CARD of Object.keys(CHGC))openDet(D,S,p,CARD,CHGC[CARD].det)}
CardFx.effects.chgPlace=(D,S,X,pd,ans,ev)=>{if(ans.skip)return;const CARD=pd.data.card||MMN,cfg=CHGC[CARD],left=pd.data.left||1;const n=(S.chgN=(S.chgN||0)+1);(S.objs=S.objs||[]).push({id:'chg'+n,name:cfg.type,card:CARD,kind:'adv',chg:true,owner:pd.p,x:ans.x,y:ans.y,r:0.5,src:pd.data.uid});ev.push({t:'cmdfx',card:CARD,unit:pd.data.uid,txt:'Arm '+cfg.arm+': coloca una ficha de Carga ('+cfg.type+')'+(left>1?' — faltan '+(left-1):'')});
 if(left>1){CardFx.push(S,{k:'place',p:pd.p,eff:'chgPlace',r:0.5,optional:false,c:{},data:{uid:pd.data.uid,mv:pd.data.mv,card:CARD,left:left-1,txt:'Arm '+cfg.arm+': '+cfg.type+' — coloca la ficha siguiente ('+(left-1)+' restantes)'}});return}
 detWindow(D,S,pd.data.uid);if(pd.data.mv)CardFx.push(S,{k:'place',p:pd.p,eff:'cmdMove',uid:pd.data.uid,r:0,optional:true,c:{},data:{speed:1,card:CARD}})};
CardFx.effects.chgDet=(D,S,X,pd,ans,ev)=>{const m=/^det:(.+)$/.exec(String(ans.choice||''));if(!m)return;chgDetonate(D,S,X,m[1],ev);const left=(pd.data.left||1)-1;if(left>0)openDet(D,S,pd.p,pd.data.card||MMN,left)};
function mmArm(D,S,uid,card){const U=S.units[uid];const CARD=card||MMN,cfg=CHGC[CARD];CardFx.push(S,{k:'place',p:U.owner,eff:'chgPlace',r:0.5,optional:false,c:{},data:{uid,mv:true,card:CARD,left:cfg.arm,txt:'Arm '+cfg.arm+': '+cfg.type+' — coloca la ficha a Range 1 y LOS del líder de '+cfg.who}})}

// ---- Cad Bane: «I Make the Rules Now» y fichas Bane (Reglas, p.60-61): Here I Am / Smoke and Mirrors / Kablamo! ----
const IMR='I Make the Rules Now',BFACES=['Here I Am','Smoke and Mirrors','Kablamo!'];
const bnOn=(S,p)=>(S.objs||[]).filter(o=>o.bane&&o.owner===p);
const bnFree=(S,p)=>BFACES.filter(f=>!bnOn(S,p).some(o=>o.face===f));
function bnTerrNear(S,p,x,y){if(!S.mission||!Mission_().colorOf||!S.mission.t)return false;const col=Mission_().colorOf(S,p),d=6.5;/* distancia exacta punto-celda de 3″ (centro de la ficha a ≤ Range 1 + radio de la ficha de una celda del Territorio) */for(let j=0;j<S.mission.t.length;j++)for(let i=0;i<S.mission.t[j].length;i++){if(S.mission.t[j][i]!==col)continue;const dx=Math.max(i*3-x,0,x-(i*3+3)),dy=Math.max(j*3-y,0,y-(j*3+3));if(Math.hypot(dx,dy)<=d+1e-9)return true}return false}
function Mission_(){return req('./mission.js')||root.Mission||{}}
// Validez de la posición de una ficha Bane (no solapa Objetivo/Ventaja/miniaturas; modo 'div': no a Range 1 del Territorio enemigo; modo 'play': a Range 1 de Cad Bane y no a Range 1 de ninguna unidad enemiga)
function bnCheck(D,S,pd,ans){const x=ans.x,y=ans.y,r=0.5,p=pd.p,tk={id:'bn',x,y,shape:{t:'c',x,y,r},h:0.5};
 const [W,H]=Geo.FIELD[S.format];if(x-r<0||y-r<0||x+r>W||y+r>H)return 'fuera del campo';
 for(const o of S.objs||[]){if(o.x===undefined||o.holder)continue;if(Math.hypot(o.x-x,o.y-y)<(o.r||0.5)+r-0.001)return 'solapa un Objetivo/Ventaja/ficha'}
 for(const q of ((S.mission&&S.mission.poi)||[])){if(!q.destroyed&&Math.hypot(q.x-x,q.y-y)<1+r-0.001)return 'solapa un Objetivo'}
 for(const id in S.units){const O=S.units[id];if(O.defeated||!O.deployed||O.token)continue;const kk=Geo.baseKey(D.units[O.def]);for(const m of O.minis){if(!m.dead&&Geo.gap(Geo.baseShape(kk,m.x,m.y,m.ang),tk.shape)<0.001)return 'solapa una miniatura'}}
 if(pd.data.mode==='div'){if(bnTerrNear(S,1-p,x,y))return 'a Range 1 del Territorio enemigo';return null}
 const B=S.units[pd.data.uid];if(!B||B.defeated||!B.deployed)return 'Cad Bane no está en el campo';const li=B.minis.findIndex(m=>!m.dead);if(li<0)return 'sin líder';
 if(Geo.gap(Attack.miniShape(D,B,li).shape,tk.shape)>6.001)return 'fuera de Range 1 de Cad Bane';
 for(const id in S.units){const O=S.units[id];if(O.owner===p||O.defeated||!O.deployed||O.token)continue;if(O.minis.some((m,i)=>!m.dead&&Geo.gap(Attack.miniShape(D,O,i).shape,tk.shape)<=6.001))return 'a Range 1 de una unidad enemiga'}
 return null}
function bnPick(D,S,r,pd){const [W,H]=Geo.FIELD[S.format];let best=null,bs=-1e9;for(let t=0;t<300;t++){let q;if(pd.data.mode==='div')q={x:Math.round((1+r()*(W-2))*2)/2,y:Math.round((1+r()*(H-2))*2)/2};else{const B=S.units[pd.data.uid],li=B.minis.findIndex(m=>!m.dead),a=r()*6.2832,d=Math.sqrt(r())*6;q={x:Math.round((B.minis[li].x+Math.cos(a)*d)*2)/2,y:Math.round((B.minis[li].y+Math.sin(a)*d)*2)/2}}
  if(bnCheck(D,S,pd,q))continue;const sc=r()-Math.abs(q.y-H/2)*0.05;if(sc>bs){bs=sc;best=q}}return best}
function bnPush(D,S,p,uid,mode,faces,note){const B=S.units[uid];for(const f of faces)CardFx.push(S,{k:'place',p,eff:'bnPlace',r:0.5,optional:false,c:{},data:{mode,face:f,uid,txt:'Ficha Bane «'+f+'» (oculta al rival): '+(mode==='div'?'colócala en el campo, no a Range 1 del Territorio enemigo':'colócala a Range 1 de Cad Bane y no a Range 1 de ninguna unidad enemiga')}})}
// carta jugada sin Divulge: 1 ficha Bane a Range 1 de Cad Bane
function baneCard(D,S,p,ev){const P=S.players[p];if((P.divd||[]).includes(IMR))return;const B=byName(D,S,p,'Cad Bane').find(id=>{const u=S.units[id];return u&&u.deployed&&!u.defeated});if(!B)return;const fr=bnFree(S,p);if(!fr.length)return;
 if(fr.length===1)bnPush(D,S,p,B,'play',fr);else CardFx.push(S,{k:'choice',p,eff:'bnFace',opts:fr.slice(),data:{uid:B,txt:IMR+': elige qué ficha Bane colocar (oculta al rival)'}})}
CardFx.effects.bnFace=(D,S,X,pd,ans,ev)=>{bnPush(D,S,pd.p,pd.data.uid,'play',[ans.choice])};
CardFx.effects.bnPlace=(D,S,X,pd,ans,ev)=>{if(ans.skip)return;const n=(S.bnN=(S.bnN||0)+1);(S.objs=S.objs||[]).push({id:'bn'+n,name:'Bane',kind:'adv',bane:true,owner:pd.p,x:ans.x,y:ans.y,r:0.5,face:pd.data.face});ev.push({t:'cmdfx',card:IMR,txt:'Jugador '+(pd.p+1)+' coloca una ficha Bane boca abajo'})};
// divulgar: 3 fichas y Cad Bane no puede desplegarse ni hacer acciones hasta que se revele una ficha Here I Am aliada
function baneDivulge(D,S,p){for(const id of byName(D,S,p,'Cad Bane')){const u=S.units[id];if(u&&!u.defeated&&!u.deployed)u.baneHold=true}const b=byName(D,S,p,'Cad Bane')[0];if(b)bnPush(D,S,p,b,'div',bnFree(S,p))}
// una ficha Bane se revela: se anuncia y se resuelve (Here I Am / Smoke and Mirrors / Kablamo!)
function bnReveal(D,S,T,ev,why){if(T.revealed)return;T.revealed=true;ev.push({t:'cmdfx',card:IMR,txt:'¡Se revela una ficha Bane del jugador '+(T.owner+1)+': «'+T.face+'»!'+(why?' ('+why+')':'')});
 CardFx.push(S,{k:'choice',p:T.owner,eff:'bnRes',opts:['ok'],data:{tok:T.id,txt:'Ficha Bane revelada: «'+T.face+'»'+(T.face==='Here I Am'?' — Cad Bane aparece y se emite una Orden a sí mismo':T.face==='Kablamo!'?' — el Booby Trap detona':' — la ficha se retira'),optl:{ok:'OK'}}})}
function bnDetonate(D,S,X,T,ev){const src=S.units[byName(D,S,T.owner,'Cad Bane')[0]];if(!src)return;const pid='bnA'+T.id;const w=cardWeapon(D,IMR);if(!w)return;w.area=true;
 S.units[pid]={uid:pid,def:src.def,owner:T.owner,token:true,deployed:true,defeated:false,minis:[{x:T.x,y:T.y,ang:0,dead:false}],tokens:{aim:0,dodge:0,standby:0,surge:0,suppression:0,poison:0,ion:0,immobilize:0},xw:[w],kwAdd:[],kwLost:[],ups:[],order:null,wounds:0};
 try{for(const id of Object.keys(S.units)){if(id===pid)continue;const V=S.units[id];if(!V||V.token||V.defeated||!V.deployed)continue;
  const po=Attack.poolOptions(D,S,pid,id,false,false,false);if(!po.ok||!po.eligible.length)continue;
  const r=Attack.resolve(D,S,X.rnd,pid,id,[{mini:po.eligible[0].mini,weapon:0}],{});if(!r||r.error)continue;ev.push(...r.events);
  for(const e of r.events){if(e.t==='suppress'&&CardFx.onSuppressed&&S.adv)CardFx.onSuppressed(null,D,S,e.unit,ev);else if(e.t==='defeated'&&CardFx.onDefeated&&S.adv)CardFx.onDefeated(null,D,S,e.unit,src.uid,ev)}}}
 finally{delete S.units[pid]}}
CardFx.effects.bnRes=(D,S,X,pd,ans,ev)=>{const T=(S.objs||[]).find(o=>o.id===pd.data.tok);if(!T)return;S.objs=S.objs.filter(o=>o!==T);
 if(T.face==='Here I Am'){for(const id of byName(D,S,T.owner,'Cad Bane'))if(S.units[id])S.units[id].baneHold=false;
  const id=byName(D,S,T.owner,'Cad Bane').find(i=>{const u=S.units[i];return u&&!u.defeated&&!u.deployed});
  if(id){const B=S.units[id];B.minis.forEach((m,i)=>{if(!m.dead){m.x=T.x+i*0.1;m.y=T.y;m.ang=T.owner===0?Math.PI/2:-Math.PI/2}});B.deployed=true;ev.push({t:'cmdfx',card:IMR,unit:id,txt:'Cad Bane sustituye la ficha Here I Am'});
   if(!B.order){B.order={rank:rankU(D,B),faceup:true};CardFx.orderFx(D,S,id,ev);ev.push({t:'cmdfx',card:IMR,unit:id,txt:'Cad Bane se emite a sí mismo una Orden'})}}}
 else if(T.face==='Kablamo!'){ev.push({t:'cmdfx',card:IMR,txt:'Kablamo!: la ficha detona con el perfil Booby Trap'});bnDetonate(D,S,X,T,ev)}};
// una miniatura enemiga se mueve / despliega / es colocada a Range 1 de una ficha Bane con LOS -> se revela
function baneMove(D,S,X,uid,old,ev){const U=S.units[uid];if(!U||U.token||U.defeated||!U.deployed){return}const toks=(S.objs||[]).filter(o=>o.bane&&!o.revealed&&o.owner!==U.owner);if(!toks.length)return;
 const W=Attack.worldOf(D,S);
 for(const T of toks){const tk={id:T.id,x:T.x,y:T.y,shape:{t:'c',x:T.x,y:T.y,r:T.r||0.5},h:0.5};let hit=null;
  for(let i=0;i<U.minis.length&&!hit;i++){const m=U.minis[i];if(m.dead)continue;const o0=old&&old[i]&&old[i].x!=null?old[i]:null;const pts=[{x:m.x,y:m.y}];if(o0)for(let k=1;k<8;k++)pts.push({x:o0.x+(m.x-o0.x)*k/8,y:o0.y+(m.y-o0.y)*k/8});
   const kk=Geo.baseKey(D.units[U.def]);for(const q of pts){const sh=Geo.baseShape(kk,q.x,q.y,m.ang||0);if(Geo.gap(sh,tk.shape)>6.001)continue;if(!Los.hasLOS({shape:sh,id:uid+'#'+i},tk,W))continue;hit=q;break}}
  if(hit)bnReveal(D,S,T,ev,'unidad enemiga a Range 1 con LOS')}}
// al inicio de cada Ronda, empezando por el azul, un jugador puede revelar una ficha Here I Am aliada
function baneRound(D,S,ev){const b=S.blue||0;for(const p of[b,1-b]){const T=bnOn(S,p).find(o=>o.face==='Here I Am'&&!o.revealed);if(T)CardFx.push(S,{k:'choice',p,eff:'bnVol',opts:['reveal','skip'],data:{tok:T.id,txt:IMR+': ¿revelas ahora tu ficha Here I Am?',optl:{reveal:'Revelar Here I Am',skip:'No revelar'}}})}}
CardFx.effects.bnVol=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='reveal')return;const T=(S.objs||[]).find(o=>o.id===pd.data.tok);if(T)bnReveal(D,S,T,ev,'a voluntad al inicio de la Ronda')};

// Go, There Are Too Many...: al gastar un Standby, tras el efecto, Paz Vizsla puede sufrir 1 Herida; si lo hace, gana 1 Standby
function pazStandby(D,S,uid,ev){const U=S.units[uid];if(!U||U.defeated||!nameIs(D,U,'Paz Vizsla')||!permOn(D,S,U.owner,'Go, There Are Too Many...'))return;CardFx.push(S,{k:'choice',p:U.owner,eff:'pazSb',opts:['use','skip'],data:{uid,card:'Go, There Are Too Many...',txt:'Go, There Are Too Many...: Paz Vizsla gastó Standby. ¿Sufre 1 Herida para ganar 1 Standby?',optl:{use:'Sufrir 1 Herida: ganar 1 Standby',skip:'No'}}})}
CardFx.effects.pazSb=(D,S,X,pd,ans,ev)=>{if(ans.choice!=='use')return;const U=S.units[pd.data.uid];if(!U||U.defeated)return;CardFx.wound(D,S,pd.data.uid,1,ev,null);if(U.defeated)return;U.tokens.standby=(U.tokens.standby||0)+1;ev.push({t:'cmdfx',card:pd.data.card,unit:pd.data.uid,txt:'sufre 1 Herida y gana 1 Standby'})};
const API={yabOK,bfCands,tjgbMelee,storiesStart,fowStart,archStart,archNote,archCheck,vaapadRed,pazStandby,sorryAfter,chanceStart,graphsStart,actEndP,smellAct,motActive,refreshMot,wldAsk,selectBlocked,divPend,afterSkip,skipMax,permOn,tokWatch,archCheck,archNote,noSuppAct:(D,S,uid)=>{const U=S.units[uid];return !!U&&(S.cmdRound||[]).some(r=>r.noSuppWho&&r.p===U.owner&&nameIs(D,U,r.noSuppWho))},onPanic,selfIssue,noEscapeDef,engagedLock,pincer,boring,vaapadRed,atkMods2,sState,recoverU,ednfVp,noteDefeats,bnCheck,bnPick,baneCard,baneDivulge,baneMove,baneRound,bnReveal,mmArm,mmArmOk,expArmOk,detWindow,chgCheck,chgPick,chgDetonate,endCommand,seizeFeed,smsPair,smsPlace,handThing,noSupp,swiftDodge,onMoveEnd,onAim,focusEnd,focusLock,questionCheck,reconKeep,standbyGone,eminence,atkBlocked,aimPenalty,tokLocked,pivotOnly,issueBlocked,refreshLeaders,mustTarget,atkMods,DIV,MUST1,isPerm,divulgeList,permPlay,byName,issuerHook,endStart,chainIssued,SPEC,has,onReveal,onIssue,onAct,endRound,refreshDyn,afterAttack,actStart};
if(typeof module!=='undefined')module.exports=API;else root.CardCmd=API;
})(this);
