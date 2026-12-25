#!/usr/bin/env python3
"""Count a year of Claude Code from the logs on this machine.

Reads  ~/.claude (or $CLAUDE_CONFIG_DIR), local git repos, and GitHub through
`gh` when it is signed in. Codex and Antigravity are counted too when their logs
are on this machine. Writes data.json with totals only: no message text,
no project names, no file paths. Python 3.8+, standard library only.
"""
import argparse, collections, datetime as dt, json, os, re, subprocess, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOKEN_DAYS = 90
ap = argparse.ArgumentParser()
ap.add_argument('--year', type=int, default=None, help='default: this year (last year during January)')
ap.add_argument('--out', default='wrapped/data.json')
ap.add_argument('--no-github', action='store_true')
A = ap.parse_args()
today = dt.date.today()
YEAR = A.year or (today.year - 1 if today.month == 1 else today.year)
START, END = dt.date(YEAR, 1, 1), min(today, dt.date(YEAR, 12, 31))
TSTART = max(START, END - dt.timedelta(days=TOKEN_DAYS - 1))
ROOT = Path(os.environ.get('CLAUDE_CONFIG_DIR') or Path.home() / '.claude')
PR = json.loads((HERE / 'prices.json').read_text(encoding='utf-8'))

# ---------- helpers
def local(ts):
    try:
        if isinstance(ts, (int, float)): return dt.datetime.fromtimestamp(ts / 1000)
        return dt.datetime.strptime(ts[:19] + '+0000', '%Y-%m-%dT%H:%M:%S%z').astimezone().replace(tzinfo=None)
    except Exception: return None

def price(model, prompt_tokens):
    hit = [k for k in PR['models'] if model.startswith(k)]
    if not hit: return None
    k = max(hit, key=len)
    return PR['long'][k] if prompt_tokens > 100000 and k in PR['long'] else PR['models'][k]

# context that Claude Code and its host apps wrap around a message, e.g. <system-reminder>...</system-reminder>
BLOCKS = re.compile(r'<([a-z]+(?:[-_][a-z0-9]+)+)\b[^>]*?(?:/>|>.*?</\1>)', re.S)
SKIP = ('This session is being continued from', '[Request interrupted', 'Caveat: The messages below', 'Tool loaded.')
def typed(text):
    """The part of a user entry that a person typed, or ''."""
    t = BLOCKS.sub(' ', text or '')
    t = re.sub(r'\[(Image|Pasted text)[^\]]*\]', ' ', t).strip()
    return '' if not t or t.startswith(SKIP) or t.startswith('<') else t

def has_paste(text):
    return '<pasted_content' in text or '[Image' in text or '[Pasted text' in text

def words(t):
    t = re.sub(r'```.*?```|`[^`]*`|https?://\S+|\S*[/\\@_=]\S*', ' | ', t, flags=re.S)
    t = unicodedata.normalize('NFC', t).lower()
    return [x for x in re.findall(r"[^\W\d_]+(?:['’][^\W\d_]+)*|[|.,!?;:\n]", t)]

STOP = set("""the a an and or but to of in on at for with from by as is are was were be been it its this that these those i you he she we they me my your our their
do does did not no can could will would should have has had if then than so there here what which who when where how why all any some just also into out up down over
one two more most only same very too about after before now new use using add get let see
và là của có cho các những một này đó thì mà với ở trong ra vào lên xuống được bị đã đang sẽ không ko anh em chị mình tôi bạn nó cái con cũng như để từ theo khi nếu
hay hoặc nhưng nên phải làm gì nào sao đi rồi lại còn chỉ rất quá hơn về tới đến ai đâu vậy thôi luôn nữa hết bên trên dưới sau trước giờ""".split())

