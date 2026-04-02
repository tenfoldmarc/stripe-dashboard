#!/bin/bash

# Stripe Revenue Dashboard — Installer
# By @tenfoldmarc

SKILL_DIR="$HOME/.claude/skills/stripe-dashboard"

echo ""
echo "Installing Stripe Revenue Dashboard..."
echo ""

# Check if git is available
if ! command -v git &> /dev/null; then
    echo "Error: git is required but not installed."
    echo ""
    echo "On Mac, run this first: xcode-select --install"
    echo "Then re-run this installer."
    exit 1
fi

# Check if Node.js is available — install it if not
if ! command -v node &> /dev/null; then
    echo "Node.js not found. Installing it now..."
    echo ""
    if command -v brew &> /dev/null; then
        echo "Using Homebrew..."
        brew install node
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        echo "Installing Homebrew first, then Node.js..."
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        brew install node
    elif command -v apt-get &> /dev/null; then
        echo "Using apt..."
        curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
        sudo apt-get install -y nodejs
    elif command -v dnf &> /dev/null; then
        echo "Using dnf..."
        curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
        sudo dnf install -y nodejs
    else
        echo "Could not auto-install Node.js on this system."
        echo "Install it manually from: https://nodejs.org"
        echo "Then re-run this installer."
        exit 1
    fi
    echo ""
    if command -v node &> /dev/null; then
        echo "Node.js installed: $(node --version)"
    else
        echo "Node.js installation failed. Install manually from https://nodejs.org"
        exit 1
    fi
fi

# Remove existing install if present
if [ -d "$SKILL_DIR" ]; then
    echo "Updating existing install..."
    rm -rf "$SKILL_DIR"
fi

# Create skills directory if it doesn't exist
mkdir -p "$HOME/.claude/skills"

# Clone the skill
git clone https://github.com/tenfoldmarc/stripe-dashboard "$SKILL_DIR" --quiet

if [ $? -eq 0 ]; then
    echo "Done. Stripe Revenue Dashboard installed to $SKILL_DIR"
    echo ""
    echo "Next steps:"
    echo "  1. Restart Claude Code (or open a new session)"
    echo "  2. Say: 'Set up my stripe dashboard'"
    echo "  3. The skill will walk you through connecting Stripe"
    echo ""
else
    echo "Install failed. Check your internet connection and try again."
    exit 1
fi
