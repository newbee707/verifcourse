import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Polyfill pour process.env dans le navigateur
if (typeof window !== 'undefined') {
  (window as any).process = { env: {} };
}

console.log("CartCheck: Application loading...");

try {
  const rootElement = document.getElementById('root');
  if (!rootElement) throw new Error("Élément 'root' non trouvé dans le DOM.");
  
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  console.log("CartCheck: Application rendered successfully.");
} catch (error) {
  console.error("CartCheck: Erreur lors du rendu de l'application:", error);
  document.body.innerHTML = `<div style="padding: 20px; color: red;"><h1>Erreur de chargement</h1><p>${error}</p></div>`;
}