# ---------- Claude Code transcripts
seen, seen_req = set(), {}
hours, days, W1, W2 = [0] * 24, collections.Counter(), collections.Counter(), collections.Counter()
n_msg = n_words = subagents = deploys = edits = commands = 0
sessions, log_sessions, tool_ids, deploy_ids, cwds = set(), set(), set(), set(), collections.Counter()
first = None
DEPLOY = re.compile(r'(?:^|[;&|]\s*|npx\s+|bunx\s+|pnpm\s+(?:dlx\s+)?|yarn\s+)(?:'
    r'vercel(?:\s+deploy)?\s[^;&|]*--prod|wrangler\s+(?:pages\s+)?deploy|netlify\s+deploy|fly(?:ctl)?\s+deploy|firebase\s+deploy|'
    r'railway\s+up|gcloud\s+(?:run|app)\s+deploy|eas\s+submit|npm\s+publish|cdk\s+deploy|serverless\s+deploy|(?:npm|pnpm|yarn|bun)\s+run\s+deploy)', re.M)

def count_message(text, when):
    global n_msg, n_words, first
    n_msg += 1; hours[when.hour] += 1; days[when.date()] += 1
    first = min(first or when.date(), when.date())
    toks = words(text); prev = None
    for w in toks:
        if not w[0].isalpha(): prev = None; continue
        n_words += 1; W1[w] += 1
        if prev and not (prev in STOP and w in STOP): W2[prev + ' ' + w] += 1
        prev = w

files = sorted((ROOT / 'projects').glob('**/*.jsonl')) if (ROOT / 'projects').is_dir() else []
for f in files:
    try: fh = open(f, encoding='utf-8', errors='ignore')
    except OSError: continue
    with fh:
        for line in fh:
            if '"user"' not in line and '"assistant"' not in line: continue
            try: o = json.loads(line)
            except ValueError: continue
            if not isinstance(o, dict): continue
            kind, m = o.get('type'), o.get('message')
            if kind not in ('user', 'assistant') or not isinstance(m, dict): continue
            when = local(o.get('timestamp'))
            if not when: continue
            sid = o.get('sessionId')
            log_sessions.add(sid)
            if not START <= when.date() <= END: continue
            c = m.get('content')
            if kind == 'user':
                if o.get('uuid') in seen: continue          # resumed sessions copy old lines
                seen.add(o.get('uuid'))
                for b in c if isinstance(c, list) else []:
                    if isinstance(b, dict) and b.get('type') == 'tool_result' and b.get('tool_use_id') in deploy_ids:
                        deploy_ids.discard(b['tool_use_id']); deploys += not b.get('is_error')
                if o.get('isMeta') or o.get('isSidechain') or o.get('isCompactSummary'): continue
                if o.get('turnOrigin') not in (None, 'human') or o.get('promptSource') == 'system': continue
                image = False
                if isinstance(c, list):
                    if any(isinstance(b, dict) and b.get('type') == 'tool_result' for b in c): continue
                    image = any(isinstance(b, dict) and b.get('type') == 'image' for b in c)
                    c = '\n'.join(b.get('text') or '' for b in c if isinstance(b, dict) and b.get('type') == 'text')
                c = c if isinstance(c, str) else ''
                t = typed(c)
                if not t and not image and not has_paste(c): continue   # an image or a paste alone is still a message
                count_message(t, when); sessions.add(sid)
                if o.get('cwd'): cwds[o['cwd']] += 1
            else:
                for b in c if isinstance(c, list) else []:
                    if not isinstance(b, dict) or b.get('type') != 'tool_use' or b.get('id') in tool_ids: continue
                    tool_ids.add(b.get('id')); name = b.get('name'); inp = b.get('input') or {}
                    if name in ('Agent', 'Task'): subagents += 1
                    elif name in ('Edit', 'Write', 'MultiEdit', 'NotebookEdit'): edits += 1
                    elif name == 'Bash':
                        commands += 1
                        cmd = str(inp.get('command', ''))
                        if DEPLOY.search(cmd) and '--dry-run' not in cmd: deploy_ids.add(b.get('id'))
                u = m.get('usage')
                if not isinstance(u, dict) or when.date() < TSTART: continue
                cc = u.get('cache_creation') or {}
                w_all = u.get('cache_creation_input_tokens') or 0
                w1h = min(cc.get('ephemeral_1h_input_tokens') or 0, w_all)
                v = (u.get('input_tokens') or 0, u.get('output_tokens') or 0, u.get('cache_read_input_tokens') or 0, w_all - w1h, w1h)
                key = (m.get('id'), o.get('requestId'))
                # one reply is logged once per block: keep the fullest count
                if key not in seen_req or sum(v) > sum(seen_req[key][2]):
                    seen_req[key] = (when.date(), m.get('model') or '', v, u.get('speed') == 'fast', sid)

