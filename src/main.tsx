import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter } from 'react-router-dom'
import { DEMO } from './supabase'
import { DialogHost } from './components/Dialog'
import { AuthProvider } from './auth'
import App from './App'
import './styles.css'
import './theme.css'

const Router = DEMO ? MemoryRouter : HashRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <App />
        <DialogHost />
      </AuthProvider>
    </Router>
  </StrictMode>,
)
