require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const basicAuth = require('basic-auth');
const db = require('./db/database');
const { checkAllPendingPayments } = require('./services/ethDetector');
const { deriveAddress } = require('./services/wallet');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(bodyParser.json());
app.use(express.static('public'));

// Basic admin authentication middleware
const auth = (req, res, next) => {
  const user = basicAuth(req);
  if (!user || user.name !== process.env.ADMIN_USERNAME || user.pass !== process.env.ADMIN_PASSWORD) {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required.');
  }
  next();
};

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Admin routes
app.get('/admin/products', auth, async (req, res) => {
  try {
    const products = await db.getAllProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/admin/products', auth, async (req, res) => {
  try {
    const { name, description, price_usd, file_url } = req.body;
    if (!name || !price_usd || !file_url) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const product = await db.createProduct({ name, description, price_usd, file_url });
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Public routes
app.get('/products', async (req, res) => {
  try {
    const products = await db.getAllProducts();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/payments/create', async (req, res) => {
  try {
    const { product_id, currency } = req.body;
    let address;
    let derivation_index = null;
    // Generate unique address for Ethereum, static for others
    if (currency === 'eth') {
      derivation_index = await db.getNextDerivationIndex();
      address = deriveAddress(derivation_index);
    } else {
      const wallets = {
        btc: process.env.BTC_WALLET_ADDRESS,
        sol: process.env.SOL_WALLET_ADDRESS
      };
      address = wallets[currency];
      if (!address) {
        return res.status(400).json({ error: 'Unsupported currency' });
      }
    }
    const payment = await db.createPayment({ 
      product_id, 
      currency, 
      address, 
      derivation_index,
      expected_amount: null // TODO: calculate based on product price
    });
    res.json({ payment_id: payment.id, address, currency, derivation_index });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/payments/:id/status', async (req, res) => {
  try {
    const payment = await db.getPayment(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    // TODO: Check blockchain for transaction
    res.json({ status: payment.status, ...payment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/payments/:id/download', async (req, res) => {
  try {
    const payment = await db.getPaymentWithProduct(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    if (payment.status !== 'confirmed') {
      return res.status(403).json({ error: 'Payment not confirmed' });
    }
    // Redirect to file URL
    res.redirect(payment.file_url);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize database and start server
async function start() {
  await db.init();
  // Start payment detection (runs every 5 minutes via setInterval in ethDetector)
  checkAllPendingPayments();
  app.listen(PORT, () => {
    console.log(`Crypto Payment Gateway running on port ${PORT}`);
  });
}

start().catch(console.error);