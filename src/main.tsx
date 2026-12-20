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

registerSW({ immediate: true })
installSpeechWatchers()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)
