---
title: Building an AI gateway that routes four CLIs
slug: building-an-ai-gateway
summary: Notes on unifying Gemini, Codex, Claude, and Qwen behind one OpenAI-compatible endpoint — and surviving account churn.
date: 2026-05-22
tags: [AI, Architecture, OAuth]
---

# Building an AI gateway that routes four CLIs

The hard part of an AI gateway is not the HTTP shape — it's keeping dozens of
OAuth sessions alive across four vendors that all expire differently.

## Three lessons

1. **Treat accounts as a pool, not a config value.** Inventory, score, and
   rotate. A request should pick the healthiest live session at call time.
2. **Re-login must be automatic.** Detect dead/suspect tokens and re-auth in the
   background; a human babysitting logins doesn't scale past a handful.
3. **Probe before you route.** A 200 from the gateway should mean a real backend
   answered, not that a request was queued behind a dead session.
