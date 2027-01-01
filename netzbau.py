"""Baut die Web-App: eine einzige Seite (index.html), dazu sw.js, Manifest und Symbole."""
import base64,hashlib,json,os,re,shutil
def netz(h,r,ziel,symbole,dazu=''):
    """h: fertige Seite, r: liest eine Quelldatei, ziel: Ordner der Webseite, symbole: Ordner mit den App-Symbolen"""
    V=r('version.txt').strip();NEU=r('neu.txt').strip()
    kopf=f"""<title>GPX-Finish</title>
<meta name="version" content="{V}">
<meta name="stand" content="%%STAND%%">
<meta http-equiv="Content-Security-Policy" content="%%REGELN%%">
<meta name="description" content="Checkpoints in GPX-Routen setzen und an COROS senden">
<meta name="robots" content="noindex">
<meta name="format-detection" content="telephone=no">
<meta name="theme-color" content="#ff7a00">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="GPX-Finish">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="logo/app-180.png">
<link rel="icon" type="image/png" sizes="192x192" href="logo/app-192.png">"""
    web=r('web.js').strip().replace('%%VERSION%%',V).replace('%%BOTE%%',r('bote.txt').strip()).replace('%%KONTAKT%%',json.dumps(json.loads(r('kontakt.json')),ensure_ascii=False).replace('<','\\u003c'));assert '</script' not in web.lower()
    for a,b in(('<title>GPX-Finish</title>',kopf),('<body>','<body>\n<script>window.__huelle=1;window.__web=1</script>'),('</body>','<script>\n// jsQR, Copyright Cosmo Wolfe, Apache-2.0\n'+r('qr.min.js').strip()+'\n</script>\n<script>\n'+web+'\n</script>\n</body>')):
        assert h.count(a)==1,(a,h.count(a));h=h.replace(a,b)
    # Nur die eigenen Skripte dürfen laufen: Jedes steht mit seiner Prüfsumme in den Regeln der Seite
    summen=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()+"'" for s in re.findall(r'<script>(.*?)</script>',h,re.S))
    h=h.replace('%%REGELN%%',f"default-src 'none'; script-src {summen}{' '+dazu if dazu else ''}; style-src 'unsafe-inline'; img-src 'self' data: blob: %%BILDER%%; font-src data:; connect-src 'self' https:; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'")
    # Bilder dürfen nur von Mapterhorn und den Landesämtern kommen, die in kachel.js stehen
    h=h.replace('%%BILDER%%',' '.join(sorted({'https://tiles.mapterhorn.com','https://tiles.versatiles.org',*re.findall(r"\['(https://[^/']+)/",r('kachel.js'))})))
    # Kennung des Inhalts: Damit kommt auch eine geänderte Fassung mit gleicher Nummer an
    stand=hashlib.sha256((h+r('sw.js')+NEU).encode()).hexdigest()[:12];h=h.replace('%%STAND%%',stand)
    assert '%%' not in h
    os.makedirs(ziel+'/logo',exist_ok=True);schreib=lambda f,t:open(os.path.join(ziel,f),'w',encoding='utf-8').write(t)
    schreib('index.html',h);schreib('manifest.webmanifest',r('manifest.webmanifest'))
    bilder=['logo/'+f for f in sorted(os.listdir(symbole)) if f.startswith('app-')]
    for f in bilder:
        if os.path.abspath(symbole)!=os.path.abspath(ziel+'/logo'):shutil.copy(os.path.join(symbole,os.path.basename(f)),os.path.join(ziel,f))
    schreib('sw.js',r('sw.js').replace('%%VERSION%%',V).replace('%%STAND%%',stand).replace('%%NEU%%',json.dumps(NEU,ensure_ascii=False)).replace('%%TEILE%%',json.dumps(['manifest.webmanifest']+bilder)))
    schreib('.nojekyll','');print('Web-App',len(h.encode())//1024,'KB, Version',V)
