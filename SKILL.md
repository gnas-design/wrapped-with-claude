---
name: wrapped-with-claude
description: Make a "Wrapped with Claude" year-in-review from the user's own Claude Code history - nine colourful 1080x1920 story cards (receipt, coins, coupon, loyalty card, time card, shipping label, stickers, roles), or a set of cards they choose, and a 30-second video with music. Use when the user asks for a wrapped, wrapup, year in review or recap of their year with Claude, or runs /wrapped-with-claude.
---

# Wrapped with Claude

You make nine PNG cards and a 30-second story video from real numbers on this machine. The headlines and the layout are fixed in `scripts/render.py`, so every person's set looks like the same series. You supply what the scripts cannot: which words go on the stickers, which five roles fit this person, and, if they want other cards, which ones have something to say about their year.

Talk to the user in their language. The cards stay in English; the stickers keep whatever language the user types in.

`SKILL_DIR` below is the folder this file is in. On Windows use `python` if `python3` is missing.

## 1. Ask three questions

Ask all three at once, before anything else, in the user's language. Short, nothing more. With AskUserQuestion, the last choice of each is where they type their own answer ("Other").

1. **Which design style do you like?** (a) Default: the colourful receipts from this repo. (b) Fill in your own: a few words, or a picture.
2. **What music do you like for the video?** (a) Default: drill. (b) Fill in your own: a genre, or a path to a music file.
3. **Which cards would you like?** (a) Default: the nine cards from this repo. (b) Suggest some from my numbers. (c) Fill in your own: cards to add, drop or invent.

No answer means the default. "No music" or "pictures only" is a fine answer too. Do not ask follow-up questions now; anything about the cards waits for step 4, when you have the numbers.

## 2. Count

```bash
python3 "SKILL_DIR/scripts/collect.py" --out wrapped/data.json
```

It takes up to a minute or so with a lot of history. Pass on anything it warns about:

- **No price for a model:** look up the rates on https://platform.claude.com/docs/en/about-claude/pricing, add them to `scripts/prices.json`, run it again. Never guess a price.
- **Logs start late:** Claude Code deletes old transcripts. Tell the user which date the numbers start from. The cards say "last N days" for tokens, so they stay true.
- **GitHub:** used only if `gh` is signed in. Without it the shipping card falls back to local git commits, then to file edits. If `gh` is missing, mention that signing in gives a fuller card, and carry on.

- **Other AIs:** Codex and Antigravity are counted when their logs are on this machine, and land in `others`. Antigravity's format is undocumented, so call its numbers experimental. "No price for" one of them: look the rate up on the maker's own pricing page, add it to `others` in `scripts/prices.json` as `"model-name": [input, cached input, output]` in USD per million tokens (a fourth number for cache writes, if the maker charges for them), note the page and the date in `_others`, run it again. No published rate means tokens only.

## 3. Write content.json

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
- **other_tools:** up to three other AI tools, one line each on the bill: `[{"name": "Codex", "cost": 12.50, "detail": "9 sessions, 20M tokens"}]`. Take the figures from `others` in `data.json`, or from the user for a tool the scripts cannot count. Leave `cost` out when there is no price: the bill then says "tokens only". Leave it empty when `others` is empty and the user named no other tool.
- **with:** add `"with": "my AIs"` when `other_tools` has an entry and the user agrees. The cover then reads "Wrapped with my AIs". The token, cache, message and hour cards still count Claude Code only.
- **cards, card_data:** only when the user wants other cards. See below. Leave both out for the default nine.

### Choosing cards

Skip this if they took the default. Otherwise read [references/cards.md](references/cards.md): the list of cards, what each needs, when it is worth suggesting, and a chart guide.

- **"Suggest some":** suggest at most three extra cards. For each, one line: its name, the person's real number, and why it fits them. Then name any default card that looks thin, and offer to drop it. Do not suggest a card whose number you do not have; ask for the number instead, if the card would suit them.
- **"Fill in your own":** match what they describe to a card in the list. If none fits, make one (see "A card of your own" in the same file).
- **Order:** `"cards": ["cover", "lineup", "bill", "night", "stickers", "roles"]`. The cover is first and the roles last. 5 to 16 cards. Keep two cards with the same background apart; the list gives each colour.

## 4. Check with the user before drawing

These cards get posted in public. Show the eight stickers, the five roles and, if they are not the default nine, the list of cards in one short message and ask for a yes. Leave out, without being asked, anything that looks like a client, a company, a project, a person, a password or something intimate. Ask `paid_by` in the same message if you need it.

## 5. Draw

```bash
python3 "SKILL_DIR/scripts/render.py" --data wrapped/data.json --content wrapped/content.json --out wrapped
```

This writes `card-1.png` to `card-9.png` (one per card, in your order), `overview.png` and `cards.html`. Look at `overview.png` yourself: no cut-off text, no overlaps. Then show it to the user and say where the files are.

**Own style:** copy `scripts/render.py` to `wrapped/render.py` and restyle the copy to match what they asked for: the palette line (`V, Y, C, P, G`, `INK`, `PAP`), the fonts (the Google Fonts link and the `.xc`, `.m` and `body` rules) and the textures. Keep the cards, their order, the numbers, the text and the HTML structure, because the video animates those elements. Check that text stays readable on every colour. Draw two cards first with `--only 1,2`, look at them, fix what is off, then draw the rest. A named brand or artist is a mood to follow, not a logo or artwork to copy.

If there is no Chrome, Edge or Chromium, the script stops after `cards.html`; tell the user how to open it.

## 6. Video

```bash
node "SKILL_DIR/scripts/video.mjs" --dir wrapped --music drill
```

It takes a few minutes, so run it in the background. It writes `wrapped.mp4`: 1080 x 1920, 29.6 seconds, sound included. Another set of cards has its own length, about 3.3 seconds a card: 13 cards run 43 seconds, 16 cards 53. The music and the cuts follow by themselves.

- **Default:** `--music drill`.
- **A genre:** the built-in styles are `drill`, `trap`, `lofi`, `dance`, `piano`. Pick the nearest one and say in one line which you used. `--key -3` to `--key 3` moves the pitch.
- **Their own file:** `--music "/path/song.mp3" --from 45` starts the song at 0:45. The paper and coin sounds stay on top, quietly. If they post it in public, the rights to the song are theirs to sort out; say so once.
- **No music:** `--music none` keeps only the sound effects. For pictures only, skip this step.

It needs Node 22+ and ffmpeg. If one is missing, the cards are still done: give them those, and say what to install for the video. Do not install it without asking. You cannot hear the result, so ask the user to listen.

## The nine default cards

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

- Numbers come from `data.json`, or from the user for the cards that say so. Do not round up, pad or edit them to look better.
- Add numbers from several AIs together only when every one of them has that number. Otherwise say whose it is.
- Only totals are saved in `data.json`. Do not copy messages, project names or paths into any file. The one exception is the path of a picture the user chose for the picture wall.
- Do not post or upload the cards or the video. The user does that.
- Never edit the installed `render.py`; restyle a copy.
