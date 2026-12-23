---
name: wrapped-with-claude
description: Make a "Wrapped with Claude" year-in-review from the user's own Claude Code history - nine colourful 1080x1920 story cards (receipt, coins, coupon, loyalty card, time card, shipping label, stickers, roles). Use when the user asks for a wrapped, wrapup, year in review or recap of their year with Claude, or runs /wrapped-with-claude.
---

# Wrapped with Claude

You make nine PNG cards from real numbers on this machine. The design, the headlines and the layout are fixed in `scripts/render.py`, so every person's set looks like the same series. You supply two things the scripts cannot: which words go on the stickers, and which five roles fit this person.

Talk to the user in their language. The cards stay in English; the stickers keep whatever language the user types in.

`SKILL_DIR` below is the folder this file is in. On Windows use `python` if `python3` is missing.

## 1. Count

```bash
python3 "SKILL_DIR/scripts/collect.py" --out wrapped/data.json
```

It takes up to a minute or so with a lot of history. Pass on anything it warns about:

- **No price for a model:** look up the rates on https://platform.claude.com/docs/en/about-claude/pricing, add them to `scripts/prices.json`, run it again. Never guess a price.
- **Logs start late:** Claude Code deletes old transcripts. Tell the user which date the numbers start from. The cards say "last N days" for tokens, so they stay true.
- **GitHub:** used only if `gh` is signed in. Without it the shipping card falls back to local git commits, then to file edits. If `gh` is missing, mention that signing in gives a fuller card, and carry on.

## 2. Write content.json

Read `wrapped/data.json`, then write `wrapped/content.json`:

```json
{
  "paid_by": "subscription",
  "language": "Vietnamese",
  "stickers": [["ok", 212], ["thay vì", 64]],
  "roles": [["Design Engineer", "1,240 contributions · 34 deploys"]],
  "other_tools": []
}
```

- **paid_by:** `subscription` (Pro, Max, Team) or `api`. It changes one line on the bill: subscribers did not pay the amount shown. Ask if you do not know.
- **language:** the language of the stickers. Use `""` when it is English.
- **stickers:** eight entries copied from `top_words` and `top_phrases` with their exact counts (at least four). Choose the ones that sound like this person: habits, filler, praise, complaints, the thing they always ask for. Skip dull grammar words. If a phrase is in, leave out its separate words. Languages such as Vietnamese need phrases, because a single syllable is often only half a word.
- **roles:** exactly five `[title, proof]`, best fit first. Judge from the numbers and from what you know of their work. Titles are real job titles, up to about 24 characters. Each proof is one or two figures from `data.json`, up to about 50 characters. Make the five different from each other. Never invent a figure; if the user gives you one ("I taught 2 courses"), you may use it.
- **other_tools:** leave empty, unless the user gives you a real figure for one other AI tool: `[{"name": "Other tool", "cost": 12.50, "detail": "9 sessions, 20M tokens"}]`.

## 3. Check with the user before drawing

These cards get posted in public. Show the eight stickers and the five roles in one short message and ask for a yes. Leave out, without being asked, anything that looks like a client, a company, a project, a person, a password or something intimate. Ask `paid_by` in the same message if you need it.

## 4. Draw

```bash
python3 "SKILL_DIR/scripts/render.py" --data wrapped/data.json --content wrapped/content.json --out wrapped
```

This writes `card-1.png` to `card-9.png`, `overview.png` and `cards.html`. Look at `overview.png` yourself: no cut-off text, no overlaps. Then show it to the user and say where the files are.

If there is no Chrome, Edge or Chromium, the script stops after `cards.html`; tell the user how to open it.

## The nine cards

1. **Wrapped with Claude.** Cover, a receipt coming out of the printer.
2. **Check, please.** What the tokens would cost at API prices, last 90 days at most.
3. **Tokens of appreciation.** Total tokens, one stack of coins a week.
4. **Cache back.** What prompt caching saved, as a coupon.
5. **Regular customer.** Messages typed, and a stamp for each day in a row.
6. **Seven to two.** The hours that hold 97% of the messages, as a time card. The headline follows the data.
7. **Commit-ted.** Contributions, best day, deploys, pull requests, as a shipping label.
8. **Sticky words.** What they type the most.
9. **In the cards.** Five roles that fit, then "Ok. Let's ship 2027."

## Rules

- Numbers come from `data.json` only. Do not round up, pad or edit them to look better.
- Only totals are saved in `data.json`. Do not copy messages, project names or paths into any file.
- Do not post or upload the cards. The user does that.
- If the user wants another look or other wording, edit a copy of `render.py`, not the installed one.
