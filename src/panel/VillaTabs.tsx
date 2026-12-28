/** Switches villa within a screen. */
export function VillaTabs({ ids, current, screen, marked = [] }: { ids: string[]; current: string; screen: string; marked?: string[] }) {
  return (
    <nav className="tabs" aria-label="Villa seçin">
      {ids.map((id) => (
        <a key={id} href={`#${screen}/${id}`} aria-current={id === current ? 'page' : undefined} aria-label={`Villa ${id}${marked.includes(id) ? ', kaydedilmemiş değişiklik var' : ''}`}>
          {id}
          {marked.includes(id) && <i className="tab-dot" />}
        </a>
      ))}
    </nav>
  )
}
