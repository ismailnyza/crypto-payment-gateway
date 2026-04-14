const { ethers } = require('ethers');

// Load mnemonic from environment
const MNEMONIC = process.env.WALLET_MNEMONIC;
let hdNode = null;

function getHDNode() {
  if (!MNEMONIC) {
    throw new Error('WALLET_MNEMONIC environment variable not set');
  }
  if (!hdNode) {
    hdNode = ethers.HDNodeWallet.fromPhrase(MNEMONIC);
  }
  return hdNode;
}

// Derive address for a payment index (0-based)
function deriveAddress(index) {
  const hd = getHDNode();
  const child = hd.deriveChild(index);
  return child.address;
}

// Derive private key (should be kept secret, used for moving funds if needed)
function derivePrivateKey(index) {
  const hd = getHDNode();
  const child = hd.deriveChild(index);
  return child.privateKey;
}

module.exports = { deriveAddress, derivePrivateKey };