// ===================== MONSTRO-MISTRO : DONNÉES =====================
var TYPES = {
  normal:['Normal','#a8a878'], feu:['Feu','#f08030'], eau:['Eau','#6890f0'], plante:['Plante','#78c850'],
  elec:['Élec','#f8d030'], glace:['Glace','#98d8d8'], combat:['Combat','#c03028'], poison:['Poison','#a040a0'],
  sol:['Sol','#e0c068'], vol:['Vol','#a890f0'], psy:['Psy','#f85888'], insecte:['Insecte','#a8b820'],
  roche:['Roche','#b8a038'], spectre:['Spectre','#705898'], dragon:['Dragon','#7038f8'], tenebres:['Ténèbres','#705848'],
  acier:['Acier','#b8b8d0'], fee:['Fée','#ee99ac']
};
var CHART = (function () {
  var c = {}, s = function (a, l, m) { l.split(' ').forEach(function (d) { if (d) c[a + '>' + d] = m; }); };
  s('normal','roche acier',.5); s('normal','spectre',0);
  s('feu','plante glace insecte acier',2); s('feu','feu eau roche dragon',.5);
  s('eau','feu sol roche',2); s('eau','eau plante dragon',.5);
  s('plante','eau sol roche',2); s('plante','feu plante poison vol insecte dragon acier',.5);
  s('elec','eau vol',2); s('elec','elec plante dragon',.5); s('elec','sol',0);
  s('glace','plante sol vol dragon',2); s('glace','feu eau glace acier',.5);
  s('combat','normal glace roche tenebres acier',2); s('combat','poison vol psy insecte fee',.5); s('combat','spectre',0);
  s('poison','plante fee',2); s('poison','poison sol roche spectre',.5); s('poison','acier',0);
  s('sol','feu elec poison roche acier',2); s('sol','plante insecte',.5); s('sol','vol',0);
  s('vol','plante combat insecte',2); s('vol','elec roche acier',.5);
  s('psy','combat poison',2); s('psy','psy acier',.5); s('psy','tenebres',0);
  s('insecte','plante psy tenebres',2); s('insecte','feu combat poison vol spectre acier fee',.5);
  s('roche','feu glace vol insecte',2); s('roche','combat sol acier',.5);
  s('spectre','psy spectre',2); s('spectre','tenebres',.5); s('spectre','normal',0);
  s('dragon','dragon',2); s('dragon','acier',.5); s('dragon','fee',0);
  s('tenebres','psy spectre',2); s('tenebres','combat tenebres fee',.5);
  s('acier','glace roche fee',2); s('acier','feu eau elec acier',.5);
  s('fee','combat dragon tenebres',2); s('fee','feu poison acier',.5);
  return c;
})();
function typeMul(at, defTypes) { var m = 1; defTypes.forEach(function (d) { var v = CHART[at + '>' + d]; if (v !== undefined) m *= v; }); return m; }

var STATN = ['PV', 'Attaque', 'Défense', 'Atq. Spé', 'Déf. Spé', 'Vitesse'];
var STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
// natures : [nom, stat +, stat -] (1..5 = atk def spa spd spe)
var NATURES = [
  ['Pépère',0,0],['Bourrin',1,2],['Brutal',1,3],['Bagarreur',1,4],['Lourdaud',1,5],
  ['Prudent',2,1],['Zen',0,0],['Têtu',2,3],['Blindé',2,4],['Paresseux',2,5],
  ['Malin',3,1],['Rêveur',3,2],['Docile',0,0],['Foufou',3,4],['Studieux',3,5],
  ['Gentil',4,1],['Sensible',4,2],['Philosophe',4,3],['Tranquille',0,0],['Posé',4,5],
  ['Timide',5,1],['Fonceur',5,2],['Pressé',5,3],['Nerveux',5,4],['Banal',0,0]
];

// ---------- ATTAQUES : [nom, type, cat P/S/X, puissance, précision, PP, effet] ----------
var MOVES = {
  charge:['Coup d\'Épaule','normal','P',40,100,35],
  griffe:['Griffure','normal','P',40,100,35],
  grimace:['Grimace','normal','X',0,100,40,{foe:{atk:-1}}],
  regard:['Regard Noir','normal','X',0,100,30,{foe:{def:-1}}],
  ruee:['Ruée Éclair','normal','P',40,100,30,{prio:1}],
  ecrase:['Écrasement','normal','P',65,100,20,{flinch:30}],
  tripatte:['Triple Patte','normal','P',20,100,20,{multi:[2,5]}],
  coupboule:['Gros Coup de Boule','normal','P',100,100,15,{recoil:.25}],
  megabaffe:['Méga Baffe','normal','P',120,85,10],
  sieste:['Grosse Sieste','normal','X',0,100,10,{heal:.5}],
  crigu:['Cri de Guerre','normal','X',0,100,30,{self:{atk:1}}],
  dansew:['Danse Wald','normal','X',0,100,20,{self:{atk:2}}],
  hyperray:['Hyper Rayon','normal','S',130,90,5],
  // feu
  flammeche:['Flammèche','feu','S',40,100,25,{st:'brn',ch:10}],
  pieddefeu:['Pied Brûlant','feu','P',60,100,25,{st:'brn',ch:10}],
  jetflamme:['Jet de Flammes','feu','S',90,100,15,{st:'brn',ch:10}],
  fournaise:['Fournaise','feu','S',110,85,5,{st:'brn',ch:20}],
  braisemaudite:['Braise Maudite','feu','X',0,85,15,{st:'brn',ch:100}],
  regardceleste:['Regard Céleste','feu','S',55,100,20,{crit:1,anim:'sky'}],
  pyrolunettes:['Pyro-Lunettes','psy','S',105,95,10,{crit:1,anim:'glasses'}],
  // eau
  jeteau:['Jet d\'Eau','eau','S',40,100,25],
  bulles:['Bulles','eau','S',50,100,30,{foe:{spe:-1},ch:10}],
  grossevague:['Grosse Vague','eau','S',90,100,15],
  canoneau:['Canon à Eau','eau','S',110,80,5],
  queuemouillee:['Queue Mouillée','eau','P',90,90,10],
  afrosplash:['Splash Trouillard','eau','P',50,100,20,{flinch:20,anim:'afro'}],
  moustachefouet:['Moustache-Fouet','eau','P',95,100,10,{crit:1,flinch:20,anim:'stache'}],
  // plante
  fouet:['Fouet Liane','plante','P',45,100,25],
  feuillecoup:['Feuilles Coupantes','plante','P',55,95,25,{crit:1}],
  absorbe:['Méga-Sève','plante','S',60,100,15,{drain:.5}],
  chloro:['Rayon Chlorophylle','plante','S',100,100,10],
  poudredodo:['Poudre Dodo','plante','X',0,75,15,{st:'slp',ch:100}],
  // elec
  decharge:['Petite Décharge','elec','S',40,100,30,{st:'par',ch:10}],
  etincelle:['Étincelle','elec','P',65,100,20,{st:'par',ch:30}],
  tonnerre:['Gros Tonnerre','elec','S',90,100,15,{st:'par',ch:10}],
  ondechoc:['Onde Choc','elec','X',0,90,20,{st:'par',ch:100}],
  foudre:['Foudre Céleste','elec','S',120,75,5,{st:'par',ch:30}],
  // glace
  poudreuse:['Poudreuse','glace','S',40,100,25,{st:'frz',ch:10}],
  eclatglace:['Éclat de Glace','glace','P',40,100,30,{prio:1}],
  rayonglace:['Rayon Glacé','glace','S',90,100,10,{st:'frz',ch:10}],
  blizzard:['Blizzard','glace','S',110,70,5,{st:'frz',ch:15}],
  // combat
  mandale:['Mandale','combat','P',60,100,25],
  poingboxe:['Poing Boxe','combat','P',75,100,15],
  uppercut:['Uppercut Volant','combat','P',100,90,10],
  muscu:['Muscu','combat','X',0,100,20,{self:{atk:1,def:1}}],
  // poison
  piqure:['Piqûre Toxique','poison','P',40,100,35,{st:'psn',ch:30}],
  bombegluante:['Bombe Gluante','poison','S',90,100,10,{st:'psn',ch:30}],
  gaztoxique:['Gaz Toxique','poison','X',0,90,20,{st:'psn',ch:100}],
  // sol
  jetsable:['Jet de Sable','sol','X',0,100,15,{foe:{acc:-1}}],
  pelle:['Coup de Paume','sol','P',60,100,20],
  tunnel:['Tunnel Express','sol','P',80,100,10],
  seisme:['Séisme','sol','P',100,100,10],
  // vol
  picorage:['Picorage','vol','P',35,100,35],
  coupaile:['Coup d\'Aile','vol','P',60,100,25],
  lameair:['Lame d\'Air','vol','S',75,95,15,{flinch:30}],
  rapace:['Piqué Rapace','vol','P',120,100,10,{recoil:.33}],
  // psy
  chocmental:['Choc Mental','psy','S',50,100,25],
  psykoud:['Psy-Coup','psy','S',90,100,10,{foe:{spd:-1},ch:10}],
  hypnose:['Hypnose','psy','X',0,65,20,{st:'slp',ch:100}],
  meditation:['Méditation','psy','X',0,100,20,{self:{spa:1,spd:1}}],
  // insecte
  piqure2:['Dard d\'Insecte','insecte','P',60,100,20],
  bourdon:['Bourdon','insecte','S',90,100,10],
  toile:['Toile Collante','insecte','X',0,95,40,{foe:{spe:-2}}],
  // roche
  jetpierres:['Jet de Pierres','roche','P',50,90,15],
  eboulement:['Éboulement','roche','P',75,90,10,{flinch:30}],
  lameroche:['Lame de Roche','roche','P',100,80,5,{crit:1}],
  murpierre:['Mur de Pierre','roche','X',0,100,20,{self:{def:2}}],
  // spectre
  lechouille:['Léchouille','spectre','P',30,100,30,{st:'par',ch:30}],
  ombrefurtive:['Ombre Furtive','spectre','P',40,100,30,{prio:1}],
  bouleombre:['Boule d\'Ombre','spectre','S',80,100,15,{foe:{spd:-1},ch:20}],
  // dragon
  flipflop:['Flip-Flop','normal','X',0,100,40,{splash:1}],
  souffledragon:['Souffle Dragon','dragon','S',60,100,20,{st:'par',ch:30}],
  griffedragon:['Griffe Dragon','dragon','P',80,100,15],
  coleredragon:['Colère du Dragon','dragon','P',120,100,10],
  // ténèbres
  morsure:['Morsure','tenebres','P',60,100,25,{flinch:30}],
  machouille:['Mâchouille','tenebres','P',80,100,15,{foe:{def:-1},ch:20}],
  coupbas:['Coup Bas','tenebres','P',70,100,15],
  dentunique:['Dent Unique','tenebres','P',50,100,20,{acrit:1,anim:'tooth'}],
  dentdor:['Dent d\'Or','tenebres','P',120,95,5,{acrit:1,anim:'goldtooth'}],
  // acier
  griffeacier:['Griffe Acier','acier','P',50,95,35,{self:{atk:1},ch:10}],
  tetefer:['Tête de Fer','acier','P',80,100,15,{flinch:30}],
  rayonmetal:['Rayon Métal','acier','S',90,100,10],
  // fée
  ventfee:['Vent Féerique','fee','S',40,100,30],
  charme:['Charme','fee','X',0,100,20,{foe:{atk:-2}}],
  eclatlune:['Éclat Lunaire','fee','S',95,100,15,{foe:{spa:-1},ch:30}],
  // légendaires
  chaosmonstro:['Chaos Mastro','tenebres','S',130,90,5,{crit:1,anim:'chaos'}],
  harmonie:['Harmonie Mistro','fee','S',120,95,5,{heal2:.25,anim:'harmony'}],
  omnirayon:['Omni-Rayon','dragon','S',180,95,5,{crit:1,anim:'omni'}]
};

