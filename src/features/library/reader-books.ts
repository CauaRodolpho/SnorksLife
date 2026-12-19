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
  },
{"gutenbergId":18220,"title":"A Cidade e as Serras","author":"Eça de Queirós","language":"pt","category":"Romance"},
{"gutenbergId":31971,"title":"O Crime do Padre Amaro","author":"Eça de Queirós","language":"pt","category":"Romance"},
{"gutenbergId":17515,"title":"A Relíquia","author":"Eça de Queirós","language":"pt","category":"Romance"},
{"gutenbergId":67724,"title":"O Guarani — volume 1","author":"José de Alencar","language":"pt","category":"Romance"},
{"gutenbergId":67725,"title":"O Guarani — volume 2","author":"José de Alencar","language":"pt","category":"Romance"},
{"gutenbergId":67162,"title":"Helena","author":"Machado de Assis","language":"pt","category":"Romance"},
{"gutenbergId":33056,"title":"Histórias Sem Data","author":"Machado de Assis","language":"pt","category":"Contos"},
{"gutenbergId":16384,"title":"O Mandarim","author":"Eça de Queirós","language":"pt","category":"Romance"},
{"gutenbergId":16425,"title":"Amor de Perdição","author":"Camilo Castelo Branco","language":"pt","category":"Romance"}
] as const
export function hasReader(id:number){return readerBooks.some(book=>book.gutenbergId===id)}
