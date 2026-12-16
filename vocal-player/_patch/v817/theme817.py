#!/usr/bin/env python3
"""v8.17 테마 생성기 — 연호 스튜디오 라이트 CSS를 VIP(미드나잇 인디고 + 골드) 테마 쌍으로 변환.

원본 규칙은 그대로 두고 `html[data-theme="vip"]:not(#vh817)` 로 시작하는 쌍둥이 규칙만 만든다.
배경/테두리는 어둡게, 글자는 밝게, 액센트(보라·분홍)는 살짝 밝게 매핑한다.
"""
import re, colorsys, sys

HEX = re.compile(r'#([0-9a-fA-F]{3,8})\b')

def parse_hex(h):
    h = h.lstrip('#')
    try:
        if len(h) == 3:
            r, g, b = (int(c*2, 16) for c in h); a = 1.0
        elif len(h) == 4:
            r, g, b = (int(c*2, 16) for c in h[:3]); a = int(h[3]*2, 16)/255
        elif len(h) == 6:
            r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16); a = 1.0
        elif len(h) == 8:
            r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16); a = int(h[6:8], 16)/255
        else:
            return None
    except ValueError:
        return None
    return (r, g, b, a)

def to_hex(rgb):
    r, g, b = (max(0, min(255, round(v))) for v in rgb[:3])
    return '#%02x%02x%02x' % (r, g, b)

def clamp(v, lo, hi):
    return max(lo, min(hi, v))

def map_color(rgba, ctx):
    r, g, b, a = rgba
    h, l, s = colorsys.rgb_to_hls(r/255, g/255, b/255)
    if ctx == 'bg':
        if a < 0.30:
            return None
        if l >= 0.60:
            nl = clamp(0.075 + 0.075 * (1 - l), 0.06, 0.12)
            if s < 0.08:                      # 순백·회색은 VIP 인디고로
                h, ns = 0.72, 0.34
            else:
                ns = clamp(s * (0.42 if l > 0.85 else 0.5), 0, 0.55)
            nr, ng, nb = colorsys.hls_to_rgb(h, nl, ns)
            return (nr*255, ng*255, nb*255, a)
        if l >= 0.38:
            nl = 0.13 + 0.14 * (0.60 - l) / 0.22
            ns = clamp(s * 0.55, 0, 0.5)
            nr, ng, nb = colorsys.hls_to_rgb(h, nl, ns)
            return (nr*255, ng*255, nb*255, a)
        return None
    if ctx == 'fg':
        if a < 0.25:
            return None
        if l <= 0.62:
            nl = clamp(1 - 0.68 * l, 0.62, 1.0)
            ns = clamp(s * 1.02, 0, 1)
            nr, ng, nb = colorsys.hls_to_rgb(h, nl, ns)
            return (nr*255, ng*255, nb*255, a)
        return None
    if ctx == 'bd':
        if a < 0.25:
            return None
        if l >= 0.45:
            nl = 0.15 + 0.06 * (1 - l)
            ns = clamp(s * 0.45, 0, 0.45)
            nr, ng, nb = colorsys.hls_to_rgb(h, nl, ns)
            return (nr*255, ng*255, nb*255, a)
        return None
    return None

BG_PROPS = {'background', 'background-color', 'background-image'}
FG_PROPS = {'color', '-webkit-text-fill-color', 'fill', 'caret-color', 'text-decoration-color'}
BD_PROPS = {'border', 'border-color', 'border-top', 'border-bottom', 'border-left', 'border-right',
            'border-top-color', 'border-bottom-color', 'border-left-color', 'border-right-color',
            'outline', 'outline-color', 'border-block', 'border-inline', 'column-rule', 'column-rule-color'}

def map_value(value, ctx):
    changed = False
    def rep_hex(m):
        nonlocal changed
        c = parse_hex(m.group(0))
        if not c:
            return m.group(0)
        n = map_color(c, ctx)
        if not n:
            return m.group(0)
        changed = True
        return to_hex(n) if n[3] >= 0.999 else 'rgba(%d,%d,%d,%.3f)' % (round(n[0]), round(n[1]), round(n[2]), n[3])
    out = HEX.sub(rep_hex, value)
    def rep_rgba(m):
        nonlocal changed
        nums = [x.strip() for x in m.group(1).split(',')]
        try:
            r, g, b = int(float(nums[0])), int(float(nums[1])), int(float(nums[2]))
            a = float(nums[3]) if len(nums) > 3 else 1.0
        except Exception:
            return m.group(0)
        n = map_color((r, g, b, a), ctx)
        if not n:
            return m.group(0)
        changed = True
        return 'rgba(%d,%d,%d,%.3f)' % (round(n[0]), round(n[1]), round(n[2]), n[3])
    out = re.sub(r'rgba?\(([^()]*)\)', rep_rgba, out)
    return out, changed

def split_decls(block):
    out, buf, depth, quote = [], '', 0, None
    for ch in block:
        if quote:
            buf += ch
            if ch == quote:
                quote = None
            continue
        if ch in '"\'':
            quote = ch; buf += ch; continue
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ';' and depth == 0:
            out.append(buf); buf = ''
        else:
            buf += ch
    if buf.strip():
        out.append(buf)
    return out