// échelles d'attaques par type (niveau, attaque) — utilisées quand l'espèce n'a pas sa propre liste
var LADDER = {
  normal:[[1,'charge'],[3,'grimace'],[9,'ruee'],[15,'ecrase'],[24,'tripatte'],[33,'coupboule'],[44,'megabaffe']],
  feu:[[1,'flammeche'],[11,'pieddefeu'],[20,'braisemaudite'],[29,'jetflamme'],[42,'fournaise']],
  eau:[[1,'jeteau'],[10,'bulles'],[22,'queuemouillee'],[30,'grossevague'],[43,'canoneau']],
  plante:[[1,'fouet'],[9,'absorbe'],[16,'poudredodo'],[23,'feuillecoup'],[35,'chloro']],
  elec:[[1,'decharge'],[8,'ondechoc'],[15,'etincelle'],[27,'tonnerre'],[40,'foudre']],
  glace:[[1,'poudreuse'],[10,'eclatglace'],[26,'rayonglace'],[40,'blizzard']],
  combat:[[1,'mandale'],[12,'muscu'],[19,'poingboxe'],[33,'uppercut']],
  poison:[[1,'piqure'],[11,'gaztoxique'],[26,'bombegluante']],
  sol:[[1,'jetsable'],[8,'pelle'],[22,'tunnel'],[36,'seisme']],
  vol:[[1,'picorage'],[12,'coupaile'],[25,'lameair'],[38,'rapace']],
  psy:[[1,'chocmental'],[13,'hypnose'],[22,'meditation'],[30,'psykoud']],
  insecte:[[1,'piqure2'],[7,'toile'],[24,'bourdon']],
  roche:[[1,'jetpierres'],[10,'murpierre'],[19,'eboulement'],[37,'lameroche']],
  spectre:[[1,'lechouille'],[12,'ombrefurtive'],[26,'bouleombre']],
  dragon:[[1,'souffledragon'],[22,'griffedragon'],[42,'coleredragon']],
  tenebres:[[1,'morsure'],[16,'coupbas'],[28,'machouille']],
  acier:[[1,'griffeacier'],[20,'tetefer'],[32,'rayonmetal']],
  fee:[[1,'ventfee'],[8,'charme'],[30,'eclatlune']]
};

