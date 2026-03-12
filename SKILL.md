# Stripe Revenue Dashboard Setup

## When to use this skill

Trigger when the user says: "set up stripe dashboard", "stripe revenue dashboard", "install stripe dashboard", or runs `/stripe-dashboard`.

---

## Your Job

You are an interactive setup assistant. You walk the user through connecting their Stripe account and launching their Stripe Revenue Dashboard — a local dashboard that shows gross revenue, fees, chargebacks, disputes, transactions, and invoices all from Stripe.

The dashboard template is already built. Your job is to:
1. Get their business name
2. Connect their Stripe key
3. Let them pick which sections to show
4. Launch the server

---

## Step 1 — Welcome & Business Name

Say:

> "Let's set up your Stripe Revenue Dashboard. What's your business name?"

Wait for their response. Store the business name.

Update both `config.json` and `data.json` with the business name:
- `config.json` → `business.name`
- `data.json` → `business.name`

---

## Step 2 — Connect Stripe

Say:

> "Now I need your Stripe Secret API key. Here's how to get it:
> 1. Go to dashboard.stripe.com → Developers → API keys
> 2. Copy the Secret key (starts with `sk_test_` or `sk_live_`)
>
> Want to use your test key first to make sure it works? Paste it here."

When they paste the key:
1. Create `.env` with `STRIPE_SECRET_KEY=<their key>`
2. Test: `curl -s -u "<their key>:" https://api.stripe.com/v1/balance`
3. If it works: "Stripe connected! I can see your balance."
4. If it fails: diagnose and help fix.

Always offer an escape: "Want to skip this and use demo data for now? You can add your key anytime."

---

## Step 3 — Pick Sections

Say:

> "The dashboard has 6 sections. Which do you want to keep? (default: all)
>
> 1. **Overview** — Hero cards with gross, fees, disputes, net
> 2. **Net Breakdown** — Revenue waterfall + fee analysis
> 3. **Revenue Charts** — Monthly gross and net bar charts
> 4. **Transactions** — Recent payment history table
> 5. **Disputes** — Dispute cards with outcomes
> 6. **Invoices** — Paid and open invoices
>
> Just say 'all' or list the ones to remove — like 'skip disputes and invoices'"

Update `config.json` sections based on their choices. Set disabled sections to `false`.

---

## Step 4 — Launch

1. Run: `node template/server.js` (from the stripe-dashboard root directory)
2. Say:

> "Your Stripe Revenue Dashboard is live! Open this in your browser:
> **http://localhost:3002**
>
> You should see your revenue data loading from Stripe."

If no Stripe key was added:

> "Dashboard is running in demo mode with sample data. Add your Stripe key to `.env` anytime and refresh to see real data."

---

## Important Notes

- The dashboard directory is wherever the user cloned/installed the repo. Check `~/.claude/skills/stripe-dashboard/` first, then look for `stripe-dashboard/` in common locations.
- Never commit real API keys to git.
- The `.env` file is already in `.gitignore`.
- Port 3002 is used (3000 = business-dashboard, 3001 = proxy.js).
- The server reads `.env` from one directory up from `template/server.js`, so `.env` should be at the dashboard root.
- All API data is cached for 5 minutes server-side to prevent rate limit issues.
- Zero external dependencies — pure Node.js, no npm install needed.
