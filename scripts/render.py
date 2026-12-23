#!/usr/bin/env python3
"""Turn data.json (numbers) and content.json (words) into nine 1080 x 1920 PNG cards.

Needs Chrome, Edge or Chromium for the PNGs. Fonts come from Google Fonts.
"""
import argparse, html as H, json, math, os, random, shutil, subprocess, sys, tempfile
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('--data', default='wrapped/data.json')
ap.add_argument('--content', default='wrapped/content.json')
ap.add_argument('--out', default='wrapped')
ap.add_argument('--html-only', action='store_true')
ap.add_argument('--only', help='draw some cards only, e.g. 1,2')
A = ap.parse_args()
D = json.loads(Path(A.data).read_text(encoding='utf-8'))
T = json.loads(Path(A.content).read_text(encoding='utf-8'))
K, SH, YEAR = D['tokens'], D['shipping'], D['year']

errs = []
if not 4 <= len(T.get('stickers', [])) <= 8: errs.append('stickers: give 4 to 8 [word, count] pairs')
if len(T.get('roles', [])) != 5: errs.append('roles: give exactly 5 [title, proof] pairs')
known = {w: n for w, n in D['top_words'] + D['top_phrases']}
for w, n in T.get('stickers', []):
    if known.get(w) != n: errs.append(f'stickers: "{w}" x{n} does not match data.json ({known.get(w, "not there")})')
if errs: sys.exit('content.json needs fixing:\n- ' + '\n- '.join(errs))

V, Y, C, P, G = '#F0441E', '#FFC52B', '#1D3FD8', '#FFB0C4', '#0F7A4C'
INK, PAP = '#16130F', '#FBF8F1'
e = lambda s: H.escape(str(s))
def short(n):
    for lim, s in ((1e12, 'T'), (1e9, 'B'), (1e6, 'M'), (1e3, 'K')):
        if n >= lim * .9995: return f'{n / lim:.1f}'.rstrip('0').rstrip('.') + s if n / lim < 99.95 else f'{n / lim:.0f}{s}'
    return str(int(n))
def usd(n, cents=False): return f'${n:,.2f}' if cents or n < 10 else f'${n:,.0f}'
def pl(n, one, many=None): return f'{n:,} {one if n == 1 else many or one + "s"}'
NUM = 'Midnight One Two Three Four Five Six Seven Eight Nine Ten Eleven Noon'.split()
hour = lambda h: NUM[12] if h == 12 else NUM[h % 12]

# ---------- pieces
def barcode(w, h, seed):
    r = random.Random(seed); x = 0; o = ''
    while x < w - 8:
        b = r.choice([3, 3, 5, 8, 11]); o += f'<rect x="{x}" width="{b}" height="{h}" fill="{INK}"/>'; x += b + r.choice([3, 4, 6, 9])
    return f'<svg width="{w}" height="{h}" style="display:block">{o}</svg>'
def zig(w, h, top=False, t=26):
    n = round(w / t); s = w / n
    pts = [(i * s / 2, 0 if i % 2 else 16) for i in range(2 * n + 1)] if top else [(0, 0), (w, 0)]
    pts += [(w - i * s / 2, h - (0 if i % 2 else 16)) for i in range(2 * n + 1)]
    return 'clip-path:polygon(' + ','.join(f'{x:.1f}px {y:.1f}px' for x, y in pts) + ')'
def paper(x, y, w, h, inner, rot=0, top=False):
    return f'<div class="sh" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({rot}deg)"><div class="pp" style="{zig(w, h, top)}">{inner}</div></div>'
def big(x, y, size, text, color, width, lh=.9, right=False, extra=''):
    """Heavy condensed line. The page script shrinks it if it is wider than `width`."""
    side = f'right:{x}px;transform-origin:100% 0' if right else f'left:{x}px'
    return f'<div class="xc fit" data-w="{width}" style="position:absolute;{side};top:{y}px;font-size:{size}px;line-height:{lh};color:{color};{extra}">{text}</div>'
def txt(x, y, size, text, color, extra=''):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;font-size:{size}px;font-weight:600;line-height:1.25;color:{color};{extra}">{text}</div>'
def row(l, r, cls=''): return f'<div class="row {cls}"><span>{l}</span><span>{r}</span></div>'
def foot(y, color, *t): return f'<div class="ft" style="top:{y}px;color:{color}">' + ''.join(f'<span>{x}</span>' for x in t) + '</div>'
pages = []

