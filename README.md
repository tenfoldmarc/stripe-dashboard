# Stripe Revenue Dashboard

A real-time Stripe revenue dashboard you run locally — powered by Claude Code.

Track your gross revenue, fees, chargebacks, disputes, transactions, and invoices — all pulled directly from Stripe.

---

## What You Need Before Starting

1. **Claude Code** — Anthropic's AI coding tool that runs in your terminal. If you don't have it yet, install it first: [claude.ai/claude-code](https://claude.ai/claude-code)
2. **Node.js** (v18+) — The runtime that powers the dashboard server. Download from [nodejs.org](https://nodejs.org) if you don't have it.

---

## Install — 2 Steps

### Step 1: Run this in your terminal

```bash
curl -sL https://raw.githubusercontent.com/tenfoldmarc/stripe-dashboard/main/install.sh | bash
```

This downloads the dashboard and installs it as a Claude Code skill on your machine. Nothing is sent anywhere — it's all local.

If you'd rather do it manually:
```bash
git clone https://github.com/tenfoldmarc/stripe-dashboard ~/.claude/skills/stripe-dashboard
```

### Step 2: Open Claude Code and say:

> "Set up my stripe dashboard"

That's it. Claude will walk you through everything from there:
- Check if Node.js is installed (and help you install it if not)
- Ask your business name
- Help you connect your Stripe key
- Let you pick a theme (Light, Dark, Midnight, Minimal, or Custom with your brand colors)
- Let you pick which sections to show
- Launch the dashboard in your browser

---

## What You Get

| Section | What It Shows |
|---------|---------------|
| **Overview** | Gross revenue, Stripe fees, disputes/chargebacks, net revenue |
| **Net Breakdown** | Revenue waterfall + fee analysis with effective rate |
| **Revenue Charts** | Monthly gross and net revenue bar charts (last 13 months) |
| **Transactions** | Recent payment history with client names, fees, and status |
| **Disputes** | Dispute cards with outcomes, amounts, and resolution details |
| **Invoices** | Paid and open/outstanding invoices |

All data comes from Stripe. No manual entry needed.

---

## Themes

Pick a theme during setup, or change it anytime by saying "change my stripe dashboard theme."

| Theme | Vibe |
|-------|------|
| **Light Classic** | Clean white, Stripe purple accents (default) |
| **Dark Mode** | Dark background, cyan/blue accents |
| **Midnight** | Deep navy with gold accents, premium feel |
| **Minimal** | Pure black and white, zero color distractions |
| **Custom** | Your brand colors + font choice |

---

## Want Even More Customization?

If you have [UI/UX Pro Max](https://github.com/anthropics/claude-code-ui-ux-pro-max) or [Frontend Design](https://github.com/anthropics/claude-code-frontend-design) skills installed, Claude can completely redesign sections, add animations, or restyle the entire dashboard to match your brand.

---

## No Stripe Key? No Problem

The dashboard runs in demo mode with sample data until you connect your Stripe key. Add it anytime — just paste your key into `.env` and refresh.

---

## Security

- Your API key stays in a `.env` file on your machine — never uploaded, never shared
- The `.env` file is gitignored — won't get committed even if you fork this repo
- The dashboard server runs on `localhost` only — not accessible from the internet
- Zero external dependencies — pure Node.js, no npm install needed

---

## File Structure

```
stripe-dashboard/
├── README.md              ← You're here
├── install.sh             ← The installer script
├── SKILL.md               ← Claude Code skill (the interactive setup)
├── config.json            ← Which sections are enabled + business name
├── data.json              ← Business name
├── .env.example           ← Shows what key is needed
├── package.json           ← Zero external dependencies
├── template/
│   ├── dashboard.html     ← The dashboard UI
│   └── server.js          ← Local server (Stripe API proxy + cache)
└── setup-guides/
    └── stripe-api-key.md  ← How to get your Stripe key
```

---

## Built by [@tenfoldmarc](https://instagram.com/tenfoldmarc)

This is what I teach — using Claude Code to build real tools for your business. Not theory. Not prompts. Actual systems that save you hours every week.

Follow me on [Instagram](https://instagram.com/tenfoldmarc) or [TikTok](https://tiktok.com/@tenfoldmarc).
