import { useEffect, type ReactNode } from 'react'
import { matchPath, usePath } from './router'
import { useLang } from './i18n/LangContext'
import { useMember } from './member/MemberContext'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { Villas } from './pages/Villas'
import { VillaDetail } from './pages/VillaDetail'
import { Packages } from './pages/Packages'
import { HowItWorks } from './pages/HowItWorks'
import { Inquiry } from './pages/Inquiry'
import { NotFound } from './pages/NotFound'
import { MemberLogin } from './pages/member/MemberLogin'
import { MemberLayout } from './pages/member/MemberLayout'
import { Overview } from './pages/member/Overview'
import { NewRequest } from './pages/member/NewRequest'
import { Requests } from './pages/member/Requests'

function useRoute(): { title: string; node: ReactNode } {
  const path = usePath()
  const { t } = useLang()
  const { signedIn } = useMember()

  const villa = matchPath('/villalar/:id', path)
  if (villa) return { title: t.common.villaName(villa.id), node: <VillaDetail key={villa.id} id={villa.id} /> }

  switch (path) {
    case '/':
      return { title: '', node: <Home /> }
    case '/villalar':
      return { title: t.nav.villas, node: <Villas /> }
    case '/paketler':
      return { title: t.nav.packages, node: <Packages /> }
    case '/nasil-calisir':
      return { title: t.nav.how, node: <HowItWorks /> }
    case '/bilgi-talebi':
      return { title: t.nav.inquiry, node: <Inquiry /> }
    case '/uye':
      return signedIn
        ? { title: t.member.nav.overview, node: <MemberLayout><Overview /></MemberLayout> }
        : { title: t.nav.member, node: <MemberLogin /> }
  }

  if (path.startsWith('/uye/')) {
    if (!signedIn) return { title: t.nav.member, node: <MemberLogin /> }
    if (path === '/uye/panel') return { title: t.member.nav.overview, node: <MemberLayout><Overview /></MemberLayout> }
    if (path === '/uye/talep') return { title: t.member.nav.request, node: <MemberLayout><NewRequest /></MemberLayout> }
    if (path === '/uye/taleplerim') return { title: t.member.nav.requests, node: <MemberLayout><Requests /></MemberLayout> }
  }

  return { title: '404', node: <NotFound /> }
}

export default function App() {
  const path = usePath()
  const { t } = useLang()
  const { title, node } = useRoute()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])

  useEffect(() => {
    document.title = title ? `${title} · BD Private Villa Club` : `BD Private Villa Club — ${t.brand.slogan}`
  }, [title, t])

  // Reveal content as it enters the viewport. This is intentionally progressive:
  // without JS, or with reduced motion enabled, every section remains visible.
  useEffect(() => {
    const root = document.documentElement
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('motion-ready')
      return
    }
    root.classList.add('motion-ready')
    const targets = [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' })
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [path])

  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => {
        e.preventDefault()
        document.getElementById('main')?.focus()
      }}>
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className={path === '/' ? 'is-home' : ''}>
        {node}
      </main>
      <Footer />
    </>
  )
}
