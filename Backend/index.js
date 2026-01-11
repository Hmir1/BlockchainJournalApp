require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Small helper: pick the first env var that exists.
// This saves you from "why is it undefined" moments.
function pickEnv(...keys) {
  for (const k of keys) {
    if (process.env[k]) return process.env[k];
  }
  return '';
}

/**
 * Upload a JSON object to Pinata (IPFS) and return the CID (IpfsHash).
 *
 * Supports a couple common env var names, because Pinata docs / tutorials
 * use different ones.
 */
async function uploadJSONToPinata(json) {
  const apiKey = pickEnv('PINATA_API_KEY', 'PINATA_KEY');
  const secretKey = pickEnv(
    'PINATA_SECRET_API_KEY',
    'PINATA_SECRET_KEY',
    'PINATA_API_SECRET',
    'PINATA_SECRET'
  );
  const jwt = pickEnv('PINATA_JWT');

  // You can authenticate either with JWT *or* key/secret.
  const usingJwt = Boolean(jwt);
  const usingKeySecret = Boolean(apiKey && secretKey);

  if (!usingJwt && !usingKeySecret) {
    throw new Error(
      'Missing Pinata credentials in Backend/.env. Add PINATA_JWT OR (PINATA_API_KEY + PINATA_SECRET_API_KEY).'
    );
  }

  const headers = {
    'Content-Type': 'application/json',
  };

  if (usingJwt) {
    headers.Authorization = `Bearer ${jwt}`;
  } else {
    headers.pinata_api_key = apiKey;
    headers.pinata_secret_api_key = secretKey;
  }

  const res = await axios.post('https://api.pinata.cloud/pinning/pinJSONToIPFS', json, {
    headers,
    timeout: 30_000,
  });

  return res.data.IpfsHash;
}

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

// this is when frontend hits this to store the encrypted payload on IPFS (via Pinata).
app.post('/ipfs', async (req, res) => {
  const { encryptedContent, encryptedKey } = req.body;

  if (!encryptedContent || !encryptedKey) {
    return res.status(400).json({ error: 'Missing encryptedContent/encryptedKey' });
  }

  try {
    const ipfsHash = await uploadJSONToPinata({ encryptedContent, encryptedKey });
    res.json({ ipfsHash });
  } catch (err) {
    console.error('IPFS upload error:', err.response?.data || err.message);
    res.status(500).json({ error: err.message || 'Upload failed' });
  }
});

/**
 * (Optional) legacy in-memory endpoints.
 * this is not used by the "on-chain" frontend, but I kept them because I think they're handy
 * incase if you ever want to test without deploying the contract.
 */
let documents = [];

app.get('/documents', (req, res) => {
  const account = String(req.query.account || '').toLowerCase();
  const list = account
    ? documents.filter((d) => String(d.address).toLowerCase() === account)
    : documents;

  res.json(list);
});

app.post('/documents', async (req, res) => {
  const { title, encryptedContent, encryptedKey, address } = req.body;
  if (!title || !encryptedContent || !encryptedKey || !address) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    const ipfsHash = await uploadJSONToPinata({ encryptedContent, encryptedKey });
    const id = Date.now().toString();

    const doc = {
      id,
      title,
      ipfsHash,
      address,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    documents.unshift(doc);
    res.json(doc);
  } catch (err) {
    console.error('IPFS upload error:', err.response?.data || err.message);
    res.status(500).json({ error: err.message || 'Create failed' });
  }
});

app.put('/documents/:id', async (req, res) => {
  const { id } = req.params;
  const { title, encryptedContent, encryptedKey, address } = req.body;

  if (!title || !encryptedContent || !encryptedKey || !address) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const idx = documents.findIndex((d) => d.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });

  if (String(documents[idx].address).toLowerCase() !== String(address).toLowerCase()) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const ipfsHash = await uploadJSONToPinata({ encryptedContent, encryptedKey });

    documents[idx] = {
      ...documents[idx],
      title,
      ipfsHash,
      updatedAt: new Date().toISOString(),
    };

    res.json(documents[idx]);
  } catch (err) {
    console.error('IPFS upload error:', err.response?.data || err.message);
    res.status(500).json({ error: err.message || 'Update failed' });
  }
});

app.delete('/documents/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = documents.length;
  documents = documents.filter((doc) => doc.id !== id);

  if (documents.length === initialLength) {
    return res.status(404).json({ error: 'Not found' });
  }

  res.json({ message: 'Deleted' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
