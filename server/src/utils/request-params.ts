import type { Request } from 'express'

export function routeId(req: Request): string {
  const id = req.params.id
  if (typeof id !== 'string' || id.length === 0) {
    throw Object.assign(new Error('Identificador inválido.'), { status: 400 })
  }
  return id
}
