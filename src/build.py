#!/usr/bin/env python3
"""Builds ../Consequences.html + ../data/*.js from src/. Run: python3 src/build.py
data/ is rebuilt only when assets/game/ is present (new or changed models)."""
import base64, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
src, game, data = root / 'src', root / 'assets' / 'game', root / 'data'
read = lambda p: (src / p).read_text(encoding='utf-8')
if game.is_dir():
    data.mkdir(exist_ok=True)
    b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
    for p in game.glob('*.glb'):
        (data / (p.stem + '.js')).write_text('GLB["%s"]="%s";\n' % (p.stem, b64(p)))
    for p in game.glob('*.jpg'):
        u = '"data:image/jpeg;base64,%s"' % b64(p)
        (data / ('img_' + p.stem + '.js')).write_text(('MAPIMG.src=%s;\n' % u) if p.stem == 'map' else 'GROUND["%s"]=%s;\n' % (p.stem, u))
libs = ''.join('<script>%s</script>\n' % read('lib/' + n) for n in ('three.js', 'gltfloader.js', 'skeletonutils.js', 'characters.js', 'rig.js'))
tags = '<script>const GLB={},GROUND={},MAPIMG=new Image();</script>\n' + ''.join('<script src="data/%s"></script>\n' % p.name for p in sorted(data.glob('*.js')))
parts = {'CSS': read('prologue.css'), 'PROLOGUE_DOM': read('prologue.html'), 'LIBS': libs, 'DATA': tags,
         'COMMON': read('common.js'), 'PROLOGUE': read('prologue.js'), 'MISSION1': read('mission1.js') + read('wanted.js') + read('mission2.js') + read('game.js')}
html = re.sub(r'\{\{(\w+)\}\}', lambda m: parts[m.group(1)], read('shell.html'))
(root / 'Consequences.html').write_text(html, encoding='utf-8')
import sys
if len(sys.argv) > 1:    # python3 src/build.py 2  ->  Consequences2.html, one self-contained file
    one = re.sub(r'<script src="(data/[^"]+)"></script>', lambda m: '<script>%s</script>' % (root / m[1]).read_text(), html)
    (root / ('Consequences%s.html' % sys.argv[1])).write_text(one, encoding='utf-8')
print('built Consequences.html', round(len(html) / 1e6, 1), 'MB')