// ---------- 60 MONSTROS ----------
// [nom, types, stats de base [pv atq def spa spd vit], taux de capture, évolution, % mâle (-1 = asexué), description, dessin]
// évolution : {l: niveau, to: n°} ou {stone:{feu:52,...}}
var SP = [null,
 ['Pixou',['feu'],[42,52,40,62,48,66],45,{l:16,to:2},87.5,'Une petite flamme à lunettes. Elle regarde toujours le ciel, comme si elle y lisait l\'avenir.',{draw:'jimi',st:0}],
 ['Pixflam',['feu'],[60,64,56,84,64,82],45,{l:36,to:3},87.5,'Ses lunettes chauffent quand il se concentre. On raconte qu\'il est à moitié humain.',{draw:'jimi',st:1}],
 ['Jimipix',['feu','psy'],[80,86,76,118,86,104],45,null,87.5,'Mi-homme, mi-monstro. Il lève les yeux au ciel et une pluie de flammes tombe sur ses ennemis. Sa barbe ne brûle jamais.',{draw:'jimi',st:2}],
 ['Gouttifrise',['eau'],[48,56,50,48,52,48],45,{l:16,to:5},87.5,'Un bébé des vagues, tout rond, avec sa petite mèche et ses oreilles-nageoires. Il sourit timidement à tout le monde.',{draw:'des',st:0}],
 ['Frisoulot',['eau'],[66,74,68,60,66,62],45,{l:36,to:6},87.5,'Un petit garçon des vagues, tout fin et un peu gêné. Il se tient les mains quand on le regarde.',{draw:'des',st:1}],
 ['Daymondes',['eau','combat'],[92,118,94,74,84,82],45,null,87.5,'Mi-homme, mi-monstro. Il raconte des histoires incroyables (toutes fausses) et sa petite moustache frappe comme un fouet.',{draw:'des',st:2}],
 ['Chatouille',['plante'],[44,58,46,52,46,60],45,{l:16,to:8},87.5,'Un chaton-bourgeon tout joyeux. Il montre ses deux petits crocs à tout le monde.',{draw:'cha',st:0}],
 ['Chaminette',['plante'],[60,78,60,64,60,78],45,{l:36,to:9},87.5,'Un jeune chat qui a déjà vécu quelques bagarres : un croc ébréché, une griffure au-dessus de l\'œil.',{draw:'cha',st:1}],
 ['Chacha',['plante','tenebres'],[80,120,80,76,80,104],45,null,87.5,'Le chat à une seule dent. Un seul croc, mais il ne rate jamais : chaque morsure est un coup critique.',{draw:'cha',st:2}],
 ['Pioupiou',['normal','vol'],[40,45,40,35,35,56],255,{l:12,to:11},50,'Il piaille dès le lever du soleil et réveille tout le Bourg.',{b:'bird',c:['#c89060','#f8e0b0','#f0a030'],f:['tuft']}],
 ['Piafou',['normal','vol'],[60,62,56,50,50,74],120,{l:28,to:12},50,'Il vole en zigzag sans raison. Personne ne sait où il va.',{b:'bird',c:['#a86838','#f8e0b0','#e05030'],f:['crest','scarf']}],
 ['Aiglator',['normal','vol'],[83,84,76,70,70,101],45,null,50,'Le roi du ciel de Mistro. Il plonge à plus de 300 km/h.',{b:'bird',c:['#804820','#f8f0d8','#f0c030'],f:['crest','big','talons','brows']}],
 ['Ratouille',['normal'],[32,56,35,25,35,72],255,{l:18,to:14},50,'Il ronge tout, même les câbles des maisons.',{b:'quad',c:['#8c8a98','#f0dce0','#f0e070'],f:['snout','rears','tail','teeth','whisk']}],
 ['Ratboss',['normal'],[58,86,62,50,70,97],120,null,50,'Le chef des rats du Bourg. Il porte une cicatrice dont il est très fier.',{b:'quad',c:['#806040','#f0d8a8','#f0e070'],f:['snout','rears','tail','teeth','big','whisk','scar','patch']}],
 ['Chenilou',['insecte'],[45,30,35,20,20,45],255,{l:7,to:16},50,'Une chenille rayée qui ne mange que des feuilles d\'asclépiade. Les oiseaux la trouvent trop amère.',{b:'worm',c:['#f8d838','#fff8d0','#20202a'],f:['antenna','stripes']}],
 ['Cocoonix',['insecte'],[50,20,55,25,25,30],120,{l:10,to:17},50,'Une chrysalide couleur jade, piquée de points d\'or. À l\'intérieur, tout change.',{b:'cocoon',c:['#58c890','#d8f8e0','#f8d040'],f:['silk','golddots']}],
 ['Papillum',['insecte','vol'],[60,45,50,90,80,70],45,null,50,'Chaque automne, des milliers de Papillum traversent tout Mistro pour hiverner dans les forêts de sapins.',{b:'butterfly',c:['#f88020','#fff8f0','#20182a'],f:['monarch']}],
 ['Zappy',['elec'],[35,50,32,55,45,90],190,{l:22,to:19},50,'Un petit hamster électrique. Sa queue est une prise : il la branche partout pour se recharger.',{b:'quad',c:['#40c8e0','#e8fbff','#f8e040'],f:['rears','zig','plugtail','goggles']}],
 ['Zapzap',['elec'],[60,85,55,95,80,110],75,null,50,'Il peut alimenter une ville entière pendant une nuit. Sa prise ne rentre dans aucune marque connue.',{b:'biped',c:['#20a8d0','#e0f8ff','#f8e040'],f:['rears','zig','plugtail','mohawk','goggles']}],
 ['Cailloux',['roche','sol'],[40,80,100,30,30,20],255,{l:20,to:21},50,'On le confond souvent avec un caillou. Il adore ça.',{b:'rock',c:['#a09070','#c8b890','#504030'],f:['brows']}],
 ['Rocard',['roche','sol'],[55,95,115,45,45,35],120,{l:34,to:22},50,'Il roule du haut des montagnes pour aller plus vite.',{b:'rock',c:['#908060','#c0b080','#504030'],f:['arms','brows']}],
 ['Montagnor',['roche','sol'],[80,120,130,55,65,45],45,null,50,'Quand il se met en colère, la terre tremble jusqu\'à la ville voisine.',{b:'rock',c:['#807050','#b0a070','#403020'],f:['arms','big','spikes','snowcap','brows']}],
 ['Cactoupi',['plante'],[55,60,65,45,50,40],190,{l:24,to:24},50,'Un petit cactus qui fait des câlins. Personne ne lui a dit que ça pique.',{b:'cactus',c:['#4aa050','#e8f0b0','#ff6a9a'],f:['flower']}],
 ['Cactorro',['plante','combat'],[85,110,85,55,70,70],75,null,75,'Le luchador du désert. Il porte un masque et un sombrero, et il n\'a jamais perdu un combat de catch.',{b:'cactus',c:['#3a8a48','#e8f0b0','#e03050'],f:['lucha','sombrero','arms','big']}],
 ['Glouglou',['eau'],[45,60,40,50,45,70],190,{l:22,to:26},50,'Un petit poisson qui saute hors de l\'eau pour dire bonjour.',{b:'fish',c:['#5090e8','#d0e8ff','#f8d030'],f:['bubbles']}],
 ['Requinou',['eau','tenebres'],[70,110,60,70,60,95],60,null,50,'Il sent une goutte de sang à un kilomètre.',{b:'fish',c:['#305890','#c8d8e8','#f0f0f0'],f:['fin','teeth','big','gills','scar']}],
 ['Flocon',['glace'],[45,45,50,60,60,45],190,{l:26,to:28},50,'Il fait neiger autour de lui, même en plein été.',{b:'blob',c:['#d0f0ff','#ffffff','#70b0e0'],f:['ears','flakes']}],
 ['Yetiz',['glace','combat'],[85,105,80,60,70,70],75,null,50,'Il garde les sommets enneigés et ne craint aucun froid.',{b:'biped',c:['#e8f4ff','#a0c8e8','#5080b0'],f:['arms','big','fur','fangs','horns','brows']}],
 ['Fantomiaou',['spectre'],[40,40,35,70,55,75],190,{l:25,to:30},50,'Un chat fantôme qui miaule à minuit.',{b:'ghost',c:['#8070c0','#d0c0f8','#f8f040'],f:['ears','whisk']}],
 ['Spectrouille',['spectre','tenebres'],[60,70,60,105,80,100],60,null,50,'Il vole les ombres des gens pendant qu\'ils dorment.',{b:'ghost',c:['#504080','#a090d0','#f04080'],f:['ears','big','teeth','tophat']}],
 ['Lutinou',['fee'],[50,35,45,60,70,50],190,{l:20,to:32},25,'Il sème des étoiles sur son passage.',{b:'biped',c:['#f8b0d0','#fff0f8','#f8e060'],f:['wings2','hat','pointy','stars']}],
 ['Féerix',['fee','psy'],[75,50,70,105,110,80],60,null,25,'Elle exauce un vœu par an, mais seulement les gentils.',{b:'biped',c:['#f090c0','#fff0f8','#f8e060'],f:['wings2','crown','wand','stars','hairlong']}],
 ['Boxeroo',['combat'],[55,80,45,30,45,65],190,{l:28,to:34},75,'Un kangourou qui boxe tout ce qui bouge.',{b:'biped',c:['#d08040','#f8d8a8','#e03030'],f:['ears','gloves','pouch','tail']}],
 ['Champiboxe',['combat'],[80,125,70,40,65,85],60,null,75,'Champion de boxe de toute la région. Il ne perd jamais un combat au poing.',{b:'biped',c:['#c06830','#f8d8a8','#f0c020'],f:['ears','gloves','belt','band','tail']}],
 ['Taupix',['sol'],[35,65,45,25,40,75],255,{l:24,to:36},50,'Il creuse des tunnels sous les villes la nuit.',{b:'quad',c:['#8a6040','#f0b8a0','#f8e0d0'],f:['snout','claws','whisk']}],
 ['Taupiraz',['sol','acier'],[70,110,70,45,65,90],90,null,50,'Ses griffes en acier traversent la roche comme du beurre.',{b:'quad',c:['#605048','#c0c0d8','#f0b8a0'],f:['snout','claws','spikes','lamp']}],
 ['Dragouille',['dragon'],[45,64,45,50,50,50],45,{l:30,to:38},50,'Un bébé dragon qui crache des bulles au lieu du feu.',{b:'quad',c:['#7088e8','#f8f0c0','#f8f8f8'],f:['snout','horns','tail','bubbles']}],
 ['Dragonnet',['dragon'],[61,84,65,70,70,70],45,{l:48,to:39},50,'Ses ailes poussent. Il essaie de voler, mais tombe souvent.',{b:'quad',c:['#5060d0','#f8f0c0','#f8f8f8'],f:['snout','horns','tail','wings','plates']}],
 ['Dracomistro',['dragon','vol'],[91,134,95,100,100,80],45,null,50,'Le gardien des nuages. Il fait le tour du monde en seize heures.',{b:'dragon',c:['#4048b8','#f8e8a0','#f05030'],f:['snout','horns','tail','wings','big','plates']}],
 ['Champichou',['plante','poison'],[45,50,55,75,65,30],190,{l:21,to:41},50,'Un champignon qui marche. Ne pas le manger !',{b:'mush',c:['#e04040','#f8f0d8','#ffffff']}],
 ['Champimage',['plante','poison'],[75,80,85,110,90,62],75,null,50,'Champichou devenu un vieux sage. Son chapeau de champignon lui sert de chapeau de mage, et la flamme de son bâton éclaire la forêt la nuit.',{b:'mush',c:['#a020c0','#f8f0d8','#f8e040'],f:['crown','big','cape']}],
 ['Braisou',['feu'],[45,60,40,70,50,55],190,{l:30,to:43},50,'Un petit tas de braises qui adore les guimauves.',{b:'blob',c:['#f06030','#f8c040','#802010'],f:['flame','embers']}],
 ['Volcanos',['feu','roche'],[80,95,95,95,75,60],60,null,50,'Un volcan qui marche. Il dort au fond du cratère de Cendreville.',{b:'rock',c:['#604030','#f06020','#f8c040'],f:['flame','big','arms','lava']}],
 ['Robotek',['acier'],[50,70,85,55,55,40],190,{l:30,to:45},-1,'Un petit robot qui bipe. Personne ne sait qui l\'a construit.',{b:'robot',c:['#b8b8d0','#606078','#40e0f0'],f:['light']}],
 ['Robomax',['acier','elec'],[75,100,115,95,80,70],60,null,-1,'Une machine de guerre au cœur gentil.',{b:'robot',c:['#9090b0','#404058','#f0e030'],f:['big','arms','light','treads']}],
 ['Hiboulune',['psy','vol'],[80,50,60,90,85,70],120,null,50,'Il ne sort que les nuits de pleine lune et lit dans les pensées.',{b:'bird',c:['#605090','#e8d8f8','#f8e040'],f:['ears','owl','moon','talons']}],
 ['Méduzz',['eau','poison'],[60,45,50,90,100,75],120,null,50,'Une méduse qui brille dans les vagues la nuit.',{b:'jelly',c:['#80c0f8','#e0f0ff','#f060c0'],f:['glowdots']}],
 ['Ombrelune',['tenebres'],[75,85,70,70,80,100],90,null,50,'Il vit dans les ombres des grottes. Ses yeux voient dans le noir complet.',{b:'quad',c:['#303048','#f8e040','#f04040'],f:['ears','tail','snout','dog','whisk'],tx:'gloss'}],
 ['Mimiroche',['roche'],[70,100,115,30,60,30],120,null,50,'Il se déguise en rocher et attend qu\'on s\'assoie sur lui.',{b:'rock',c:['#a09888','#d0c8b8','#40a040'],f:['moss','flowers','sneaky']}],
 ['Pixelor',['normal'],[70,70,70,70,70,70],30,null,-1,'Un monstro fait de pixels. Il apparaît quand le monde bugue.',{b:'glitch',c:['#f040f0','#40f0f0','#f0f040']}],
 ['Évolix',['normal'],[55,55,50,45,65,55],60,{stone:{feu:52,eau:53,plante:54,elec:55}},87.5,'Ses gènes sont instables : une pierre peut le transformer de quatre façons.',{b:'quad',c:['#c09060','#f8e8c8','#f8f0e0'],f:['ears','tail','fluff']}],
 ['Flamévo',['feu'],[65,130,60,95,110,65],45,null,87.5,'Évolix touché par une Pierre Feu. Sa fourrure monte à 900 °C.',{b:'quad',c:['#f06830','#f8d060','#f8f0a0'],f:['ears','tail','fluff','mane']}],
 ['Aquévo',['eau'],[130,65,60,110,95,65],45,null,87.5,'Évolix touché par une Pierre Eau. Il peut fondre dans l\'eau.',{b:'quad',c:['#4890e0','#a8e0f8','#f8f8f8'],f:['ears','tail','fin','frill']}],
 ['Feuévo',['plante'],[65,110,130,60,65,95],45,null,87.5,'Évolix touché par une Pierre Plante. Il fait la photosynthèse au soleil.',{b:'quad',c:['#70c050','#f0f0b0','#407030'],f:['ears','tail','leaf','leaf']}],
 ['Voltévo',['elec'],[65,65,60,110,95,130],45,null,87.5,'Évolix touché par une Pierre Foudre. Ses poils sont des aiguilles électriques.',{b:'quad',c:['#f0d030','#f8f8d0','#f8f8f8'],f:['ears','tail','spikes','whisk']}],
 ['Tempestor',['elec','vol'],[90,90,85,125,90,100],3,null,-1,'Légendaire. Il vit dans l\'orage au sommet du mont Zébulon.',{b:'legend',c:['#f8d030','#303060','#80f0ff'],f:['wings','crest']}],
 ['Glacior',['glace','acier'],[90,85,130,95,120,60],3,null,-1,'Légendaire. Il dort au fond de la Grotte Mistro depuis dix mille ans.',{b:'legend',c:['#a0e8f8','#506078','#ffffff'],f:['spikes','crown']}],
 ['Mastro',['tenebres','dragon'],[100,130,95,120,90,105],3,null,-1,'Légendaire. Le titan du chaos. Les Brouilleurs veulent le réveiller pour contrôler le monde.',{b:'legend',c:['#302040','#c02040','#f8d030'],f:['horns','wings','tail','teeth']}],
 ['Mistro',['psy','fee'],[100,80,100,130,120,110],3,null,-1,'Légendaire. La gardienne de l\'harmonie. Elle n\'apparaît qu\'après le retour du calme.',{b:'legend',c:['#f8f0ff','#c070f0','#f8a0d0'],f:['wings2','crown','tail']}],
 ['Omnistro',['dragon','psy'],[100,100,100,180,100,140],3,null,-1,'ULTRA-LÉGENDAIRE. Il a créé Mastro et Mistro. On dit qu\'il n\'apparaît qu\'à celui qui a vu les quatre légendaires.',{b:'ultra',c:['#101020','#f040c0','#40f0ff'],f:['wings','horns','crown','tail']}]
 ,['Lapinou',['normal','fee'],[50,50,45,50,55,70],190,{l:20,to:62},50,'Il saute si haut qu\'il touche parfois les nuages.',{b:'quad',c:['#f0e8f0','#f8c0d8','#f878a8'],f:['fluff','tail','lears']}],
 ['Lapinstar',['normal','fee'],[75,80,65,75,80,105],75,null,50,'Une star de la danse. Il fait le moonwalk en combat.',{b:'biped',c:['#f0e8f0','#f8c0d8','#f8d040'],f:['belt','lears','shades']}],
 ['Scorpix',['poison','sol'],[60,90,90,40,60,75],120,null,50,'Il se cache dans le sable et pique les chevilles.',{b:'quad',c:['#a06030','#e0b070','#a040a0'],f:['claws','tail','spikes','stinger','pincers']}],
 ['Tortulit',['plante','sol'],[95,85,105,55,70,30],75,null,50,'Un petit jardin pousse sur sa carapace.',{b:'rock',c:['#6a8a40','#a8c870','#e05080'],f:['moss','arms','shell','flowers']}],
 ['Pupuce',['fee'],[70,45,60,95,100,90],45,null,10,'Le monstro le plus mignon de Mistro. Un seul câlin et les monstros méchants oublient de se battre. Presque toujours une femelle.',{draw:'pupu'}],
 ['Grillito',['insecte','normal'],[45,45,40,45,40,60],255,{l:22,to:67},50,'Un petit grillon qui chante toute la nuit dans les champs de maïs. Il frotte ses pattes comme un violon.',{b:'bug',c:['#7ab040','#f0d060','#3a2010'],f:[]}],
 ['Grillachi',['insecte','fee'],[70,85,65,90,75,95],60,null,50,'Grillito devenu mariachi : sombrero, guitare et une voix qui fait danser tout le village.',{b:'bug',c:['#4a8a30','#d0a030','#1a1010'],f:[]}],
 ['Tlacuachi',['normal','tenebres'],[55,50,45,35,45,55],190,{l:24,to:69},50,'Un petit opossum qui fait le mort dès qu\'il a peur. Il porte ses petits sur son dos.',{b:'rat',c:['#a8a8a8','#f0e8e0','#ff9ab0'],f:[]}],
 ['Tlacuachón',['normal','tenebres'],[90,95,75,60,75,80],60,null,50,'Un opossum géant qui rôde la nuit. Il porte toute une famille sur son dos et ne recule jamais.',{b:'rat',c:['#808080','#e8e0d8','#ff9ab0'],f:[]}],
 ['Alebrijou',['dragon','fee'],[55,60,50,65,55,60],45,{l:34,to:71},50,'Une petite créature peinte de mille couleurs, née des rêves des artisans du village.',{b:'dragon',c:['#ff5aa0','#40c0ff','#ffd040'],f:[]}],
 ['Alebrijor',['dragon','fee'],[90,105,85,110,90,100],15,null,50,'Un grand alebrije ailé couvert de motifs brillants. On dit qu\'il guide les âmes perdues.',{b:'dragon',c:['#a040ff','#ff5aa0','#ffd040'],f:[]}],
 ['Armadillito',['sol'],[50,60,85,30,45,35],190,{l:26,to:73},50,'Un tatou qui se roule en boule au moindre bruit. Il dort dans les terriers du désert.',{b:'rock',c:['#c09070','#e8d0b0','#604030'],f:[]}],
 ['Armadurón',['sol','acier'],[80,105,130,50,75,55],60,null,50,'Sa carapace est devenue aussi dure que l\'acier. Il roule à toute vitesse et casse les rochers.',{b:'rock',c:['#8a8a98','#c09070','#404050'],f:[]}],
 ['Luciolux',['insecte','elec'],[60,50,55,95,75,95],120,null,50,'Une luciole dont la lumière fait des étincelles. Les nuits d\'été, elles éclairent les ruines.',{b:'bug',c:['#303a50','#fff060','#80d0ff'],f:[]}],
 ['Flamenko',['eau','vol'],[75,70,65,90,80,90],75,null,50,'Un flamant rose qui danse sur une patte au bord des lagunes. Ses ailes claquent comme des castagnettes.',{b:'bird',c:['#ff8ab0','#ffd0e0','#202020'],f:[]}]
 ,['Ajolito',['eau'],[50,45,48,55,52,50],190,{l:28,to:77},50,'Un petit axolotl rose des lacs de Mistro. Ses branchies en plumes lui servent aussi à sourire.',{b:'quad',c:['#f8a8c8','#ffe4ee','#e04080'],f:['gills3','tail','cheeks']}],
 ['Ajolotón',['eau','fee'],[85,70,80,95,90,70],60,null,50,'Il peut faire repousser une patte perdue en une nuit. Les pêcheurs le considèrent comme un porte-bonheur.',{b:'biped',c:['#f090b8','#ffe4ee','#c02870'],f:['gills3','tail','big','cheeks']}],
 ['Colibrillo',['fee','vol'],[45,40,40,80,60,120],150,null,50,'Il bat des ailes 80 fois par seconde et boit le nectar des cactus en fleurs.',{b:'bird',c:['#30c890','#f8e0ff','#e040a0'],f:['crest']}],
 ['Calaverita',['spectre','fee'],[60,55,60,90,95,75],90,null,50,'Elle sort une seule nuit par an, pour la fête des ancêtres. Ses fleurs ne fanent jamais.',{b:'ghost',c:['#f6f2ee','#ffd0e0','#ff4fa8'],f:['skull','flowers']}],
 ['Nopalou',['plante','sol'],[60,65,75,40,55,35],190,{l:30,to:81},50,'Un cactus en raquettes couvert de fruits roses. Il en offre un à ceux qui se perdent dans le désert.',{b:'cactus',c:['#6aa848','#f0f0c0','#e03070'],f:['tunas']}],
 ['Nopalazo',['plante','sol'],[95,100,110,60,80,45],60,null,50,'Il protège les oasis. Ses épines poussent de 5 cm quand il est en colère.',{b:'cactus',c:['#4e9440','#f0f0c0','#e03070'],f:['arms','tunas','big']}],
 ['Xoloto',['tenebres'],[70,85,60,60,70,95],75,null,50,'Un chien sans poils, gardien du chemin des ancêtres. Il guide les âmes perdues jusqu\'à la lumière.',{b:'quad',c:['#3a3340','#6a5e74','#40e0ff'],f:['ears','tail','snout','dog','whisk'],tx:'gloss'}],
 ['Piñatou',['normal','combat'],[80,90,60,50,60,70],120,null,50,'Un âne en papier coloré. Quand on le frappe, il lâche des bonbons… et il frappe plus fort.',{b:'quad',c:['#f8c838','#ff5aa0','#40c0ff'],f:['lears','tail','snout','dog','scarf'],tx:'pinata'}],
 ['Jaguaru',['combat','plante'],[80,110,70,55,65,105],60,null,50,'Le roi de la jungle tropicale. Personne ne l\'entend arriver.',{b:'quad',c:['#e0a040','#f8e8c8','#302010'],f:['ears','tail','snout','dog','whisk','brows'],tx:'spots'}],
 ['Coyoto',['sol'],[65,80,60,45,55,90],120,null,50,'Il hurle à la lune sur les plateaux rouges. Les autres coyotes lui répondent depuis la vallée.',{b:'quad',c:['#c8905a','#f4e2c8','#6a4028'],f:['ears','tail','snout','dog','whisk']}],
 ['Sardinou',['eau'],[20,10,55,15,20,80],255,{l:20,to:87},50,'La sardine la plus nulle de Mistro. Elle saute hors de l\'eau… et retombe à côté. On raconte pourtant qu\'un jour, elle deviendra la terreur des mers.',{b:'fish',c:['#e0b050','#fff0c0','#e05030'],f:['fin','brows']}],
 ['Maréviathan',['eau','tenebres'],[95,125,79,60,100,81],45,null,50,'Une Sardinou qui en a eu marre qu\'on se moque d\'elle. Sa colère soulève des vagues de vingt mètres.',{b:'dragon',c:['#2a5ab8','#f4e0a0','#ffd040'],f:['fin','big','teeth','horns','spikes','brows','crest']}],
 ['Piedrito',['roche','sol'],[50,64,50,45,50,41],45,{l:30,to:89},50,'Un petit caillou sculpté qui dort dans les ruines. Il mange de la terre et rêve d\'être une montagne.',{b:'rock',c:['#8a7a66','#c8b89a','#3a2e24'],f:['brows','cheeks'],tx:'rock'}],
 ['Olmecarapax',['roche','sol'],[70,84,70,65,70,51],45,{l:55,to:90},50,'Il s\'enferme dans sa carapace de pierre pour grandir. Les anciens le prenaient pour une statue sacrée.',{b:'rock',c:['#7a6a58','#b8a888','#2a2018'],f:['arms','brows','spikes'],tx:'rock'}],
 ['Titanolmec',['roche','tenebres'],[100,134,110,95,100,61],45,null,50,'Une tête de pierre géante sur des jambes de montagne. Quand il marche, la région entière tremble. Seuls les plus grands dresseurs le maîtrisent.',{b:'rock',c:['#6a5e50','#a89878','#ffd040'],f:['arms','big','brows','spikes','crown','teeth'],tx:'rock'}],
 ['Serpluma',['dragon'],[45,64,45,50,50,46],45,{l:30,to:92},50,'Un petit serpent à plumes qui vit dans les cascades cachées. Le voir porte bonheur… si on arrive à le voir.',{b:'worm',c:['#40c0a0','#f0fff0','#e04080'],f:['crest','cheeks']}],
 ['Quetzalito',['dragon','vol'],[61,84,65,70,70,70],45,{l:55,to:93},50,'Ses plumes poussent un peu plus chaque nuit de pleine lune. Il commence déjà à flotter dans les airs.',{b:'worm',c:['#30b090','#f0fff0','#e04080'],f:['crest','fwings','brows']}],
 ['Quetzaldrak',['dragon','vol'],[91,134,95,100,100,80],45,null,50,'Le serpent-dragon à plumes des légendes de Mistro. Il fait le tour de la région en une heure. Le Roi en possède un.',{b:'dragon',c:['#1fa080','#f8f0d0','#ff3a80'],f:['crest','fwings','big','horns','brows','spikes']}]
];

