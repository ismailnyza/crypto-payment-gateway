#!/bin/bash
set -e

echo "Deploying Crypto Payment Gateway"

# Check for Railway token
if [ -z "$RAILWAY_TOKEN" ]; then
    echo "RAILWAY_TOKEN not set. Please set it or deploy manually."
    echo "Manual deployment steps:"
    echo "1. Go to https://railway.app"
    echo "2. Create new project, connect GitHub repo"
    echo "3. Add environment variables (see .env.example)"
    echo "4. Deploy"
    exit 1
fi

# Install Railway CLI if not present
if ! command -v railway &> /dev/null; then
    echo "Installing Railway CLI via npm"
    npm install -g @railway/cli
fi

# Login
railway login --token $RAILWAY_TOKEN

# Link to project (if already created)
if [ -n "$RAILWAY_PROJECT_ID" ]; then
    railway link $RAILWAY_PROJECT_ID
fi

# Deploy
railway up

echo "Deployment initiated. Check Railway dashboard for status."