# Crypto Payment Gateway

Simple self-hosted payment gateway for digital products that accepts cryptocurrency payments (ETH, BTC, SOL) and automatically delivers products upon payment confirmation.

## Features

- Generate unique crypto addresses per product
- Automatic payment detection using blockchain explorers
- Webhook notifications for payment confirmations
- Secure product delivery (download links)
- Admin dashboard to manage products and view transactions
- No KYC, no middlemen

## Deployment

### Railway
1. Install Railway CLI: `npm i -g @railway/cli`
2. Login: `railway login`
3. Link project: `railway link`
4. Add environment variables (see `.env.example`)
5. Deploy: `railway up`

### Render
1. Connect GitHub repository to Render
2. Use `render.yaml` for configuration
3. Set environment variables in Render dashboard

See `deploy.sh` for automated script.

## Tech Stack

- **Backend**: Node.js + Express
- **Database**: SQLite (or PostgreSQL for production)
- **Payment detection**: ethers.js for Ethereum, blockchair API for Bitcoin
- **Frontend**: React (optional) or simple HTML
- **Deployment**: Vercel/Railway/Render

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and configure wallet addresses
4. Run the server: `npm start`

## Environment Variables

See `.env.example` for details.

## License

MIT