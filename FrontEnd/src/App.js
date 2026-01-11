import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ethers } from 'ethers';

import Login from './components/Login';
import DocumentList from './components/DocumentList';
import DocumentEditor from './components/DocumentEditor';

import { encryptAES } from './utils/encryptAES';
import { decryptAES } from './utils/decryptAES';
import { encryptKeyWithMetaMask } from './utils/encryptKeyWithMetaMask';
import { decryptKeyWithMetaMask } from './utils/decryptKeyWithMetaMask';

import { JOURNAL_ABI } from './contracts/journalAbi';

// main App controls auth (MetaMask), document list, and editor state.
function App() {
  const [account, setAccount] = useState(null); // Tracks connected wallet address
  const [documents, setDocuments] = useState([]);// On-chain document metadata list like title ipfsHash etc
  const [currentDoc, setCurrentDoc] = useState(null);  // Currently open doc
  const [loading, setLoading] = useState(false);  //acts as a loading flag for refresh/save/delete/open.

  // to keep a contract instance around, but don't fully trust it if the user switches networks.
  const [journal, setJournal] = useState(null);

  const backendUrl = useMemo(
    () => process.env.REACT_APP_BACKEND_URL || 'http://localhost:5050',
    []
  );

  const ipfsGateway = useMemo(
    () => process.env.REACT_APP_IPFS_GATEWAY || 'https://gateway.pinata.cloud/ipfs',
    []
  );

  const journalAddress = process.env.REACT_APP_JOURNAL_ADDRESS;
  const expectedChainId = Number(process.env.REACT_APP_CHAIN_ID || 31337); // 31337 = Hardhat local

  function prettyChainName(chainId) {
    if (chainId === 1) return 'Ethereum Mainnet';
    if (chainId === 11155111) return 'Sepolia';
    if (chainId === 31337) return 'Localhost 8545 (Hardhat)';
    return `chainId ${chainId}`;
  }

  // this will create a fresh provider/contract 
  async function initContract() {
    if (!window.ethereum) throw new Error('MetaMask not found');
    if (!journalAddress) throw new Error('Missing REACT_APP_JOURNAL_ADDRESS in FrontEnd/.env.local');
    if (!ethers.isAddress(journalAddress)) {
      throw new Error(`Invalid contract address: ${journalAddress}`);
    }

    // grab the current chain metamask is on
    const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
    const currentChainId = Number(chainIdHex);

    if (expectedChainId && currentChainId !== expectedChainId) {
      throw new Error(
        `Wrong network. You are on ${prettyChainName(currentChainId)} but the app expects ${prettyChainName(
          expectedChainId
        )}. Switch networks in MetaMask and refresh the page.`
      );
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    const contract = new ethers.Contract(journalAddress, JOURNAL_ABI, signer);
    setJournal(contract);
    return contract;
  }

  async function refreshDocuments(addr = account, contract = journal) {
    if (!addr) return;
    try {
      setLoading(true);

      // if we dont have a contract yet, re-init.
      if (!contract) contract = await initContract();

      const entries = await contract.getEntries(addr);

      const mapped = (entries || []).map((e, i) => ({
        id: String(i), // index inside the user's on-chain array
        title: e.title,
        ipfsHash: e.ipfsHash,
        updatedAt: new Date(Number(e.timestamp) * 1000).toISOString(),
        isPublic: e.isPublic,
      }));

      // newest first (shouldnt change onchain index id)
      mapped.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
      setDocuments(mapped);
    } catch (err) {
      console.error(err);
      alert(
        err?.message ||
          'Failed to load documents from the contract. Make sure MetaMask is on the same network where you deployed Journal.sol.'
      );
    } finally {
      setLoading(false);
    }
  }

  // this is for autorefreshing after logging in
  
  useEffect(() => {
    if (!account) return;

    (async () => {
      try {
        const contract = await initContract();
        await refreshDocuments(account, contract);
      } catch (e) {
        console.error(e);
        alert(e.message || 'Contract init failed');
      }
    })();
  }, [account]);

  // Reload page on chain/account changes.
  // Guys I think this is kindathe simplest “always correct” fix for stale provider/signer issues.
  useEffect(() => {
    if (!window.ethereum) return;

    const onChainChanged = () => window.location.reload();
    const onAccountsChanged = () => window.location.reload();

    window.ethereum.on('chainChanged', onChainChanged);
    window.ethereum.on('accountsChanged', onAccountsChanged);

    return () => {
      window.ethereum.removeListener('chainChanged', onChainChanged);
      window.ethereum.removeListener('accountsChanged', onAccountsChanged);
    };
  }, []);

  const handleLogin = (addr) => setAccount(addr);

  const handleNew = () => {
    const title = prompt('Enter new document title:');
    if (!title) return;

    setCurrentDoc({ id: null, title: title.trim(), content: '' });
  };

  const openAndDecrypt = async (docMeta) => {
    try {
      setLoading(true);

      // for pulling encrypted JSON from IPFS.
      const url = `${ipfsGateway}/${docMeta.ipfsHash}`;
      const ipfsRes = await axios.get(url, { timeout: 30_000 });

      const { encryptedContent, encryptedKey } = ipfsRes.data || {};
      if (!encryptedContent || !encryptedKey) {
        throw new Error('IPFS payload missing encryptedContent/encryptedKey');
      }

      // Ask MetaMask to decrypt the AES key.
      const rawKeyBase64 = await decryptKeyWithMetaMask(encryptedKey, account);

      // Decrypt the content locally in the browser(Hopefully it works)
      const plainText = decryptAES(encryptedContent, rawKeyBase64);

      setCurrentDoc({
        id: docMeta.id,
        title: docMeta.title,
        content: plainText,
      });
    } catch (err) {
      console.error(err);
      alert('Failed to open document. Make sure MetaMask is unlocked and the IPFS gateway is reachable.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (doc) => {
    try {
      setLoading(true);

      // Re-inits contract right before writing.
      const contract = await initContract();

      // 1) Encrypt the text with AES
      const { encryptedContent, rawKey } = encryptAES(doc.content || '');

      // 2) Encrypt the AES key with MetaMasks public key
      const encryptedKey = await encryptKeyWithMetaMask(rawKey, account);

      // 3) Upload encrypted payload to IPFS (Pinata)
      const ipfsRes = await axios.post(`${backendUrl}/ipfs`, {
        encryptedContent,
        encryptedKey,
      });

      const ipfsHash = ipfsRes.data?.ipfsHash;
      if (!ipfsHash) throw new Error('Backend did not return ipfsHash');

      // 4) Store just the pointer (CID) + title on-chain
      const isUpdate = doc.id !== null && doc.id !== undefined;
      const safeTitle = String(doc.title || '').trim() || 'Untitled';

      if (isUpdate) {
        const tx = await contract.updateEntry(Number(doc.id), ipfsHash, safeTitle, false);
        await tx.wait();
      } else {
        const tx = await contract.createEntry(ipfsHash, safeTitle, false);
        await tx.wait();
      }

      setCurrentDoc(null);
      await refreshDocuments(account, contract);
    } catch (err) {
      console.error(err);

      // Attempts to normalize ethers + axios errors
      
      const rawMsg = err?.shortMessage || err?.response?.data?.error || err?.message || 'Save failed';
      const helpfulMsg = rawMsg.includes('network changed')
        ? `Save failed because the network changed while saving. Make sure MetaMask stays on ${prettyChainName(
            expectedChainId
          )}, refresh the page, then try again.`
        : rawMsg;

      alert(`Save failed: ${helpfulMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);

      const contract = await initContract();
      const tx = await contract.deleteEntry(Number(id));
      await tx.wait();

      await refreshDocuments(account, contract);
    } catch (err) {
      console.error(err);
      const msg = err?.shortMessage || err?.message || 'Delete failed';
      alert(`Delete failed: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      {!account ? (
        <Login onLogin={handleLogin} />
      ) : currentDoc ? (
        <DocumentEditor
          document={currentDoc}
          onSave={handleSave}
          onBack={() => setCurrentDoc(null)}
          isSaving={loading}
        />
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1 className="m-0">📝 Blockchain Journal</h1>
            <button
              className="btn btn-outline-secondary"
              onClick={() => refreshDocuments(account, journal)}
              disabled={loading}
            >
              {loading ? 'Loading…' : 'Refresh'}
            </button>
          </div>

          <p className="text-muted">
            Connected as <strong>{account}</strong>
          </p>

          <DocumentList
            documents={documents}
            onOpen={openAndDecrypt}
            onNew={handleNew}
            onDelete={handleDelete}
            loading={loading}
          />
        </>
      )}
    </div>
  );
}

export default App;
