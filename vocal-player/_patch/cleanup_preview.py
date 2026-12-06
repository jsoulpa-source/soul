import subprocess, os, tempfile
REPO='/workspace/work/soul'
def sh(a, env=None):
    r=subprocess.run(a,cwd=REPO,capture_output=True,text=True,env=env)
    if r.returncode: raise SystemExit(r.stderr[:600])
    return r.stdout.strip()
base=sh(['git','ls-remote','origin','gh-pages']).split()[0]
idx=tempfile.mktemp(); env=dict(os.environ,GIT_INDEX_FILE=idx)
sh(['git','read-tree',base],env)
try:
    sh(['git','update-index','--force-remove','preview73/index.html'],env)
except SystemExit as e:
    print('already gone?', str(e)[:120])
t=sh(['git','write-tree'],env)
c=sh(['git','commit-tree',t,'-p',base,'-m','v7.3 확인용 임시 미리보기 폴더 정리'])
sh(['git','push','origin',c+':gh-pages'])
print('cleaned gh-pages ->', sh(['git','ls-remote','origin','gh-pages']).split()[0])
print('preview73 in tree?', 'preview73' in sh(['git','ls-tree','-r',t]))
