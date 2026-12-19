// Original-language editions individually reviewed in the official catalog.
export const readerBooks = [
  {
    "gutenbergId": 55752,
    "title": "Dom Casmurro",
    "author": "Machado de Assis",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 54829,
    "title": "Memórias Póstumas de Brás Cubas",
    "author": "Machado de Assis",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 53101,
    "title": "A Mão e a Luva",
    "author": "Machado de Assis",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 55682,
    "title": "Quincas Borba",
    "author": "Machado de Assis",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 67740,
    "title": "Iracema",
    "author": "José de Alencar",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 57001,
    "title": "Papéis Avulsos",
    "author": "Machado de Assis",
    "language": "pt",
    "category": "Contos"
  },
  {
    "gutenbergId": 55797,
    "title": "Memorial de Aires",
    "author": "Machado de Assis",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 56737,
    "title": "Esaú e Jacó",
    "author": "Machado de Assis",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 40409,
    "title": "Os Maias",
    "author": "Eça de Queirós",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 42942,
    "title": "O Primo Basílio",
    "author": "Eça de Queirós",
    "language": "pt",
    "category": "Romance"
  },
  {
    "gutenbergId": 3333,
    "title": "Os Lusíadas",
    "author": "Luís de Camões",
    "language": "pt",
    "category": "Poesia"
  }
] as const
export function hasReader(id:number){return readerBooks.some(book=>book.gutenbergId===id)}
