import io, sys
p = '/workspace/work/soul/vocal-player/index.html'
lines = io.open(p, encoding='utf-8').read().split('\n')
a, b = [int(x) for x in sys.argv[1].split(',')]
for i in range(a - 1, min(b, len(lines))):
    L = lines[i]
    if len(L) > 400:
        L = L[:200] + ' ...[%d chars]' % len(L)
    print(i + 1, L)
