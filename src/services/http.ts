const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function http<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try { response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    signal: init?.signal ?? AbortSignal.timeout(60000),
  }) } catch {
    throw new ApiError(0, 'Não foi possível conectar ao serviço. Confira sua internet e aguarde um minuto. Antes de repetir um cadastro, veja se ele foi salvo.')
  }

  if (!response.ok) {
    let message = `Erro na API (${response.status})`
    try {
      const data = (await response.json()) as { message?: string; requestId?: string }
      if (data.message) message = data.message
      if (data.requestId) message += ` Referência para o suporte: ${data.requestId}`
    } catch {
      // Mantém a mensagem padrão quando a resposta não é JSON.
    }
    if (response.status === 401 && !path.startsWith('/auth/')) {
      window.dispatchEvent(new Event('lifetracker:session-expired'))
      message = 'Sua sessão expirou. Entre novamente para continuar.'
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