# 1 cover
inner = f'''<div style="position:absolute;inset:0;background:linear-gradient(#0005,#0000 60px)"></div>
<div class="xc" style="position:absolute;left:52px;top:118px;font-size:244px;line-height:.98">Wrapped<br>with<br>Claude.</div>
<div style="position:absolute;left:60px;right:60px;top:900px;border-top:4px dashed {INK}"></div>
<div class="xc" style="position:absolute;left:56px;top:936px;font-size:150px;line-height:.9">{YEAR}</div>
<div style="position:absolute;right:60px;top:944px">{barcode(420, 118, 4)}</div>'''
slot = lambda h, r: f'<div style="position:absolute;left:60px;top:300px;width:960px;height:{h}px;border-radius:{r};background:{INK}"></div>'
pages.append((V, slot(64, '32px') + paper(110, 334, 860, 1140, inner) + slot(34, '32px 32px 0 0') +
    txt(110, 1590, 62, 'You kept the receipts.', PAP, 'font-weight:700;letter-spacing:-.02em'), PAP))

# 2 the bill
extra = T.get('other_tools', [])[:1]
if extra:
    lines = [('Claude Code', K['cost'], f'{pl(K["sessions"], "session")}, {short(K["total"])} tokens')] + [(x['name'], x['cost'], x.get('detail', '')) for x in extra]
else:
    ms = K['models']; lines = [(f'Claude {m["name"]}', m['cost'], f'{short(m["tokens"])} tokens') for m in ms[:2]]
    if len(ms) > 2:
        rest = ms[1:]; lines[1] = (' + '.join(m['name'] for m in rest), sum(m['cost'] for m in rest), f'{short(sum(m["tokens"] for m in rest))} tokens')
total = sum(l[1] for l in lines)
note = 'Estimated at API prices.<br>' + ('Your invoice may differ.' if T.get('paid_by') == 'api' else 'Not what you actually paid.')
inner = f'''<div class="m" style="position:absolute;left:60px;right:60px;top:64px;font-size:31px">
{row('<b>YOUR TAB</b>', f'<b>LAST {K["days"]} DAYS</b>')}<hr>
{''.join(row(e(n), usd(c, True)) + row(e(d), '', 's') for n, c, d in lines)}<hr>
{row('Asking nicely', '$0.00')}{row('Changing your mind', 'included')}<hr></div>
<div class="m" style="position:absolute;left:60px;top:620px;font-size:31px"><b>TOTAL</b></div>
{big(52, 655, 262, usd(total), INK, 750, 1)}
<div class="m" style="position:absolute;left:60px;top:925px;font-size:28px;line-height:1.4">{note}</div>
<div style="position:absolute;left:60px;top:1040px">{barcode(740, 84, 9)}</div>'''
pages.append((Y, big(84, 225, 182, 'Check, please.', INK, 920) + paper(110, 450, 860, 1180, inner, -1.6, True), INK))

# 3 tokens: one stack a week, coin value picked so the tallest stack fits under the number
wk = K['weeks'][-13:]
unit = next(m * 10 ** p for p in range(2, 13) for m in (1, 2.5, 5) if max(wk + [1]) / (m * 10 ** p) <= 34)
pitch = min(102, 912 / len(wk)); sc = min(1, pitch / 102); o = ''
for i, v in enumerate(wk):
    n = max(1, round(v / unit)) if v else 0; x = 6 + i * pitch
    for k in range(n):
        dx = random.Random(i * 100 + k).uniform(-4, 4) * sc; y = 880 - k * 17.5
        if k == 0: o += f'<ellipse cx="{x + 44 * sc:.1f}" cy="{y + 22}" rx="{56 * sc:.1f}" ry="{17 * sc:.1f}" fill="#0b1c78" opacity=".55"/>'
        o += f'<g transform="translate({x + dx:.1f},{y:.1f}) scale({sc:.3f},1)"><path d="M0 0v14a44 13 0 0 0 88 0V0z" fill="#D8930F"/><path d="M12 9v13M26 12v13M44 13v13M62 12v13M76 9v13" stroke="#A96A05" stroke-width="3"/><ellipse cx="44" cy="0" rx="44" ry="13" fill="{Y}"/><ellipse cx="44" cy="0" rx="32" ry="8.5" fill="none" stroke="#D8930F" stroke-width="3"/></g>'
