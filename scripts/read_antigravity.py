"""Count Antigravity sessions and tokens. Experimental.

Its conversation databases are not documented and can change with any update, so
this reads them without writing, and returns None when nothing makes sense.
"""
import os, sqlite3
from pathlib import Path

def fields(b):
    """Read one protobuf message: (field number, value) pairs. Numbers and bytes only."""
    i, out = 0, []
    def varint():
        nonlocal i
        n = s = 0
        while True:
            c = b[i]; i += 1; n |= (c & 127) << s; s += 7
            if c < 128: return n
    while i < len(b):
        tag = varint(); kind = tag & 7
        if kind == 0: out.append((tag >> 3, varint())); continue
        size = varint() if kind == 2 else {1: 8, 5: 4}[kind]
        if i + size > len(b): raise ValueError('cut short')
        out.append((tag >> 3, b[i:i + size])); i += size
    return out

def dig(b, *path):
    for k in path: b = next((v for f, v in fields(b) if f == k), None) if isinstance(b, bytes) else None
    return b

def count(local, start, end):
    """local(ms) gives a local datetime. Counts replies between two dates, each one once."""
    root = Path.home() / '.gemini'; seen = set(); by = {}; ses = set()
    for f in sorted(root.glob('antigravity*/conversations/*.db')):
        if f.parts[-3] not in ('antigravity', 'antigravity-cli', 'antigravity-ide'): continue     # not the backups
        try:
            c = sqlite3.connect(f.as_uri() + '?mode=ro&immutable=1', uri=True)
            try: steps, gens = list(c.execute('select step_type, metadata from steps order by idx')), list(c.execute('select idx, data from gen_metadata order by idx'))
            finally: c.close()
        except (sqlite3.Error, OSError): continue
        def when(meta):
            try: s = dig(meta or b'', 1, 1)
            except (ValueError, IndexError, KeyError): return None
            return s if isinstance(s, int) and 1.6e9 < s < 2.5e9 else None
        times = [when(m) for _, m in steps]; replies = [t for (k, _), t in zip(steps, times) if k == 15]
        first = next((t for t in times if t), None) or os.path.getmtime(f)
        for n, (i, data) in enumerate(gens):
            try: reply = dig(data, 1); usage = dig(reply, 4); u = dict(fields(usage)); key = u.get(11) or (str(f), i); model = dig(reply, 19)
            except (ValueError, IndexError, KeyError, TypeError): continue
            if key in seen: continue
            seen.add(key); d = local(1000 * ((replies[n] if n < len(replies) else None) or first))
            v = [u.get(k, 0) for k in (2, 5, 3, 4)]                      # input, cached, output, cache write
            if not d or not start <= d.date() <= end or not all(isinstance(x, int) for x in v): continue
            a = by.setdefault(model.decode('utf-8', 'replace') if isinstance(model, bytes) else 'unknown', [0, 0, 0, 0]); ses.add(f)
            for k in range(4): a[k] += v[k]
    return (len(ses), by) if ses else None
