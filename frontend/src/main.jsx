import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource-variable/fraunces';
import './index.css';
import './finora.css';
import App from './App.jsx';
import { initTilt } from './utils/tilt';

initTilt();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);