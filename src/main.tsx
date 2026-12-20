import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import '@fontsource/dm-mono/latin-400.css'
import '@fontsource/dm-mono/latin-500.css'
import '@fontsource-variable/inter'
import './index.css'
import App from './App.tsx'
import { StoreProvider } from './lib/store'
import { registerSW } from 'virtual:pwa-register'
import { installSpeechWatchers } from './lib/speech'
import { warmAudioCache } from './lib/audioCache'

registerSW({ immediate: true })
installSpeechWatchers()
// Alle Aufnahmen für offline vorhalten, sobald die App läuft
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then(() => window.setTimeout(() => void warmAudioCache(), 1500)).catch(() => {})
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)
