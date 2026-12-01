import { http } from '@/services/http'

export interface AssistantEvidence {
  label: string
  value: string
  path?: string
}

export interface AssistantActionPreviewItem {
  actionType:'create_task'|'create_financial_transaction'|'create_calendar_event'|'create_automation'
  title:string
  description:string
  fields:{label:string;value:string}[]
}

export interface AssistantActionProposal {
  id:string
  actionType:'create_task'|'create_financial_transaction'|'create_calendar_event'|'create_automation'|'composite'
  title:string
  description:string
  fields:{label:string;value:string}[]
  items:AssistantActionPreviewItem[]
  expiresAt:string
}

export interface AssistantReply {
  answer: string
  intent: string
  evidence: AssistantEvidence[]
  suggestions: string[]
  messageId: string
  source: 'gemini-action' | 'gemini-tools' | 'gemini-router' | 'deterministic'
  ai: { confidence:number } | null
  toolsUsed: string[]
  actionProposal?: AssistantActionProposal
}

export interface AssistantHistoryMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  intent?: string | null
  evidence: AssistantEvidence[]
  createdAt: string
}

export const askAssistant = (question:string) =>
  http<AssistantReply>('/assistant/ask',{method:'POST',body:JSON.stringify({question})})

export const getAssistantHistory = () =>
  http<{messages:AssistantHistoryMessage[]}>('/assistant/history')

export const clearAssistantHistory = () =>
  http<void>('/assistant/history',{method:'DELETE'})

export const getAssistantStatus = () => http<{enabled:boolean;provider:'gemini'|null;model:string|null;strategy:'local-first'}>('/assistant/status')

export const confirmAssistantAction = (id:string) =>
  http<{messageId:string;answer:string;path:string;evidence:AssistantEvidence[]}>(`/assistant/actions/${id}/confirm`,{method:'POST'})

export const cancelAssistantAction = (id:string) =>
  http<void>(`/assistant/actions/${id}/cancel`,{method:'POST'})
