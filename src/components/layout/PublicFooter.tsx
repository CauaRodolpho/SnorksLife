import { Link } from 'react-router'

export function PublicFooter() {
  return <footer className="mx-auto mt-8 max-w-5xl border-t border-app-border px-2 py-5 text-sm text-app-muted"><p>SnorksLife · Beta gratuito em evolução</p><nav aria-label="Informações do serviço" className="mt-2 flex flex-wrap gap-x-5 gap-y-1"><Link className="inline-flex min-h-11 items-center hover:text-app-text" to="/">Sobre o app</Link><Link className="inline-flex min-h-11 items-center hover:text-app-text" to="/privacy">Privacidade</Link><Link className="inline-flex min-h-11 items-center hover:text-app-text" to="/terms">Condições do beta</Link><Link className="inline-flex min-h-11 items-center hover:text-app-text" to="/help">Ajuda e suporte</Link><Link className="inline-flex min-h-11 items-center hover:text-app-text" to="/case-study">Sobre o projeto</Link></nav></footer>
}
