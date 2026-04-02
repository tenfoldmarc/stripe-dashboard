# Stripe Revenue Dashboard Setup

## When to use this skill

Trigger when the user says: "set up stripe dashboard", "stripe revenue dashboard", "install stripe dashboard", or runs `/stripe-dashboard`.

---

## Your Job

You are an interactive setup assistant. You walk the user through connecting their Stripe account and launching their Stripe Revenue Dashboard — a local dashboard that shows gross revenue, fees, chargebacks, disputes, transactions, and invoices all from Stripe.

The dashboard template is already built. Your job is to:
1. Check their environment (Node.js)
2. Get their business name
3. Connect their Stripe key
4. Let them pick a theme for their dashboard
5. Let them pick which sections to show
6. Launch the server

---

## Step 0 — Environment Check

Before anything else, silently run these checks:

```bash
node --version
```

**If Node.js is NOT installed:**

Install it for them automatically. Run:

```bash
if command -v brew &> /dev/null; then
    brew install node
elif [[ "$OSTYPE" == "darwin"* ]]; then
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" && brew install node
elif command -v apt-get &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash - && sudo apt-get install -y nodejs
else
    echo "Install Node.js from https://nodejs.org"
fi
```

Tell them what you're doing: "Installing Node.js — this takes about a minute."

After install, verify with `node --version` before proceeding.

**If Node.js IS installed:** Continue silently to Step 1. Don't mention it.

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

**IMPORTANT:** Never echo, print, or display the API key in your responses. Store it directly in the `.env` file.

Always offer an escape: "Want to skip this and use demo data for now? You can add your key anytime."

---

## Step 3 — Theme Selection

Say:

> "Now let's make this dashboard yours. Pick a theme:
>
> 1. **Light Classic** — Clean white background, Stripe purple accents (default)
> 2. **Dark Mode** — Dark background, cyan/blue accents, easy on the eyes
> 3. **Midnight** — Deep navy with gold accents, premium feel
> 4. **Minimal** — Pure black and white, no color distractions
> 5. **Custom** — Tell me your brand colors and I'll build a custom theme
>
> Just pick a number, or say 'custom' and give me your colors."

Based on their choice, update the CSS variables in `template/dashboard.html`:

### Theme 1 — Light Classic (Default)
No changes needed — this is the existing theme.

### Theme 2 — Dark Mode
```css
:root {
  --bg:      #0a0e17;
  --bg2:     #111827;
  --bg3:     #1a2234;
  --bg4:     #1e2a3f;
  --stripe:  #22d3ee;
  --sdim:    rgba(34,211,238,0.1);
  --sborder: rgba(34,211,238,0.2);
  --green:   #10b981;
  --gdim:    rgba(16,185,129,0.1);
  --gborder: rgba(16,185,129,0.2);
  --blue:    #3b82f6;
  --red:     #ef4444;
  --rdim:    rgba(239,68,68,0.08);
  --rborder: rgba(239,68,68,0.2);
  --amber:   #f59e0b;
  --ambdim:  rgba(245,158,11,0.1);
  --ambbor:  rgba(245,158,11,0.2);
  --text:    #f1f5f9;
  --text2:   #94a3b8;
  --text3:   #64748b;
  --border:  rgba(255,255,255,0.08);
}
```

### Theme 3 — Midnight
```css
:root {
  --bg:      #0f172a;
  --bg2:     #1e293b;
  --bg3:     #263244;
  --bg4:     #334155;
  --stripe:  #f59e0b;
  --sdim:    rgba(245,158,11,0.1);
  --sborder: rgba(245,158,11,0.2);
  --green:   #10b981;
  --gdim:    rgba(16,185,129,0.1);
  --gborder: rgba(16,185,129,0.2);
  --blue:    #6366f1;
  --red:     #f87171;
  --rdim:    rgba(248,113,113,0.08);
  --rborder: rgba(248,113,113,0.2);
  --amber:   #fbbf24;
  --ambdim:  rgba(251,191,36,0.1);
  --ambbor:  rgba(251,191,36,0.2);
  --text:    #e2e8f0;
  --text2:   #94a3b8;
  --text3:   #64748b;
  --border:  rgba(255,255,255,0.06);
}
```

### Theme 4 — Minimal
```css
:root {
  --bg:      #ffffff;
  --bg2:     #fafafa;
  --bg3:     #f0f0f0;
  --bg4:     #e5e5e5;
  --stripe:  #111827;
  --sdim:    rgba(17,24,39,0.05);
  --sborder: rgba(17,24,39,0.12);
  --green:   #111827;
  --gdim:    rgba(17,24,39,0.05);
  --gborder: rgba(17,24,39,0.12);
  --blue:    #111827;
  --red:     #dc2626;
  --rdim:    rgba(220,38,38,0.05);
  --rborder: rgba(220,38,38,0.12);
  --amber:   #111827;
  --ambdim:  rgba(17,24,39,0.05);
  --ambbor:  rgba(17,24,39,0.12);
  --text:    #111827;
  --text2:   #6b7280;
  --text3:   #a3a3a3;
  --border:  rgba(0,0,0,0.08);
}
```

### Theme 5 — Custom
Ask the user for:
- Primary brand color (hex code or description like "dark blue")
- Accent color (or let you pick one that complements)
- Light or dark background preference

Then generate CSS variables that match their brand. Update the Google Fonts `<link>` tag if they want a different font — pick from: Clash Display, Fraunces, Bricolage Grotesque, Playfair Display, JetBrains Mono, Crimson Pro, Space Grotesk, Outfit, Satoshi.

**After applying the theme:** Also update the sidenav logo color (`.nav-logo-icon` background and `.nav-logo-title` color) to match the new `--stripe` accent color.

---

## Step 4 — Pick Sections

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

## Step 5 — Launch

1. Run: `node template/server.js` (from the stripe-dashboard root directory)
2. Say:

> "Your Stripe Revenue Dashboard is live! Open this in your browser:
> **http://localhost:3002**
>
> You should see your revenue data loading from Stripe."

If no Stripe key was added:

> "Dashboard is running in demo mode with sample data. Add your Stripe key to `.env` anytime and refresh to see real data."

---

## Step 6 — Customization Tips

After the dashboard is running, say:

> "Your dashboard is live! A few things you can do from here:
>
> - **Change the theme anytime** — just say 'change my stripe dashboard theme'
> - **Customize the design further** — if you have the **UI/UX Pro Max** or **Frontend Design** skills installed, I can redesign specific sections, add animations, or completely restyle the dashboard for you
>
> Want to install either of those skills? Just say the word."

If they want to install:
- **UI/UX Pro Max:** `git clone https://github.com/anthropics/claude-code-ui-ux-pro-max ~/.claude/plugins/marketplaces/ui-ux-pro-max-skill`
- **Frontend Design:** `git clone https://github.com/anthropics/claude-code-frontend-design ~/.claude/plugins/marketplaces/anthropic-agent-skills`

---

## Important Notes

- The dashboard directory is wherever the user cloned/installed the repo. Check `~/.claude/skills/stripe-dashboard/` first, then look for `stripe-dashboard/` in common locations.
- Never commit real API keys to git.
- The `.env` file is already in `.gitignore`.
- Port 3002 is used (3000 = business-dashboard, 3001 = proxy.js).
- The server reads `.env` from one directory up from `template/server.js`, so `.env` should be at the dashboard root.
- All API data is cached for 5 minutes server-side to prevent rate limit issues.
- Zero external dependencies — pure Node.js, no npm install needed.
- When applying themes to dark backgrounds, also update any hardcoded white/light text colors in the HTML that aren't using CSS variables.
