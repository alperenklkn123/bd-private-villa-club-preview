import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/club.css'
import App from './App.tsx'
import { LangProvider } from './i18n/LangContext'
import { MemberProvider } from './member/MemberContext'
import { liftIntro } from './lib/intro'
import { editing, loadContent, previewing } from './lib/liveContent'

if (import.meta.env.VITE_PANEL === '1' && (editing || previewing)) void import('./edit/frame').then((m) => (editing ? m.startEditing() : m.startPreview()))
else loadContent()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <MemberProvider>
        <App />
      </MemberProvider>
    </LangProvider>
  </StrictMode>,
)

requestAnimationFrame(liftIntro)
