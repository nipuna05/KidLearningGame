# Pip chat proxy

Lets Pip answer open questions using Claude, safely. The game works without it; chat stays hidden until this is deployed and a grown-up turns it on.

## Deploy (about 10 minutes, no Anthropic account needed)
1. Use a personal Cloudflare account (signing in with GitHub is fine), not a company account.
2. In this folder: `npx wrangler login` (opens the browser; choose "Continue with GitHub"), then `npx wrangler deploy`. It uses Cloudflare's own free AI (Workers AI) through the `AI` binding in `wrangler.toml`, so there is no API key to manage. The free tier has a daily allowance; past that the chat shows the friendly "could not think" message.
3. Copy the URL it prints (like `https://pip-chat.<you>.workers.dev`) into `js/config.js` as `PIP_CHAT_URL`, commit and push. (Currently deployed at the address in `js/config.js`; model: `@cf/meta/llama-4-scout-17b-16e-instruct`. Cloudflare retires models now and then; if chat stops working, check `wrangler tail` for a "deprecated" message and change `CF_MODEL` or the default in `worker.js`.)
4. In the game: 👪 grown-ups panel → switch on "Let Pip chat about anything".

Optional: if you later have your own personal Anthropic key, run `npx wrangler secret put ANTHROPIC_API_KEY`; the Worker then uses Claude instead (better Sinhala and safety). Never use a company key for this.

## What it enforces
Short, simple replies; a kid-safe system prompt (no personal info, no scary/adult topics, no links, always "ask a grown-up" for sensitive things); self-harm/abuse words get a fixed "tell a trusted grown-up" reply without calling the AI; max 8 recent messages of 300 characters; 12 requests per minute per IP; only the game's own web addresses may call it (edit `ALLOWED_ORIGINS` to change).

## Limits
No AI is perfectly safe. Treat this as a supervised feature: sit with young children the first few times, and read the privacy note below. Messages typed or spoken to Pip are sent to this Worker and then to the AI provider (Cloudflare Workers AI, or Anthropic if you add a key), and are not stored by the game. Check Cloudflare (and Anthropic, if used) retention settings against your local rules (e.g. children's privacy laws) before sharing the app publicly.