// listes d'attaques à la main
// listes d'attaques écrites à la main pour les 93 espèces (une lignée garde ses attaques, signatures à part)
var LEARN = {
  1:[[1,'griffe'],[1,'grimace'],[4,'flammeche'],[8,'regardceleste'],[11,'ruee'],[14,'crocsfeu']],
  2:[[1,'griffe'],[1,'flammeche'],[1,'regardceleste'],[16,'crocsfeu'],[19,'pieddefeu'],[23,'braisemaudite'],[27,'chocmental'],[31,'dansefeu'],[34,'jetflamme']],
  3:[[1,'regardceleste'],[1,'jetflamme'],[1,'pieddefeu'],[1,'chocmental'],[36,'pyrolunettes'],[40,'extrasenseur'],[44,'meditation'],[48,'psykoud'],[53,'vaguechaleur'],[58,'premonition'],[64,'fournaise']],
  4:[[1,'charge'],[1,'grimace'],[4,'jeteau'],[8,'afrosplash'],[11,'bulles'],[14,'aquajet']],
  5:[[1,'charge'],[1,'jeteau'],[1,'afrosplash'],[16,'aquajet'],[19,'mandale'],[23,'crigu'],[27,'queuemouillee'],[31,'balayage'],[34,'cascade']],
  6:[[1,'afrosplash'],[1,'queuemouillee'],[1,'mandale'],[1,'cascade'],[36,'moustachefouet'],[40,'poingboxe'],[44,'grossevague'],[49,'aurasphere'],[54,'uppercut'],[60,'corpsacorps'],[64,'canoneau']],
  7:[[1,'griffe'],[1,'grimace'],[4,'fouet'],[8,'morsure'],[11,'absorbe'],[14,'ballegraine']],
  8:[[1,'griffe'],[1,'fouet'],[1,'morsure'],[16,'feuillecoup'],[19,'regard'],[23,'feinte'],[27,'machouille'],[31,'griffeombre'],[34,'tempeteflorale']],
  9:[[1,'dentunique'],[1,'feuillecoup'],[1,'morsure'],[1,'feinte'],[36,'tranchenuit'],[40,'dansew'],[44,'machouille'],[48,'chloro'],[53,'dansepetales'],[58,'martobois'],[64,'dentdor']],
  10:[[1,'picorage'],[1,'rugissement'],[5,'jacasse'],[9,'tornade'],[12,'ruee']],
  11:[[1,'picorage'],[1,'tornade'],[1,'jacasse'],[15,'coupaile'],[19,'danseplume'],[23,'aeropique'],[27,'lameair']],
  12:[[1,'coupaile'],[1,'aeropique'],[1,'lameair'],[28,'tranchair'],[33,'boost'],[38,'ventviolent'],[44,'rapace'],[50,'plaquage']],
  13:[[1,'charge'],[1,'ecrasefacile'],[4,'morsure'],[8,'ruee'],[12,'furie'],[16,'crocsfeu'],[17,'crocseclair']],
  14:[[1,'morsure'],[1,'furie'],[1,'crocsfeu'],[1,'crocseclair'],[18,'raidrats'],[22,'machouille'],[25,'coupbas'],[27,'crocsgivre'],[31,'boost'],[36,'tranchenuit'],[42,'plaquage'],[48,'megabaffe']],
  15:[[1,'piqure2'],[1,'toile'],[6,'charge']],
  16:[[1,'armurefer'],[1,'piqure2']],
  17:[[1,'ventfee'],[10,'poudredodo'],[12,'tornade'],[15,'survinsecte'],[19,'chocmental'],[23,'papillodanse'],[28,'bourdon'],[33,'lameair'],[39,'psykoud']],
  18:[[1,'decharge'],[1,'ecrasefacile'],[5,'ruee'],[9,'ondechoc'],[13,'etincelle'],[17,'crocseclair'],[21,'boulelec']],
  19:[[1,'etincelle'],[1,'crocseclair'],[1,'boulelec'],[22,'poingeclair'],[26,'recharge'],[31,'tonnerre'],[37,'pistopoing'],[43,'foudre']],
  20:[[1,'charge'],[1,'armurefer'],[5,'jetsable'],[9,'roulade'],[13,'jetpierres'],[17,'pelle']],
  21:[[1,'roulade'],[1,'jetpierres'],[1,'pelle'],[20,'tomberoche'],[24,'murpierre'],[28,'bouebombe'],[30,'joyau'],[33,'eboulement']],
  22:[[1,'eboulement'],[1,'roulade'],[1,'bouebombe'],[34,'poingboxe'],[38,'seisme'],[44,'pouvantique'],[50,'lameroche'],[56,'telluriforce'],[62,'joyau']],
  23:[[1,'charge'],[1,'fouet'],[5,'pluiepines'],[10,'absorbe'],[15,'mandale'],[19,'coupdouble'],[23,'ballegraine']],
  24:[[1,'pluiepines'],[1,'coupdouble'],[1,'ballegraine'],[24,'luchador'],[28,'balayage'],[32,'crigu'],[37,'feuillecoup'],[42,'corpsacorps'],[48,'martobois']],
  25:[[1,'jeteau'],[1,'charge'],[5,'bulles'],[9,'aquajet'],[14,'siphon'],[18,'cascade']],
  26:[[1,'aquajet'],[1,'cascade'],[1,'morsure'],[22,'crocsgivre'],[26,'feinte'],[30,'machouille'],[35,'tranchenuit'],[41,'hydroqueue'],[47,'canoneau']],
  27:[[1,'poudreuse'],[1,'charge'],[5,'eclatglace'],[10,'picglace'],[15,'soufflegivre'],[20,'berceuse'],[24,'rayonglace']],
  28:[[1,'picglace'],[1,'soufflegivre'],[1,'mandale'],[26,'poingglace'],[30,'avalanche'],[35,'balayage'],[40,'crocsgivre'],[46,'blizzard'],[52,'corpsacorps']],
  29:[[1,'lechouille'],[1,'grimace'],[5,'ombrefurtive'],[10,'jacasse'],[15,'griffeombre'],[20,'hypnose'],[24,'bouleombre']],
  30:[[1,'griffeombre'],[1,'bouleombre'],[1,'hypnose'],[25,'feinte'],[29,'hantise'],[34,'ventmauvais'],[40,'tranchenuit'],[46,'vibrobscur']],
  31:[[1,'ventfee'],[1,'charme'],[5,'poussetoile'],[10,'absorbe'],[14,'jolibisou'],[18,'douxbisou']],
  32:[[1,'poussetoile'],[1,'jolibisou'],[1,'douxbisou'],[20,'chocmental'],[24,'eclatmagique'],[29,'extrasenseur'],[34,'meditation'],[40,'eclatlune'],[46,'arcenciel']],
  33:[[1,'mandale'],[1,'crigu'],[5,'ecrasefacile'],[9,'coupdouble'],[14,'poingboxe'],[19,'boost'],[24,'balayage'],[26,'muscu']],
  34:[[1,'poingboxe'],[1,'coupdouble'],[1,'balayage'],[28,'poingfeu'],[31,'poingeclair'],[34,'poingglace'],[38,'uppercut'],[44,'corpsacorps']],
  35:[[1,'griffe'],[1,'jetsable'],[5,'pelle'],[10,'furie'],[15,'osboom'],[20,'tunnel']],
  36:[[1,'pelle'],[1,'tunnel'],[1,'furie'],[24,'griffeacier'],[28,'foreuse'],[33,'armurefer'],[38,'seisme'],[45,'queuefer']],
  37:[[1,'charge'],[1,'rugissement'],[5,'bulles'],[10,'souffledragon'],[15,'morsure'],[20,'dansedraco'],[25,'griffedragon']],
  38:[[1,'souffledragon'],[1,'griffedragon'],[1,'dansedraco'],[30,'crocsfeu'],[34,'dracochoc'],[39,'tetefer'],[44,'coleredragon']],
  39:[[1,'griffedragon'],[1,'dracochoc'],[1,'coupaile'],[48,'aeropique'],[52,'ventviolent'],[57,'dracometeore'],[63,'coleredragon']],
  40:[[1,'absorbe'],[1,'acide'],[5,'spore'],[10,'crochetvenin'],[15,'ballegraine'],[17,'gaztoxique'],[19,'smog']],
  41:[[1,'spore'],[1,'acide'],[1,'smog'],[21,'bombegluante'],[26,'tempeteflorale'],[31,'dardvenin'],[37,'chloro'],[43,'detritus']],
  42:[[1,'flammeche'],[1,'charge'],[5,'grimace'],[10,'crocsfeu'],[15,'dansefeu'],[20,'roulade'],[26,'jetflamme']],
  43:[[1,'jetflamme'],[1,'roulade'],[1,'dansefeu'],[30,'tomberoche'],[34,'coulee'],[39,'eboulement'],[45,'vaguechaleur'],[52,'fournaise']],
  44:[[1,'charge'],[1,'armurefer'],[5,'decharge'],[10,'pistopoing'],[15,'griffeacier'],[21,'luminocanon'],[26,'tetefer']],
  45:[[1,'luminocanon'],[1,'pistopoing'],[1,'decharge'],[30,'boulelec'],[34,'foreuse'],[39,'recharge'],[45,'rayonmetal'],[52,'foudre']],
  46:[[1,'picorage'],[1,'hypnose'],[6,'chocmental'],[11,'tornade'],[16,'extrasenseur'],[22,'aeropique'],[28,'meditation'],[34,'psykoud'],[38,'amnesie'],[42,'premonition']],
  47:[[1,'acide'],[1,'jeteau'],[6,'bulles'],[11,'crochetvenin'],[16,'siphon'],[22,'smog'],[28,'bombegluante'],[34,'grossevague'],[42,'anneauhydro']],
  48:[[1,'morsure'],[1,'regard'],[6,'feinte'],[11,'aboiement'],[16,'griffeombre'],[22,'crocsgivre'],[28,'tranchenuit'],[34,'machouille'],[42,'vibrobscur']],
  49:[[1,'jetpierres'],[1,'armurefer'],[6,'morsure'],[11,'roulade'],[16,'tomberoche'],[22,'machouille'],[28,'eboulement'],[36,'lameroche']],
  50:[[1,'charge'],[1,'grimace'],[8,'furie'],[15,'chocmental'],[20,'bouleombre'],[25,'vitetoile'],[30,'hyperray'],[35,'coupboule']],
  51:[[1,'charge'],[1,'griffe'],[5,'ruee'],[9,'morsure'],[13,'furie'],[18,'vitetoile'],[23,'plaquage'],[28,'tripatte']],
  52:[[1,'flammeche'],[1,'crocsfeu'],[1,'ruee'],[20,'dansefeu'],[26,'poingfeu'],[32,'jetflamme'],[40,'vaguechaleur'],[48,'fournaise']],
  53:[[1,'jeteau'],[1,'aquajet'],[1,'ruee'],[20,'bulles'],[26,'anneauhydro'],[32,'grossevague'],[40,'siphon'],[48,'canoneau']],
  54:[[1,'fouet'],[1,'feuillecoup'],[1,'ruee'],[20,'ballegraine'],[26,'pluiepines'],[32,'tempeteflorale'],[40,'martobois'],[48,'dansepetales']],
  55:[[1,'decharge'],[1,'crocseclair'],[1,'ruee'],[20,'etincelle'],[26,'recharge'],[32,'tonnerre'],[40,'boulelec'],[48,'foudre']],
  56:[[1,'tonnerre'],[1,'lameair'],[1,'meditation'],[1,'foudre'],[1,'boulelec'],[1,'ventviolent']],
  57:[[1,'rayonglace'],[1,'rayonmetal'],[1,'armurefer'],[1,'blizzard'],[1,'crocsgivre'],[1,'avalanche']],
  58:[[1,'machouille'],[1,'griffedragon'],[1,'chaosmonstro'],[1,'crigu'],[1,'tranchenuit'],[45,'coleredragon'],[55,'dracometeore']],
  59:[[1,'psykoud'],[1,'eclatlune'],[1,'harmonie'],[1,'meditation'],[1,'arcenciel'],[55,'premonition'],[60,'amnesie']],
  60:[[1,'omnirayon'],[1,'psykoud'],[1,'coleredragon'],[1,'sieste'],[1,'dracometeore'],[1,'premonition']],
  61:[[1,'charge'],[1,'charme'],[5,'coupdouble'],[10,'jolibisou'],[15,'vitetoile'],[20,'poussetoile']],
  62:[[1,'coupdouble'],[1,'jolibisou'],[1,'poussetoile'],[20,'dansew'],[25,'eclatmagique'],[30,'plaquage'],[36,'boost'],[42,'arcenciel']],
  63:[[1,'piqure'],[1,'jetsable'],[6,'crochetvenin'],[11,'pelle'],[16,'dardnuee'],[22,'dardvenin'],[28,'tourbisable'],[34,'plaiecroix'],[42,'seisme']],
  64:[[1,'fouet'],[1,'armurefer'],[6,'absorbe'],[11,'pelle'],[16,'ballegraine'],[22,'bouebombe'],[28,'martobois'],[34,'telluriforce'],[42,'chloro']],
  65:[[1,'charme'],[1,'jolibisou'],[6,'poussetoile'],[11,'douxbisou'],[16,'calin'],[22,'eclatmagique'],[28,'berceuse'],[34,'eclatlune'],[42,'arcenciel']],
  66:[[1,'charge'],[1,'grimace'],[5,'piqure2'],[9,'jacasse'],[13,'furie'],[17,'dardnuee'],[21,'plaiecroix']],
  67:[[1,'plaiecroix'],[1,'jacasse'],[1,'charme'],[22,'berceuse'],[26,'ventfee'],[31,'bourdon'],[37,'eclatmagique'],[44,'harmonie']],
  68:[[1,'griffe'],[1,'grimace'],[5,'morsure'],[10,'feinte'],[14,'ruee'],[18,'coupbas'],[23,'machouille']],
  69:[[1,'machouille'],[1,'coupbas'],[24,'tranchenuit'],[30,'plaquage'],[36,'vibrobscur'],[43,'megabaffe']],
  70:[[1,'charge'],[1,'charme'],[6,'souffledragon'],[11,'ventfee'],[16,'griffedragon'],[22,'poussetoile'],[28,'dracochoc'],[33,'eclatmagique']],
  71:[[1,'dracogriffe'],[1,'eclatmagique'],[34,'dansedraco'],[38,'arcenciel'],[44,'dracometeore'],[52,'harmonie']],
  72:[[1,'charge'],[1,'jetsable'],[5,'pelle'],[9,'armurefer'],[13,'bouebombe'],[18,'tunnel'],[23,'tourbisable']],
  73:[[1,'tunnel'],[1,'griffeacier'],[26,'tetefer'],[31,'seisme'],[37,'queuefer'],[44,'foreuse']],
  74:[[1,'decharge'],[1,'piqure2'],[6,'etincelle'],[12,'ondechoc'],[18,'dardnuee'],[24,'boulelec'],[30,'bourdon'],[37,'tonnerre']],
  75:[[1,'picorage'],[1,'jeteau'],[6,'aquajet'],[12,'coupaile'],[18,'bulles'],[24,'danseplume'],[30,'lameair'],[36,'surf'],[44,'ventviolent']],
  76:[[1,'jeteau'],[1,'charge'],[5,'bulles'],[10,'aquajet'],[15,'jolibisou'],[20,'anneauhydro'],[25,'cascade']],
  77:[[1,'aquajet'],[1,'jolibisou'],[1,'anneauhydro'],[28,'eclatmagique'],[33,'grossevague'],[38,'arcenciel'],[44,'canoneau']],
  78:[[1,'picorage'],[1,'ventfee'],[5,'tornade'],[10,'jolibisou'],[15,'aeropique'],[20,'poussetoile'],[26,'eclatmagique'],[32,'lameair'],[38,'ventviolent']],
  79:[[1,'lechouille'],[1,'charme'],[6,'ombrefurtive'],[12,'poussetoile'],[18,'bouleombre'],[24,'chantancetres'],[30,'eclatmagique'],[38,'hantise'],[44,'eclatlune']],
  80:[[1,'fouet'],[1,'jetsable'],[5,'pluiepines'],[10,'absorbe'],[15,'pelle'],[20,'ballegraine'],[25,'bouebombe']],
  81:[[1,'pluiepines'],[1,'ballegraine'],[1,'bouebombe'],[30,'martobois'],[35,'seisme'],[40,'tempeteflorale'],[46,'telluriforce'],[52,'lancesoleil']],
  82:[[1,'morsure'],[1,'regard'],[6,'feinte'],[12,'aboiement'],[18,'crocsfeu'],[24,'griffeombre'],[30,'tranchenuit'],[36,'chantancetres'],[44,'machouille']],
  83:[[1,'charge'],[1,'coupdouble'],[6,'furie'],[9,'ecrase'],[12,'balayage'],[18,'plaquage'],[24,'luchador'],[30,'megabaffe'],[38,'corpsacorps']],
  84:[[1,'griffe'],[1,'feuillecoup'],[6,'feinte'],[12,'coupdouble'],[18,'balayage'],[24,'tranchenuit'],[30,'martobois'],[36,'luchador'],[44,'corpsacorps']],
  85:[[1,'morsure'],[1,'jetsable'],[6,'rugissement'],[12,'osboom'],[18,'crocsfeu'],[24,'tunnel'],[30,'aboiement'],[36,'seisme'],[42,'machouille']],
  86:[[1,'flipflop'],[15,'charge']],
  87:[[1,'morsure'],[1,'queuemouillee'],[20,'machouille'],[25,'grossevague'],[30,'dansedraco'],[36,'cascade'],[42,'canoneau'],[48,'coleredragon']],
  88:[[1,'jetpierres'],[1,'grimace'],[8,'jetsable'],[14,'roulade'],[20,'tomberoche'],[26,'eboulement']],
  89:[[1,'jetpierres'],[1,'eboulement'],[1,'tomberoche'],[30,'murpierre'],[36,'pouvantique'],[42,'seisme'],[49,'lameroche']],
  90:[[1,'eboulement'],[1,'seisme'],[1,'machouille'],[55,'teteolmec'],[60,'pouvantique'],[66,'lameroche'],[72,'telluriforce']],
  91:[[1,'charge'],[1,'souffledragon'],[7,'lechouille'],[13,'tornade'],[19,'coupaile'],[25,'griffedragon']],
  92:[[1,'souffledragon'],[1,'coupaile'],[1,'griffedragon'],[30,'dansedraco'],[36,'aeropique'],[42,'dracochoc'],[49,'lameair']],
  93:[[1,'dracochoc'],[1,'lameair'],[1,'griffedragon'],[55,'plumesacree'],[60,'ventviolent'],[66,'coleredragon'],[72,'dracometeore']]
};
function learnset(id) {
  if (LEARN[id]) return LEARN[id];
  var s = SP[id], L = [[1, 'charge']];
  (LADDER[s[1][0]] || []).forEach(function (e) { L.push([e[0], e[1]]); });
  if (s[1][1]) (LADDER[s[1][1]] || []).forEach(function (e) { L.push([Math.max(1, e[0] + 4), e[1]]); });
  if (s[1][0] !== 'normal') L.push([5, 'grimace'], [19, 'ecrase']); else L.push([7, 'griffe'], [12, 'morsure'], [20, 'machouille'], [27, 'danselames']);
  if (!s[1][1]) L.push([38, 'hyperray'][0] && s[2].reduce(function (a, b) { return a + b; }) > 430 ? [48, 'hyperray'] : [30, 'coupboule']);
  if (s[1][0] === 'roche' || s[1][0] === 'acier') L.push([14, 'murpierre']);
  L.sort(function (a, b) { return a[0] - b[0]; });
  var seen = {};
  return L.filter(function (e) { if (seen[e[1]]) return false; seen[e[1]] = 1; return true; });
}
function isLegend(id) { return id >= 56 && id <= 60; }
function isNox(id) { return id >= 66 && id <= 75; }
var NDEX = 93;

