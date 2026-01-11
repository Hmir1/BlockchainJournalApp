import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

export default function Login({ onLogin }) {
  const handleConnect = async () => {
    if (!window.ethereum) {
      alert('MetaMask not detected. Please install it to continue.');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      onLogin(accounts[0]);
    } catch (err) {
      console.error('MetaMask connection failed:', err);
      alert('Connection request was rejected. Please try again.');
    }
  };

  return (
    <div className="d-flex vh-100 bg-light justify-content-center align-items-center">
      <div className="card shadow-lg p-4" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="card-body text-center">
          <h2 className="card-title mb-3">🔐 Blockchain Journal</h2>
          <p className="text-muted mb-4">
            Securely log and access your documents with MetaMask.
          </p>
          <button
            className="btn btn-outline-primary btn-lg w-100"
            onClick={handleConnect}
          >
            Connect MetaMask Wallet
          </button>
          <p className="mt-3 text-muted" style={{ fontSize: '0.9rem' }}>
            MetaMask is required to access your encrypted documents.
          </p>
        </div>
      </div>
    </div>
  );
}