def transform_decls(block):
    changed = False
    res = []
    clip_text = 'background-clip:text' in block.replace(' ', '')
    for d in split_decls(block):
        if ':' not in d:
            continue
        prop, val = d.split(':', 1)
        p = prop.strip().lower()
        v = val.strip()
        if not v or p.startswith('--'):
            continue
        if p in BG_PROPS:
            ctx = 'bg'
            if clip_text:
                ctx = 'fg'
        elif p in FG_PROPS:
            ctx = 'fg'
        elif p in BD_PROPS:
            ctx = 'bd'
        elif p in ('box-shadow', 'text-shadow'):
            ctx = 'bd'
        else:
            continue
        nv, ch = map_value(v, ctx)
        if ch:
            changed = True
            res.append(f'{prop.strip()}:{nv}')
    return ';'.join(x.strip() for x in res if x.strip()), changed

PREFIX = 'html[data-theme="vip"]:not(#vh817)'

def prefix_selector(sel):
    out = []
    for p in (x.strip() for x in sel.split(',')):
        if not p:
            continue
        if p.startswith(':root'):
            out.append(PREFIX + p[5:])
        elif p.startswith('html'):
            out.append(p.replace('html', PREFIX, 1))
        else:
            out.append(PREFIX + ' ' + p)
    return ','.join(out)

def parse_css(css):
    """returns list of (selector, body, at_context) at 0 or 1 level of @media/@supports nesting"""
    rules = []
    i, n = 0, len(css)
    while i < n:
        if css.startswith('/*', i):
            j = css.find('*/', i + 2)
            i = (j + 2) if j >= 0 else n
            continue
        ch = css[i]
        if ch in ' \t\r\n;}':
            i += 1
            continue
        if ch == '@':
            j = i
            depth, quote = 0, None
            while j < n:
                c = css[j]
                if quote:
                    if c == quote: quote = None
                elif c in '"\'':
                    quote = c
                elif c == '(':
                    depth += 1
                elif c == ')':
                    depth -= 1
                elif depth == 0 and c in '{;':
                    break
                j += 1
            head = css[i:j].strip()
            if j >= n:
                break
            if css[j] == ';':
                i = j + 1
                continue
            # find matching close
            k, depth2, quote = j + 1, 1, None
            while k < n:
                c = css[k]
                if quote:
                    if c == quote: quote = None
                elif c in '"\'':
                    quote = c
                elif c == '{':
                    depth2 += 1
                elif c == '}':
                    depth2 -= 1
                    if depth2 == 0:
                        break
                k += 1
            inner = css[j+1:k]
            i = k + 1
            if re.match(r'@(media|supports|layer|container)', head):
                for s, b, at in parse_css(inner):
                    rules.append((s, b, (head + ' ' + at).strip()))
            continue
        # selector
        j = i
        depth, quote = 0, None
        while j < n:
            c = css[j]
            if quote:
                if c == quote: quote = None
            elif c in '"\'':
                quote = c
            elif c == '(':
                depth += 1
            elif c == ')':
                depth -= 1
            elif depth == 0 and c == '{':
                break
            j += 1
        if j >= n:
            break
        sel = css[i:j].strip()
        k, depth2, quote = j + 1, 1, None
        while k < n:
            c = css[k]
            if quote:
                if c == quote: quote = None
            elif c in '"\'':
                quote = c
            elif c == '{':
                depth2 += 1
            elif c == '}':
                depth2 -= 1
                if depth2 == 0:
                    break
            k += 1
        body = css[j+1:k]
        i = k + 1
        if sel and body:
            rules.append((sel, body, ''))
    return rules

def build(css, header):
    rules = parse_css(css)
    out, changed_rules = [], 0
    for sel, body, at in rules:
        if 'data-theme' in sel or '!' in sel and False:
            continue
        nb, ch = transform_decls(body)
        if not ch:
            continue
        changed_rules += 1
        rule = f'{prefix_selector(sel)}{{{nb}}}'
        if at:
            rule = f'{at}{{{rule}}}'
        out.append(rule)
    print(f'  rules={len(rules)} changed={changed_rules}', file=sys.stderr)
    return header + '\n' + '\n'.join(out)

if __name__ == '__main__':
    src = open(sys.argv[1], encoding='utf-8').read()
    blocks = re.findall(r'<style[^>]*>(.*?)</style>', src, re.S)
    css = '\n'.join(blocks)
    header = open(sys.argv[2], encoding='utf-8').read() if len(sys.argv) > 2 else ''
    footer = open(sys.argv[4], encoding='utf-8').read() if len(sys.argv) > 4 else ''
    res = build(css, header)
    if footer:
        res += '\n' + footer
    open(sys.argv[3], 'w', encoding='utf-8').write(res)
    print('wrote', sys.argv[3], len(res), 'braces', res.count('{'), res.count('}'), file=sys.stderr)