// ---------- OBJETS ----------
var ITEMS = {
  potion:['Potion',300,'Rend 20 PV.',{heal:20}],
  superpotion:['Super Potion',700,'Rend 60 PV.',{heal:60}],
  hyperpotion:['Hyper Potion',1200,'Rend 200 PV.',{heal:200}],
  maxpotion:['Potion Max',2500,'Rend tous les PV.',{heal:9999}],
  totalsoin:['Total Soin',600,'Soigne tous les problèmes de statut.',{cure:1}],
  rappel:['Rappel',1500,'Ranime un monstro K.O. avec la moitié de ses PV.',{revive:.5}],
  elixir:['Élixir',1800,'Rend tous les PP d\'un monstro.',{pp:1}],
  ball:['Monstro-Ball',200,'Une boule pour capturer les monstros sauvages.',{ball:1}],
  superball:['Super Ball',600,'Capture mieux que la Monstro-Ball (×1,5).',{ball:1.5}],
  hyperball:['Hyper Ball',1200,'Capture encore mieux (×2).',{ball:2}],
  masterball:['Master Ball',0,'Capture à coup sûr. Une seule existe…',{ball:255}],
  repousse:['Repousse',350,'Éloigne les monstros faibles pendant 100 pas.',{repel:100}],
  bonbon:['Super Bonbon',4800,'Fait monter un monstro d\'un niveau.',{rare:1}],
  menthe:['Change-Nature',5000,'Change la nature d\'un monstro : tu choisis celle que tu veux.',{nat:1}],
  pfeu:['Pierre Feu',2100,'Fait évoluer certains monstros.',{stone:'feu'}],
  peau:['Pierre Eau',2100,'Fait évoluer certains monstros.',{stone:'eau'}],
  pplante:['Pierre Plante',2100,'Fait évoluer certains monstros.',{stone:'plante'}],
  pelec:['Pierre Foudre',2100,'Fait évoluer certains monstros.',{stone:'elec'}],
  orbe:['Orbe Mastro',0,'Une orbe noire qui pulse. Elle appartient au Prof. Pistache.',{key:1}]
};
var SHOPS = {
  ville1:['potion','superpotion','totalsoin','ball','superball','repousse'],
  ville2:['potion','superpotion','hyperpotion','totalsoin','rappel','ball','superball','repousse','peau','pplante','pfeu','pelec'],
  ville3:['superpotion','hyperpotion','maxpotion','totalsoin','rappel','elixir','superball','hyperball','repousse','pfeu','peau','pplante','pelec','bonbon']
};

