import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff } from 'lucide-react'

type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}
type VoiceWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }

export function VoiceInput({ disabled, onTranscript }: { disabled: boolean; onTranscript: (text: string) => void }) {
  const recognition = useRef<Recognition | null>(null)
  const [active, setActive] = useState(false)
  const [status, setStatus] = useState('')
  const browser = window as VoiceWindow
  const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
  function stop() {
    const instance = recognition.current
    recognition.current = null
    if (instance) {
      instance.onresult = null
      instance.onerror = null
      instance.onend = null
      instance.abort()
    }
    setActive(false)
  }
  useEffect(() => {
    if (disabled) stop()
  }, [disabled])
  useEffect(() => () => {
    const instance = recognition.current
    if (instance) {
      instance.onresult = null
      instance.onerror = null
      instance.onend = null
      instance.abort()
    }
  }, [])
  function start() {
    if (active) { stop(); setStatus('Ditado interrompido.'); return }
    if (!Speech || disabled) return
    if (!window.confirm('O reconhecimento de voz é fornecido pelo navegador e pode usar um serviço externo. Evite ditar dados sensíveis. O texto ficará editável antes do envio. Deseja continuar?')) return
    const instance = new Speech()
    instance.lang = 'pt-BR'
    instance.continuous = false
    instance.interimResults = false
    instance.onresult = event => {
      const text = Array.from(event.results).slice(event.resultIndex).filter(result => result.isFinal).map(result => result[0].transcript).join(' ').trim()
      if (text) { onTranscript(text); setStatus('Ditado inserido. Revise antes de enviar.') }
    }
    instance.onerror = () => { setActive(false); setStatus('Não foi possível reconhecer a voz. Confira a permissão do microfone ou digite sua mensagem.') }
    instance.onend = () => { if (recognition.current === instance) recognition.current = null; setActive(false) }
    try { recognition.current = instance; instance.start(); setActive(true); setStatus('Ouvindo…') }
    catch { recognition.current = null; setActive(false); setStatus('Não foi possível iniciar o ditado.') }
  }
  return <div className="flex flex-col items-center gap-1">
    <button type="button" disabled={disabled || !Speech} aria-label={active ? 'Interromper ditado' : 'Ditar mensagem'} aria-pressed={active} title={Speech ? 'Ditado por voz' : 'Ditado indisponível neste navegador'} onClick={start} className="grid size-11 shrink-0 place-items-center rounded-xl border border-app-border text-app-muted disabled:opacity-40 hover:bg-surface-muted">
      {active ? <MicOff size={18}/> : <Mic size={18}/>}
    </button>
    <span className="sr-only" role="status">{status || (!Speech ? 'Ditado indisponível. Use o teclado.' : '')}</span>
  </div>
}
