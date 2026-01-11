// src/utils/encryptAES.js
import crypto from 'crypto';

// Encrypts a string using AES-256-CBC.
// is gonna generate a fresh random key + IV every time you save 
// Returns:
//  - encryptedContent: JSON string containing { iv, data } (both base64)
//  - rawKey: the AES key as base64 (this gets encrypted with MetaMask and stored)
export function encryptAES(text) {
  const key = crypto.randomBytes(32); // AES-256 key
  const iv = crypto.randomBytes(16);  // AES IV

  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');

  return {
    encryptedContent: JSON.stringify({
      iv: iv.toString('base64'),
      data: encrypted,
    }),
    rawKey: key.toString('base64'), // for encryption with MetaMask
  };
}