// ---------- CT (capsules techniques) et CS (capsules secrètes) ----------
MOVES.coupe = ['Coupe','normal','P',50,95,30];
MOVES.eclateroc = ['Éclate-Roc','combat','P',40,100,15,{foe:{def:-1},ch:50}];
MOVES.surf = ['Surf','eau','S',90,100,15];
MOVES.lancesoleil = ['Lance-Soleil','plante','S',120,100,10];
MOVES.deflagration = ['Déflagration','feu','S',110,85,5,{st:'brn',ch:10}];
MOVES.hydroqueue = ['Hydroqueue','eau','P',90,90,10];
MOVES.vibrobscur = ['Vibrobscur','tenebres','S',80,100,15,{flinch:20}];
MOVES.ballomb = ['Ball\'Ombre','spectre','S',80,100,15,{foe:{spd:-1},ch:20}];
MOVES.toxik = ['Toxik','poison','X',0,90,10,{st:'psn',ch:100}];
MOVES.abri = ['Abri','normal','X',0,100,10,{protect:1}];
MOVES.repos = ['Repos','psy','X',0,100,10,{rest:1}];
MOVES.danselames = ['Danse-Lames','normal','X',0,100,20,{self:{atk:2}}];
MOVES.plenergie = ['Plénergie','plante','X',0,100,15,{self:{spa:2}}];
MOVES.tranche = ['Tranche','normal','P',70,100,20,{crit:1}];
MOVES.dracogriffe = ['Dracogriffe','dragon','P',80,100,15];
MOVES.casbrique = ['Casse-Brique','combat','P',75,100,15];
MOVES.vagpsy = ['Vague Psy','psy','S',85,100,15];
MOVES.tranchair = ['Tranch\'Air','vol','S',75,95,15,{flinch:30}];
MOVES.pouvlune = ['Pouvoir Lunaire','fee','S',95,100,15,{foe:{spa:-1},ch:30}];
MOVES.chocmeteo = ['Météores','normal','S',60,999,20];
// ---------- 75 ATTAQUES EN PLUS (répertoire de 180+) ----------
(function () { var N = {
  plaquage:['Plaquage','normal','P',85,100,15,{st:'par',ch:30}], jacasse:['Jacasse','normal','S',50,100,25], berceuse:['Berceuse','normal','X',0,55,15,{st:'slp',ch:100}],
  rugissement:['Rugissement','normal','X',0,100,40,{foe:{atk:-1}}], vitetoile:['Vitesse Étoile','normal','S',60,100,20], ecrasefacile:['Coup de Queue','normal','X',0,100,30,{foe:{def:-1}}],
  furie:['Furie','normal','P',18,85,20,{multi:[2,5]}], boost:['Gonflette','normal','X',0,100,20,{self:{atk:1,spe:1}}],
  crocsfeu:['Crocs de Feu','feu','P',65,95,15,{st:'brn',ch:10,flinch:10}], poingfeu:['Poing de Feu','feu','P',75,100,15,{st:'brn',ch:10}], vaguechaleur:['Vague de Chaleur','feu','S',95,90,10,{st:'brn',ch:10}],
  coulee:['Coulée de Lave','feu','P',100,95,10,{st:'brn',ch:30}], dansefeu:['Danse du Feu','feu','S',80,100,10,{self:{spa:1},ch:50}],
  aquajet:['Aqua-Jet','eau','P',40,100,20,{prio:1}], cascade:['Cascade','eau','P',80,100,15,{flinch:20}], siphon:['Siphon','eau','S',35,85,15,{multi:[2,5]}], anneauhydro:['Anneau Hydro','eau','X',0,100,15,{heal:.5}],
  ballegraine:['Balle Graine','plante','P',25,100,30,{multi:[2,5]}], dansepetales:['Danse Pétales','plante','S',120,100,10], martobois:['Martèlement Bois','plante','P',120,100,15,{recoil:.33}],
  spore:['Spore','plante','X',0,100,15,{st:'slp',ch:100}], tempeteflorale:['Tempête Florale','plante','S',90,100,15], pluiepines:['Pluie d\'Épines','plante','P',25,100,20,{multi:[2,5]}],
  poingeclair:['Poing Éclair','elec','P',75,100,15,{st:'par',ch:10}], crocseclair:['Crocs Éclair','elec','P',65,95,15,{st:'par',ch:10,flinch:10}], boulelec:['Boule Électrique','elec','S',80,100,10], recharge:['Recharge','elec','X',0,100,20,{self:{spa:1,spd:1}}],
  poingglace:['Poing Glace','glace','P',75,100,15,{st:'frz',ch:10}], crocsgivre:['Crocs Givre','glace','P',65,95,15,{st:'frz',ch:10,flinch:10}], avalanche:['Avalanche','glace','P',90,100,10], soufflegivre:['Souffle Givré','glace','S',60,90,10,{crit:1}], picglace:['Pic de Glace','glace','P',25,100,30,{multi:[2,5]}],
  balayage:['Balayage','combat','P',65,100,20,{foe:{spe:-1},ch:100}], coupdouble:['Double Pied','combat','P',30,100,30,{multi:[2,2]}], corpsacorps:['Corps à Corps','combat','P',120,100,5,{self:{def:-1,spd:-1}}], aurasphere:['Aurasphère','combat','S',80,100,20], luchador:['Prise du Luchador','combat','P',90,100,10,{flinch:30}],
  acide:['Acide','poison','S',40,100,30,{foe:{spd:-1},ch:10}], crochetvenin:['Crochet Venin','poison','P',50,100,25,{st:'psn',ch:50}], detritus:['Détritus','poison','P',120,80,5,{st:'psn',ch:30}], dardvenin:['Dard-Venin','poison','P',80,100,20,{st:'psn',ch:30}], smog:['Brouillard Toxique','poison','S',30,70,20,{st:'psn',ch:40}],
  telluriforce:['Telluriforce','sol','S',90,100,10,{foe:{spd:-1},ch:10}], bouebombe:['Boue-Bombe','sol','S',65,85,10,{foe:{acc:-1},ch:30}], osboom:['Os Boomerang','sol','P',50,90,10,{multi:[2,2]}], tourbisable:['Tourbillon de Sable','sol','S',35,85,15,{multi:[2,5]}],
  tornade:['Tornade','vol','S',40,100,35], aeropique:['Aéropique','vol','P',60,100,20], danseplume:['Danse Plume','vol','X',0,100,15,{foe:{atk:-2}}], ventviolent:['Vent Violent','vol','S',110,70,10,{flinch:30}],
  coupepsy:['Coupe Psycho','psy','P',70,100,20,{crit:1}], premonition:['Prémonition','psy','S',120,100,10], amnesie:['Amnésie','psy','X',0,100,20,{self:{spd:2}}], extrasenseur:['Extrasenseur','psy','S',80,100,20,{flinch:10}],
  plaiecroix:['Plaie Croix','insecte','P',80,100,15,{crit:1}], dardnuee:['Dard-Nuée','insecte','P',25,95,20,{multi:[2,5]}], survinsecte:['Survinsecte','insecte','S',50,100,20,{foe:{spa:-1},ch:100}], papillodanse:['Papillodanse','insecte','X',0,100,20,{self:{spa:1,spd:1,spe:1}}],
  tomberoche:['Tomberoche','roche','P',60,95,15,{foe:{spe:-1},ch:100}], pouvantique:['Pouvoir Antique','roche','S',60,100,5,{self:{atk:1,def:1,spa:1,spd:1,spe:1},ch:10}], roulade:['Roulade','roche','P',30,90,20,{multi:[2,5]}], joyau:['Joyau Brillant','roche','S',80,100,20], teteolmec:['Tête Olmèque','roche','P',130,85,5,{recoil:.25}],
  griffeombre:['Griffe Ombre','spectre','P',70,100,15,{crit:1}], ventmauvais:['Vent Mauvais','spectre','S',60,100,5,{self:{atk:1,def:1,spa:1,spd:1,spe:1},ch:10}], hantise:['Hantise','spectre','P',90,100,10], chantancetres:['Chant des Ancêtres','spectre','S',90,100,10,{foe:{spd:-1},ch:30}],
  dracometeore:['Draco-Météore','dragon','S',130,90,5,{self:{spa:-2}}], dracochoc:['Dracochoc','dragon','S',85,100,10], dansedraco:['Danse Draco','dragon','X',0,100,20,{self:{atk:1,spe:1}}], plumesacree:['Plumes Sacrées','dragon','S',100,95,10,{crit:1}],
  tranchenuit:['Tranche-Nuit','tenebres','P',70,100,15,{crit:1}], feinte:['Feinte','tenebres','P',40,100,20,{prio:1}], aboiement:['Aboiement','tenebres','S',55,95,15,{foe:{spa:-1},ch:100}], raidrats:['Raid des Rats','tenebres','P',25,100,20,{multi:[2,5]}],
  pistopoing:['Pisto-Poing','acier','P',40,100,30,{prio:1}], luminocanon:['Luminocanon','acier','S',80,100,10,{foe:{spd:-1},ch:10}], queuefer:['Queue de Fer','acier','P',100,75,15,{foe:{def:-1},ch:30}], armurefer:['Armure de Fer','acier','X',0,100,15,{self:{def:2}}], foreuse:['Foreuse','acier','P',90,95,10,{crit:1}],
  douxbisou:['Doux Bisou','fee','X',0,75,10,{st:'slp',ch:100}], calin:['Câlin Pupuce','fee','X',0,100,10,{foe:{atk:-2,spa:-2}}], eclatmagique:['Éclat Magique','fee','S',80,100,10], arcenciel:['Arc-en-Ciel','fee','S',100,90,10], poussetoile:['Poussière d\'Étoiles','fee','S',60,100,20], jolibisou:['Joli Bisou','fee','P',50,100,10,{drain:.5}]
}; for (var k in N) MOVES[k] = N[k]; })();
// animation de chaque attaque : [famille, couleur, taille]
var MFX = {charge:['punch',0xffffff,1], griffe:['claw',0xffffff,1], grimace:['psy',0xff9090,.8], regard:['shadow',0xc03040,.8], ruee:['punch',0xffffff,.8], ecrase:['boulder',0xd0c8b8,.8], tripatte:['claw',0xffe0a0,.8], coupboule:['punch',0xfff0c0,1.4], megabaffe:['punch',0xffd0a0,1.5], sieste:['heal',0xa0d0ff,1], crigu:['sound',0xff5040,1.2], dansew:['buff',0xff40a0,1.3], hyperray:['beam',0xfff4c0,1.6], flammeche:['jet',0xff8a30,.8], pieddefeu:['flames',0xff6020,.9], jetflamme:['jet',0xff5a10,1.3], fournaise:['flames',0xff3010,1.6], braisemaudite:['flames',0xa040ff,1], regardceleste:['beam',0xffb040,1], pyrolunettes:['beam',0xff60c0,1.4], jeteau:['jet',0x60b0ff,.8], bulles:['bubbles',0xa0d8ff,.8], grossevague:['wave',0x4090ff,1.3], canoneau:['beam',0x3080ff,1.6], queuemouillee:['slash',0x60b0ff,1.2], afrosplash:['wave',0x80c8ff,.9], moustachefouet:['slash',0x3a2a1e,1.3], fouet:['slash',0x50c040,1], feuillecoup:['leaves',0x70e050,1], absorbe:['drain',0x80ff60,1], chloro:['beam',0xa0ff60,1.4], poudredodo:['powder',0x80d0ff,1], decharge:['bolt',0xffe040,.7], etincelle:['claw',0xfff060,1], tonnerre:['bolt',0xffe040,1.3], ondechoc:['psy',0xfff070,.9], foudre:['bolt',0xfff8a0,1.7], poudreuse:['blizzard',0xd0f4ff,.7], eclatglace:['shards',0xc0f0ff,.8], rayonglace:['beam',0xa0e8ff,1.2], blizzard:['blizzard',0xe0f8ff,1.5], mandale:['punch',0xff8050,.9], poingboxe:['punch',0xff4030,1.2], uppercut:['punch',0xffa030,1.5], muscu:['buff',0xff6040,1], piqure:['shards',0xc060ff,.7], bombegluante:['poison',0xb050ff,1.3], gaztoxique:['poison',0xa040e0,1.1], jetsable:['powder',0xd8b878,1], pelle:['punch',0xc8a060,1], tunnel:['quake',0xa08050,1], seisme:['quake',0xc0a060,1.6], picorage:['claw',0xfff0d0,.8], coupaile:['slash',0xe0e8ff,1], lameair:['shards',0xe8f0ff,1], rapace:['meteor',0xffffff,1.2], chocmental:['psy',0xff70d0,.9], psykoud:['psy',0xff40c0,1.4], hypnose:['psy',0xc080ff,1], meditation:['buff',0xff80e0,1], piqure2:['shards',0xb0d020,.8], bourdon:['notes',0xc0e020,1.2], toile:['powder',0xf0f0f0,1], jetpierres:['boulder',0xb0a070,.8], eboulement:['boulder',0xa09060,1.2], lameroche:['shards',0xc0a070,1.4], murpierre:['buff',0xc0a070,1.1], lechouille:['slash',0xff90c0,.9], ombrefurtive:['shadow',0x8050ff,.8], bouleombre:['shadow',0x9060ff,1.2], flipflop:['spin',0xa0d0ff,.4], souffledragon:['jet',0x8060ff,1], griffedragon:['claw',0x9070ff,1.2], coleredragon:['flames',0x7040ff,1.6], morsure:['bite',0xffffff,1], machouille:['bite',0xe0d0ff,1.3], coupbas:['slash',0x7040a0,1], dentunique:['bite',0xfff8e0,1.1], dentdor:['bite',0xffd040,1.6], griffeacier:['claw',0xd0e0ff,1], tetefer:['punch',0xc8d0e0,1.2], rayonmetal:['beam',0xe0e8ff,1.3], ventfee:['stars',0xffa0e0,.9], charme:['hearts',0xff70b0,1], eclatlune:['beam',0xffd0f0,1.4], chaosmonstro:['shadow',0xc02040,2], harmonie:['stars',0xffb0f0,1.8], omnirayon:['beam',0xffffff,2], coupe:['slash',0xffffff,1], eclateroc:['punch',0xd0b080,1], surf:['wave',0x50a0ff,1.5], lancesoleil:['beam',0xfff080,1.7], deflagration:['flames',0xff4010,1.7], hydroqueue:['slash',0x3080ff,1.3], vibrobscur:['sound',0x7040a0,1.2], ballomb:['shadow',0x9060ff,1.2], toxik:['poison',0xa020e0,1.2], abri:['buff',0x80ff80,1.2], repos:['heal',0xc0e0ff,1.2], danselames:['buff',0xe0e8ff,1.2], plenergie:['buff',0x80ff60,1.2], tranche:['slash',0xffffff,1.2], dracogriffe:['claw',0x8060ff,1.2], casbrique:['punch',0xff8040,1.2], vagpsy:['psy',0xff60e0,1.3], tranchair:['shards',0xe8f0ff,1.2], pouvlune:['beam',0xffd0ff,1.3], chocmeteo:['stars',0xffe0a0,1], lutte:['punch',0xffffff,1], plaquage:['punch',0xf0e0c0,1.3], jacasse:['notes',0xffffff,1], berceuse:['notes',0xc0b0ff,1], rugissement:['sound',0xffd060,1.2], vitetoile:['stars',0xffe060,1], ecrasefacile:['slash',0xffe0c0,.8], furie:['claw',0xffe0c0,.8], boost:['buff',0xff8040,1.1], crocsfeu:['bite',0xff7020,1.1], poingfeu:['punch',0xff6020,1.2], vaguechaleur:['wave',0xff7030,1.4], coulee:['flames',0xff4000,1.5], dansefeu:['tornado',0xff6020,1.2], aquajet:['jet',0x60c0ff,1], cascade:['wave',0x70b8ff,1.2], siphon:['tornado',0x60b0ff,1], anneauhydro:['heal',0x80d0ff,1.1], ballegraine:['shards',0x90d050,.8], dansepetales:['leaves',0xff90c0,1.5], martobois:['punch',0x8a6030,1.4], spore:['powder',0xc0e060,1.1], tempeteflorale:['tornado',0xffa0d0,1.3], pluiepines:['shards',0x90c060,.9], poingeclair:['punch',0xffe040,1.2], crocseclair:['bite',0xfff060,1.1], boulelec:['meteor',0xffe040,1], recharge:['buff',0xfff060,1.1], poingglace:['punch',0xb0f0ff,1.2], crocsgivre:['bite',0xc0f4ff,1.1], avalanche:['boulder',0xe0f8ff,1.4], soufflegivre:['jet',0xc0f0ff,1.1], picglace:['shards',0xd0f8ff,.9], balayage:['slash',0xff9060,1.1], coupdouble:['punch',0xffa060,.9], corpsacorps:['punch',0xff5030,1.6], aurasphere:['beam',0x60a0ff,1.2], luchador:['punch',0xffd040,1.4], acide:['poison',0xc0ff40,.9], crochetvenin:['bite',0xc050ff,1], detritus:['poison',0x8a6040,1.5], dardvenin:['shards',0xc040ff,1], smog:['poison',0x9060a0,1.1], telluriforce:['quake',0xd0a050,1.3], bouebombe:['boulder',0x7a5a30,1.1], osboom:['spin',0xf0f0e0,1], tourbisable:['tornado',0xd0b070,1.1], tornade:['tornado',0xe0f0ff,1], aeropique:['slash',0xf0f4ff,1.1], danseplume:['leaves',0xffffff,1], ventviolent:['tornado',0xd8e8ff,1.6], coupepsy:['slash',0xff60d0,1.2], premonition:['psy',0xff30c0,1.7], amnesie:['buff',0xff80e0,1], extrasenseur:['psy',0xff50d0,1.2], plaiecroix:['claw',0xc0e030,1.3], dardnuee:['shards',0xb0d020,.9], survinsecte:['notes',0xb0e030,1], papillodanse:['buff',0xffb040,1.2], tomberoche:['boulder',0xa89070,1], pouvantique:['meteor',0xd0b070,1.2], roulade:['spin',0xb0a070,1], joyau:['stars',0xffe0ff,1.2], teteolmec:['boulder',0x8a7a66,2], griffeombre:['claw',0x9060ff,1.2], ventmauvais:['tornado',0x7040c0,1.2], hantise:['shadow',0x6030b0,1.4], chantancetres:['notes',0xff70c0,1.3], dracometeore:['meteor',0x9060ff,1.7], dracochoc:['beam',0x8060ff,1.3], dansedraco:['buff',0x9070ff,1.2], plumesacree:['leaves',0x40e0b0,1.6], tranchenuit:['slash',0x6030a0,1.3], feinte:['slash',0xa080c0,.9], aboiement:['sound',0x8050a0,1.2], raidrats:['bite',0xc0b0a0,.8], pistopoing:['punch',0xd0d8f0,.9], luminocanon:['beam',0xf0f8ff,1.3], queuefer:['slash',0xc8d0e0,1.4], armurefer:['buff',0xd0d8f0,1.2], foreuse:['spin',0xc0c8e0,1.3], douxbisou:['hearts',0xff90c0,1], calin:['hearts',0xffb0d8,1.5], eclatmagique:['stars',0xffa0e0,1.3], arcenciel:['beam',0xffffff,1.5], poussetoile:['stars',0xfff0a0,1], jolibisou:['hearts',0xff70b0,1]};
var CT = [ // [n°, attaque, prix (0 = trouvée)]
  ['CT01','danselames',3000],['CT02','dracogriffe',0],['CT03','vagpsy',2500],['CT04','plenergie',2500],['CT05','abri',1500],
  ['CT06','toxik',1500],['CT07','casbrique',2000],['CT08','repos',1500],['CT09','tranche',1500],['CT10','chocmeteo',1000],
  ['CT11','jetflamme',3000],['CT12','surf',0],['CT13','rayonglace',3000],['CT14','blizzard',4000],['CT15','hyperray',5000],
  ['CT16','lancesoleil',3500],['CT17','tonnerre',3000],['CT18','foudre',4000],['CT19','seisme',4000],['CT20','tranchair',2500],
  ['CT21','pouvlune',3000],['CT22','ballomb',3000],['CT23','vibrobscur',3000],['CT24','deflagration',4000],['CT25','hydroqueue',2500],
  ['CT26','bombegluante',2500],['CT27','eboulement',2000],['CT28','rayonmetal',2500],['CT29','psykoud',3000],['CT30','bourdon',2000]
];
var CS = [['CS01','coupe','Coupe les petits arbres qui bloquent le chemin.'],['CS02','eclateroc','Brise les rochers fissurés.'],['CS03','surf','Permet de nager sur l\'eau.']];
CT.forEach(function (c) { ITEMS[c[0].toLowerCase()] = [c[0] + ' ' + MOVES[c[1]][0], c[2], 'Apprend ' + MOVES[c[1]][0] + ' à un monstro compatible.', { tm: c[1] }]; });
CS.forEach(function (c) { ITEMS[c[0].toLowerCase()] = [c[0] + ' ' + MOVES[c[1]][0], 0, c[2], { tm: c[1], hm: 1 }]; });
SHOPS.ville1 = SHOPS.ville1.concat(['ct05', 'ct09', 'ct10']);
SHOPS.ville2 = SHOPS.ville2.concat(['ct06', 'ct07', 'ct08', 'ct20', 'ct25', 'ct27', 'ct30', 'ct16']);
SHOPS.ville3 = SHOPS.ville3.concat(['ct01', 'ct03', 'ct04', 'ct11', 'ct13', 'ct14', 'ct15', 'ct17', 'ct18', 'ct19', 'ct21', 'ct22', 'ct23', 'ct24', 'ct26', 'ct28', 'ct29']);
// compatibilité CT/CS : même type que l'attaque, attaques Normal pour tous, ou liste spéciale
var TMFREE = { abri:1, repos:1, toxik:1, chocmeteo:1, hyperray:1 };
var TMBODY = { coupe:'fish jelly ghost blob cocoon worm glitch', eclateroc:'fish jelly ghost blob cocoon worm butterfly bird glitch', surf:'' };
function canTM(id, mv) {
  var s = SP[id], t = MOVES[mv][1], a = s[7];
  if (s[3] === 0) return false;
  if (TMFREE[mv]) return id !== 16;
  if (mv === 'surf') return s[1].indexOf('eau') >= 0 || s[1].indexOf('dragon') >= 0 || (id >= 4 && id <= 6) || id === 51 || id >= 56;
  if (TMBODY[mv] !== undefined) { var bb = a.b || 'human'; if (id >= 1 && id <= 9) return true; return TMBODY[mv].split(' ').indexOf(bb) < 0; }
  if (t === 'normal') return id !== 16 && id !== 15;
  if (s[1].indexOf(t) >= 0) return true;
  if (t === 'combat' && (s[1].indexOf('normal') >= 0 || s[7].f && s[7].f.indexOf('arms') >= 0)) return true;
  if (t === 'dragon' && id >= 56) return true;
  if (t === 'psy' && (id === 3 || id >= 56)) return true;
  return false;
}

