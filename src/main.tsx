import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './styles/index.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Atlas bootstrap failed: no element with id="root" in index.html');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
