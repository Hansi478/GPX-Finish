import base64,os
from dunkel import dunkel
HIER=os.path.dirname(os.path.abspath(__file__));Q=os.path.join(HIER,'quelle')+'/'
r=lambda f:open(Q+f,encoding='utf-8').read()
b=base64.b64encode(open(Q+'schrift/sofia-sans-latin-wght-normal.woff2','rb').read()).decode()
mvt='// pbf und vector-tile, Copyright Mapbox, BSD-3-Clause\n'+r('mvt.min.js').strip()
h=r('app.html')
for k,v in(('%%SCHRIFT%%',b),('%%CSS%%',r('app.css').strip()+'\n'+dunkel(r('app.css'),r('dunkel.css').strip())),('%%MVT%%',mvt),('%%KERN%%',r('kern.js').strip()),('%%WEGE%%',r('wege.js').strip()),('%%ZEITEN%%',r('zeiten.js').strip()),('%%FAHRZEIT%%',r('fahrzeit.js').strip()),('%%KACHEL%%',r('kachel.js').strip()),('%%APP%%',r('app.js').strip())):
    assert h.count(k)==1,k; assert '</script' not in v.lower(),k; h=h.replace(k,v)
print('Seite',len(h.encode())//1024,'KB')

V=r('version.txt').strip()

# Web-App für GitHub Pages: index.html, sw.js und Manifest im Hauptordner
from netzbau import netz
netz(h,r,HIER,os.path.join(HIER,'logo'))
print('Version',V)
