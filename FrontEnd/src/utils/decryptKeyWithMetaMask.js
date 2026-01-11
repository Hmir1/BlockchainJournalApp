// src/utils/decryptKeyWithMetaMask.js

// Uses MetaMask `eth_decrypt` to decrypt the AES key for the currently connected account.
// MetaMask wants the encrypted payload as a 0x-prefixed hex string.
// Returns the decrypted key usually a base64 by metamask
export async function decryptKeyWithMetaMask(encryptedHex, account) {
  if (!window.ethereum) throw new Error('MetaMask not found');
  if (!account) throw new Error('No account connected');
  if (!encryptedHex) throw new Error('Missing encrypted key');

  const encryptedMessageHex = encryptedHex.startsWith('0x')
    ? encryptedHex
    : `0x${encryptedHex}`;

  const decrypted = await window.ethereum.request({
    method: 'eth_decrypt',
    params: [encryptedMessageHex, account],
  });

  return decrypted; // base64 AES key
}
