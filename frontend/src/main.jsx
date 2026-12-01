import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './three-d.css';
import App from './App.jsx';
import { initTheme } from './utils/theme';
import { initTilt } from './utils/tilt';

initTheme();
initTilt();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);