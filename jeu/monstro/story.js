// ===================== MONSTRO-MISTRO : HISTOIRE =====================
function rivalStarter() { return { 1: 4, 4: 7, 7: 1 }[S.starter] || 4; }
function rn() { return 'DYLAN'; }
function team(list) { return list.map(function (e) { return newMon(e[0], e[1], { nat: 0 }); }); }
async function boss(n, name, look, list, money, win, o) {
  o = o || {};
  if (!S.party.some(function (q) { return q.hp > 0; })) { await UI.say('Tes monstros sont K.O. ! Va d\'abord les soigner au Centre.', { who: name }); return null; }
  var r = await runBattle({ trainer: { name: name, look: look, team: team(list), money: money, win: win, boss: o.boss }, bg: o.bg || MAP.battleBg || 'gym', music: o.music });
  await afterBattle(r);
  return r === 'win';
}
async function giveMon(id, lvl) {
  var m = newMon(id, lvl, { ot: S.name }); S.seen[id] = S.caught[id] = 1;
  SND.caught();
  if (S.party.length < 6) { S.party.push(m); await UI.say(S.name + ' reçoit ' + SP[id][0].toUpperCase() + ' !'); }
  else { S.box.push(m); await UI.say(SP[id][0].toUpperCase() + ' est envoyé dans la boîte du PC.'); }
  return m;
}
function walkNpc(n, path) { // path : suite de directions
  return path.reduce(function (p, d) { return p.then(function () { n.dir = d; n.px = n.x; n.py = n.y; n.x += DX[d]; n.y += DY[d]; n.mv = 1; n.mk = 0; return waitMs(320); }); }, Promise.resolve());
}
var TALK = {
  maman: async function () {
    if (!F('starter')) { await UI.say('Ah, tu es enfin réveillé, ' + S.name + ' !', { who: 'MAMAN' }); await UI.say('Le Prof Pistache t\'attend à son labo. Aujourd\'hui, tu reçois ton premier monstro !', { who: 'MAMAN' }); await UI.say('Et ne crois pas tout ce que racontent les voisins. Les monstros de la télé, c\'est de la fiction… enfin… je crois.', { who: 'MAMAN' }); setF('mom'); return; }
    S.party.forEach(healMon); SND.heal();
    await UI.say('Tes monstros ont l\'air fatigués. Repose-toi un peu… Voilà, tout le monde est en pleine forme !', { who: 'MAMAN' });
    if (F('fin')) await UI.say('Je suis tellement fière de toi. Tu as sauvé Mistro… Ton père aurait adoré voir ça.', { who: 'MAMAN' });
  },
  garde0: async function () { await UI.say('Attends ! Tu ne vas pas aller dans les hautes herbes sans monstro ?! Va d\'abord voir le Prof Pistache au labo, le grand bâtiment bleu.', { who: 'LUCIA' }); },
  prof: async function (n) {
    if (!F('starter')) {
      await UI.say('Ah ! ' + S.name + ' ! Bienvenue dans mon labo.', { who: 'PROF PISTACHE' });
      await UI.say('Tu vois tous les monstros de Mistro ? Moi, j\'en suis sûr : ils font partie de LA grande famille des monstres de poche. Celle que le monde entier connaît.', { who: 'PROF PISTACHE' });
      await UI.say('Sauf que nous… on est les oubliés de la famille. Et attention : ici, on n\'a PAS le droit de dire LEUR nom. Jamais. Même pas en chuchotant.', { who: 'PROF PISTACHE' });
      await UI.say('Sur la table, il y a trois monstros très spéciaux. Je les ai… euh… trouvés. Oui, TROUVÉS. Choisis-en un !', { who: 'PROF PISTACHE' });
      setF('profTalk'); return;
    }
    if (!F('dex')) return;
    await UI.say(F('badge1') ? 'Continue, ' + S.name + ' ! Remplis le Monstrodex, il y a ' + NDEX + ' monstros à découvrir !' : 'Va vers le nord, à Ville Frisette. Le champion Rocco t\'attend !', { who: 'PROF PISTACHE' });
  },
  rivalLab: async function () { await UI.say(F('starter') ? 'Allez, on se bat !' : 'Grouille-toi de choisir ! Moi, je prendrai celui qui bat le tien. Logique.', { who: rn() }); },
  aide: async function () {
    if (F('profgone')) { await UI.say('Le Prof est parti en pleine nuit avec une valise violette… Il a laissé ses pantoufles. Il ne part JAMAIS sans ses pantoufles.', { who: 'AIDE CARLOS' }); return; }
    if (F('orbeVolee')) { await UI.say('L\'Orbe Mastro a disparu… La porte n\'a même pas été forcée. Bizarre, non ?', { who: 'AIDE CARLOS' }); return; }
    await UI.say('Tu vois l\'orbe noire dans la vitrine ? C\'est l\'Orbe Mastro. Le Prof la regarde des heures… parfois il lui parle.', { who: 'AIDE CARLOS' });
  },
  soin: async function () {
    await UI.say('Bienvenue au Centre Monstro ! On soigne tes monstros gratuitement, mi amor.', { who: 'INFIRMIÈRE ROSA' });
    if (!S.party.length) { await UI.say('Euh… tu n\'as aucun monstro, toi.', { who: 'INFIRMIÈRE ROSA' }); return; }
    if (!await UI.yesno('On soigne tes monstros ?')) { await UI.say('À bientôt !', { who: 'INFIRMIÈRE ROSA' }); return; }
    await UI.say('Je prends tes monstros, un petit instant…', { who: 'INFIRMIÈRE ROSA' });
    var nu = NPC.infirmiere, d0 = nu ? nu.dir : 0, mu = SND.cur(), okA = false;
    if (nu && MAP.id === 'centre') { nu.dir = 3; SND.music(''); try { okA = await GFX.healAnim(S.party); } catch (e) { okA = false; } }
    if (!okA) { SND.heal(); await waitMs(900); }
    S.party.forEach(healMon); S.heal = ['centre', 6, 3]; S.healRet = S.retour;
    if (nu) nu.dir = d0; if (okA) { await waitMs(350); SND.music(mu); }
    await UI.say('Et voilà ! Tes monstros sont en pleine forme. Reviens quand tu veux !', { who: 'INFIRMIÈRE ROSA' });
  },
  boutique: async function () { var id = (S.retour && S.retour[0]) || 'ville1'; await shop(SHOPS[id] ? id : 'ville1'); },
  pc: async function () { await pcMenu(); },
  voyageur: async function () { var who = 'VOYAGEUR ÉMILE';
    if (F('voyCadeau')) { await UI.say('Ah, les voyages… Chaque ville a son odeur. Ici, ça sent le sel et la crème solaire. Utilise bien tes Change-Nature !', { who: who }); return; }
    await UI.say('Salut ! Moi, j\'ADORE les voyageurs. Ceux qui partent loin, sac sur le dos, avec leurs monstros… ça me rend tout ému.', { who: who });
    await UI.say('Toi aussi tu voyages, hein ? Ça se voit à tes chaussures. Tiens, un petit cadeau de voyageur à voyageur !', { who: who });
    setF('voyCadeau'); give('ball', 10); give('menthe', 5); SND.caught();
    await UI.say(S.name + ' reçoit 10 MONSTRO-BALLS et 5 CHANGE-NATURE !');
    await UI.say('Le Change-Nature, tu l\'utilises dans ton sac : tu choisis un monstro, puis la nature que tu veux. Entre parenthèses, tu vois ce que ça monte et ce que ça baisse !', { who: who });
  },
  centreNpc: async function () {
    var l = [
      'Les petits monstros de la télé, ceux que tout le monde connaît… c\'est NOTRE famille. Les P… — CHUT ! J\'ai failli dire leur nom. Oublie ce que t\'as entendu.',
      'Mon cousin dit que la Terre est plate. Moi je dis qu\'elle est ronde… mais que Mistro, elle, n\'est sur aucune carte. Ça, c\'est louche.',
      'Le gars à la casquette rouge de la télé, là… je suis sûr qu\'il est venu ici en vacances. On l\'a jamais revu.',
      'Pourquoi le monde entier connaît les petits monstros de la console à piles des années 90, et PERSONNE ne connaît les nôtres ? Explique-moi.',
      'Un jour, un touriste a dit LEUR nom à voix haute, ici même. Le lendemain, son village avait disparu de toutes les cartes. Brrr.'
    ];
    await UI.say(l[(S.steps / 7 | 0) % l.length], { who: 'RANDONNEUR PACO' });
  },
  garde1: async function () { await UI.say('Halte ! Les Brouilleurs ont fermé la route vers l\'est. Ordre du Masque.', { who: 'BROUILLEUR' }); await UI.say('Reviens quand tu auras le badge de Rocco… ou jamais, tiens. Hé hé.', { who: 'BROUILLEUR' }); },
  cadeauEvolix: async function () {
    if (F('evolix')) { await UI.say('Prends bien soin d\'Évolix. Avec une pierre, il peut devenir quatre monstros différents !', { who: 'DON PEDRO' }); return; }
    await UI.say('Mon Évolix a eu des bébés. Je n\'ai plus de place dans ma maison, ni dans mon cœur. Enfin si, mais pas dans ma maison.', { who: 'DON PEDRO' });
    if (!S.party.length) return;
    await giveMon(51, 10); setF('evolix');
  },
  // la CS COUPE ne vient pas de l'arène : c'est le vieux jardinier de Frisette qui la confie aux dresseurs qui ont le badge de Rocco
  jardinier: async function () {
    if (S.bag.cs01 || F('cs01g')) { await UI.say('Coupe seulement les petits arbres qui gênent, hein ! Les grands, ils ont des sentiments.', { who: 'JARDINIER ANSELME' }); return; }
    if (!F('badge1')) { await UI.say('Le champion Rocco utilise des monstros Roche.\nL\'Eau et la Plante les font fondre !', { who: 'JARDINIER ANSELME' }); await UI.say('Reviens me voir quand tu auras son badge. J\'aurai peut-être besoin d\'un coup de main…', { who: 'JARDINIER ANSELME' }); return; }
    await UI.say('Le BADGE GALET ! Alors Rocco te fait confiance… Moi, mes vieux bras ne peuvent plus tailler les arbres qui poussent sur les routes.', { who: 'JARDINIER ANSELME' });
    give('cs01'); setF('cs01g'); SND.caught(); await UI.say(S.name + ' reçoit la CS01 COUPE !');
    await UI.say('Avec elle, ton monstro coupe les petits arbres qui bloquent la route. Fais-la apprendre depuis ton SAC, rubrique CT / CS.', { who: 'JARDINIER ANSELME' });
  },
  rocco: async function () {
    if (F('badge1')) { await UI.say(S.bag.cs01 ? 'Utilise COUPE sur les petits arbres. Ah, et bois de l\'eau, c\'est important.' : 'Va voir le vieux jardinier de Frisette, il a quelque chose pour toi.', { who: 'ROCCO' }); return; }
    await UI.say('Je suis Rocco. Mes monstros sont durs comme la pierre. Et ma tête aussi : je me suis cogné trois fois ce matin.', { who: 'ROCCO' });
    if (await boss(null, 'Champion Rocco', 'gym1', [[20, 11], [49, 12], [21, 13]], 1200, 'Tu as cassé mes cailloux… Prends le BADGE GALET, tu l\'as mérité.')) {
      S.badges = Math.max(S.badges, 1); setF('badge1'); SND.music('evodone'); await UI.say(S.name + ' reçoit le BADGE GALET !');
      await UI.say('Avec ce badge, le vieux jardinier de la ville acceptera de t\'aider. Va le voir, il traîne toujours près des arbres.', { who: 'ROCCO' });
    }
  },
  rival2: async function (n) {
    await UI.say('Hé ! ' + S.name + ' ! Tu as entendu ? Le Prof a disparu ! Son labo est fermé depuis deux jours.', { who: rn() });
    await UI.say('Je crois que les Brouilleurs l\'ont kidnappé. Ou alors… non, rien. Battons-nous, ça m\'aide à réfléchir !', { who: rn() });
    var s = rivalStarter();
    if (await boss(n, 'Rival Dylan', 'rival', [[13, 14], [10, 14], [s + 1, 16]], 900, 'Ok, ok… T\'es fort. Mais je vais m\'entraîner !', { bg: 'forest', boss: 1 }) === null) return;
    setF('rival2'); setF('profgone'); n.vis = false; GFX.hideChar('rival2');
    await UI.say('Allez, rendez-vous à Ville Lagune. Et méfie-toi des types en violet.', { who: rn() });
  },
  garde2: async function () { await UI.say('Le Mont Zébulon est dangereux. Seuls ceux qui ont le BADGE VAGUE de Marine peuvent passer.', { who: 'GUIDE TONIO' }); },
  ctDraco: async function () {
    if (F('ct13g')) { await UI.say('Le Rayon Glacé gèle même les volcans. Enfin, presque.', { who: 'NAGEUR MANU' }); return; }
    await UI.say('J\'ai trouvé une CT au fond du lac. Avec un monstro de poche dessus. Pas un des nôtres… un des « célèbres ». Je te jure !', { who: 'NAGEUR MANU' });
    give('ct13'); setF('ct13g'); SND.caught(); await UI.say(S.name + ' reçoit la CT13 RAYON GLACÉ !');
  },
  marine: async function () {
    if (F('badge2')) { await UI.say('Avec ÉCLATE-ROC, tu pourras briser les rochers fissurés de la Grotte Mistro.', { who: 'MARINE' }); return; }
    await UI.say('Je suis Marine. Mes vagues ont noyé plus de dresseurs que tu n\'as mangé de tacos.', { who: 'MARINE' });
    if (await boss(null, 'Championne Marine', 'gym2', [[25, 17], [47, 18], [26, 20]], 2000, 'Glouglou… Tu m\'as noyée. Prends le BADGE VAGUE.')) {
      S.badges = Math.max(S.badges, 2); setF('badge2'); SND.music('evodone'); await UI.say(S.name + ' reçoit le BADGE VAGUE !');
      give('cs02'); await UI.say('Voici la CS02 ÉCLATE-ROC. Les Brouilleurs creusent dans la Grotte Mistro… Va voir ce qu\'ils cherchent.', { who: 'MARINE' });
    }
  },
  vipere: async function (n) {
    await UI.say('Tiens, tiens… le gamin du Bourg. Le Masque m\'a parlé de toi. Il dit que tu as un starter TRÈS réussi.', { who: 'ADMIN VIPÈRE' });
    await UI.say('Ici, on cherche la Mère-Orbe. Avec elle, Mastro se réveillera et le monde deviendra NOTRE décharge.', { who: 'ADMIN VIPÈRE' });
    if (await boss(n, 'Admin Vipère', 'vipere', [[97, 23], [98, 23], [26, 24]], 2500, 'Tch… Tu ne sais même pas pour qui tu te bats.', { bg: 'cave', boss: 1 })) {
      setF('vipere'); await UI.say('Vipère s\'enfuit… Elle laisse tomber un carnet.'); if (window.runAway) await runAway(n); else n.vis = false;
      await UI.say('« Les trois starters ont réagi au sérum. Mi-hommes, mi-monstros. Parfait. Le gamin ne se doute de rien. — P. »');
      await UI.say('Une odeur de… pistache flotte sur les pages.');
    }
  },
  gardeTour: async function () { await UI.say('La Tour Mistro est au Masque. Personne ne monte… sauf celui qui a battu les trois champions. Et ça, ça n\'arrivera pas.', { who: 'BROUILLEUR' }); },
  ordiBase: async function () {
    await UI.say('Un ordinateur allumé. Un dossier s\'appelle « PROJET BROUILLARD ».');
    await UI.say('« Étape 1 : contaminer les monstros. Étape 2 : réveiller Mastro. Étape 3 : un monde de rouille et de brume où SEULS les plus forts survivent. »');
    await UI.say('« Mot de passe du chef : PISTACHE123 ». Hmm…');
    await UI.say('Un autre fichier : « Formes contaminées : type Poison, talent Point Poison, Défense ÷2, Attaque Spéciale ×1,5. Irréversible. Elles resteront ainsi pour toujours. »');
  },
  cadeauBonbon: async function () {
    if (F('bonbon')) { await UI.say('Le volcan dort. Mais moi je ne dors plus depuis que la brume est arrivée.', { who: 'ABUELA LUPE' }); return; }
    await UI.say('Tiens, mon petit. Des Super Bonbons de ma recette secrète. Avant, c\'étaient des bonbons à la mangue. Ne demande pas.', { who: 'ABUELA LUPE' });
    give('bonbon', 3); setF('bonbon'); SND.caught(); await UI.say(S.name + ' reçoit 3 SUPER BONBONS !');
  },
  braise: async function () {
    if (F('badge3')) { await UI.say('Le Masque est en haut de la Tour Mistro. Va le chercher. Pour Cendreville !', { who: 'BRAISE' }); return; }
    await UI.say('Je suis Braise. La brume a tué nos jardins. Mais elle n\'éteindra JAMAIS mon feu !', { who: 'BRAISE' });
    if (await boss(null, 'Championne Braise', 'gym3', [[42, 27], [52, 28], [43, 30]], 3200, 'Ton feu brûle plus fort que le mien… BADGE CRATÈRE pour toi.', { bg: 'ash' })) {
      S.badges = 3; setF('badge3'); SND.music('evodone'); await UI.say(S.name + ' reçoit le BADGE CRATÈRE !');
      give('ct24'); await UI.say('Prends aussi la CT24 DÉFLAGRATION. Et maintenant… la Tour Mistro t\'est ouverte.', { who: 'BRAISE' });
    }
  },
  rival3: async function (n) {
    await UI.say(S.name + '… J\'ai compris. Le Masque, c\'est quelqu\'un qu\'on connaît. Mais avant de monter, montre-moi que tu es prêt !', { who: rn() });
    var s = rivalStarter();
    if (await boss(n, 'Rival Dylan', 'rival', [[14, 30], [12, 30], [47, 30], [s + 2, 33]], 2000, 'Tu es prêt. Vas-y. Je soigne tes monstros.', { bg: 'tower', boss: 1 }) === null) return;
    setF('rival3'); n.vis = false; S.party.forEach(healMon); SND.heal();
    await UI.say('Tes monstros sont soignés. Je garde l\'entrée. Personne ne te suivra.', { who: rn() });
  },
  masque: async function (n) {
    await UI.say('Te voilà enfin, ' + S.name + '.', { who: 'LE MASQUE' });
    await UI.say('Regarde par la fenêtre. La rouille, la brume, les monstros noircis… C\'est BEAU, non ? Le vrai visage de la nature.', { who: 'LE MASQUE' });
    await UI.say('Le monde nous a oubliés. Alors je vais le forcer à se souvenir. Mastro va tout recouvrir de chaos !', { who: 'LE MASQUE' });
    if (!await boss(n, 'Le Masque', 'boss', [[95, 33], [97, 33], [100, 34], [103, 36]], 8000, 'Non… NON ! Pas maintenant…', { bg: 'tower', boss: 1, music: 'boss' })) return;
    await UI.say('Le masque tombe par terre…');
    SND.excl();
    await UI.say('C\'est… le PROFESSEUR PISTACHE ?!');
    await UI.say('Oui. C\'est moi. Tu croyais vraiment que j\'avais « trouvé » tes starters ?', { who: 'PROF PISTACHE' });
    await UI.say('Je les ai CRÉÉS. Avec l\'ADN de trois habitants du Bourg et de trois monstros. Jimipix, Daymondes, Chacha… mi-hommes, mi-monstros.', { who: 'PROF PISTACHE' });
    await UI.say('Je voulais prouver au monde que Mistro existe. Qu\'on n\'est pas une légende. Mais il est trop tard…', { who: 'PROF PISTACHE' });
    await UI.say('L\'Orbe… elle se fissure ! MASTRO SE RÉVEILLE !', { who: 'PROF PISTACHE' });
    setF('masque'); n.vis = false;
    var mo = NPC.monstro; if (mo) mo.vis = true;
    GFX.flash(1); SND.cry(58);
    await UI.say('La tour tremble. Un titan noir et rouge déploie ses ailes au-dessus de toi…');
  }
};
async function onEnter() {
  if (MAP.id === 'ville1' && F('dex') && !F('orbeVolee')) {
    setF('orbeVolee');
    await UI.say(S.name + ' ! S.name ! Attends !'.replace('S.name', S.name), { who: 'AIDE CARLOS' });
    await UI.say('Quelqu\'un a volé l\'Orbe Mastro au labo cette nuit ! Pas de vitre cassée, pas de porte forcée…', { who: 'AIDE CARLOS' });
    await UI.say('Le Prof dit qu\'il dormait. Mais ses chaussures étaient pleines de boue violette… Bon, je m\'inquiète sûrement pour rien.', { who: 'AIDE CARLOS' });
  }
  if (MAP.id === 'terres' && !F('terresVu')) { setF('terresVu'); await UI.say('L\'air pique les yeux. Des carcasses de voitures, des barils qui brûlent, de la brume violette partout…'); await UI.say('Avant, on appelait cet endroit la Prairie Dorée.'); }
  if (MAP.id === 'terres' && F('fin') && !F('terresFin')) { setF('terresFin'); await UI.say('La brume a disparu. Les gens reviennent. Ça reste cabossé… mais des fleurs poussent entre les carcasses.'); }
}
// choisir son starter sur la table du labo
TALK.ballTable = async function (id) {
  if (F('starter')) { await UI.say('Il ne reste plus rien ici.'); return; }
  if (!F('profTalk')) { await UI.say('Trois Monstro-Balls. Le Prof va t\'expliquer.'); return; }
  var desc = { 1: 'PIXOU, le suricate de feu ! Ses taches forment des lunettes.', 4: 'GOUTTIFRISE, le petit bébé des vagues ! Type Eau.', 7: 'CHATOUILLE, le mignon chaton-bourgeon ! Type Plante.' }[id];
  if (!await UI.yesno(desc + '\nTu choisis ' + SP[id][0].toUpperCase() + ' ?')) return;
  S.starter = id; setF('starter');
  var m = await giveMon(id, 5); m.sex = R() < .875 ? 'm' : 'f';
  var rs = rivalStarter();
  await UI.say('Alors moi je prends ' + SP[rs][0].toUpperCase() + ' ! Il bat le tien, ha ha !', { who: rn() });
  var rv = NPC.rival;
  await UI.say('Allez, premier combat. Tout de suite. Pas de discussion !', { who: rn() });
  var r = await runBattle({ trainer: { name: 'Rival Dylan', look: 'rival', team: team([[rs, 5]]), money: 300, win: 'Quoi ?! J\'ai perdu contre TOI ?' }, bg: 'gym' });
  S.party.forEach(healMon);
  SND.music('lab');
  if (r !== 'win') await UI.say('Ha ! Trop facile. Bon, je vais m\'entraîner quand même.', { who: rn() });
  setF('rival1'); if (rv) rv.vis = false; ['ball0', 'ball1', 'ball2'].forEach(function (k) { if (NPC[k]) NPC[k].vis = false; });
  await UI.say('Quel combat ! Tiens, voici ton MONSTRODEX. Il enregistre chaque monstro que tu vois et que tu captures.', { who: 'PROF PISTACHE' });
  setF('dex'); give('ball', 5); SND.caught(); await UI.say(S.name + ' reçoit le MONSTRODEX et 5 MONSTRO-BALLS !');
  await UI.say('Une dernière chose : tu vois l\'orbe noire dans la vitrine ? Ne la touche JAMAIS. Elle contient l\'énergie du titan Mastro.', { who: 'PROF PISTACHE' });
  await UI.say('…Mais elle est belle, hein ? Si belle…', { who: 'PROF PISTACHE' });
};
async function ending() {
  setF('fin');
  await UI.say('Mastro se calme. Une lumière blanche descend du ciel…');
  SND.cry(59); GFX.flash(1);
  await UI.say('MISTRO, la gardienne de l\'harmonie, apparaît. Elle souffle sur la région… La brume violette s\'envole.');
  await UI.say('Le Prof Pistache tombe à genoux. Dylan arrive avec la police de Cendreville.', {});
  await UI.say('Pardon, ' + S.name + '. Je voulais qu\'on se souvienne de nous… J\'ai juste oublié de me souvenir des autres.', { who: 'PROF PISTACHE' });
  await credits();
  fadeTo('bourg', 11, 8);
  await waitMs(900);
  await UI.say('Quelques jours plus tard, au Bourg-Mistro…');
  await UI.say('Hé ! Tu as vu ? Les Terres Contaminées renaissent. C\'est encore pauvre, mais la route est belle, et les gens reviennent.', { who: rn() });
  await UI.say('Tiens, c\'est pour toi. Avec SURF, tu peux traverser l\'eau. On raconte qu\'un sanctuaire attend au sud…', { who: rn() });
  give('cs03'); SND.caught(); await UI.say(S.name + ' reçoit la CS03 SURF !');
  await UI.say('Et Mistro t\'attend au sommet de la tour. Les quatre légendaires… tu les as vus ? Moi je dis qu\'il y en a un cinquième.', { who: rn() });
  saveGame();
}
function fadeTo(map, x, y) { enterMap(map, x, y, 0); }
function credits() {
  var lines = ['MONSTRO-MISTRO', '', 'Une aventure de la région oubliée', '', 'Idée et monde : WALD OFF', '', 'Starters :', 'JIMIPIX · DAYMONDES · CHACHA', '', 'Et la plus mignonne : PUPUCE', '', 'Les 10 espèces contaminées', 'resteront à jamais…', 'Prends-en soin.', '', 'Merci d\'avoir joué !', '', '…mais est-ce vraiment la fin ?'];
  SND.music('credits');
  return new Promise(function (res) {
    var t = 0;
    var L = UI.push({ draw: function (c, dt) {
      t += dt; c.fillStyle = '#0a0414'; c.fillRect(-107, 0, 854, 480);
      for (var i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,180,240,' + (.3 + .3 * Math.sin(t + i)) + ')'; c.fillRect((i * 137) % 640, (i * 71 + t * 20) % 480, 2, 2); }
      [3, 6, 9, 65, 58, 59].forEach(function (id, k) { var y = ((k * 160 - t * 40) % 960 + 960) % 960 - 200; UI.img(GFX.monPic(id), k % 2 ? 470 : 30, y, 140, 140, true); });
      lines.forEach(function (l, k) { var y = 500 + k * 44 - t * 42; if (y > -30 && y < 500) UI.txt(l, 320, y, k === 0 ? '#ff6fb0' : '#fff', k === 0 ? 22 : 14, 'center'); });
      if (t > 22) { UI.remove(L); res(); }
    }, key: function (b) { if (b === 'start') t = 99; } });
  });
}
// ------------------------------------------------ intro
async function intro() {
  var L = UI.push({ draw: function (c) { c.fillStyle = '#08020f'; c.fillRect(-107, 0, 854, 480); var b = Math.sin(LASTT / 500) * 6; c.drawImage(silh(58, '#ff2050'), 40, 60 + b, 260, 260); c.drawImage(silh(59, '#ff8ae0'), 340, 60 - b, 260, 260); } });
  SND.music('legend');
  await UI.say('Il y a mille ans, deux titans veillaient sur une terre de déserts, de jungles et de volcans.');
  await UI.say('MASTRO, le titan du chaos. Et MISTRO, la gardienne de l\'harmonie.');
  await UI.say('Cette terre s\'appelle MISTRO. Aucune carte ne la montre.');
  await UI.say('Ses monstros ressemblent à d\'autres, des monstres de poche que le monde entier connaît… mais eux, personne ne les a jamais vus.');
  await UI.say('Mais ici, ils sont bien réels.');
  UI.remove(L);
  S.name = await nameEntry();
  await UI.say('Bienvenue, ' + S.name + ' ! Ton aventure commence… maintenant.');
}
// ------------------------------------------------ démarrage
var START_MODE = '';
window.VITE = /[?&]vite/.test(location.search);
async function boot() {
  cvGL = document.getElementById('gl'); cvUI = document.getElementById('ui');
  UI.init(cvUI); GFX.init(cvGL);
  window.AUTO = function (on) { clearInterval(window._ap); if (on) window._ap = setInterval(function () { UI.press('a'); setTimeout(function () { UI.release('a'); }, 40); }, 110); };
  window.WR_MM = { S: function () { return S; }, P: P, MAP: function () { return MAP; }, enterMap: enterMap, NPC: function () { return NPC; }, UI: UI, wild: wildBattle, give: giveMon, script: script, TALK: TALK, NPC2: function (id) { return NPC[id]; }, F: F, setF: setF, run: function (name, id) { script(function () { return TALK[name](NPC[id]); }); return 1; } };
  function fit() { var r = cvGL.parentNode.getBoundingClientRect(); GFX.resize(Math.max(320, r.width | 0), Math.max(240, r.height | 0)); }
  fit(); window.addEventListener('resize', fit);
  bindInput();
  try { await Promise.all([document.fonts.load('16px PS'), document.fonts.load('40px LG')]); } catch (e) { }
  requestAnimationFrame(frame);
  var done = document.getElementById('boot'); if (done) done.remove();
  var tg = /[?&]go=([^&]+)/.exec(location.search);
  if (tg) { var a = tg[1].split(','); S = newSave('TEST'); if (a[3] !== '0') { S.party = [newMon(+(a[3] || 3), +(a[4] || 20))]; ['mom', 'starter', 'profTalk', 'rival1', 'dex'].forEach(setF); S.starter = 1; } (a[5] || '').split('+').forEach(function (f) { if (f) setF(f); }); give('ball', 10); give('potion', 5); STATE = 'world'; enterMap(a[0], +a[1], +a[2], 0); return; }
  if (!VITE) await openingLayer();
  var c = await titleLayer();
  if (c === 0) { S = loadGame(); PLAYT = S.time || 0; SND.setVol(S.opt.vol); }
  else { S = newSave(); await intro(); }
  STATE = 'world';
  enterMap(S.map, S.x, S.y, S.dir);
  if (!S.party.length && !F('mom')) script(TALK.maman);
  setInterval(function () { if (STATE === 'world' && S) { S.map = MAP.id; S.x = P.x; S.y = P.y; S.dir = P.dir; } }, 500);
}
function bindInput() {
  var K = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyZ: 'a', Space: 'a', KeyJ: 'a', KeyX: 'b', Backspace: 'b', KeyK: 'b', Escape: 'b', Enter: 'start', KeyP: 'start', ShiftLeft: 'select', ShiftRight: 'select', KeyQ: 'up' };
  // tourner le monstro dans le résumé / le Monstrodex : stick droit, touches E et R, ou glisser le doigt / la souris sur l'écran
  function RT() { return window.MONROT || (window.MONROT = { r: 0, v: 0, iv: 0, t: 0 }); }
  function liveOn() { return window.MONROT && performance.now() - window.MONROT.live < 300; }
  window.addEventListener('keydown', function (e) { if (e.code === 'KeyE' || e.code === 'KeyR') { RT().v = e.code === 'KeyE' ? -1 : 1; RT().t = performance.now(); } });
  window.addEventListener('keyup', function (e) { if (e.code === 'KeyE' || e.code === 'KeyR') { RT().v = 0; RT().t = performance.now(); } });
  (function () { var cv = document.getElementById('ui'); if (!cv) return; var dn = null, lx = 0, lt = 0;
    function down(x) { if (!liveOn()) return; dn = true; lx = x; lt = performance.now(); RT().iv = 0; RT().t = lt; }
    function move(x) { if (!dn) return; var n = performance.now(), dx = (x - lx) / Math.max(1, cv.getBoundingClientRect().width) * 7; RT().r += dx; RT().iv = dx / Math.max(.016, (n - lt) / 1000) * .6; lx = x; lt = n; RT().t = n; }
    function up() { dn = null; }
    cv.addEventListener('touchstart', function (e) { down(e.touches[0].clientX); }, { passive: true });
    cv.addEventListener('touchmove', function (e) { if (dn) { e.preventDefault(); move(e.touches[0].clientX); } }, { passive: false });
    cv.addEventListener('touchend', up); cv.addEventListener('mousedown', function (e) { down(e.clientX); });
    window.addEventListener('mousemove', function (e) { move(e.clientX); }); window.addEventListener('mouseup', up); })();
  window.addEventListener('keydown', function (e) { var b = K[e.code]; if (!b) return; e.preventDefault(); SND.ctx(); if (!e.repeat) UI.press(b); });
  window.addEventListener('keyup', function (e) { var b = K[e.code]; if (b) UI.release(b); });
  document.querySelectorAll('[data-b]').forEach(function (el) {
    var b = el.getAttribute('data-b');
    function dn(e) { e.preventDefault(); SND.ctx(); el.classList.add('on'); UI.press(b); if (navigator.vibrate) navigator.vibrate(8); }
    function up(e) { e.preventDefault(); el.classList.remove('on'); UI.release(b); }
    el.addEventListener('touchstart', dn, { passive: false }); el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
    el.addEventListener('mousedown', dn); el.addEventListener('mouseup', up); el.addEventListener('mouseleave', up);
  });
  // croix directionnelle : on peut glisser le doigt d'une direction à l'autre
  ['dcross', 'dpad', 'dpad2'].forEach(function (pid) { var pad = document.getElementById(pid);
  if (pad) {
    var curD = null;
    function at(t) { var r = pad.getBoundingClientRect(), x = t.clientX - r.left - r.width / 2, y = t.clientY - r.top - r.height / 2, ax = Math.abs(x), ay = Math.abs(y), dz = r.width * .1;
      if (Math.hypot(x, y) < dz) return curD && Math.hypot(x, y) > dz * .55 ? curD : null; // petite zone morte au centre (on garde la direction si on y glisse à peine)
      var h = ax > ay ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
      // on garde la direction en cours tant que le doigt n'est pas nettement sur un autre axe (fini les changements de direction en diagonale)
      if (curD && h !== curD) { var horiz = curD === 'left' || curD === 'right', same = horiz ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'); if ((horiz ? ax : ay) * 1.45 > (horiz ? ay : ax) && same === curD) return curD; }
      return h; }
    function spin(t) { if (pid !== 'dpad2' || !liveOn()) return false; var r = pad.getBoundingClientRect(), x = (t.clientX - r.left - r.width / 2) / (r.width / 2); RT().v = Math.abs(x) < .2 ? 0 : -Math.max(-1, Math.min(1, x)); RT().t = performance.now(); var k = pad.querySelector('b'); if (k) k.style.transform = 'translate(' + Math.max(-1, Math.min(1, x)) * 30 + '%,0)'; return true; }
    function unspin() { if (pid === 'dpad2') { RT().v = 0; var k = pad.querySelector('b'); if (k) k.style.transform = ''; } }
    function set(d) { if (d === curD) return; if (curD) UI.release(curD); curD = d; pad.querySelectorAll('[data-d]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-d') === d); }); if (d) { UI.press(d); if (navigator.vibrate) navigator.vibrate(6); } var kb = pad.querySelector('b'); if (kb) kb.style.transform = d ? 'translate(' + (d === 'left' ? -22 : d === 'right' ? 22 : 0) + '%,' + (d === 'up' ? -22 : d === 'down' ? 22 : 0) + '%)' : ''; }
    // on suit LE doigt posé sur la croix (identifiant), pas le premier doigt de l'écran : on peut courir avec B en même temps
    var tid = null; function mine(e) { var L2 = e.targetTouches, i; for (i = 0; i < L2.length; i++) if (L2[i].identifier === tid) return L2[i]; return null; }
    pad.addEventListener('touchstart', function (e) { e.preventDefault(); SND.ctx(); var t0 = e.changedTouches[0]; tid = t0.identifier; if (!spin(t0)) set(at(t0)); }, { passive: false });
    pad.addEventListener('touchmove', function (e) { e.preventDefault(); var t1 = mine(e); if (!t1) return; if (!spin(t1)) set(at(t1)); }, { passive: false });
    function tEnd(e) { e.preventDefault(); for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === tid) { tid = null; unspin(); set(null); } }
    pad.addEventListener('touchend', tEnd); pad.addEventListener('touchcancel', tEnd);
    pad.addEventListener('mousedown', function (e) { SND.ctx(); if (!spin(e)) set(at(e)); var mv = function (ev) { if (!spin(ev)) set(at(ev)); }, upf = function () { unspin(); set(null); window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', upf); }; window.addEventListener('mousemove', mv); window.addEventListener('mouseup', upf); });
  } });
}
