# Wrapped with Claude

Claude doesn't do a Wrapped, so I made one.

I made this skill so anyone who uses Claude Code can have a Wrapped of their own. It counts your year from the logs on your machine and makes nine 1080 x 1920 story cards and a 30-second video with music.

![The repo owner's nine cards](examples/overview.png)

*These are the repo owner's real numbers, with Amp and Antigravity added in. Yours will be your own, counted from Claude Code.* [Tiếng Việt](README.md)

## Install

```bash
git clone https://github.com/gnas-design/wrapped-with-claude ~/.claude/skills/wrapped-with-claude
```

Windows (PowerShell):

```powershell
git clone https://github.com/gnas-design/wrapped-with-claude "$HOME\.claude\skills\wrapped-with-claude"
```

## Use

Start a new Claude Code session and type `/wrapped-with-claude`. You answer two questions: your design style (the default above, or fill in your own) and your music (drill by default, or a genre or a file of your own). Then it counts, picks eight words you type a lot and five roles that fit you, asks for your OK, and saves the pictures and the video in `wrapped/`.

You need Claude Code with some history, Python 3.8+, and Chrome, Edge or Chromium. The video also needs [Node 22+](https://nodejs.org) and [ffmpeg](https://ffmpeg.org). A signed-in [GitHub CLI](https://cli.github.com) is optional and adds your GitHub contributions.

## Privacy

- Counting happens on your machine. `data.json` holds totals and your most typed words, not messages, project names or paths.
- Claude reads `data.json` to choose words and roles, like any file you ask it to read.
- Two outside calls: GitHub, if `gh` is signed in, and Google Fonts.
- Frequent words can give away a client or a project. Read the eight stickers before you say yes.

## Questions

**Why are my numbers low?** Claude Code deletes old transcripts after a while. Add `"cleanupPeriodDays": 3650` to `~/.claude/settings.json` now to have a full year next time.

**Did I pay that bill?** Not on a subscription. It is an estimate at API prices, from `scripts/prices.json`.

**Is the music safe to post?** Yes. The built-in styles are synthesised from scratch, with no samples. For a file of your own, the rights are up to you.

**What about claude.ai chats?** Not supported. The skill reads Claude Code history only.

---

MIT. A personal project by [gnas-design](https://github.com/gnas-design), not made or endorsed by Anthropic.
