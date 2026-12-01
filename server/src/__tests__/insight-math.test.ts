import { describe,expect,it } from 'vitest'
import { focusLevelFromScore,percentChange } from '../utils/insight-math.js'

describe('insight math',()=>{
  it('calcula aumento percentual',()=>expect(percentChange(120,100)).toBe(20))
  it('calcula queda percentual',()=>expect(percentChange(75,100)).toBe(-25))
  it('não compara contra zero',()=>expect(percentChange(100,0)).toBeNull())
  it('classifica atenção baixa',()=>expect(focusLevelFromScore(4)).toBe('low'))
  it('classifica atenção média',()=>expect(focusLevelFromScore(5)).toBe('medium'))
  it('classifica atenção alta',()=>expect(focusLevelFromScore(12)).toBe('high'))
})