// ---- FORMES CONTAMINÉES : même monstro, même nom, rendu par les Brouilleurs.
// Toujours le même schéma : type Poison + son 1er type d'avant, talent Point Poison, Défense ÷2, Atq. Spé ×1,5.
var CFS = [13, 14, 44, 45, 29, 30, 40, 41, 50, 58], CFID0 = 94, CONT = {};
var CDESC = { 13: 'Un Ratouille piqué à la brume violette dans le labo des Brouilleurs. Ses yeux verts ne s\'éteignent jamais.',
  14: 'Un Ratboss transformé en arme par les Brouilleurs. Plus gros, plus méchant : il n\'a plus peur de rien.',
  44: 'Un Robotek reprogrammé par les Brouilleurs. Son moteur crache une fumée verte qui fait faner les fleurs.',
  45: 'Un Robomax volé par les Brouilleurs. Son cœur gentil a été remplacé par une cuve de poison.',
  29: 'Un Fantomiaou attrapé dans la brume du labo. Il ne ronronne plus : il chuchote des noms.',
  30: 'Un Spectrouille changé par les Brouilleurs. Son chapeau fume de gaz toxique et ses tours font peur.',
  40: 'Un Champichou planté dans la terre morte du labo. Ses spores vertes endorment ceux qui les respirent.',
  41: 'Un Champimage corrompu par les Brouilleurs. La flamme de son bâton est devenue verte.',
  50: 'Les Brouilleurs ont piraté un Pixelor avec un virus. Il efface les souvenirs de ceux qui le regardent.',
  58: 'Une copie de Mastro fabriquée en labo par le Masque avec une de ses écailles. Elle veut dépasser l\'original.' };
