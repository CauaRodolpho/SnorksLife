import {describe,expect,it} from 'vitest'
import {makePresentation,readPresentation} from '../intelligence/presentation/response.js'
describe('apresentação estruturada',()=>{
  it('preserva números reais, inclusive zero',()=>{
    const value=makePresentation('Sem despesas.',{title:'Despesas',unit:'BRL',points:[{label:'Atual',value:0},{label:'Anterior',value:12.35}]})
    expect(readPresentation(JSON.stringify(value))).toEqual(value)
  })
  it('ignora dados antigos ou inválidos',()=>expect(readPresentation('{"chart":{}}')).toBeUndefined())
})
