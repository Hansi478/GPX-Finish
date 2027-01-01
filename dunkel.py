# Leitet die dunkle Gestaltung aus app.css ab: Jede Regel mit Farben bekommt eine dunkle Entsprechung unter .dunkel
import re
FL='#2c2c2e';GR='#1c1c1e';TX='#f5f5f7';T2='#aeaeb2';LI='#38383a';RA='#636366';OR='#ff8a1f'
BG={'#fff':FL,'var(--k)':OR,'#1a1108':OR,'var(--o)':OR,'#ececea':'#3a3a3c','#f3f1ec':'#242426','#e9e5dc':FL,'#ece8dc':GR,'#f5f3e9':GR,'#ffe3c7':'#3d2b1a','#ffe9d3':'#3d2b1a','#fff6cc':'#3b341a','#dbe7ff':'#1d3152','#e3edfd':'#1d3152','#e6eefc':'#1b2940','#fbdcd8':'#4a221f','#8b857b':RA,'#8a857c':RA,'#6b665f':RA,'#4a453f':T2,'#dcd8d1':'#48484a','#cfc7ba':'#48484a','rgb(255 255 255/.35)':'rgb(255 255 255/.1)','rgb(255 255 255/.8)':'rgb(28 28 30/.72)','rgb(255 255 255/.88)':'rgb(28 28 30/.85)','rgb(26 17 8/.45)':'rgb(0 0 0/.6)','rgb(26 17 8/.55)':RA}
CO={'#000':TX,'#1a1108':TX,'var(--k)':TX,'#33382f':T2,'#45443f':'#d1d1d6','#4a453f':T2,'#5b554d':T2,'#5b564e':T2,'#6b6257':'#8e8e93','#6b655d':'#8e8e93','#77716a':'#8e8e93','#5c2b00':'#ffb770','#8a3a00':'#ffb770','#0a4fb8':'#8fbcff','#0b3fa8':'#8fbcff','#96170f':'#ff9d94'}
RD={'#b9b3a8':'#48484a','#8b857b':RA,'#a9a39a':'#48484a','var(--k)':RA,'#dcd8d1':LI,'#e4e0d9':LI,'#cfcabf':LI,'#e8bf97':'#5a4026','rgb(26 17 8/.25)':LI,'var(--o)':OR}
FI={'#1a1108':TX,'var(--k)':TX,'#a59c8f':'#8e8e93','#fff':'#3a3a3c','#1a7f37':'#34c759','#d95f00':OR}
MU=re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|var\(--[ok]\)')
def tausch(w,m):return MU.sub(lambda x:m.get(x[0],x[0]),w)
def teile(t):
    a='';n=0;L=[]
    for c in t:
        n+=c in '([';n-=c in ')]'
        if c==',' and not n:L.append(a);a=''
        else:a+=c
    return L+[a]
def sel(s):
    R=[]
    for x in teile(s):
        x=x.strip()
        if x in('html','body'):R.append('.dunkel' if x=='html' else '.dunkel body')
        elif x.startswith('html:not(.weit)'):R.append('html.dunkel'+x[4:])
        elif re.match(r'\.(weit|bereit)\b',x):R.append('.dunkel'+x)
        else:R.append('.dunkel '+x)
    return ','.join(R)
def regel(s,d):
    if s.strip().startswith((':root','*','@',':focus')):return''
    D=[x.split(':',1) for x in re.split(r';(?![^(]*\))',d) if ':' in x];O=[];akt=any(p.strip()=='background' and re.search(r'var\(--[ok]\)|#1a1108',w) and 'gradient' not in w for p,w in D)
    for p,w in D:
        p=p.strip()
        if p in('background','color') and w.strip() in('none','transparent','inherit'):O.append(f'{p}:{w}');continue
        if not MU.search(w):continue
        if p.startswith('background'):n=tausch(w,BG)
        elif p=='color':n=GR if akt and w.strip()=='#fff' else tausch(w,CO)
        elif p.startswith(('border','outline')):n=tausch(w,RD)
        elif p in('fill','stroke'):n=tausch(w,FI)
        elif p=='box-shadow':n=w.replace('#fff',FL) if 'inset' in w else w
        else:continue
        if p.startswith('border') and not p.endswith('color'):p=p+'-color';n=(MU.search(n) or[''])[0]
        O.append(f'{p}:{n}')
    if akt and not any(p.strip()=='color' for p,_ in D) and 'i::' not in s and '::' not in s:O.append(f'color:{GR}')
    return f'{sel(s)}{{{";".join(O)}}}' if O else''
def lauf(c):
    i=0;A=[]
    while i<len(c):
        j=c.find('{',i)
        if j<0:break
        k=j+1;n=1
        while n:n+=c[k]=='{';n-=c[k]=='}';k+=1
        s,b=c[i:j].strip(),c[j+1:k-1];i=k
        if s.startswith('@'):
            if s.startswith('@media'):
                x=lauf(b)
                if x:A.append(f'{s}{{{x}}}')
        else:A.append(regel(s,b))
    return''.join(A)
def dunkel(css,hand):return lauf(re.sub(r'/\*.*?\*/','',css,flags=re.S))+'\n'+hand