def spell(n):
    for lim, s in ((1e12, 'trillion'), (1e9, 'billion'), (1e6, 'million'), (1e3, 'thousand')):
        if n >= lim * .9995: return f'{n / lim:.1f}'.rstrip('0').rstrip('.') + ' ' + s if n / lim < 99.95 else f'{n / lim:.0f} {s}'
    return str(int(n))
pages.append((C, big(84, 230, 128, 'Tokens of<br>appreciation.', PAP, 920) + big(84, 535, 330, short(K['total']), Y, 912, .8, True) +
    f'''<div style="position:absolute;right:88px;top:815px;width:620px;text-align:right;font-size:38px;font-weight:600;line-height:1.25;color:{PAP}">tokens in {K["days"]} days.<br>{spell(K["best_day"])} of them in one day.</div>
<svg width="920" height="930" style="position:absolute;left:80px;top:690px;overflow:visible">{o}</svg>
<div style="position:absolute;left:84px;right:84px;top:1622px;border-top:4px solid {PAP}"></div>''' + foot(1650, PAP, f'One coin = {spell(unit)} tokens', 'One stack = one week'), PAP))

# 4 cache
pct = math.floor(K['cache_share'] * 100 + .5); pct = min(pct, 99) if K['cache_share'] < 1 else pct
g = ''.join(f'<i style="background:{V if i < pct else "transparent"};box-shadow:inset 0 0 0 4px {V}"></i>' for i in range(100))
hole = f'-webkit-mask:radial-gradient(circle 34px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 34px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat'
pages.append((P, big(84, 230, 212, 'Cache back.', INK, 920) + f'''
<div class="sh" style="left:60px;top:500px;width:960px;height:560px;transform:rotate(-2deg)"><div style="position:absolute;inset:0;background:{V};{hole};color:{PAP}">
<div style="position:absolute;inset:26px 56px;border:5px dashed {PAP}"></div>
<div style="position:absolute;left:0;right:0;top:78px;text-align:center;font-size:44px;font-weight:700">You saved, at API prices</div>
<div style="position:absolute;left:0;right:0;top:156px;display:flex;justify-content:center"><div class="xc fit" data-w="780" style="font-size:244px;line-height:1">{usd(K['cache_saved'])}</div></div>
<div style="position:absolute;left:0;right:0;top:436px;text-align:center;font-size:38px;font-weight:600">because Claude already had it in memory</div></div></div>
<div class="gr" style="position:absolute;left:84px;top:1160px;width:460px;display:grid;grid-template-columns:repeat(10,1fr);gap:8px">{g}</div>
<div style="position:absolute;left:600px;top:1140px;color:{INK}"><div class="xc" style="font-size:250px;line-height:.95">{pct}%</div><div style="font-size:38px;font-weight:600;line-height:1.25;margin-top:14px;width:400px">of your tokens were things it had already read.</div></div>''', INK))

