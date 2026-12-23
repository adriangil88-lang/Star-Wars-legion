import json
from PIL import Image
P='/home/claude/star-wars-legion/'
D=json.load(open(P+'data/data.json'))
SRC='/tmp/o49/DOC61_%s.png'
# (pdf card, name, faction, pip, units, req, txt, txt_es)
C=[
('MandalorianClansCards_4_27','Close Formation','Mercenary',2,'2 CLAN KRYZE UNITS','Mandalorian Clans',
 'This Round, while an allied [Clan Kryze] unit is within Range 1 of another allied [Clan Kryze] unit, those units gain Precise 1 and Outmaneuver.',
 'Esta Ronda, mientras una unidad aliada [Clan Kryze] esté a Range 1 de otra unidad aliada [Clan Kryze], esas unidades ganan Precise 1 y Outmaneuver.'),
('MandalorianClansCards_4_28','No One Threatens Our Family','Mercenary',1,'1 CLAN WREN OR CLAN WREN UNIT','Ursa Wren',
 'Allied [Clan Wren] units gain Guardian 1: [Clan Wren] until the end of the Round. Additionally, when an allied [Clan Wren] unit uses Guardian X this Round, after the effect is resolved, choose an allied [Clan Wren] unit within Range 1 of that unit. The chosen unit gains 1 Aim token.',
 'Las unidades aliadas [Clan Wren] ganan Guardian 1: [Clan Wren] hasta el final de la Ronda. Además, cuando una unidad aliada [Clan Wren] usa Guardian X esta Ronda, tras resolver el efecto, elige una unidad aliada [Clan Wren] a Range 1 de esa unidad. La unidad elegida gana 1 ficha de Apuntar.'),
('MandalorianClansCards_4_30','Out of the Shadows','Mercenary',2,'2 CHILDREN OF THE WATCH UNITS','Mandalorian Clans',
 "This Round, each time an allied [Children of the Watch] unit makes an attack against a unit that has a faceup Order token, after the attack is resolved, that unit's controlling player shuffles that unit's Order token into their Order Pool, then the defending unit gains 1 Suppression token. DIVULGE: Resolve Setup Effects step. Choose up to 2 allied [Children of the Watch] units. The chosen units have Infiltrate this Game.",
 'Esta Ronda, cada vez que una unidad aliada [Children of the Watch] ataca a una unidad con ficha de Orden boca arriba, tras resolver el ataque, el jugador que la controla baraja la ficha de Orden de esa unidad en su Reserva de Órdenes y la unidad defensora gana 1 ficha de Supresión. DIVULGE: paso de resolver efectos de preparación. Elige hasta 2 unidades aliadas [Children of the Watch]. Las unidades elegidas tienen Infiltrate durante toda la Partida.'),
('MandalorianClansCards_4_31','We Protect Our Own','Mercenary',3,'3 CLAN WREN UNITS','Ursa Wren',
 'When a unit is issued an Order with this card, it gains 1 Aim token or 1 Dodge token. This Round, when an allied [Clan Wren] unit spends 1 or more Aim tokens or Dodge tokens, after the effect is resolved, choose another allied [Clan Wren] unit within Range 2. The chosen unit gains 1 token of the same type.',
 'Cuando una unidad recibe una Orden con esta carta, gana 1 ficha de Apuntar o 1 de Esquivar. Esta Ronda, cuando una unidad aliada [Clan Wren] gasta 1 o más fichas de Apuntar o de Esquivar, tras resolver el efecto, elige otra unidad aliada [Clan Wren] a Range 2. La unidad elegida gana 1 ficha del mismo tipo.'),
('MandalorianClansCards_4_33','Death Before Defeat','Mercenary',3,'3 CLAN SAXON UNITS','Mandalorian Clans',
 'When a unit is issued an Order with this card, it gains 1 Aim token or 1 Surge token. This Round, when an allied [Clan Saxon] unit makes a Melee attack, the Attack Pool gains Ram 1.',
 'Cuando una unidad recibe una Orden con esta carta, gana 1 ficha de Apuntar o 1 de Surge. Esta Ronda, cuando una unidad aliada [Clan Saxon] hace un ataque cuerpo a cuerpo, la Reserva de Ataque gana Ram 1.'),
('MandalorianClansCards_4_34','Make the Impossible Possible','Mercenary',2,'SABINE WREN & 1 CLAN WREN UNIT','Sabine Wren',
 'Sabine Wren has Steady this Round. This Round, Sabine Wren gains the following free action: [Free Card Action] Place 1 allied Graffiti token within Range 1 and in LOS of Sabine Wren, touching a piece of non-area terrain.',
 'Sabine Wren tiene Steady esta Ronda. Esta Ronda, Sabine Wren gana la siguiente acción gratuita: [Acción gratuita de carta] Coloca 1 ficha aliada de Graffiti a Range 1 y en LOS de Sabine Wren, tocando un elemento de terreno que no sea de área.'),
('MandalorianClansCards_5_37','Vengeful Strike','Mercenary',2,'ROOK KAST & 1 CLAN SAXON UNIT','Rook Kast',
 'At the start of the next Activation Phase, choose another allied [Clan Saxon] unit within Range 2 of Rook Kast, if able. Rook Kast and the chosen unit each gain 1 Standby token. This Round, when Rook Kast or the chosen unit spends or removes 1 or more Standby tokens, they gain 1 Aim token and 1 Dodge token.',
 'Al inicio de la próxima Fase de Activación, elige otra unidad aliada [Clan Saxon] a Range 2 de Rook Kast, si es posible. Rook Kast y la unidad elegida ganan cada una 1 ficha de Standby. Esta Ronda, cuando Rook Kast o la unidad elegida gasta o retira 1 o más fichas de Standby, gana 1 ficha de Apuntar y 1 de Esquivar.'),
('BrightTreeVillageCards_6_45','Close Call','Rebel',1,'WICKET','Wicket',
 'At the start of the next Activation Phase, Wicket gains 1 Dodge token. Until the end of the Round, Wicket increases his maximum Speed to 3 and gains Outmaneuver. Wicket cannot make attacks this Round.',
 'Al inicio de la próxima Fase de Activación, Wicket gana 1 ficha de Esquivar. Hasta el final de la Ronda, Wicket aumenta su Velocidad máxima a 3 y gana Outmaneuver. Wicket no puede atacar esta Ronda.'),
('BrightTreeVillageCards_6_48','Sneaky Scouting','Rebel',2,'WICKET','Wicket',
 'Choose up to 2 enemy units within Range 2 of Wicket. Each chosen unit gains 2 Observation tokens. Until the end of the Round, each time an allied unit declares an attack against a unit that has 1 or more Observation tokens, you may spend 1 Observation token on that enemy unit. If you do, the Attack Pool gains Suppressive for that attack.',
 'Elige hasta 2 unidades enemigas a Range 2 de Wicket. Cada unidad elegida gana 2 fichas de Observación. Hasta el final de la Ronda, cada vez que una unidad aliada declara un ataque contra una unidad con 1 o más fichas de Observación, puedes gastar 1 ficha de Observación de esa unidad enemiga. Si lo haces, la Reserva de Ataque gana Suppressive en ese ataque.'),
('BrightTreeVillageCards_6_50','Courageous Counterattack','Rebel',3,'WICKET & 2 UNITS','Wicket',
 'Allied [Bright Tree] units with a faceup Order token treat their Courage as "-" this Round. Until the end of the Round, each time an allied [Bright Tree] Trooper unit that has a faceup Order token attacks, during the Form Attack Pool step, for each Wound token and miniature from that unit that was previously defeated, add 1 white attack die to the Attack Pool.',
 'Las unidades aliadas [Bright Tree] con ficha de Orden boca arriba tratan su Valor como «-» esta Ronda. Hasta el final de la Ronda, cada vez que una unidad aliada [Bright Tree] Trooper con ficha de Orden boca arriba ataca, durante el paso de formar la Reserva de Ataque, por cada ficha de Herida y miniatura de esa unidad derrotada anteriormente, añade 1 dado de ataque blanco a la Reserva de Ataque.'),
]
n=max(c['i'] for c in D['commands'])
have={c['name'] for c in D['commands']}
for k,(pdf,name,fac,pip,units,req,txt,es) in enumerate(C):
    if name in have: continue
    n+=1
    im=Image.open(SRC%pdf).convert('RGB').rotate(90,expand=True)  # a vertical
    im=im.resize((726,1039),Image.LANCZOS);im.save(P+'img/devc_%d.webp'%n,quality=92)
    D['commands'].append({'i':n,'name':name,'faction':fac,'factions':[fac],'pip':pip,'units':units,'txt':txt,'req':req,'weapons':None,
      'note':'PDF 2026 (%s): carta nueva; iconos de afiliación identificados por la carta de unidad (circulo/yelmo=Clan Kryze, W=Clan Wren, garra=Clan Saxon, martillos=Children of the Watch, gota=Bright Tree)'%pdf.split('_')[0],
      'img':'img/devc_%d.webp'%n,'retired':False,'official':True,'fx':True,'amg':True,'amgSrc':'DOC61_'+pdf.split('_')[0],'txt_es':es})
    print(n,name)
open(P+'data/data.json','w').write(json.dumps(D,indent=1,ensure_ascii=False))
