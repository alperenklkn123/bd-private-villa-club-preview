import type { VillaFacts } from '../data/villas'
import { same } from './merge'
import type { PanelApi } from './Panel'
import { Sheet } from './Sheet'
import { VillaCounts, VillaSwitches } from './VillaFields'

/** The first villas and the ones added later are kept in different sections; here they look the same. */
export function VillaSheet({ api, villaId, onClose }: { api: PanelApi; villaId: string; onClose: () => void }) {
  const added = Object.hasOwn(api.draftOf('collection').villas, villaId)
  const section = added ? 'collection' : 'villas'
  const read = (which: 'draftOf' | 'saved') => {
    const c = which === 'saved' ? api.saved.collection.value : api.draftOf('collection')
    const f = which === 'saved' ? api.saved.villas.value : api.draftOf('villas')
    return added ? c.villas[villaId].facts : f[villaId]
  }
  const facts = read('draftOf')

  const change = (next: VillaFacts) => {
    if (added) {
      const c = api.draftOf('collection')
      api.edit('collection', { ...c, villas: { ...c.villas, [villaId]: { ...c.villas[villaId], facts: next } } })
    } else api.edit('villas', { ...api.draftOf('villas'), [villaId]: next })
  }

  return (
    <Sheet title={`Villa ${villaId}`} api={api} section={section} onSave={() => api.commit(section, api.draftOf(section), `Villa ${villaId} kaydedildi.`)} onClose={onClose}>
      <VillaCounts facts={facts} change={change} />
      <h3>Özellikler</h3>
      <VillaSwitches facts={facts} change={change} />
      {!same(facts, read('saved')) && (
        <p className="hint">“Villa hakkında” yazısında da bu sayılar geçiyorsa ona dokunup düzeltin.</p>
      )}
    </Sheet>
  )
}
