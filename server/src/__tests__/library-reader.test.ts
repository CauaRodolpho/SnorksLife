import { describe,expect,it } from 'vitest'
import { approvedReaderBook, extractBookText, isReaderBook } from '../services/library-reader.service'
import { catalogQuery } from '../services/library-catalog.service'
describe('library reader and discovery',()=>{
 it('accepts only reviewed editions and rejects unrelated ids',()=>{expect(isReaderBook(55752)).toBe(true);expect(isReaderBook(12345)).toBe(false);expect(approvedReaderBook(54829)?.language).toBe('pt')})
 it('extracts only the book text from recognized Gutenberg markers',()=>{const body='texto '.repeat(300).trim();expect(extractBookText('header\n*** START OF THE PROJECT GUTENBERG EBOOK TEST ***\n'+body+'\n*** END OF THE PROJECT GUTENBERG EBOOK TEST ***\nfooter')).toBe(body);expect(()=>extractBookText('<html>unexpected</html>')).toThrow()})
 it('allows discovery without search and rejects unknown topic',()=>{expect(catalogQuery.safeParse({search:'',topic:'fiction'}).success).toBe(true);expect(catalogQuery.safeParse({topic:'https://example.com'}).success).toBe(false)})
})
