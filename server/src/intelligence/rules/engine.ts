import { z } from 'zod'
import { normalizeQuestion } from '../context/safe-query.js'

export const labels={pushup:'flexões',squat:'agachamentos',pages:'páginas',study:'minutos de estudo',salary:'salários',book:'livros concluídos',goal:'metas concluídas'}
export type Metric=keyof typeof labels
export type Counts=Partial<Record<Metric,number>>
const condition=z.object({metric:z.enum(['pushup','squat','pages','study','salary','book','goal']),target:z.number().int().min(1).max(10000)}).strict()
export const definition=z.object({
  conditions:z.array(condition).min(1).max(4).refine(items=>new Set(items.map(i=>i.metric)).size===items.length),
  reward:z.discriminatedUnion('kind',[
    z.object({kind:z.literal('save'),cents:z.number().int().min(1).max(10000000)}).strict(),
    z.object({kind:z.literal('percent'),percent:z.number().int().min(1).max(100)}).strict(),
    z.object({kind:z.literal('recommend')}).strict(),
    z.object({kind:z.literal('goal'),title:z.string().trim().min(2).max(100)}).strict(),
    z.object({kind:z.literal('task'),title:z.string().trim().min(2).max(120)}).strict()
  ])
}).strict().refine(d=>d.reward.kind!=='percent'||(d.conditions.length===1&&d.conditions[0]?.metric==='salary'&&d.conditions[0].target===1))
export type Definition=z.infer<typeof definition>
export const money=(value:number)=>(value/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export function describeRule(d:Definition){
  const when=d.conditions.map(c=>c.target+' '+labels[c.metric]).join(' + ')
  const then=d.reward.kind==='save'?'Solicitar confirmação de '+money(d.reward.cents)+' no cofrinho':d.reward.kind==='percent'?'Sugerir reserva de '+d.reward.percent+'% do salário':d.reward.kind==='recommend'?'Recomendar outro livro':d.reward.kind==='goal'?'Criar meta “'+d.reward.title+'”':'Criar tarefa “'+d.reward.title+'”'
  return {when,then}
}
export function advance(d:Definition,previous:Counts,event:Counts){
  const progress={...previous}
  let cycles=Infinity
  for(const c of d.conditions){
    const total=(previous[c.metric]??0)+(event[c.metric]??0)
    progress[c.metric]=total
    cycles=Math.min(cycles,Math.floor(total/c.target))
  }
  for(const c of d.conditions)progress[c.metric]=progress[c.metric]!-cycles*c.target
  return {progress,cycles}
}
export function workoutCounts(exercises:{name:string;sets:{completed:boolean;reps?:number|null}[]}[]){
  const counts:Counts={}
  for(const exercise of exercises){
    const name=normalizeQuestion(exercise.name)
    const metric=/^(?:flex(?:ao|oes)(?: de bracos?| no solo| tradicional)?|push[ -]?ups?)$/.test(name)?'pushup':/^agachamentos?(?: livre)?$/.test(name)?'squat':null
    if(metric)counts[metric]=(counts[metric]??0)+exercise.sets.reduce((sum,set)=>sum+(set.completed?set.reps??0:0),0)
  }
  return counts
}

export function parseRule(input:string):Definition|null{
  const q=normalizeQuestion(input).replace(/\bq\b/g,'que').replace(/\bpagian\b/g,'paginas')
  if(/\b(nao|nunca|talvez|apenas uma vez|ou|menos|exceto|sem|so hoje)\b/.test(q))return null
  const trigger=q.replace(/^ao /,'quando ').match(/\b(?:a cada vez que|toda vez que|sempre que|quando|assim que|se eu|a cada)\s+(.+)$/)
  if(!trigger)return null
  const special=trigger[1]!.match(/^(?:eu )?(?:(?:receber|recebo) (?:o |meu )?(salario)|(?:terminar|concluir|finalizar|completar) (?:uma? |a |o )?(meta|livro))[,;:]?\s+(.+)$/)
  if(special){
    const metric=special[1]?'salary':special[2]==='meta'?'goal':'book'
    const action=special[3]!.replace(/^(?:eu )?(?:vou |quero )?/,'').replace(/[.!?]+$/,'')
    const pct=action.match(/^(?:(?:sugira|sugerir) )?(?:guardar|guarde|reservar|reserve|separar|separe|poupar) (\d{1,3})\s*%(?: no cofrinho)?$/)
    const goal=action.match(/^(?:crie|criar|cria) (?:uma |outra )?(?:nova )?meta(?: chamada|:| de| para)? (.+)$/)
    const task=action.match(/^(?:crie|criar|cria) (?:uma )?tarefa(?: para|:)? (.+)$/)
    const reward=pct?{kind:'percent',percent:Number(pct[1])}:goal?{kind:'goal',title:goal[1]}:task?{kind:'task',title:task[1]}:/^(?:me )?(?:recomende|recomendar|indique|sugira) (?:outro|um novo)(?: livro)?$/.test(action)?{kind:'recommend'}:null
    const parsed=definition.safeParse({conditions:[{metric,target:1}],reward})
    return parsed.success?parsed.data:null
  }
  const conditions:Definition['conditions']=[]
  let rest=trigger[1]!
  for(let i=0;i<4;i++){
    const m=rest.match(/^(?:eu\s+)?(?:(?:fizer|fazer|faco|completar|ler|leio|estudar|treinar|terminar)\s+)?(\d{1,5})\s*(flexao|flexoes|push[ -]?ups?|agachamentos?|paginas?|pgs?|horas?|h|minutos?|min)\b(?: de estudo| de bracos?| lidas)?\s*[,;:]?\s*/)
    if(!m)return null
    const unit=m[2]!
    const metric:Metric=/^flex|^push/.test(unit)?'pushup':/^agach/.test(unit)?'squat':/^p/.test(unit)?'pages':'study'
    if(metric==='study'&&!/estudar|de estudo/.test(m[0]))return null
    conditions.push({metric,target:Number(m[1])*(unit.startsWith('h')?60:1)})
    rest=rest.slice(m[0].length)
    if(!rest.startsWith('e '))break
    rest=rest.slice(2)
  }
  rest=rest.replace(/^(?:entao )?(?:eu )?(?:vou |quero |devo )?(?:que voce )?/,'').replace(/[!?.]+$/,'').trim()
  const deposit=rest.match(/^(?:guardar|guarde|depositar|deposite|colocar|coloque|separar|separe|poupar|poupe|por|botar|bota|economizar)\s+(r\$\s*)?(\d{1,6}(?:[.,]\d{1,2})?)(?:\s*(reais|real|brl))?(?:\s+(?:no|na|pro|para o|pra|em)\s+(?:meu |minha )?(cofrinho|poupanca|reserva))?$/)
  const task=rest.match(/^(?:crie|criar|cria|adicione) (?:uma )?(?:tarefa|atividade)(?: para| de|:)? (.+)$|^me lembre de (.+)$/)
  const reward=deposit&&(deposit[1]||deposit[3]||deposit[4])?{kind:'save',cents:Math.round(Number(deposit[2]!.replace(',','.'))*100)}
    :task?{kind:'task',title:task[1]??task[2]}:null
  const parsed=definition.safeParse({conditions,reward})
  return parsed.success?parsed.data:null
}
export function looksLikeRule(input:string){
  const q=normalizeQuestion(input)
  return /\b(a cada|sempre que|toda vez|quando|assim que|se eu)\b/.test(q)&&/\b(flexao|flexoes|agachamentos?|cofrinho|poupanca|salario|meta|livro|estudar|de estudo|depositar|guardar|economizar)\b/.test(q)
}

export function isRewardReply(text:string){
  return /^(?:(?:eu )?(?:vou |quero )?)?(?:guarde|guardar|deposite|depositar|colocar|crie uma tarefa|me lembre de)\s+/.test(normalizeQuestion(text))
}
export function completeRule(previous:string,text:string){
  if(!looksLikeRule(previous)||!isRewardReply(text)||parseRule(previous))return null
  return parseRule(previous.replace(/[.?!]+$/,'')+' '+text)
}
