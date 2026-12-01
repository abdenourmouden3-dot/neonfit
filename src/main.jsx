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

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <FxProvider>
        <App />
      </FxProvider>
    </StoreProvider>
  </StrictMode>,
)