# prompts from sessions whose transcript has already been cleaned up
hist = ROOT / 'history.jsonl'
from_history = 0
if hist.is_file():
    for line in open(hist, encoding='utf-8', errors='ignore'):
        try: o = json.loads(line)
        except ValueError: continue
        when = local(o.get('timestamp'))
        if not when or not START <= when.date() <= END or o.get('sessionId') in log_sessions: continue
        t = typed(o.get('display') or '')
        if not t or t.startswith('/'): continue
        count_message(t, when); from_history += 1
        if o.get('sessionId'): sessions.add(o['sessionId'])

if not n_msg:
    sys.exit(f'No Claude Code messages from {YEAR} found in {ROOT}. Nothing to wrap.')

# ---------- tokens and cost
tot = [0] * 5; cost = saved = 0.0; byday = collections.Counter(); fam = {}; unpriced = collections.Counter(); tok_sessions = set()
for d, model, v, fast, sid in seen_req.values():
    s = sum(v)
    if not s or model.startswith('<'): continue
    p = price(model, v[0] + v[2] + v[3] + v[4])
    if not p: unpriced[model] += s; continue
    k = 2 if fast else 1
    c = k * sum(a * b for a, b in zip(v, p)) / 1e6
    cost += c; saved += k * v[2] * (p[0] - p[2]) / 1e6; byday[d] += s; tok_sessions.add(sid)
    for i in range(5): tot[i] += v[i]
    name = re.match(r'claude-(?:\d[\d-]*)?([a-z]+)', model); name = name.group(1).title() if name else model
    a = fam.setdefault(name, [0, 0.0]); a[0] += s; a[1] += c
