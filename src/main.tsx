import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import './app/i18n'
import './app/monitoring'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
