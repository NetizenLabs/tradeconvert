# TradeConvert

A financial and trading conversion tool ecosystem.

## 🛠️ V2.0 Architecture Compliance
> **HQ Agent V2.0 Compliant:** This repository is managed by the Netizen Labs HQ Agent and strictly adheres to the Ultimate Master Blueprint. It utilizes Architectural Asymmetry (Anti-Template Protocol), autonomous Daily Publisher bots, AIO Schema Blueprinting, and Emil Design Eng micro-interactions.

## 🤖 Bot Ecosystem Active
- **Daily Publisher:** Sweeps `content/drafts/` daily to deploy new articles.
- **Self-Healer:** Runs typechecking and Vite builds on every commit. Auto-heals via Git rollback if failed.

## IndexNow

After a deploy is live, notify IndexNow participants (Bing/Yandex/Naver/Seznam — not Google) of the URLs in the live sitemap:

```sh
node scripts/indexnow-ping.mjs --dry-run   # preview only, sends nothing
node scripts/indexnow-ping.mjs             # submit after deploy
```

Run it **after** the deploy is live, not during the build. The key file `e805d2d098f04e6f9d18431a2f3329f1.txt` at the repo root must stay in place and keep being copied to the site root (see the passthrough copy in `.eleventy.js`); IndexNow fetches it to verify ownership. The key is public by design, not a secret.
