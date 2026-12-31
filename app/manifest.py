# Écrit jeu/version.json : numéro de version (nombre de commits) + empreinte de chaque fichier du jeu.
# L'appli (téléphone et PC) le compare au sien à chaque lancement et ne télécharge que les fichiers qui ont changé.
import hashlib, json, os, subprocess, time
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'jeu')
SKIP = {'version.json', 'sw.js', 'perso.jpg', 'polo_drift.webp'}
try: v = int(subprocess.check_output(['git', 'rev-list', '--count', 'HEAD'], cwd=ROOT).strip())
except Exception: v = int(time.time())
files = {}
for d, _, fs in os.walk(ROOT):
    for f in fs:
        p = os.path.join(d, f); rel = os.path.relpath(p, ROOT).replace(os.sep, '/')
        if rel in SKIP: continue
        h = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:16]
        files[rel] = [h, os.path.getsize(p)]
# VERSION DE CHAQUE JEU = nombre de commits qui ont touché SES fichiers (un changement de Monstro ne change pas la version de Wald Royal)
COMMUN = ['qskins.js', 'three.min.js', 'GLTFLoader.js', 'SkeletonUtils.js', 'RGBELoader.js', 'net.js', 'real.js', 'polo3d.js', 'wgfire.js', 'fonts', 'models', 'hdr', 'icons', 'manifest.webmanifest', 'sw.js', 'version.json', 'img/th']
JEUX = {'mm': ['monstro.html', 'monstro', 'img/monstro*'], 'env': ['envol.html', 'envol'], 'w3': ['w3000.html', 'w3000'], 'sl': ['sauveles.html']}
def cnt(spec):
    try: return int(subprocess.check_output(['git', 'rev-list', '--count', 'HEAD', '--'] + spec, cwd=ROOT).strip())
    except Exception: return 0
g = {k: cnt([':(top,glob)jeu/' + x + ('' if '*' in x or '.' in x else '/**') for x in a]) for k, a in JEUX.items()}
autres = [':(top,glob,exclude)jeu/' + x + ('' if '*' in x or '.' in x else '/**') for x in [y for a in JEUX.values() for y in a] + COMMUN]
g['wr'] = cnt([':(top)jeu'] + autres)
json.dump({'v': v, 'g': g, 'files': dict(sorted(files.items()))}, open(os.path.join(ROOT, 'version.json'), 'w'), separators=(',', ':'))
print('version', v, g, len(files), 'fichiers')
