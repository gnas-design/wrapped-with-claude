# Cards to choose from

The default nine are `cover bill tokens cache regular hours shipping stickers roles`. List any set under `cards` in `content.json`; the cover opens and the roles close.

Backgrounds, to keep two alike from sitting side by side: orange `cover` `hours` · yellow `bill` `stock` · blue `tokens` `roles` · pink `cache` `stickers` `change` · green `regular` `together` · cardboard `shipping` · black `lineup` `wall` · navy `night` · paper `ratio`.

## Default cards that may be thin

| Card | Suggest dropping it when |
|---|---|
| `bill` | `tokens.cost` is 0 |
| `tokens` | `tokens.weeks` has fewer than 3 weeks with tokens |
| `cache` | `tokens.cache_read` is 0 |
| `regular` | `active_days` is under 5 |
| `hours` | `messages` is under 50 |
| `shipping` | `shipping.source` is `claude` (no GitHub and no git commits) |
| `stickers` | fewer than 4 words worth showing |

These limits, and the ones below, are a starting point. Use your judgement.

## Optional cards counted from data.json

| Card | Shows | Chart | Suggest when |
|---|---|---|---|
| `lineup` Starting lineup | the AIs they used, side by side | podium | `others` has an entry |
| `night` Night shift | commits between midnight and 7 AM | lit windows, one a night | `commits.after_midnight` is 20 or more |
| `together` Better together | commits co-signed by an AI | progress bar | `commits.signed` is 20 or more |

`night` and `together` need nothing in `card_data`. They see only the git repos Claude Code was used in, and only commits that carry a "Co-authored-by" line for an AI.

`lineup` needs its tools written out, 2 to 4 of them, all with the same unit:

```json
"lineup": {"tools": [["Claude Code", 122], ["Codex", 64]]}
```

Take Claude Code from `tokens.sessions` and the others from `others[].sessions`, which cover the same days. The label under the podium says how many; add `"label"` only for another unit. Keep the names short.

## Optional cards the user gives you numbers for

Ask for the numbers. Never fill one in yourself.

| Card | Shows | Chart | You need |
|---|---|---|---|
| `stock` Fully stocked | things they made, by category | shelves | up to 4 categories with counts |
| `wall` Now showing | videos, pictures or sites they made | picture wall | a count; pictures if they have them |
| `change` Before and after | one change, measured the same way twice | two paper strips | two numbers and their dates |
| `ratio` X in 10 | one ratio worth telling | ten paddles | how many in 10, and what it means |

```json
"card_data": {
  "stock": {"label": "things made this year", "shelves": [["Landing pages", 9], ["Scripts", 14]]},
  "wall": {"label": "videos rendered", "count": 64, "images": ["/path/one.png"]},
  "change": {"title": "Tidy desk.", "label": "shorter instructions file", "before": ["January", 4200], "after": ["December", 1300]},
  "ratio": {"title": "Tough crowd.", "number": "410", "label": "AI reviews of AI work", "yes": 6, "band": "6 in 10 sent back"}
}
```

- `title` is optional on these four. Two or three words, with a pun if one comes easily.
- `label` is one short line under the big number.
- `wall`: tiles without a picture are drawn as coloured blanks. Use pictures only if the user owns them and agrees to show them.
- `ratio`: `yes` gets a cross. Add `"good": true` when it should get a tick. Leave out `number` to show "6 in 10".
- Client work, company names and anything private stay off, as with the stickers.

## Which chart fits

| The card answers | Chart | Not when |
|---|---|---|
| How many? | one big number | two numbers matter equally |
| Who did more? | podium for 2 to 4, bars for more | the units differ |
| How did it change? | stacks or bars by week | there are fewer than 3 points |
| What share? | 100 squares, or a bar with a marker | there are more than 3 parts |
| How many in 10? | ten figures | the share is under 5% |
| What time of day? | 24 bars | there are fewer than 50 events |
| How steady? | a stamp or a window a day | there are fewer than 5 days |
| Before and after? | two strips on one scale | the two were measured differently |
| What is in it? | shelves, picture wall | there are fewer than 3 things |

One idea, one chart and one big number a card. It is on screen for about three seconds, so keep small text to two lines.

## A card of your own

1. Copy `scripts/render.py` to `wrapped/render.py`, if you have not already.
2. In the copy, add `def card_name():` above the line `for c in ORDER:`. It returns `(background, html, colour of the small tag)`. Start from the optional card closest to it, and use `top()` for the headline and `hero()` for the number and its caption.
3. Put `name` in `cards`, and its numbers in `card_data`. Read them with `need('name', 'key')`.
4. Draw with `wrapped/render.py`, not the installed one: first that card alone with `--only`, look at it, then the rest.

In the video, the headline drops in, the number counts up, and every other top-level element of the card rises in turn. Make each thing that should move on its own a separate element. The next card then slides over it.
