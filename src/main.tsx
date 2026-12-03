import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/auth.css'
import './styles/pages.css'
import './styles/modals.css'
import './styles/scale.css'
import './styles/bendahara.css'
import './styles/bendahara-modals.css'
import './styles/cabor.css'
import './styles/cabor-modals.css'
import './styles/sekretaris.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
