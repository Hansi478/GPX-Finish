"""Gibt die gebaute Fassung für die automatischen Updates frei.

Baut neu, speichert den Stand, trägt ihn mit Prüfsumme in version.json ein und lädt beides hoch.
"""
import base64,hashlib,json,os,subprocess,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
git=lambda *a:subprocess.run(['git',*a],check=True,capture_output=True,text=True).stdout.strip()
lies=lambda p:open(p,encoding='utf-8').read().strip()
v=lies('quelle/version.txt');nr=lambda t:[int(x) for x in t.split('.')]
if os.path.exists('version.json') and 'stand' in (alt:=json.loads(lies('version.json'))) and nr(v)<=nr(alt['version']):sys.exit(f"Version {v} ist schon freigegeben. Erhöhe quelle/version.txt.")
subprocess.run([sys.executable,'bau.py'],check=True)
git('add','-A')
if git('status','--porcelain'):git('commit','-m',f'Version {v}')
code=json.loads(open('GPX-Finish.scriptable',encoding='utf-8').read())['script']
h=base64.urlsafe_b64encode(hashlib.sha256(code.encode()).digest()).decode().rstrip('=')
open('version.json','w',encoding='utf-8').write(json.dumps({'version':v,'neu':lies('quelle/neu.txt'),'stand':git('rev-parse','HEAD'),'sha256':h},ensure_ascii=False,indent=2)+'\n')
git('add','version.json');git('commit','-m',f'Version {v} freigegeben');git('push','origin','HEAD:main')
print('Freigegeben:',v)
