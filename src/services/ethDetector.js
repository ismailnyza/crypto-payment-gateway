const axios = require('axios');
const db = require('../db/database');

const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;

async function checkEthereumPayment(address, paymentId) {
  if (!ETHERSCAN_API_KEY) {
    console.warn('ETHERSCAN_API_KEY not set, skipping Ethereum payment detection');
    return;
  }
  
  try {
    const url = `https://api.etherscan.io/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&sort=asc&apikey=${ETHERSCAN_API_KEY}`;
    const response = await axios.get(url);
    if (response.data.status !== '1') {
      // No transactions or error
      return;
    }
    const txs = response.data.result;
    // Filter for incoming transactions (to address)
    const incoming = txs.filter(tx => tx.to.toLowerCase() === address.toLowerCase());
    if (incoming.length > 0) {
      // Assume first incoming transaction is the payment
      const tx = incoming[0];
      console.log(`Found transaction for payment ${paymentId}: ${tx.hash}`);
      await db.updatePaymentStatus(paymentId, 'confirmed', tx.hash);
      // TODO: Trigger webhook or delivery
    }
  } catch (error) {
    console.error('Error checking Ethereum payments:', error.message);
  }
}

async function checkAllPendingPayments() {
  try {
    const pending = await db.getPendingPayments('eth');
    for (const payment of pending) {
      await checkEthereumPayment(payment.address, payment.id);
    }
    console.log(`Checked ${pending.length} pending Ethereum payments`);
  } catch (error) {
    console.error('Error in payment detection:', error);
  }
}

// Run every 5 minutes
setInterval(checkAllPendingPayments, 5 * 60 * 1000);

module.exports = { checkEthereumPayment, checkAllPendingPayments };