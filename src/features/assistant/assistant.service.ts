import { http } from '@/services/http'

export interface AssistantEvidence {
  label: string
  value: string
  path?: string
}

export interface AssistantActionPreviewItem {
  actionType:'create_task'|'create_financial_transaction'|'create_calendar_event'|'create_automation'|'create_reading_rule'|'create_activity_rule'
  title:string
  description:string
  fields:{label:string;value:string}[]
}

export interface AssistantActionProposal {
  id:string
  actionType:'create_task'|'create_financial_transaction'|'create_calendar_event'|'create_automation'|'create_reading_rule'|'create_activity_rule'|'composite'
  title:string
  description:string
  fields:{label:string;value:string}[]
  items:AssistantActionPreviewItem[]
  expiresAt:string
}

export interface AssistantPresentation {
  paragraphs:string[]
  chart?:{title:string;unit:'BRL'|'min'|'count';points:{label:string;value:number}[]}
}
export interface AssistantConversation {id:string;title:string;updatedAt:string|null}
export interface AssistantReply {
  answer: string
  intent: string
  evidence: AssistantEvidence[]
  suggestions: string[]
  messageId: string
  source: 'gemini-chat' | 'gemini-action' | 'gemini-tools' | 'gemini-router' | 'deterministic'
  ai: { confidence:number } | null
  toolsUsed: string[]
  actionProposal?: AssistantActionProposal
  presentation?: AssistantPresentation
}

export interface AssistantHistoryMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  intent?: string | null
  evidence: AssistantEvidence[]
  createdAt: string
  presentation?: AssistantPresentation
}

export const askAssistant = (question:string,conversationId='default',useContext=true) =>
  http<AssistantReply>('/assistant/ask',{method:'POST',body:JSON.stringify({question,conversationId,useContext})})

export const getAssistantHistory = (conversationId='default') =>
  http<{messages:AssistantHistoryMessage[]}>(`/assistant/history?conversationId=${encodeURIComponent(conversationId)}`)

export const getAssistantConversations = () => http<{conversations:AssistantConversation[]}>('/assistant/conversations')

export const clearAssistantHistory = (conversationId='default') =>
  http<void>(`/assistant/history?conversationId=${encodeURIComponent(conversationId)}`,{method:'DELETE'})

export const getAssistantStatus = () => http<{enabled:boolean;provider:'gemini'|null;model:string|null;strategy:'local-first'}>('/assistant/status')

export const confirmAssistantAction = (id:string) =>
  http<{messageId:string;answer:string;path:string;evidence:AssistantEvidence[]}>(`/assistant/actions/${id}/confirm`,{method:'POST'})

export const cancelAssistantAction = (id:string) =>
  http<void>(`/assistant/actions/${id}/cancel`,{method:'POST'})


export type BriefingPeriod='day'|'week'|'month'
export const getAssistantBriefing=(period:BriefingPeriod)=>http<{period:BriefingPeriod;days:number;generatedAt:string;items:{id:string;title:string;description:string;path:string}[]}>(`/assistant/briefing?period=${period}`)

export type AssistantFocus='balanced'|'reading'|'fitness'|'study'|'organization'
export const getAssistantPreference=()=>http<{focus:AssistantFocus}>('/assistant/preference')
export const setAssistantPreference=(focus:AssistantFocus)=>http<{focus:AssistantFocus}>('/assistant/preference',{method:'PUT',body:JSON.stringify({focus})})
