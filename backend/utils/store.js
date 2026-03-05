// Simple in-memory store with expiration (10 minutes)
const store = new Map();
const EXPIRATION_MS = 10 * 60 * 1000; // 10 minutes

function generateToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function storeData(token, data) {
  const expiresAt = Date.now() + EXPIRATION_MS;
  store.set(token, { data, expiresAt });
  // Auto-clean after expiration (optional, we'll clean on access)
}

function getData(token) {
  const entry = store.get(token);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(token);
    return null;
  }
  return entry.data;
}

function deleteData(token) {
  store.delete(token);
}

// Optional: periodic cleanup (every minute)
setInterval(() => {
  const now = Date.now();
  for (const [token, { expiresAt }] of store.entries()) {
    if (now > expiresAt) store.delete(token);
  }
}, 60 * 1000);

module.exports = { generateToken, storeData, getData, deleteData };