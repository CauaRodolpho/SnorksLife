import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from '../validators/auth.validators.js'

describe('auth validators',()=>{
  it('rejeita senha curta no cadastro',()=>{expect(registerSchema.safeParse({name:'Ana',email:'ana@example.com',password:'123'}).success).toBe(false)})
  it('aceita cadastro válido',()=>{expect(registerSchema.safeParse({name:'Ana Silva',email:'ana@example.com',password:'12345678'}).success).toBe(true)})
  it('rejeita email inválido no login',()=>{expect(loginSchema.safeParse({email:'x',password:'12345678'}).success).toBe(false)})
})
