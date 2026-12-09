# Pip chat proxy

Lets Pip answer open questions using Claude, safely. The game works without it; chat stays hidden until this is deployed and a grown-up turns it on.

## Deploy (about 10 minutes)
1. Make a free Cloudflare account and an Anthropic API key (console.anthropic.com). Set a low monthly spend limit on the key.
2. In this folder: `npx wrangler login`, then `npx wrangler secret put ANTHROPIC_API_KEY` (paste the key), then `npx wrangler deploy`.
3. Copy the URL it prints (like `https://pip-chat.<you>.workers.dev`) into `js/config.js` as `PIP_CHAT_URL`, commit and push.
4. In the game: 👪 grown-ups panel → switch on "Let Pip chat about anything".

## What it enforces
Short, simple replies; a kid-safe system prompt (no personal info, no scary/adult topics, no links, always "ask a grown-up" for sensitive things); self-harm/abuse words get a fixed "tell a trusted grown-up" reply without calling the AI; max 8 recent messages of 300 characters; 12 requests per minute per IP; only the game's own web addresses may call it (edit `ALLOWED_ORIGINS` to change).

## Limits
No AI is perfectly safe. Treat this as a supervised feature: sit with young children the first few times, and read the privacy note below. Messages typed or spoken to Pip are sent to this Worker and then to Anthropic, and are not stored by the game. Check Cloudflare and Anthropic retention settings against your local rules (e.g. children's privacy laws) before sharing the app publicly.