tokens = sum(tot)
tok_first = min(byday) if byday else TSTART
span = (END - tok_first).days + 1
n_weeks = max(1, -(-span // 7))
weeks = [0] * n_weeks
for d, s in byday.items(): weeks[n_weeks - 1 - (END - d).days // 7] += s

# ---------- other AIs on this machine: the same days as Claude's tokens, kept apart from Claude's numbers
def codex():
    root = Path(os.environ.get('CODEX_HOME') or Path.home() / '.codex'); done = set(); by = {}; ses = set()
    logs = [f for d in ('sessions', 'archived_sessions') if (root / d).is_dir() for f in (root / d).glob('**/*.jsonl')]
    for f in sorted(logs, key=lambda f: f.name):
        try: fh = open(f, encoding='utf-8', errors='ignore')
        except OSError: continue
        with fh:
            model = 'unknown'
            for line in fh:
                if '"turn_context"' not in line and '"token_count"' not in line: continue
                try: o = json.loads(line)
                except ValueError: continue
                p = o.get('payload') if isinstance(o, dict) else None
                if not isinstance(p, dict): continue
                if o.get('type') == 'turn_context': model = str(p.get('model') or model); continue
                info = p.get('info')
                if p.get('type') != 'token_count' or not isinstance(info, dict): continue
                a, u = info.get('total_token_usage'), info.get('last_token_usage')
                if not isinstance(a, dict) or not isinstance(u, dict): continue
                key = (a.get('total_tokens'), a.get('input_tokens'), a.get('output_tokens'), u.get('total_tokens'))
                if key in done: continue          # a forked session starts with a copy of the old one
                done.add(key); when = local(o.get('timestamp'))
                if not when or not tok_first <= when.date() <= END: continue
                v = by.setdefault(model, [0, 0, 0]); ses.add(f.name); hit = u.get('cached_input_tokens') or 0
                for i, n in enumerate(((u.get('input_tokens') or 0) - hit, hit, u.get('output_tokens') or 0)): v[i] += n
    return (len(ses), by) if ses else None
def tool(name, got):
    if not got: return None
    ses, by = got; rates = PR.get('others', {}); ms = []
    for m, v in sorted(by.items(), key=lambda x: -sum(x[1])):
        r = rates.get(max((k for k in rates if m.startswith(k)), key=len, default='')) 
        if r and sum(v[3:]) and len(r) < 4: r = None          # cache writes need the fourth rate
        ms.append(dict(name=m, tokens=sum(v), input=v[0], cached=v[1], output=v[2], cost=round(sum(a * b for a, b in zip(v, r)) / 1e6, 2) if r else None))
    return dict(name=name, sessions=ses, tokens=sum(m['tokens'] for m in ms), cost=None if any(m['cost'] is None for m in ms) else round(sum(m['cost'] for m in ms), 2), models=ms)
def antigravity():
    import read_antigravity
    return read_antigravity.count(local, tok_first, END)
others = []
for name, read in (('Codex', codex), ('Antigravity', antigravity)):
    try: others.append(tool(name, read()))
    except Exception as x: print(f'{name}: could not be read ({type(x).__name__}), left out.')     # never in the way of the Claude count
others = [x for x in others if x]

# ---------- rhythm
def longest(ds):
    best = run = 0; prev = None
    for d in sorted(ds):
        run = run + 1 if prev and (d - prev).days == 1 else 1
        best = max(best, run); prev = d
    return best
def window(h, share=.97):
    """Shortest stretch of the day that holds 97% of the messages: (start, end)."""
    need = share * sum(h)
    for size in range(1, 25):
        best = max(range(24), key=lambda s: sum(h[(s + i) % 24] for i in range(size)))
        if sum(h[(best + i) % 24] for i in range(size)) >= need: return best, (best + size) % 24
bd, bn = max(days.items(), key=lambda x: x[1])

# ---------- shipping: GitHub first, then local git, then what Claude did
def run(cmd, cwd=None):
    try:
        r = subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=60)
        return r.stdout.decode('utf-8', 'ignore') if r.returncode == 0 else ''
    except Exception: return ''
# commits on this machine: when they were made, and which ones an AI co-signed
AI = re.compile(r'\b(claude|codex|chatgpt|gemini|antigravity|copilot|cursor|amp|aider|devin|windsurf|opencode)\b', re.I)
BOT = re.compile(r'^no-?reply@|\[bot\]|^copilot@|^(?:\d+\+)?copilot@users\.noreply|@(?:cursor|ampcode|aider|windsurf|opencode)\.\w+$', re.I)
def signer(who):
    """The AI behind a co-author line, or ''. People can be called Claude or Devin, so the address has to be a tool's."""
    name, _, mail = who.partition('<'); hit = AI.search(name)
    return hit.group(1).title() if hit and BOT.search(mail.strip(' >')) else ''
repos = {}
for cwd in cwds:
    if os.path.isdir(cwd):
        r = run(['git', 'rev-parse', '--path-format=absolute', '--git-common-dir'], cwd).strip()
        if r: repos.setdefault(r, cwd)
shas = {}; used = set(); nights = collections.Counter(); signed = set(); signers = collections.Counter()
for r, cwd in repos.items():
    me = run(['git', 'config', 'user.email'], cwd).strip()
    if not me: continue
    for l in run(['git', 'log', '--all', '--no-merges', '--fixed-strings', '--author=' + me, '--since=%s 00:00' % START, '--until=%s 23:59' % END, '--date=format:%Y-%m-%d %H', '--format=%x1e%H %ad %(trailers:key=Co-authored-by,valueonly,unfold,separator=%x7C)'], cwd).split('\x1e'):
        h, d, hh, who = (l.strip() + '   ').split(' ', 3)
        if not hh.isdigit() or h in shas: continue
        shas[h] = d; used.add(r)
        if int(hh) < 7: nights[d] += 1
        names = {signer(x) for x in who.split('|')} - {''}
        if names: signed.add(h)
        for x in names: signers[x] += 1
ship = None
if not A.no_github:
    q = ('{viewer{contributionsCollection(from:"%sT00:00:00Z",to:"%sT23:59:59Z"){restrictedContributionsCount totalCommitContributions totalPullRequestContributions '
         'contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}') % (START, END)
    try:
        c = json.loads(run(['gh', 'api', 'graphql', '-f', 'query=' + q]) or '{}')['data']['viewer']['contributionsCollection']
        cal = c['contributionCalendar']
        dd = {x['date']: x['contributionCount'] for w in cal['weeks'] for x in w['contributionDays'] if str(START) <= x['date'] <= str(END)}
        if cal['totalContributions']:
            # the contributions API hides private pull requests, search does not
            n = run(['gh', 'api', '-X', 'GET', 'search/issues', '-f', 'q=type:pr author:@me created:%s..%s' % (START, END), '--jq', '.total_count']).strip()
            ship = dict(source='github', total=cal['totalContributions'], private=c['restrictedContributionsCount'],
                        pull_requests=int(n) if n.isdigit() else c['totalPullRequestContributions'], days=dd)
    except (KeyError, TypeError, ValueError): pass
if not ship:
    if shas:
        ship = dict(source='git', total=len(shas), repos=len(used), days=dict(collections.Counter(shas.values())))
if not ship:
    ship = dict(source='claude', total=edits, days={str(k): v for k, v in days.items()})
ship['best_day'] = max(ship['days'].values(), default=0)

# ---------- words people repeat
cand = [(w, n) for w, n in W1.items() if n >= 3 and len(w) > 1 and w not in STOP]
pairs = [(w, n) for w, n in W2.items() if n >= 5 and n >= .5 * min(W1[x] for x in w.split())]
cand.sort(key=lambda x: -x[1]); pairs.sort(key=lambda x: -x[1])

s, e = window(hours)
data = dict(year=YEAR, first_day=str(first), last_day=str(END), messages=n_msg, messages_from_history=from_history,
    words_typed=n_words, sessions=len(sessions), active_days=len(days), streak=longest(days), busiest_day=bn,
    hours=hours, window=[s, e], projects=len({c for c in cwds}), subagents=subagents, deploys=deploys, edits=edits, commands=commands,
    tokens=dict(days=min(span, TOKEN_DAYS), total=tokens, input=tot[0], output=tot[1], cache_read=tot[2], cache_write=tot[3] + tot[4],
        sessions=len(tok_sessions), best_day=max(byday.values(), default=0), weeks=weeks, cost=round(cost, 2), cache_saved=round(saved, 2),
        cache_share=round(tot[2] / tokens, 4) if tokens else 0,
        models=[dict(name=k, tokens=a[0], cost=round(a[1], 2)) for k, a in sorted(fam.items(), key=lambda x: -x[1][1])], unpriced=dict(unpriced)),
    shipping=ship, others=others, commits=dict(total=len(shas), after_midnight=sum(nights.values()), nights=dict(sorted(nights.items())), signed=len(signed), signers=dict(signers.most_common())), top_words=[[w, n] for w, n in cand[:150]], top_phrases=[[w, n] for w, n in pairs[:50]])
out = Path(A.out); out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{out}: {n_msg:,} messages, {len(days)} active days, {tokens:,} tokens in {data["tokens"]["days"]} days, {ship["total"]:,} from {ship["source"]}')
if unpriced: print('No price for:', ', '.join(unpriced), '- left out of the bill. Add them to scripts/prices.json and run again.')
for x in others: print(f'{x["name"]}: {x["sessions"]:,} sessions, {x["tokens"]:,} tokens' + ('' if x['cost'] is not None else '. No price for: ' + ', '.join(m['name'] for m in x['models'] if m['cost'] is None) + ' - see "others" in scripts/prices.json'))
if (first - START).days > 31: print(f'Logs start on {first}. Claude Code deletes old transcripts (cleanupPeriodDays), so earlier work may be missing.')
