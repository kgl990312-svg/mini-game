import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './css/tokens.css';
import './css/base.css';
import './css/components.css';
import './css/pages.css';
import './css/mobile.css';
import { setupMobileTouch } from './lib/mobileTouch.js';
import App from './App.jsx';

setupMobileTouch();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
