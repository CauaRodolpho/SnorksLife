import { prisma } from '../../config/prisma.js'
import { searchCatalog } from '../../services/library-catalog.service.js'
import { normalizeQuestion,projectSafeQuery } from '../context/safe-query.js'
import type { AssistantAnswer } from '../../services/assistant.service.js'
import type { ToolResult } from '../../services/assistant-tools.service.js'

export function readingStats(books:readonly {progress:number;readingSeconds:number}[]){
  return {saved:books.length,finished:books.filter(b=>b.progress>=100).length,inProgress:books.filter(b=>b.progress>0&&b.progress<100).length,minutes:Math.floor(books.reduce((sum,b)=>sum+b.readingSeconds,0)/60)}
}
export async function librarySummary(userId:string):Promise<ToolResult>{
  const books=await prisma.libraryBook.findMany({where:{userId},select:{title:true,progress:true,readingSeconds:true},orderBy:{lastReadAt:'desc'}})
  const stats=readingStats(books)
  const current=books.filter(b=>b.progress>0&&b.progress<100).slice(0,3)
  return {tool:'get_library_summary',title:'Biblioteca',summary:`Estante atual: ${stats.saved} livro(s), ${stats.finished} concluído(s), ${stats.inProgress} em andamento e ${stats.minutes} minutos de leitura acumulados. ${current.length?'Em andamento: '+current.map(b=>`${b.title} (${b.progress}%)`).join('; '):'Sem leitura em andamento.'}`,evidence:[{label:'Livros salvos',value:String(stats.saved),path:'/library'},{label:'Tempo acumulado',value:`${stats.minutes} min`,path:'/library'}]}
}
export async function libraryAgent(userId:string,question:string):Promise<AssistantAnswer|null>{
  const domains=projectSafeQuery(question).domains,q=normalizeQuestion(question)
  if(domains.length!==1||domains[0]!=='library')return null
  if(/\b(recomende|recomendacao|recomendacoes|sugira|indique)\b/.test(q)){
    // Only an enumerated public catalog filter leaves the server.
    const topic=/\bpoesia\b/.test(q)?'poetry':/\bhistoria\b/.test(q)?'history':/\bciencia\b/.test(q)?'science':/\bfilosofia\b/.test(q)?'philosophy':/\bficcao\b/.test(q)?'fiction':'all'
    try{
      const result=await searchCatalog({search:'',topic,language:'pt',page:1})
      return {intent:'library.recommend',answer:result.results.length?'Sugestões do catálogo público em português:\n'+result.results.slice(0,3).map(b=>`• ${b.title} — ${b.author||'Autor não informado'}`).join('\n'):'Nenhuma obra encontrada neste filtro.',evidence:[{label:'Catálogo',value:'Explorar obras',path:'/library'}],suggestions:['Quais livros estou lendo?']}
    }catch{return {intent:'library.unavailable',answer:'O catálogo público está indisponível agora. Sua estante continua acessível.',evidence:[{label:'Biblioteca',value:'Abrir estante',path:'/library'}],suggestions:['Quais livros estou lendo?']}}
  }
  if(/\b(resuma|resumo do livro|capitulo)\b/.test(q))return {intent:'library.clarify',answer:'Posso consultar sua estante e recomendar obras do catálogo, mas ainda não analiso o texto completo de um livro.',evidence:[{label:'Biblioteca',value:'Abrir leitor',path:'/library'}],suggestions:['Recomende livros de ficção.']}
  const summary=await librarySummary(userId)
  return {intent:'library.summary',answer:summary.summary,evidence:summary.evidence,suggestions:['Recomende livros de ficção.']}
}
