import { useEffect, type ReactNode } from 'react'
import { matchPath, usePath } from './router'
import { useLang } from './i18n/LangContext'
import { useMember } from './member/MemberContext'
import { privacy } from './data/privacy'
import { features } from './config'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { useStackedSections } from './lib/useStackedSections'
import { backdropFor } from './lib/backdrops'
import { hasImageHero } from './lib/heroPages'
import { ContactButton } from './components/ContactButton'
import { Home } from './pages/Home'
import { Villas } from './pages/Villas'
import { VillaDetail } from './pages/VillaDetail'
import { Packages } from './pages/Packages'
import { HowItWorks } from './pages/HowItWorks'
import { Inquiry } from './pages/Inquiry'
import { Privacy } from './pages/Privacy'
import { NotFound } from './pages/NotFound'
import { MemberLogin } from './pages/member/MemberLogin'
import { MemberLayout } from './pages/member/MemberLayout'
import { Overview } from './pages/member/Overview'
import { NewRequest } from './pages/member/NewRequest'
import { Requests } from './pages/member/Requests'

function useRoute(): { title: string; node: ReactNode } {
  const path = usePath()
  const { t, lang } = useLang()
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
    case '/kvkk':
      return { title: privacy[lang].title, node: <Privacy /> }
    case '/uye':
      if (!features.memberPanel) break
      return signedIn
        ? { title: t.member.nav.overview, node: <MemberLayout><Overview /></MemberLayout> }
        : { title: t.nav.member, node: <MemberLogin /> }
  }

  if (features.memberPanel && path.startsWith('/uye/')) {
    if (!signedIn) return { title: t.nav.member, node: <MemberLogin /> }
    if (path === '/uye/panel') return { title: t.member.nav.overview, node: <MemberLayout><Overview /></MemberLayout> }
    if (path === '/uye/talep') return { title: t.member.nav.request, node: <MemberLayout><NewRequest /></MemberLayout> }
    if (path === '/uye/taleplerim') return { title: t.member.nav.requests, node: <MemberLayout><Requests /></MemberLayout> }
  }

  return { title: '404', node: <NotFound /> }
}

const AUTO_REVEAL = [
  '.page-hero .container > *',
  '.steps-timeline > li',
  '.faq > *',
  '.segmented',
  '.plan-panel',
  '.compare-wrap',
  '.mobile-compare',
  '.rights-row',
  '.detail-main > *',
  '.form-card',
  '.inquiry-aside',
  '.section .h-section',
].join(',')

export default function App() {
  const path = usePath()
  const { t } = useLang()
  const { title, node } = useRoute()
  useStackedSections(path)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [path])

  // Each page sits on its own softly blurred sea photograph (see club.css "Page backdrops").
  useEffect(() => {
    document.documentElement.style.setProperty('--page-bg', `url("${backdropFor(path)}")`)
  }, [path])

  useEffect(() => {
    document.title = title ? `${title} · BD Private Villa Club` : `BD Private Villa Club — ${t.brand.slogan}`
  }, [title, t])

  // Reveal content as it enters the viewport (fade + rise, images unveil).
  // Without JS every section stays visible. With reduced motion the reveal is
  // a plain fade: no movement, no scaling.
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('motion-ready')

    const seen = new WeakSet<Element>()
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            entry.target.classList.add('is-visible')
            observer?.unobserve(entry.target)
          })
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })
      : null

    const scan = () => {
      // Inner pages: tag their main blocks without touching every page file.
      document.querySelectorAll<HTMLElement>(AUTO_REVEAL).forEach((el) => {
        if (!el.hasAttribute('data-reveal') && !el.parentElement?.closest('[data-reveal]')) el.setAttribute('data-reveal', '')
      })
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        // Siblings that appear together come in one after another.
        const siblings = [...(el.parentElement?.children ?? [])].filter((c) => c.hasAttribute('data-reveal'))
        if (siblings.length > 1) el.style.setProperty('--reveal-i', String(Math.min(siblings.indexOf(el), 5)))
        if (observer) observer.observe(el)
        else el.classList.add('is-visible')
      })
    }
    scan()
    // Content that renders later (wizard steps, language switch) is picked up too.
    const mutations = new MutationObserver(scan)
    const main = document.getElementById('main') ?? document.body
    mutations.observe(main, { childList: true, subtree: true })
    return () => {
      observer?.disconnect()
      mutations.disconnect()
    }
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
      <main id="main" tabIndex={-1} className={[path === '/' && 'is-home', hasImageHero(path) && 'has-hero'].filter(Boolean).join(' ')}>
        {node}
      </main>
      <Footer />
      <ContactButton />
    </>
  )
}
