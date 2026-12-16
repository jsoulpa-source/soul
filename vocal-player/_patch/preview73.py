import subprocess, os, tempfile, sys
REPO='/workspace/work/soul'
def sh(a, env=None):
    r=subprocess.run(a,cwd=REPO,capture_output=True,text=True,env=env)
    if r.returncode: raise SystemExit(r.stderr[:400])
    return r.stdout.strip()
v=sys.argv[1]
p=os.path.join(REPO,'preview73/index.html')
s=open(p,encoding='utf-8').read()
import re
s=re.sub(r'vocal-player/\?v=[0-9a-z]+','vocal-player/?v='+v,s)
open(p,'w',encoding='utf-8').write(s)
b=sh(['git','hash-object','-w','preview73/index.html'])
base=sh(['git','ls-remote','origin','gh-pages']).split()[0]
idx=tempfile.mktemp(); env=dict(os.environ,GIT_INDEX_FILE=idx)
sh(['git','read-tree',base],env)
sh(['git','update-index','--add','--cacheinfo','100644,%s,preview73/index.html'%b],env)
t=sh(['git','write-tree'],env)
c=sh(['git','commit-tree',t,'-p',base,'-m','v7.3 확인용 임시 프레임 — '+v])
sh(['git','push','origin',c+':gh-pages'])
print('frame updated', v)
