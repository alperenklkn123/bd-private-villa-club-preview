import type { Section } from './describe'
import { Dock } from './Dock'
import type { PanelApi } from './Panel'

/** Appears once something is changed on a screen with fields. */
export function SaveBar({ api, section, onSave }: { api: PanelApi; section: Section; onSave: () => void }) {
  if (!api.isDirty(section)) return null
  return (
    <Dock><div className="bar" role="region" aria-label="Kaydedilmemiş değişiklik">
      <p><strong>Kaydedilmedi</strong></p>
      <div className="bar-acts">
        <button type="button" className="btn btn-quiet" disabled={api.busy} onClick={() => api.discard(section)}>Vazgeç</button>
        <button type="button" className="btn btn-main" disabled={api.busy} onClick={onSave}>{api.busy ? 'Kaydediliyor…' : 'Kaydet'}</button>
      </div>
    </div></Dock>
  )
}
