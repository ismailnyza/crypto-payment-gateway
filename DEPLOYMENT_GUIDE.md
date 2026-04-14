# Deployment Guide: Crypto Payment Gateway

This guide walks you through deploying the Crypto Payment Gateway to various hosting platforms.

## Prerequisites

1. **GitHub account** with access to this repository
2. **Node.js** knowledge (basic)
3. **Cryptocurrency wallet** (for receiving payments)
4. **API keys** for blockchain explorers (optional but recommended)

## Environment Variables

Create a `.env` file with these variables:

```bash
# Server
PORT=3000
NODE_ENV=production

# Database (SQLite for development, PostgreSQL for production)
DATABASE_URL=file:./data/payments.db  # Development
# DATABASE_URL=postgresql://user:pass@host:5432/dbname  # Production

# Wallet Configuration
# Generate a new 12-word mnemonic: https://iancoleman.io/bip39/
WALLET_MNEMONIC="your twelve word mnemonic here"

# Ethereum wallet address (fallback)
ETH_WALLET_ADDRESS=0xYourEthereumAddressHere

# API Keys for Payment Detection
ETHERSCAN_API_KEY=your_etherscan_api_key  # Get at https://etherscan.io/apis
# BLOCKCHAIR_API_KEY=your_blockchair_api_key  # For Bitcoin (optional)

# Security
WEBHOOK_SECRET=your_webhook_secret_here
ADMIN_USERNAME=admin
ADMIN_PASSWORD=strong_password_here

# Frontend URL (for CORS)
FRONTEND_URL=https://your-frontend-domain.com
```

## Deployment Options

### Option 1: Render (Recommended for Free Tier)

**Render** offers a free tier with PostgreSQL database.

1. **Sign up** at [render.com](https://render.com)
2. **Create New Web Service**
   - Connect your GitHub repository
   - Select "Web Service"
   - Repository: `ismailnyza/crypto-payment-gateway`
3. **Configure**
   - Name: `crypto-payment-gateway`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. **Add Environment Variables**
   - Copy all variables from `.env.example`
   - Set `DATABASE_URL` to Render's PostgreSQL connection string
5. **Deploy**
   - Click "Create Web Service"
   - Wait for build and deployment

**Render Database Setup**:
1. Create a PostgreSQL database in Render
2. Use the connection string as `DATABASE_URL`
3. The app will create tables on first run

### Option 2: Railway

**Railway** offers easy deployment with GitHub integration.

1. **Install Railway CLI**:
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Deploy**:
   ```bash
   railway init
   railway up
   ```

3. **Add Environment Variables**:
   ```bash
   railway variables set PORT 3000
   railway variables set WALLET_MNEMONIC "your mnemonic"
   # ... set all other variables
   ```

4. **Create Database**:
   ```bash
   railway add postgresql
   railway variables set DATABASE_URL $(railway variables get DATABASE_URL)
   ```

### Option 3: Heroku

**Heroku** requires PostgreSQL and may need credit card for free tier.

1. **Install Heroku CLI**
2. **Create app**:
   ```bash
   heroku create your-app-name
   heroku addons:create heroku-postgresql:hobby-dev
   ```

3. **Set environment variables**:
   ```bash
   heroku config:set WALLET_MNEMONIC="your mnemonic"
   heroku config:set ETHERSCAN_API_KEY="your_key"
   # ... set all variables
   ```

4. **Deploy**:
   ```bash
   git push heroku master
   ```

### Option 4: Self-Hosted (VPS)

For maximum control, deploy on your own VPS:

1. **Server setup** (Ubuntu example):
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs
   
   # Install PostgreSQL
   sudo apt install -y postgresql postgresql-contrib
   
   # Clone repository
   git clone https://github.com/ismailnyza/crypto-payment-gateway.git
   cd crypto-payment-gateway
   
   # Install dependencies
   npm install
   ```

2. **Database setup**:
   ```bash
   sudo -u postgres psql
   CREATE DATABASE payment_gateway;
   CREATE USER gateway_user WITH PASSWORD 'secure_password';
   GRANT ALL PRIVILEGES ON DATABASE payment_gateway TO gateway_user;
   \q
   ```

3. **Environment setup**:
   ```bash
   cp .env.example .env
   nano .env  # Edit with your values
   ```

4. **Run with PM2**:
   ```bash
   npm install -g pm2
   pm2 start src/index.js --name payment-gateway
   pm2 startup
   pm2 save
   ```

## Payment Detection Setup

### Ethereum Payments
1. Get Etherscan API key: https://etherscan.io/apis
2. Add `ETHERSCAN_API_KEY` to environment
3. System checks for payments every 5 minutes

### Bitcoin Payments (Optional)
1. Get Blockchair API key: https://blockchair.com/api
2. Add `BLOCKCHAIR_API_KEY` to environment
3. Update `src/services/btcDetector.js` (to be implemented)

## Testing Deployment

1. **Health check**: `GET /health`
2. **Admin access**: `http://your-domain.com/admin.html`
   - Username: `admin` (or your configured username)
   - Password: Your configured password
3. **Create test product** via admin interface
4. **Test payment flow** with Ethereum testnet

## Troubleshooting

### Database Issues
- **SQLite in production**: Not recommended. Use PostgreSQL.
- **Connection errors**: Check `DATABASE_URL` format
- **Table creation**: App creates tables on first run

### Payment Detection Not Working
- Check Etherscan API key validity
- Verify wallet addresses are correct
- Check server logs for errors

### Admin Interface Not Accessible
- Verify `ADMIN_USERNAME` and `ADMIN_PASSWORD` are set
- Check CORS settings if accessing from different domain

## Security Considerations

1. **Wallet security**: Never share your mnemonic or private keys
2. **Database**: Use strong passwords, enable SSL connections
3. **Admin credentials**: Change default username/password
4. **HTTPS**: Always use HTTPS in production
5. **Regular updates**: Keep Node.js and dependencies updated

## Monitoring

1. **Logs**: Check application logs regularly
2. **Payments**: Monitor payment detection in logs
3. **Balance**: Regularly check wallet balances
4. **Uptime**: Use uptime monitoring service

## Support

- **GitHub Issues**: https://github.com/ismailnyza/crypto-payment-gateway/issues
- **Email**: ismael@example.com (replace with your contact)

## Next Steps

1. Set up domain name and SSL certificate
2. Configure webhook endpoints for payment notifications
3. Implement Bitcoin/Solana payment detection
4. Create frontend dashboard for users
5. Add multi-currency support