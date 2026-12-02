import { useState } from 'react'
import type { Suggestion } from './suggestions'

export function SuggestionPicker<T>({ suggestions, onSelect, onReset }: { suggestions: Suggestion<T>[]; onSelect: (value: T) => void; onReset: () => void }) {
  const [selected, setSelected] = useState('')
  return <div className="space-y-2 rounded-xl border border-app-border bg-surface-muted/40 p-3">
    <label className="grid gap-2 text-sm font-medium">Começar com uma sugestão
      <select value={selected} onChange={event => setSelected(event.target.value)} className="min-h-11 w-full rounded-xl border border-app-border bg-surface px-3">
        <option value="">Escolha um exemplo</option>
        {suggestions.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </label>
    {selected && <p className="text-xs leading-5 text-app-muted">{suggestions.find(item => item.id === selected)?.detail}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={!selected} onClick={() => { const item = suggestions.find(item => item.id === selected); if (item) onSelect(structuredClone(item.values)) }} className="min-h-11 rounded-xl bg-app-primary px-3 text-sm font-semibold text-white disabled:opacity-40">Usar sugestão</button>
      <button type="button" onClick={() => { setSelected(''); onReset() }} className="min-h-11 rounded-xl border border-app-border px-3 text-sm font-semibold">Criar do zero</button>
    </div>
    <p className="text-xs leading-5 text-app-muted">Tudo pode ser alterado. Só será salvo ao confirmar o formulário. Usar outra sugestão substitui o rascunho atual.</p>
  </div>
}
