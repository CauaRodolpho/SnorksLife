import { describe,expect,it } from 'vitest'
import { isEntityType } from '../services/integration.service.js'

describe('integration entity types',()=>{
  it.each(['goal','task','habit','workout','event','finance'])('aceita %s',(type)=>expect(isEntityType(type)).toBe(true))
  it('rejeita tipo desconhecido',()=>expect(isEntityType('user')).toBe(false))
})
