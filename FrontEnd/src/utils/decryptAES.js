// src/utils/decryptAES.js
import crypto from 'crypto';

/**
 * Decrypts AES-encrypted content using a base64 AES key.
 * @param {string} encryptedContent - JSON string with { iv, data }
 * @param {string} base64Key - AES key in base64 format
 * @returns {string} Decrypted plain text
 */
export function decryptAES(encryptedContent, base64Key) {
  const { iv, data } = JSON.parse(encryptedContent);
  const key = Buffer.from(base64Key, 'base64');
  const ivBuffer = Buffer.from(iv, 'base64');

  const decipher = crypto.createDecipheriv('aes-256-cbc', key, ivBuffer);
  let decrypted = decipher.update(data, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
