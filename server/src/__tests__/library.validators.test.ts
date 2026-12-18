import { describe, expect, it } from 'vitest'
import { catalogId, catalogQuery, libraryUpdate } from '../services/library-catalog.service'
describe('library validation',()=>{
  it('validates search and pagination',()=>{expect(catalogQuery.safeParse({search:'Machado',page:'2'}).success).toBe(true);expect(catalogQuery.safeParse({search:'',page:101}).success).toBe(false)})
  it('rejects invalid book ids and progress',()=>{expect(catalogId.safeParse(-1).success).toBe(false);expect(libraryUpdate.safeParse({progress:101,favorite:false,notes:''}).success).toBe(false);expect(libraryUpdate.safeParse({progress:0,favorite:false,notes:''}).success).toBe(true)})
})
