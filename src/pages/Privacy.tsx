import { useLang } from '../i18n/LangContext'
import { COMPANY, phoneDisplay, phoneLink } from '../data/contact'
import { useContent } from '../lib/liveContent'
import { privacy, type PrivacyBlock, type PrivacyText } from '../data/privacy'

/** KVKK privacy notice. The text lives in data/privacy.ts. */
export function Privacy() {
  const { lang } = useLang()
  const text = privacy[lang]
  return (
    <section className="section legal">
      <div className="container legal-inner">
        <header className="legal-head">
          <h1 className="h-page">{text.title}</h1>
          <p className="legal-updated">{text.updated}</p>
          <p>{text.intro}</p>
          {text.binding && <p className="legal-binding">{text.binding}</p>}
        </header>
        {text.sections.map((s, i) => (
          <section key={s.title} className="legal-section">
            <h2 className="h-sub">{i + 1}. {s.title}</h2>
            {s.blocks.map((b, j) => <Block key={j} block={b} text={text} />)}
            {i === 0 && <Controller text={text} />}
          </section>
        ))}
      </div>
    </section>
  )
}

function Controller({ text }: { text: PrivacyText }) {
  const { contact } = useContent()
  return (
    <dl className="legal-company">
      <div><dt>{text.company.name}</dt><dd>{COMPANY}</dd></div>
      <div><dt>{text.company.address}</dt><dd>{contact.address.join(', ')}</dd></div>
      <div><dt>{text.company.email}</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>
      <div><dt>{text.company.phone}</dt><dd><a href={phoneLink(contact.phone)}>{phoneDisplay(contact.phone)}</a></dd></div>
    </dl>
  )
}

function Block({ block, text }: { block: PrivacyBlock; text: PrivacyText }) {
  if (typeof block === 'string') return <p>{block}</p>
  if ('list' in block) {
    return (
      <ul>
        {block.list.map((item) =>
          typeof item === 'string' ? <li key={item}>{item}</li> : <li key={item[0]}><strong>{item[0]}</strong> {item[1]}</li>,
        )}
      </ul>
    )
  }
  return (
    <div className="legal-uses">
      {block.uses.map((u) => (
        <div key={u.data} className="legal-use">
          <h3>{u.data}</h3>
          <dl>
            <div><dt>{text.useLabels.purpose}</dt><dd>{u.purpose}</dd></div>
            <div><dt>{text.useLabels.basis}</dt><dd>{u.basis}</dd></div>
          </dl>
        </div>
      ))}
    </div>
  )
}
