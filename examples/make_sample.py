"""Writes invented numbers for trying out render.py. Nobody's real data, and not the picture in the README."""
import datetime as dt, json, random
from pathlib import Path
r = random.Random(3); here = Path(__file__).parent
hours = [38, 12, 4, 0, 0, 0, 2, 9, 61, 148, 176, 163, 92, 131, 170, 158, 149, 112, 58, 64, 97, 121, 104, 73]
days = {str(dt.date(2026, 10, 1) + dt.timedelta(i)): max(0, int(r.gauss(9, 8))) for i in range(80)}
weeks = [int(x * 1e6) for x in (38, 61, 24, 90, 142, 118, 77, 133, 205, 188, 96, 160, 171)]
t = sum(weeks)
data = dict(year=2026, first_day='2026-03-02', last_day='2026-12-19', messages=sum(hours), messages_from_history=0, words_typed=30210, sessions=214, active_days=96, streak=19, busiest_day=74,
    hours=hours, window=[8, 1], projects=11, subagents=87, deploys=34, edits=2210, commands=5120,
    tokens=dict(days=90, total=t, input=9_000_000, output=11_000_000, cache_read=int(t * .93), cache_write=80_000_000, sessions=122, best_day=61_000_000, weeks=weeks, cost=1012.40, cache_saved=5310.75, cache_share=.93,
        models=[dict(name='Opus', tokens=int(t * .7), cost=812.15), dict(name='Sonnet', tokens=int(t * .3), cost=200.25)], unpriced={}),
    shipping=dict(source='github', total=sum(days.values()), private=int(sum(days.values()) * .7), pull_requests=48, days=days, best_day=max(days.values())),
    commits=dict(total=812, after_midnight=0, nights={str(dt.date(2026, 10, 1) + dt.timedelta(i)): r.randint(1, 14) for i in range(0, 80, 2)}, signed=655, signers={'Claude': 655}),
    top_words=[['please', 212], ['fix', 187], ['actually', 96], ['tests', 88], ['ship', 41], ['wait', 37], ['button', 33]], top_phrases=[['try again', 64]])
data['commits']['after_midnight'] = sum(data['commits']['nights'].values())
content = dict(paid_by='subscription', language='', stickers=[['please', 212], ['fix', 187], ['actually', 96], ['tests', 88], ['try again', 64], ['ship', 41], ['wait', 37], ['button', 33]],
    roles=[['Frontend Engineer', '2,210 file edits · 34 deploys'], ['Release Manager', '34 deploys · 48 pull requests'], ['AI Agent Orchestrator', '87 subagents · 214 sessions'], ['QA Lead', '“tests” typed 88 times'], ['Night Shift Supervisor', '19 days in a row']])
more = dict(content, cards=['cover', 'lineup', 'bill', 'tokens', 'night', 'together', 'shipping', 'stock', 'wall', 'ratio', 'change', 'stickers', 'roles'],
    card_data=dict(lineup=dict(label='Sessions, last 90 days', tools=[['Claude Code', 122], ['Codex', 64], ['Antigravity', 21]]),
        stock=dict(label='things made this year', shelves=[['Landing pages', 9], ['Side projects', 5], ['Scripts', 14], ['Design systems', 1]]),
        wall=dict(label='videos rendered', count=64), ratio=dict(title='Tough crowd.', number='410', label='AI reviews of AI work', yes=6, band='6 in 10 sent back'),
        change=dict(title='Tidy desk.', label='shorter instructions file', before=['January', 4200], after=['December', 1300])))
(here / 'data.json').write_text(json.dumps(data, indent=1), encoding='utf-8'); (here / 'content-more.json').write_text(json.dumps(more, ensure_ascii=False, indent=1), encoding='utf-8'); (here / 'content.json').write_text(json.dumps(content, ensure_ascii=False, indent=1), encoding='utf-8')
