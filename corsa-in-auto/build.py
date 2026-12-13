# Joins the source pieces in src/ into one playable file: corsa-in-auto/index.html
# Run from anywhere:  python3 corsa-in-auto/build.py
import os, subprocess
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
parts = ['g_head.js', 'logic.js', 'career.js', 'g_base.js', 'g_world.js', 'g_vis.js', 'g_fx.js', 'g_game.js']
main = '\n'.join(open(os.path.join(src, p), encoding='utf-8').read() for p in parts)
tpl = open(os.path.join(src, 'template.html'), encoding='utf-8').read()
assert '/*@@MAIN@@*/' in tpl
out = tpl.replace('/*@@MAIN@@*/', main)
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8').write(out)
print(len(out), 'bytes -> index.html')
# optional syntax check, if Node.js is installed
try:
    chk = os.path.join(here, '.check.mjs'); open(chk, 'w', encoding='utf-8').write(main)
    r = subprocess.run(['node', '--check', chk], capture_output=True, text=True); os.remove(chk)
    print('syntax OK' if r.returncode == 0 else r.stderr)
except FileNotFoundError:
    pass
