import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
import { catalogId, catalogQuery, fetchCatalogBook, libraryUpdate, searchCatalog } from '../services/library-catalog.service.js'

import { approvedReaderBook, isReaderBook, readLibraryBook, readLibraryEpub } from '../services/library-reader.service.js'

import { lookupMetadata } from '../services/library-metadata.service.js'
import { audioId, getAudioBook } from '../services/library-audio.service.js'
import { z } from 'zod'

const readingUpdate=z.object({progress:z.number().int().min(0).max(100),position:z.string().max(2000).nullable(),format:z.enum(['text','epub']),seconds:z.number().int().min(0).max(3600)})
export const libraryRoutes = Router()
libraryRoutes.use(requireAuth)
libraryRoutes.get('/',authenticatedHandler(async(req,res)=>{
  const books=await prisma.libraryBook.findMany({where:{userId:req.userId},orderBy:{updatedAt:'desc'},take:500})
  return res.json({books})
}))
libraryRoutes.get('/catalog',authenticatedHandler(async(req,res)=>{
  const parsed=catalogQuery.safeParse(req.query)
  if(!parsed.success) return res.status(400).json({message:'Pesquisa inválida.'})
  try{return res.json(await searchCatalog(parsed.data))}catch{return res.status(503).json({message:'Catálogo externo temporariamente indisponível.'})}
}))
libraryRoutes.get('/reader/:id',authenticatedHandler(async(req,res)=>{
  const id=catalogId.safeParse(Number(req.params.id))
  if(!id.success||!isReaderBook(id.data))return res.status(404).json({message:'Leitura interna não disponível para esta obra.'})
  try{return res.json({text:await readLibraryBook(id.data)})}catch{return res.status(503).json({message:'Texto indisponível no espelho. Você ainda pode ler na fonte oficial.'})}
}))
libraryRoutes.get('/metadata/:id',authenticatedHandler(async(req,res)=>{
  const id=catalogId.safeParse(Number(req.params.id));if(!id.success)return res.status(400).json({message:'Livro inválido.'})
  try{const book=approvedReaderBook(id.data)??await fetchCatalogBook(id.data);return res.json({metadata:book?await lookupMetadata(book):null})}catch{return res.status(503).json({message:'Metadados externos indisponíveis.'})}
}))
libraryRoutes.get('/epub/:id',authenticatedHandler(async(req,res)=>{
  const id=catalogId.safeParse(Number(req.params.id));if(!id.success||!isReaderBook(id.data))return res.status(404).json({message:'EPUB não disponível.'})
  try{const bytes=await readLibraryEpub(id.data);return res.type('application/epub+zip').send(bytes)}catch{return res.status(503).json({message:'EPUB indisponível. Tente o modo texto.'})}
}))
libraryRoutes.get('/audio/:id',authenticatedHandler(async(req,res)=>{
  const id=audioId.safeParse(req.params.id);if(!id.success)return res.status(404).json({message:'Audiolivro não disponível.'})
  try{return res.json(await getAudioBook(id.data))}catch{return res.status(503).json({message:'LibriVox indisponível no momento.'})}
}))
const audioUpdate=z.object({chapter:z.number().int().min(0).max(499),seconds:z.number().int().min(0).max(86400)})
libraryRoutes.patch('/:id/audio',authenticatedHandler(async(req,res)=>{
 const data=audioUpdate.safeParse(req.body);if(!data.success)return res.status(400).json({message:'Posição de áudio inválida.'})
 const result=await prisma.libraryBook.updateMany({where:{id:String(req.params.id),userId:req.userId,gutenbergId:{in:[55752,54829,67740]}},data:{audioChapter:data.data.chapter,audioSeconds:data.data.seconds}})
 return result.count?res.status(204).send():res.status(404).json({message:'Audiolivro não encontrado.'})
}))
libraryRoutes.patch('/:id/reading',authenticatedHandler(async(req,res)=>{
  const data=readingUpdate.safeParse(req.body);if(!data.success)return res.status(400).json({message:'Registro de leitura inválido.'})
  const {progress,position,format,seconds}=data.data
  const result=await prisma.libraryBook.updateMany({where:{id:String(req.params.id),userId:req.userId},data:{progress,readerPosition:position,readerFormat:format,readingSeconds:{increment:seconds},lastReadAt:new Date()}})
  return result.count?res.status(204).send():res.status(404).json({message:'Livro não encontrado.'})
}))
libraryRoutes.post('/',authenticatedHandler(async(req,res)=>{
  const id=catalogId.safeParse(req.body?.gutenbergId)
  if(!id.success)return res.status(400).json({message:'Livro inválido.'})
  const existing=await prisma.libraryBook.findUnique({where:{userId_gutenbergId:{userId:req.userId,gutenbergId:id.data}}})
  if(existing)return res.json(existing)
  let book
  try{book=approvedReaderBook(id.data)??await fetchCatalogBook(id.data)}catch{return res.status(503).json({message:'Não foi possível consultar a obra.'})}
  if(!book)return res.status(400).json({message:'Obra não disponível no catálogo filtrado.'})
  const saved=await prisma.libraryBook.upsert({where:{userId_gutenbergId:{userId:req.userId,gutenbergId:id.data}},create:{userId:req.userId,...book},update:{}})
  return res.status(201).json(saved)
}))
libraryRoutes.put('/:id',authenticatedHandler(async(req,res)=>{
  const parsed=libraryUpdate.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:'Progresso ou anotações inválidos.'})
  const result=await prisma.libraryBook.updateMany({where:{id:String(req.params.id),userId:req.userId},data:parsed.data})
  if(!result.count)return res.status(404).json({message:'Livro não encontrado.'})
  return res.status(204).send()
}))
libraryRoutes.delete('/:id',authenticatedHandler(async(req,res)=>{
  const result=await prisma.libraryBook.deleteMany({where:{id:String(req.params.id),userId:req.userId}})
  return result.count?res.status(204).send():res.status(404).json({message:'Livro não encontrado.'})
}))
