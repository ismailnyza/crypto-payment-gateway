const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dbPath = process.env.DATABASE_URL || path.join(__dirname, '../../data/payments.db');
let db;

function init() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        reject(err);
        return;
      }
      console.log('Connected to SQLite database');
      createTables().then(resolve).catch(reject);
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function createTables() {
  await run(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      price_usd REAL NOT NULL,
      file_url TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await run(`
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      currency TEXT NOT NULL,
      address TEXT NOT NULL,
      derivation_index INTEGER UNIQUE,
      expected_amount REAL,
      tx_hash TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products (id)
    )
  `);
  console.log('Tables created/verified');
}

async function getAllProducts() {
  return all('SELECT * FROM products ORDER BY created_at DESC');
}

async function createProduct(product) {
  const id = uuidv4();
  const { name, description, price_usd, file_url } = product;
  await run(
    'INSERT INTO products (id, name, description, price_usd, file_url) VALUES (?, ?, ?, ?, ?)',
    [id, name, description, price_usd, file_url]
  );
  return { id, ...product };
}

async function getProduct(id) {
  return get('SELECT * FROM products WHERE id = ?', id);
}

async function createPayment(payment) {
  const id = uuidv4();
  const { product_id, currency, address, derivation_index, expected_amount } = payment;
  await run(
    'INSERT INTO payments (id, product_id, currency, address, derivation_index, expected_amount) VALUES (?, ?, ?, ?, ?, ?)',
    [id, product_id, currency, address, derivation_index, expected_amount]
  );
  return { id, product_id, currency, address, derivation_index, expected_amount, status: 'pending' };
}

async function getPayment(id) {
  return get('SELECT * FROM payments WHERE id = ?', id);
}

async function getPaymentWithProduct(id) {
  return get(`
    SELECT payments.*, products.name, products.file_url 
    FROM payments 
    JOIN products ON payments.product_id = products.id 
    WHERE payments.id = ?
  `, id);
}

async function updatePaymentStatus(id, status, tx_hash = null) {
  await run(
    'UPDATE payments SET status = ?, tx_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, tx_hash, id]
  );
}

async function getPendingPayments(currency = null) {
  let query = 'SELECT * FROM payments WHERE status = ?';
  const params = ['pending'];
  if (currency) {
    query += ' AND currency = ?';
    params.push(currency);
  }
  return all(query, params);
}

async function getNextDerivationIndex() {
  const result = await get('SELECT MAX(derivation_index) as max FROM payments');
  return (result?.max ?? -1) + 1;
}

module.exports = {
  init,
  getAllProducts,
  createProduct,
  getProduct,
  createPayment,
  getPayment,
  getPaymentWithProduct,
  updatePaymentStatus,
  getPendingPayments,
  getNextDerivationIndex
};