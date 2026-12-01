import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Polices intégrées à l'app (fonctionnent hors ligne)
import '@fontsource/unbounded/latin-600.css'
import '@fontsource/unbounded/latin-800.css'
import '@fontsource/outfit/latin-400.css'
import '@fontsource/outfit/latin-500.css'
import '@fontsource/outfit/latin-600.css'
import '@fontsource/outfit/latin-700.css'
import './index.css'
import { StoreProvider } from './store.jsx'
import { FxProvider } from './components/Fx.jsx'
import App from './App.jsx'
import { registerSW } from 'virtual:pwa-register'

// Mise à jour automatique : dès qu'une nouvelle version est en ligne,
// l'app la télécharge et se recharge toute seule (plus besoin de fermer/rouvrir).
// On revérifie aussi toutes les heures si l'app reste ouverte longtemps.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) { if (reg) setInterval(() => reg.update(), 60 * 60 * 1000) },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <FxProvider>
        <App />
      </FxProvider>
    </StoreProvider>
  </StrictMode>,
)
