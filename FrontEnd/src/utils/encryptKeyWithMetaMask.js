// src/utils/encryptKeyWithMetaMask.js
import { encrypt } from '@metamask/eth-sig-util';
import { bufferToHex } from 'ethereumjs-util';

// Encrypts the AES key using MetaMask’s encryption public key for theaccount.
// Flow:
// 1) it will ask MetaMask for the account’s encryption public key
// 2) secondly, it'll encrypt the AES key (base64 string) using MetaMasks supported scheme
// 3) Will return the encrypted payload as a 0x-prefixed hex string (what eth_decrypt expects)
export async function encryptKeyWithMetaMask(rawKeyBase64, account) {
  if (!window.ethereum) throw new Error('MetaMask not found');

  const publicKey = await window.ethereum.request({
    method: 'eth_getEncryptionPublicKey',
    params: [account],
  });

  const encryptedObject = encrypt({
    publicKey,
    data: rawKeyBase64,
    version: 'x25519-xsalsa20-poly1305',
  });

  // Convert the JSON to UTF-8 and then to hex
  return bufferToHex(Buffer.from(JSON.stringify(encryptedObject), 'utf8'));
}
