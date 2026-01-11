import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Buffer } from 'buffer';

// this is to ensure buffer is available for crypto utilities in the browser
window.Buffer = Buffer;

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
