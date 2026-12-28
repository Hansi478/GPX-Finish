import base64,hashlib,json,os
HIER=os.path.dirname(os.path.abspath(__file__));Q=os.path.join(HIER,'quelle')+'/'
r=lambda f:open(Q+f,encoding='utf-8').read()
b=base64.b64encode(open(Q+'schrift/sofia-sans-latin-wght-normal.woff2','rb').read()).decode()
mvt='// pbf und vector-tile, Copyright Mapbox, BSD-3-Clause\n'+r('mvt.min.js').strip()
h=r('app.html')
for k,v in(('%%SCHRIFT%%',b),('%%CSS%%',r('app.css').strip()),('%%MVT%%',mvt),('%%KERN%%',r('kern.js').strip()),('%%WEGE%%',r('wege.js').strip()),('%%ZEITEN%%',r('zeiten.js').strip()),('%%FAHRZEIT%%',r('fahrzeit.js').strip()),('%%KACHEL%%',r('kachel.js').strip()),('%%APP%%',r('app.js').strip())):
    assert h.count(k)==1,k; assert '</script' not in v.lower(),k; h=h.replace(k,v)
print('Seite',len(h.encode())//1024,'KB')

kopf="""// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// always-run-in-app: true; icon-color: orange;
// icon-glyph: bicycle; share-sheet-inputs: file-url;

"""
V=r('version.txt').strip()
code=kopf+r('huelle.js').replace('%%VERSION%%',V).replace('%%SHA%%',r('sha.js')).replace('%%HTML%%',json.dumps(h,ensure_ascii=False).replace('\u2028','\\u2028').replace('\u2029','\\u2029'))
open(os.path.join(HIER,'GPX-Finish.scriptable'),'w',encoding='utf-8').write(json.dumps({"always_run_in_app":True,"icon":{"color":"orange","glyph":"bicycle"},"name":"GPX-Finish","script":code,"share_sheet_inputs":["file-url"]},ensure_ascii=False,indent=2))
print('App',len(code.encode())//1024,'KB')

# Danach fragt die App bei jedem Start. Erst hochladen, wenn es den Stand v<Version> auf GitHub gibt
h=base64.urlsafe_b64encode(hashlib.sha256(code.encode()).digest()).decode().rstrip('=')
open(os.path.join(HIER,'version.json'),'w',encoding='utf-8').write(json.dumps({'version':V,'neu':r('neu.txt').strip(),'sha256':h},ensure_ascii=False,indent=2)+'\n')
print('Version',V)
