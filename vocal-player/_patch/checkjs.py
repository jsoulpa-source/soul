import io, re, sys, esprima

def blocks(path):
    s = io.open(path, encoding='utf-8').read()
    out = []
    for m in re.finditer(r'<script\b([^>]*)>(.*?)</script>', s, re.S):
        attrs, body = m.group(1), m.group(2)
        out.append((attrs.strip(), body, m.start()))
    return out

def check(path):
    res = []
    for i, (attrs, body, pos) in enumerate(blocks(path)):
        if 'src=' in attrs:
            res.append((i, attrs, 'ext', len(body)))
            continue
        try:
            esprima.parseScript(body, {'tolerant': False})
            res.append((i, attrs, 'ok', len(body)))
        except Exception as e:
            line = getattr(getattr(e, 'lineNumber', None), '__int__', lambda: 0)()
            res.append((i, attrs, 'FAIL %s: %s' % (type(e).__name__, str(e)[:160]), len(body)))
    return res

new = check(sys.argv[1])
print('NEW FILE:', sys.argv[1])
for r in new:
    print('  block %-2d %-28s %s (%d chars)' % (r[0], r[1][:28], r[2], r[3]))
old = check(sys.argv[2])
print('OLD FILE:', sys.argv[2])
for r in old:
    print('  block %-2d %-28s %s (%d chars)' % (r[0], r[1][:28], r[2], r[3]))