CFS.forEach(function (src, i) {
  var id = CFID0 + i, s = SP[src]; CONT[id] = src;
  var t0 = s[1][0] === 'poison' ? (s[1][1] || 'normal') : s[1][0];
  var st = s[2].slice(); st[2] = Math.max(5, Math.round(st[2] * .5)); st[3] = Math.round(st[3] * 1.5);
  var ev = s[4] && CFS.indexOf(s[4].to) >= 0 ? { l: s[4].l, to: CFID0 + CFS.indexOf(s[4].to) } : null;
  SP[id] = [s[0], ['poison', t0], st, Math.max(30, Math.round(s[3] * .6)), ev, s[5], 'Forme contaminée. ' + CDESC[src] + ' Comme toutes les formes contaminées : type Poison, talent Point Poison, Défense divisée par deux et Attaque Spéciale ×1,5.', s[7]];
  var L = (LEARN[src] || []).slice(); L.push([1, 'smog'], [18, 'dardvenin'], [32, 'bombegluante']); L.sort(function (a, b) { return a[0] - b[0]; }); LEARN[id] = L;
});
function isCont(id) { return !!CONT[id]; }
function dexNo(id) { return ('00' + (CONT[id] || id)).slice(-3) + (CONT[id] ? ' bis' : ''); }
var CONT_TAG = '☣ FORME CONTAMINÉE';
// anciens numéros des contaminés (avant v274) → nouvelles formes
var CF_OLD = { 66: 94, 67: 95, 68: 96, 69: 97, 70: 98, 71: 99, 72: 100, 73: 101, 74: 102, 75: 103 };
