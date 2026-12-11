import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { DialogHost } from '../components/Dialog'
import AdminApp from './AdminApp'
import '../styles.css'
import './admin.css'

document.documentElement.classList.add('adm')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <AdminApp />
      <DialogHost />
    </HashRouter>
  </StrictMode>,
)
