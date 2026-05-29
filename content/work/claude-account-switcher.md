---
title: claude-account-switcher (csw)
slug: claude-account-switcher
summary: Switch between any number of Claude Code accounts on one machine. /status always shows the right Email and Organization.
date: 2026-05-10
tags: [CLI, Claude Code, OAuth, Cross-platform]
---

# claude-account-switcher (csw)

`csw` snapshots each native Claude Code login (refresh token + access token +
organization metadata) as a profile and swaps between them in one command.

## What makes it solid

- **Preserves native login state** — `/status` reports the right Email and
  Organization per profile, not an opaque token.
- **Repairs session visibility** — rebuilds `~/.claude.json` projects from raw
  transcripts so old conversations stay resumable after a switch.
- **Secure by construction** — `umask 077`, credentials at `0600`, dirs at
  `0700`, atomic `mkdir`-based file locking with stale-lock recovery.
- **Cross-platform** — macOS, Linux, Windows. Zero npm deps beyond `zsh`,
  `python3`, `jq`, and the real `claude` CLI.

```bash
npm install -g claude-cli-switcher
csw use work
```
