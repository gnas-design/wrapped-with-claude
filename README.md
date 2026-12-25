# Wrapped with Claude

Claude didn't make a Wrapped, so I wrapped my year with Claude.

I made this skill so anyone who uses Claude Code can have a Wrapped of their own. It counts your year right on your machine, then makes nine 1080 x 1920 story cards and a 30-second video with music. Want other cards? Pick your own set.

![The repo owner's nine Wrapped cards](examples/overview.png)

*These are the repo owner's real numbers, with Amp and Antigravity added in. Yours will be your own, counted from Claude Code.* [Tiếng Việt](README.vi.md)

## Install

Open a terminal and paste one line:

```bash
git clone https://github.com/gnas-design/wrapped-with-claude ~/.claude/skills/wrapped-with-claude
```

Windows (PowerShell):

```powershell
git clone https://github.com/gnas-design/wrapped-with-claude "$HOME\.claude\skills\wrapped-with-claude"
```

## Use

Start a new Claude Code session and type:

```
/wrapped-with-claude
```

You answer three questions:

1. **Which design style do you like?** Keep the default above, or fill in your own.
2. **What music do you like?** Keep the default, drill, or fill in a genre or the path to a music file of your own.
3. **Which cards would you like?** Keep the nine above, let the skill suggest some from your numbers, or describe your own.

The skill then counts your numbers, picks eight words you type a lot and five roles that fit you, asks for your OK, and saves the cards and the video in a `wrapped/` folder.

## What you need

- Claude Code, with your chat history still on the machine
- Python 3.8 or later
- Chrome, Edge or Chromium, to draw the cards
- For the video: [Node 22](https://nodejs.org) or later and [ffmpeg](https://ffmpeg.org) (Mac: `brew install ffmpeg`)
- Nice to have: [GitHub CLI](https://cli.github.com), signed in with `gh auth login`, so contributions to private repos count too

## Privacy

- Counting happens on your machine. If Codex or Antigravity left logs there, their sessions and tokens are counted too. `data.json` holds only totals and your most typed words, not messages, project names or paths. It also holds how many commits you made after midnight, by date, and how many an AI co-signed.
- Claude reads `data.json` to choose the words and roles, like any file you ask it to read.
- The scripts make two outside calls: GitHub, if `gh` is signed in, and Google Fonts, to load the fonts.
- Frequent words can give away a client or a project. Read the eight words before you say yes.

## Questions

**Why are my numbers so low?** Claude Code deletes old history after a while. To have a full year next time, add `"cleanupPeriodDays": 3650` to `~/.claude/settings.json` today.

**Is the bill what I actually paid?** Not if you are on a subscription. It is an estimate at API prices, from `scripts/prices.json`.

**I use claude.ai, not Claude Code. Will it work?** Not yet. The skill starts from Claude Code history.

**I use other AIs too.** Codex is counted when its logs are on your machine. So is Antigravity, as an experiment: its format is undocumented and may change. For anything else, tell Claude your numbers. Each tool gets its own line on the bill.

**Which other cards are there?** Seven: the AIs you used, night commits, commits co-signed by an AI, things you made, a picture wall, a before and after, and an X in 10. See [references/cards.md](references/cards.md).

**Is the music safe to post?** The built-in music is synthesised from scratch, with no samples from anyone. If you bring your own file, the rights to that song are up to you.

**Can I do another year?** Ask Claude to run it with `--year 2025`.

---

MIT. Change it, remix it. A personal project by [gnas-design](https://github.com/gnas-design), not an Anthropic product.
