# ⚠⚠ ORDRE DE TRAVAIL (demandes du 31/12, 15h18-15h31) — ne cocher qu'après test réussi ET résultat regardé

Fait le 31/12 avant 15h47 :
- [x] Launcher : chaque jeu a sa version et son état de mise à jour dans la bibliothèque (Monstro ne touche plus Wald Royal) — commits 98cd7b3, 846ace8 (testé avec appli simulée : carte Monstro « Mise à jour… 40 % », Wald Royal « Version 180 · à jour »)
- [x] v296 : cheveux qui passaient à travers les casquettes des chibis, bandeau découpé dans la forme des cheveux, bords arrondis pour TOUS les sols (plus de carrés d'herbe), Cendreville : falaises et sol extérieur en cendre/roche (captures regardées, allmaps 20/20, passages 34/34)

## ATTAQUES (demande 31/12 18h19 : aussi stylées que la référence)
- [x] v298 Surf / Grosse Vague / Cascade : vague 3D en rouleau, le monstro surfe (captures regardées)
- [x] v299 Lance-Flammes / Fournaise / Déflagration : vrai jet de feu 3D + brasier sur la cible ; grand final feu moins blanc (captures /tmp/fire.jpg regardées, aucune erreur)
- [x] v300 Tonnerre / Fatal-Foudre : ciel qui s'assombrit, nuage d'orage, éclairs épais qui frappent la cible (captures /tmp/thun.jpg regardées)
- [x] v301 Séisme : faille + dalles qui se soulèvent ; Blizzard : neige + cristaux qui emprisonnent (captures regardées)
- [x] v302 Optimisation téléphones : monstros 15× plus rapides à créer (LITE), résolution automatique, ×1,5 max en Minimum (mesuré 3 980 → 267 ms pour 12 monstros)
- [x] v304 Optimisation carte Minimum : 4,22 M → 2,0 M triangles/image, 1 212 → 979 appels (sapins allégés, sol 2×2, ombres 1 image sur 2)
- [x] v303 Rayons puissants (beamStrike)
- [x] v305 Psy / Ombre (mindStrike)
- [x] v306 Météores + Tornade
- [x] v307 Poings puissants + Poison
- [x] v308 Feuilles/pétales + Tranches
- [x] v309 Rochers + Fée
- [ ] Reste : morsures, éclats, sons, vagues de chaleur ; puis monstros suspects, dresseurs Blender, extérieur
- [ ] Vague plus épaisse avec un vrai creux sous le rouleau

## RÉFÉRENCE VISUELLE (31/12 18h18) : outils/monstro-refs/ref_surf_vague.jpg
Remake 3D d'un jeu de monstres de poche : grosse VAGUE en rouleau texturée avec écume et gouttes, eau bleue profonde et lumineuse, monstro qui surfe dessus, falaises et arbres stylisés derrière. À viser pour : l'eau de la carte, l'attaque Surf / Vague, la balade en surf.

## PRIORITÉ 1 : CARTES VRAIMENT RÉUNIES
ÉTAT (31/12 ~19h) : PUBLIÉ en v297 (main a8984fe) après 34/34 passages aller-retour + 20/20 cartes + aller-retour bâtiment OK.
- Fait dans gfx.js : `WR` (une fiche par carte extérieure : groupe complet, état isolé `ctx`, position fixe par rapport à la carte courante), `loadMap0G` = générateur (construction en tranches, `TB()`), `recStep` (étapes build → npc → upload (initTexture + rendu 4×4 de chaque maillage) → compile), `wTick` (3 ms max par image, carte la plus proche d'abord, libération en tranches `WFREE`), `switchTo` (décale tout : groupes, persos, caméra ; PNJ renommés `id@carte`), `ghostMap` supprimé, portails une seule fois (carte au plus petit nom), horizon sans montagnes dans les voisines, sol peint PAR MORCEAUX 8×8 (`groundCanvasG` renvoie {TS, ch:[[cx,cy,cw,ch,canvas]]}), normales du relief calculées (pas de couture).
- main.js : `crossMap` (pas normal, aucun snap) appelé via `SEAMX` dans `enterMap` (garde les ajouts de fin.js / region2.js / secrets.js), `npcSetup`, `prepNpcDef`.
- MESURES (test /tmp/run.py : le héros court sans s'arrêter, CPU ×4, temps de calcul hors rendu three.js) : avant ville3→route4 393 ms, ville4→route5 364 ms. Après : ville4→route5 max 13,3 ms (0 image > 16 ms), ville1→route1 15,9 ms (0), ville3→route4 28 ms (2, avant le sol par morceaux), route5→ville4 30 ms (2, idem). Saut de caméra au passage : 0,003 (0 = aucun ; lissage normal en course 0,24). Le RENDU three.js seul dépasse 16 ms en swiftshader ×4 (pas mesurable ici sans GPU).
- RESTE : test en courant sur TOUS les passages dans les 2 sens (long : ~4 min par passage en rendu logiciel) ; vérifier sortie de bâtiment → dehors (cartes gardées cachées), arbres qui cachent le héros au bord des cartes.
Mesures v294 : ville3→route4 393 ms au 1er passage, 72-79 ensuite ; ville4→route5 364 ms puis 53-57. Saut d'une case (enterMap avec P.moving = 0 puis follow snap). ghostMap = copie décorative 14 cases ; loadMap détruit/reconstruit tout.
- [x] Chaque carte extérieure = un THREE.Group complet construit une fois, à sa position fixe dans le monde (m.edge, dx, dy). Supprimer ghostMap.
- [x] Passer la limite ne construit ni ne détruit RIEN : seule la carte logique change (MAP, S.map, coordonnées, PNJ actifs, rencontres, musique).
- [x] Le pas qui traverse = pas NORMAL (animation, vitesse, course gardées), aucun snap de caméra entre cartes extérieures.
- [x] Préparation EN MARCHANT par tranches de 4 ms max par image ; sol peint par morceaux ou dans un Worker.
- [x] Shaders précompilés et textures envoyées au GPU à l'avance, morceau par morceau.
- [x] PNJ, dresseurs et objets des voisines visibles avant d'entrer.
- [x] État isolé par carte ; garder la carte courante + voisines, libérer les autres petit à petit, jamais pendant un passage.
- [x] Fondu au noir seulement pour grottes, bâtiments, arènes, tour, Ligue.
- [ ] (FAIT en partie : 6 passages mesurés en courant CPU×4 = ok sauf 1-2 images ~30 ms avant le sol par morceaux ; après : 0 image > 16 ms sur 2 passages ; les 34 passages aller-retour OK en logique) TEST en courant sans s'arrêter, tous les passages, 2 sens, 1er passage compris : aucune image > 16 ms de calcul, même CPU ralenti ×4, aucun saut de caméra. Donner temps avant/après.

## PRIORITÉ 2 : ASPECT DES 103 MONSTROS
ÉTAT : Spectrouille 30 + forme contaminée 99 corrigés (chapeau d'un bloc, cape aux épaules, plus de cornes à travers le chapeau : contam.py saute les cornes s'il y a une matière 'hat'). NB : Spectrouille = n°30 dans data.js (le n°45 de la capture est l'ordre du Monstrodex) ; sa forme contaminée = 99. Piafou 11 corrigé (plumes collées à la vraie peau `snapS`/`coatS` dans bird.py, ruban dans le dos, paupières) ; Aiglator 12 réexporté (pas de régression). Images avant/après : /tmp/spect_avant.jpg, /tmp/spect_apres2.jpg, /tmp/spect99b.jpg, /tmp/piafou_avant.jpg, /tmp/piafou_apres.jpg.
OUTILS : /tmp/angles.py <ids> <sortie> [zoom] (8 angles × repos + 3 moments d'attaque), /tmp/sheets.py (planches de 4), site/t_acc.html + /tmp/acc.py (test auto : traversée par la peau + pièce qui flotte, par matière, 4 images d'animation).
CORRIGÉ aussi : Daymondes 6 (bandeau collé au crâne + nœud + pans ; bras qui s'étirait en attaque → arch.py `_rel` : poids seulement entre os du même membre, valable pour tous les futurs exports).
TEST AUTO SUR LES 103 : résultats dans outils/monstro-tests/accessoires_31-12.txt (outils copiés dans outils/monstro-tests/). Beaucoup d'alertes normales (nageoires, cornes, flammes, cristaux 'toxg', 'ein' plantés exprès).
PROCHAINS MONSTROS (vus de dos le 31/12, planches /tmp/backs1.png et backs2.png) : ~~39 Dracomistro~~ (CORRIGÉ v311), ~~38 Dragonnet~~ (CORRIGÉ v312), 51 Évolix (vérifié : OK), 61-93 regardés de dos (/tmp/backs3.png) : ~~76/77 nageoire en travers~~ (CORRIGÉ v313), le reste OK. Ensuite : autres suspects (18/19 et 3 regardés sous tous les angles le 31/12 : OK ; 35/36/62 regardés le 31/12 : OK, sauf casque de Taupiraz = galette jaune sans forme), puis dresseurs Blender, extérieur.
CORRIGÉ v310 : 13/14 (+94/95) tronc en boules empilées → un seul tube. Garde-fou 66-75 dans arch.py.
SUSPECTS À REGARDER EN GRAND PUIS CORRIGER : bouches enfoncées 5 (CONFIRMÉ : seul le nez se voit), 6, 14, 95 (=14 contaminé) ; yeux de Glacior 57 enfoncés à 98 % ; joues 18/19 (Zappy/Zapzap) ; paumes 35/36 (Taupix/Taupiraz) ; lunettes de Jimipix 3 (51 %) ; dents 38 ; or de 62 (83 %) ; Champimage 41/101 bâton qui traverse le bord du chapeau ; puis relancer contam.py pour 94-103 concernés. (Blender : /opt/bpyenv OK, bpy 5.3.1 ; scripts outils/monstro-blender/)
- [x] Spectrouille (45) : chapeau d'un seul bloc posé SUR la tête (plus de violet entre bord et haut), cape attachée au cou qui tombe dans le dos (plus de boule rouge/noire). Puis contam.py → 97.
- [x] Piafou : plumes du poitrail et de l'aile décollées, regard trop fixe.
- [ ] Captures des 103 : face, dos, 2 côtés, 3/4, repos + plusieurs moments d'attaque, VRAIE caméra de combat (côté joueur ET ennemi) + fiche.
- [x] Test auto : chaque accessoire, sur toutes les images d'animation : profondeur traversée par le corps + distance à la peau, alerte si hors normes.
- [ ] REGARDER chaque planche une par une. Corriger à la source (scripts Blender : forme, position, os, poids), réexporter, relancer contam.py.
- [ ] Refaire les captures après. Tableau n° / nom / problème / corrigé, avant/après. Jamais « vérifié » sans capture.
- [x] Mode tactile en combat : croix et boutons cachent nom des attaques, PV, efficacité → déplacer cadres ou boutons.
- [x] Sable du décor de combat trop blanc/jaune : baisser la lumière, redonner de la matière.

## PRIORITÉ 3 : DRESSEURS EN COMBAT (Blender)
- [ ] Bonnet refait dans Blender (maille tricotée, revers, épouse le crâne jusqu'au front/haut des oreilles, cheveux visibles, pompon en laine seulement si ça va). Plus de demi-sphère + tore + boule.
- [ ] Persos : pilote (vrai casque d'aviateur en cuir, lunettes, écharpe blanche comme sur la carte), kid3, gym7 Nieve, tout look hatK 'beanie'.
- [ ] Vérifier TOUS les chapeaux/accessoires de TOUS les dresseurs : casquette, casque, couronne, paille, sombrero, béret, bandeau, lunettes, écharpe, cape, sac — rien d'énorme, qui flotte, traverse ou manque par rapport à la carte.
- [ ] Perso de combat reconnaissable : même tenue, couleurs, accessoires que sur la carte.
- [ ] Lumière trop forte (visage/vêtements brûlés en jaune) : baisser, couleurs naturelles.
- [ ] Pose et regard : regarde la caméra ou l'adversaire (pas par terre), pose qui a du caractère.
- [ ] Planche de tous les dresseurs (visage + corps entier, face + profil), regardée une par une, avant/après montrée.
- [ ] Chaque dresseur UNIQUE (silhouette, tenue, coiffure, accessoires, visage).
- RÈGLE : plus jamais d'accessoire fait de boules, anneaux ou cylindres posés sur un perso.

# REPRISE — Refonte du monde Monstro (travail de nuit en autonomie, 31/12/2026)

Branche de travail : `refonte-monde`. Sauvegarde avant refonte : branche `sauvegarde-v279` (= main au moment du départ, v279).
Revenir à la version d'avant : `git checkout main && git reset --hard sauvegarde-v279 && git push -f github main` (seulement si main est cassé).
Les tags ne passent pas par le proxy (403) : on utilise des branches de sauvegarde.

## Où se trouve le code
- Le jeu : `jeu/monstro.html` + `jeu/monstro/*.js` (gfx.js = rendu du monde et des combats, maps.js, region2.js, main.js, fin.js…).
- Session d'origine : sources de travail dans `/home/claude/mm/src/*.js` (copies identiques de `jeu/monstro/`), site de test `/home/claude/mm/site` (port 8790).
  Une session neuve peut travailler directement dans `jeu/monstro/` et tester avec `python3 -m http.server 8790` à la racine du dépôt → `http://localhost:8790/jeu/monstro.html?vite&go=carte,x,y,monstro,niveau&tod=12`.
- Tests : Playwright Chromium `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`, vue 1280×800, attendre ~16 s, capturer `clip {x:216,y:160,w:848,h:480}`.
- Publier : copier dans `jeu/monstro/`, monter `?v=NNN` dans `jeu/monstro.html` et `wald-royale-3d-vNNN` dans `jeu/sw.js`, ligne « - vNNN (Monstro) : … » dans CLAUDE.md, commit (trailers Co-Authored-By + Claude-Session), push sur main.

## Étapes (consigne de l'utilisateur, dans l'ordre)
1. MONDE CONTINU — FAIT (v279-v281 en ligne)
   - [x] v279 : vraie carte voisine au-delà de chaque `m.edge` (gfx.js `neighbors`, `ghostMap`, mode `GHOST`, `NBR`/`inNb`), remplissage inventé seulement hors des voisines.
   - [x] v279 : routes 2× plus longues (fin.js `stretch`), passages vérifiés (edges.py : 0 problème), 20 cartes extérieures sans erreur.
   - [x] Tirages aux coordonnées d'origine dans la bande voisine : `GOX/GOY` (gfx.js, ajoutés dans `hsh3` et dans les 8 formules `(x*a + y*b)` de `loadMap0`, posés par `ghostMap`). allmaps : 20 cartes sans erreur. (branche, pas encore sur main)
   - [x] v280 (en ligne) : lumière/ciel/brume/teinte fondus sur les 5 dernières cases (`lightOf/mixL/applyL/edgeBlend`).
   - [x] v281 : sol fondu des deux côtés (`kindAt`, `SEAMS`, `seamPaint`), `CURM` remis sur la vraie carte après les bandes.
   - [~] Préchargement : non fait (bandes reconstruites à chaque entrée, libérées par `loadMap`) — acceptable.
   - [x] `outils/monstro-tests/passages.py` : 34 passages aller-retour OK. Grotte : se charge sans erreur (warps inchangés).
2. MONTAGNES / FALAISES / ROCHERS — v282 en ligne (montagnes autour des cartes en maillage + vrais rochers). v283 : falaises DANS les cartes en maillage arrondi (`cliffMesh`, `triMat`). Grotte gardée en blocs (voulu). Étape 2 FAITE. en maillage continu (remplacer les cubes de `mountainFill`, `cliff` et blocs X ; triplanaire ; 5-6 rochers ; transparence côté caméra).
3. RELIEF — v284 en ligne (collines douces sur l'herbe libre, `groundY`). FAIT. (sol subdivisé 4×4 par case, `groundY(x,z)` unique, logique 2D inchangée).
4. PERSOS — v285 en ligne : tête chibi -12 % ; yeux vérifiés (les 9 signalés par le test Blender sont visibles au repos et en attaque). RESTE éventuel : plus de détails sur les corps des persos. (tête chibi -10/15 %, détails) + yeux/bouches qui traversent (v279 : `polygonOffset` sur les yeux dans monglb ; test Blender `/tmp/eyechk/chk.py` : suspects 20, 23, 29, 31, 40, 42, 49, 61, 63, 65, 66, 80, 88, 98, 100).
5. REFONTE GRAPHIQUE — EN COURS : v286 en ligne (points noirs de l'herbe supprimés = gros gain partout, lumière de jour plus chaude). Note honnête Bourg/Route 1 : avant 5/10, après ~7/10. v287 : papillons. v288 : boîtes aux lettres. v289 : brume moins bleue. (Bourg + Route 1 d'abord).

## Bugs connus / pas testé
- Fluidité sur un vrai téléphone : jamais testée (pas d'appareil).
- Les bandes voisines n'ont pas de PNJ (normal) ni de transparence des bâtiments.

## Prochaine action exacte
Étape 5 (suite) : Bourg plus détaillé : herbe : plus de variété de teinte (grandes taches dans `groundCanvas`/`softPaths`). Puis étendre aux autres villes/routes (Ville Frisette, Lagune, Route 2). Captures avec `/tmp/blend2.py` (CZ=1.3, TOD=12 et 18).

- 31/12 10h : v290 publiée (barrières de jardin). Reste : variété de teinte de l'herbe, puis Frisette / Lagune / Route 2.

## Demandes du 31/12 midi (PRIORITAIRES, à faire dans cet ordre, cocher)
- [x] Entrée de grotte des Terres : porte creusée DANS la paroi (tournée vers la carte), plus à 90° ; épaves dégagées devant
- [x] Contours des monstros 3D très légers partout (comme Spectrouille), pas de gros trait noir façon Borderlands
- [x] Passages entre cartes SANS latence (cartes voisines déjà construites / en cache, échange instantané, aucun saut de caméra)
- [x] Labo du Bourg = le plus grand bâtiment (on y reviendra dans l'histoire)
- [~] (sons faits v291, EFFETS encore à enrichir) Sons : TOUTES les attaques font un bruit, chocs différents ; effets d'attaques plus détaillés (niveau remakes récents)
- [x] Vipère (cheffe des Brouilleurs) : après le combat elle part et ne revient jamais ; sbires vaincus qui s'enfuient
- [x] Casquettes plus petites (persos 3D des combats + carte)
- [ ] Puis reprendre le brief de nuit : chibis légèrement modifiés + carte façon remakes (étape 4 détails persos, étape 5 graphismes, Frisette / Lagune / Route 2)

- 31/12 13h : v291 publiée (grotte, contours, passages en cache, labo, sons, Brouilleurs qui fuient, casquettes). PROCHAINE ACTION : effets des attaques plus riches (gfx.js attack0/typeFx/bigFx), puis brief de nuit étapes 4-5.
- v292 : traits d'impact + onde au sol sur tous les coups. À CONTINUER : effets par attaque (signatures, attaques fortes), puis brief de nuit étapes 4 (chibis) et 5 (Frisette / Lagune / Route 2).


# ✅ CHECKLIST COMPLÈTE MONSTRO (refaite le 31/12 à 14h — c'est CELLE-CI qui compte)
## Fait (en ligne)
- [x] Monde continu : vraie carte voisine au bord, décor / lumière / sol fondus entre cartes (v279-v281)
- [x] Montagnes et falaises en maillage continu, vrais rochers (v282-v283) ; relief doux du sol (v284)
- [x] Tête des chibis −12 % (v285) ; herbe sans points noirs, lumière chaude (v286) ; papillons, boîtes aux lettres, brume, barrières (v287-v290)
- [x] Entrée de grotte des Terres creusée dans la paroi (v291)
- [x] Contours des monstros très légers (v291)
- [x] Passages entre cartes : sol en cache + préparé à l'arrêt (v291) — reste un petit à-coup si on court sans s'arrêter
- [x] Labo du Bourg le plus grand (v291)
- [x] Toutes les attaques ont un son + chocs différents par type + bip des PV qui baissent / remontent + son du drain (v291)
- [x] Traits d'impact + onde sur tous les coups (v292)
- [x] Brouilleurs battus qui s'enfuient pour toujours ; casquettes plus petites (v291)
- [x] Visages différents pour chaque dresseur 3D (coiffure, sourcils, yeux, lèvres, rides, forme) ; Vipère en femme ; sbires en casquette grise (v293)
## À faire (dans cet ordre)
- [x] Visages vérifiés : champions (Don Ramón masqué), coiffures variées (v294) — à revoir si l’utilisateur en signale
- [ ] Effets d'attaques façon Écarlate/Violet, attaque par attaque (signatures et attaques fortes d'abord : charge, nuée de particules, caméra, lumière)
- [ ] Passages 0 latence même en courant : préparer aussi la géométrie de la carte voisine (pas seulement le sol)
- [ ] Brief de nuit étape 4 : chibis légèrement plus détaillés (mains, chaussures, vêtements) sans changer leur style
- [ ] Brief de nuit étape 5 : Bourg + Route 1 au niveau des remakes (chemins, clôtures, étangs, plateaux à lèvre d'herbe), puis Ville Frisette, Ville Lagune, Route 2
- [ ] Liste du 29/12 restante : tous les monstros au niveau des légendaires ; carte plus riche (maisons isolées, scènes) ; visages toujours visibles
- [ ] Perf : 60 i/s PC, 30 i/s téléphone moyen (à mesurer sur vrai appareil par l'utilisateur)


## RESTE À FAIRE (noté le 31/12/2026, 23 h 30)
1. Taupiraz 36 (kang.py `mole`) : refaire le casque de mineur (vraie coque + lampe frontale qui brille), puis relancer contam.py si besoin.
2. Attaques encore sans grande scène : morsures (Crocs, Mâchouille), éclats, sons, vagues de chaleur ; Surf : vague plus épaisse avec un vrai creux.
3. Monstros : passer les 93 de FACE et en attaque (pas seulement de dos) pour trouver d'autres défauts ; tableau avant/après.
4. Dresseurs refaits dans Blender (bonnet, pilote, kid3, Nieve, chapeaux, sac du héros, chacun unique) + planche avant/après.
5. Carte niveau remakes : reflets de l'eau, falaises et arbres stylisés.
6. Optimisation téléphones si besoin (mesurer à nouveau en ville).
7. Test complet de tous les passages entre cartes (outils/monstro-tests/passages.py).
