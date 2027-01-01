"""Gibt die gebaute Fassung frei: baut neu, speichert den Stand und lädt ihn hoch. GitHub Pages veröffentlicht ihn.

Die App erkennt neue Fassungen an sw.js. version.json bleibt stehen: Sie führt alte Scriptable-Fassungen zur letzten 0.1.17.
"""
import os,re,subprocess,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
git=lambda *a:subprocess.run(['git',*a],check=True,capture_output=True,text=True).stdout.strip()
nr=lambda t:[int(x) for x in t.split('.')]
v=open('quelle/version.txt',encoding='utf-8').read().strip()
git('fetch','origin','main');alt=re.search(r'const V = "([\d.]+)"',git('show','origin/main:sw.js'))[1]
if nr(v)<=nr(alt) and '--gleiche-nummer' not in sys.argv:sys.exit(f"Version {v} ist schon freigegeben. Erhöhe quelle/version.txt oder nimm --gleiche-nummer.")
subprocess.run([sys.executable,'bau.py'],check=True)
git('add','-A')
if git('status','--porcelain'):git('commit','-m',f'Version {v} freigegeben')
git('push','origin','HEAD:main')
print('Freigegeben:',v)
