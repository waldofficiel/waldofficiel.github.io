# REPRISE — Refonte du monde Monstro (travail de nuit en autonomie, 31/12/2026)

Branche de travail : `refonte-monde`. Sauvegarde avant refonte : branche `sauvegarde-v279` (= main au moment du départ, v279).
Revenir à la version d'avant : `git checkout main && git reset --hard sauvegarde-v279 && git push -f github main` (seulement si main est cassé).
Les tags ne passent pas par le proxy (403) : on utilise des branches de sauvegarde.

## ⚠ PRIORITÉ N°1 (demande du 31/12 15h18)
- [ ] DRESSEURS ADVERSES EN 3D (sbires, champions, Conseil, Roi, rival, dresseurs des routes) : les refaire DANS BLENDER (bpy dans /opt/bpyenv), chacun UNIQUE (silhouette, tenue, coiffure, accessoires, visage), pour le gros plan du début, le lancer de ball et quand ils restent derrière leur monstro. Remplacer le corps Quaternius commun recoloré.
- [x] Launcher : plus de « mise à jour de Wald Royal » quand ce sont des fichiers communs qui changent (fait 15h20, commit 98cd7b3).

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