# 5 loyalty card: a stamp per day of the streak, or per active day when the streak is short
row_days = D['streak'] >= 5
n = D['streak'] if row_days else D['active_days']
per = 1 if n <= 90 else 7
cnt = -(-n // per); cols = 7 if cnt <= 42 else 10
rows = -(-cnt // cols); size = 96 if cols == 7 else 68; gap = 14
st = ''
for i in range(cnt):
    r = random.Random(i); st += f'<i style="width:{size}px;height:{size}px;font-size:{size * .48:.0f}px;transform:rotate({r.uniform(-25, 25):.0f}deg) translate({r.uniform(-4, 4):.0f}px,{r.uniform(-4, 4):.0f}px);opacity:{r.uniform(.82, 1):.2f}">OK</i>'
label = f'{pl(n, "day")} in a row' if row_days else f'{pl(n, "day")} on the job'
side = 'One stamp = one week' if per == 7 else 'Free coffee: still pending'
ch = max(172 + rows * (size + gap) + 118, 420)
pages.append((G, big(84, 225, 330, f'{D["messages"]:,}', PAP, 912, .84) + txt(90, 566, 46, 'messages. All typed by you.', PAP) + f'''
<div class="sh" style="left:70px;top:{690 + (950 - min(ch, 950)) // 4}px;width:940px;height:{ch}px;transform:rotate(1.6deg)"><div style="position:absolute;inset:0;background:{PAP};border-radius:34px;color:{INK}">
<div class="xc" style="position:absolute;left:50px;top:38px;font-size:104px;line-height:1">Regular customer</div>
<div class="st" style="position:absolute;left:50px;right:50px;top:172px;grid-template-columns:repeat({cols},1fr);gap:{gap}px">{st}</div>
<div style="position:absolute;left:50px;right:50px;bottom:40px;display:flex;justify-content:space-between;font-size:34px;font-weight:700"><span>{label}</span><span>{side}</span></div></div></div>''', PAP))

# 6 time card
h0, h1 = D['window']; top = max(D['hours']) or 1; rw = ''
title = 'All day. All night.' if h0 == h1 else f'{hour(h0)} to {hour(h1).lower()}.'
for k in range(24):
    h = (h0 + k) % 24; v = D['hours'][h]
    rw += f'<div class="hr"><span>{h % 12 or 12} {"AM" if h < 12 else "PM"}</span><b style="width:{max(v / top * 560, 3):.0f}px;background:{INK if 7 <= h < 19 else V}"></b><em>{v:,}</em></div>'
pages.append((V, big(84, 225, 196, title, PAP, 912, .92) + f'''
<div class="sh" style="left:110px;top:470px;width:860px;height:1200px;transform:rotate(-1.2deg)"><div style="position:absolute;inset:0;background:#F6E7BF;clip-path:polygon(50px 0,100% 0,100% 100%,0 100%,0 50px);color:{INK}">
<div style="position:absolute;left:370px;top:26px;width:120px;height:26px;border-radius:13px;background:#C93312"></div>
<div style="position:absolute;left:60px;right:60px;top:78px;display:flex;justify-content:space-between;font-size:36px;font-weight:700"><span>Time card</span><span>Messages sent, by hour</span></div>
<div class="m" style="position:absolute;left:60px;right:60px;top:142px;border-top:4px solid {INK};padding-top:12px">{rw}</div></div></div>''' +
    foot(1716, PAP, 'Black: day shift', 'Red: night shift, 7 PM on'), PAP))

# 7 shipping label
days = [v for _, v in sorted(SH['days'].items())][-61:]
tot = sum(math.sqrt(v) + .8 for v in days) or 1; u = (800 - len(days) * 5) / tot; x = 0; bc = ''
for v in days:
    w = (math.sqrt(v) + .8) * u; bc += f'<rect x="{x:.1f}" width="{w:.1f}" height="230" fill="{INK}"/>'; x += w + 5
if SH['source'] == 'github':
    head = 'Commit-ted.'; p = SH['private'] / SH['total']
    what = 'GitHub contributions.' + (' Most of them private.' if .5 < p < 1 else ' All of them private.' if p == 1 else '')
elif SH['source'] == 'git': head = 'Commit-ted.'; what = f'commits, across {pl(SH["repos"], "repo")}.'
else: head = 'Handle with care.'; what = 'file edits, made for you.'
facts = [(SH['best_day'], 'in one day') if SH['source'] != 'claude' else (D['busiest_day'], 'messages in a day')]
facts += [(D['deploys'], 'deploys')] if D['deploys'] else []
facts += [(SH['pull_requests'], 'pull requests')] if SH.get('pull_requests') else []
for f in ((D['edits'], 'file edits') if SH['source'] != 'claude' else (D['active_days'], 'active days'), (D['commands'], 'commands run'), (D['sessions'], 'sessions')):
    if len(facts) < 3 and f[0]: facts.append(f)
one = {'deploys': 'deploy', 'pull requests': 'pull request', 'file edits': 'file edit', 'commands run': 'command run', 'sessions': 'session', 'active days': 'active day'}
g3 = ''.join(f'<p><b>{short(a) if a > 9999 else f"{a:,}"}</b>{one.get(b, b) if a == 1 else b}</p>' for a, b in facts[:3])
pages.append(('#C99A63', f'''<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0000 0 10px,#0000000a 10px 12px)"></div><div style="position:absolute;left:420px;width:240px;top:0;bottom:0;background:#E9CF9E88"></div>
<div class="sh" style="left:80px;top:250px;width:920px;height:1370px;transform:rotate(1.2deg)"><div style="position:absolute;inset:0;background:{PAP};color:{INK};border-radius:10px">
<div style="position:absolute;left:60px;top:44px;display:flex;gap:90px;font-size:32px;font-weight:600;line-height:1.3"><span>From<br><b style="font-size:46px">You</b></span><span>To<br><b style="font-size:46px">Production</b></span></div>
<div style="position:absolute;left:0;right:0;top:190px;border-top:8px solid {INK}"></div>{big(52, 218, 182, head, INK, 810, 1.1)}
<div style="position:absolute;left:0;right:0;top:462px;border-top:8px solid {INK}"></div>{big(52, 466, 310, f"{SH['total']:,}", INK, 810, 1)}
{txt(60, 826, 40, what, INK)}
<svg width="800" height="230" style="position:absolute;left:60px;top:902px">{bc}</svg>
{txt(60, 1140, 28, 'One bar = one day. Wider = busier.', INK)}
<div class="g3" style="position:absolute;left:0;right:0;top:1200px;border-top:8px solid {INK};display:grid;grid-template-columns:repeat(3,1fr)">{g3}</div></div></div>''', INK))

# 8 stickers, biggest word first
SLOT = [(60, 470, 470, -6, V, PAP, '50%', 240, 370), (545, 500, 440, 5, Y, INK, '40px', 196, 300), (70, 860, 330, 7, C, PAP, '40px', 160, 220), (440, 840, 520, -4, PAP, INK, '120px', 132, 230),
        (90, 1120, 300, -8, G, PAP, '50%', 112, 250), (420, 1095, 350, 4, INK, PAP, '20px', 108, 200), (560, 1310, 410, -5, V, PAP, '100px', 96, 190), (120, 1410, 340, 6, Y, INK, '20px', 96, 170)]
o = ''
for (w, n), (x, y, wd, r, bg, fg, rad, fs, ht) in zip(sorted(T['stickers'], key=lambda s: -s[1]), SLOT):
    o += f'<div class="sh" style="left:{x}px;top:{y}px;width:{wd}px;height:{ht}px;transform:rotate({r}deg)"><div style="position:absolute;inset:0;background:{bg};color:{fg};border:12px solid #fff;border-radius:{rad};display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="xc fit" data-w="{wd * (.72 if rad == "50%" else .8):.0f}" style="font-size:{fs}px;line-height:.92;white-space:nowrap">{e(w)}</span><span style="font-size:{34 if fs > 120 else 28}px;font-weight:700;margin-top:8px">×{n:,}</span></div></div>'
lang = f', in {e(T["language"])}' if T.get('language') else ''
pages.append((P, big(84, 225, 190, 'Sticky words.', INK, 920) + o + foot(1690, INK, 'What you typed the most' + lang), INK))

# 9 roles
o = ''
for i, ((t, s), (bg, fg)) in enumerate(zip(T['roles'], [(V, PAP), (Y, INK), (P, INK), (G, PAP), (PAP, INK)])):
    o += f'<div class="sh" style="left:{[70, 96, 64, 100, 76][i]}px;top:{505 + i * 186}px;width:920px;height:215px;transform:rotate({[-1.5, 1.2, -1, 1.4, -.8][i]}deg)"><div style="position:absolute;inset:0;background:{bg};color:{fg};border-radius:22px">{big(44, 16, 98, e(t), fg, 832, 1)}<div class="fit" data-w="828" style="position:absolute;left:48px;top:130px;font-size:32px;font-weight:600;white-space:nowrap">{e(s)}</div></div></div>'
src = 'Real data from Claude Code' + (f', {e(extra[0]["name"])}' if extra else '') + (' and GitHub' if SH['source'] == 'github' else ' and git' if SH['source'] == 'git' else '')
pages.append((C, big(84, 225, 184, 'In the cards.', PAP, 920) + txt(90, 412, 40, 'Roles that fit how you work.', PAP) + o +
    f'<div class="xc" style="position:absolute;left:84px;top:1496px;font-size:150px;line-height:.92;color:{PAP}">Ok.<br>Let’s ship {YEAR + 1}.</div>' + foot(1790, PAP, src), PAP))

# ---------- page
css = f'''*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1920px;overflow:hidden;font-family:Archivo,sans-serif}}
.f{{visibility:hidden;position:absolute;inset:0;overflow:hidden}}.f.on{{visibility:visible}}
.xc{{font-family:Archivo,"Arial Narrow",sans-serif;font-weight:900;font-stretch:62%;letter-spacing:-.02em;word-spacing:.09em;white-space:nowrap}}
.m{{font-family:"JetBrains Mono",monospace}}.tag{{position:absolute;left:88px;top:104px;font-size:36px;font-weight:800;letter-spacing:-.01em}}
.sh{{position:absolute;filter:drop-shadow(0 3px 3px #0003) drop-shadow(0 22px 26px #0004)}}
.pp{{position:absolute;inset:0;background:{PAP};color:{INK};background-image:linear-gradient(100deg,#0000 0 30%,#0000000d 48%,#0000 52%,#00000008 80%,#0000)}}
.row{{display:flex;justify-content:space-between;line-height:1.55}}.row.s{{font-size:25px;opacity:.7;margin-bottom:12px}}hr{{border:0;border-top:4px dashed {INK};margin:22px 0}}
.ft{{position:absolute;left:88px;right:88px;display:flex;justify-content:space-between;font-size:32px;font-weight:600}}.gr i{{aspect-ratio:1;border-radius:6px}}
.st{{display:grid}}.st i{{font-style:normal;margin:auto;border-radius:50%;background:{V};color:{PAP};font-weight:900;font-stretch:62%;display:flex;align-items:center;justify-content:center}}
.hr{{display:flex;align-items:center;height:41px;font-size:25px;font-weight:600}}.hr span{{width:104px}}.hr b{{height:29px;display:block}}.hr em{{font-style:normal;margin-left:12px;opacity:.75;font-size:22px}}
.g3 p{{padding:14px 0 0 60px;font-size:32px;font-weight:600;white-space:nowrap}}.g3 b{{display:block;font-size:84px;line-height:1;font-weight:900;font-stretch:62%}}'''
js = '''document.querySelectorAll(".f")[(+location.hash.slice(1)||1)-1].classList.add("on");
const fit=()=>document.querySelectorAll(".fit").forEach(x=>{x.style.width="max-content";const w=x.offsetWidth,m=+x.dataset.w;
if(w>m){const s=parseFloat(getComputedStyle(x).fontSize),h=x.offsetHeight,abs=getComputedStyle(x).position==="absolute";x.style.fontSize=s*m/w+"px";
if(abs)x.style.top=parseFloat(x.style.top)+(h-x.offsetHeight)*.6+"px"}});
window.fitted=document.fonts.ready.then(fit)'''
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{YEAR} Wrapped with Claude</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=JetBrains+Mono:wght@400..800&display=block"><style>{css}</style></head><body>'''
page += ''.join(f'<section class="f" style="background:{bg}">{b}<div class="tag" style="color:{tc}">{YEAR} Wrapped</div></section>' for bg, b, tc in pages) + f'<script>{js}</script></body></html>'
out = Path(A.out).resolve(); out.mkdir(parents=True, exist_ok=True)
(out / 'cards.html').write_text(page, encoding='utf-8')
if A.html_only: print(out / 'cards.html', '- open it with #1 to #9 at the end of the address'); sys.exit()

# ---------- PNGs
def browser():
    for n in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'chrome', 'msedge'):
        if shutil.which(n): return shutil.which(n)
    c = ['/Applications/%s.app/Contents/MacOS/%s' % (n, n) for n in ('Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser')]
    for base in ('PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'):
        if os.environ.get(base): c += [os.path.join(os.environ[base], *p) for p in (('Google', 'Chrome', 'Application', 'chrome.exe'), ('Microsoft', 'Edge', 'Application', 'msedge.exe'))]
    return next((p for p in c if os.path.exists(p)), None)
B = browser()
if not B: sys.exit(f'No Chrome, Edge or Chromium found. The cards are in {out / "cards.html"}: open it with #1 to #9 and take screenshots.')
prof = tempfile.mkdtemp(prefix='wrapped-')
def shot(url, png, w, h):
    png.unlink(missing_ok=True)
    subprocess.run([B, '--headless=new', '--user-data-dir=' + prof, '--no-first-run', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', f'--window-size={w},{h}',
        '--force-device-scale-factor=1', '--virtual-time-budget=8000', f'--screenshot={png}', url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=90)
    if not png.exists(): sys.exit(f'Could not save {png}')
try:
    todo = [int(x) for x in A.only.split(',')] if A.only else range(1, len(pages) + 1)
    for i in todo: shot((out / 'cards.html').as_uri() + f'#{i}', out / f'card-{i}.png', 1080, 1920)
    if A.only: print('Saved', ', '.join(f'card-{i}.png' for i in todo), 'in', out); sys.exit()
    sheet = out / 'overview.html'
    sheet.write_text('<style>body{margin:20px;background:#888;display:grid;grid-template-columns:repeat(5,360px);gap:20px}img{width:360px;display:block}</style>' + ''.join(f'<img src="card-{i}.png">' for i in range(1, len(pages) + 1)), encoding='utf-8')
    shot(sheet.as_uri(), out / 'overview.png', 1920, 1340); sheet.unlink()
finally: shutil.rmtree(prof, ignore_errors=True)
print(f'{len(pages)} cards in {out}')
