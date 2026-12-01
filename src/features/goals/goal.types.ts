export type GoalStatus = 'active' | 'paused' | 'completed'
export interface Goal { id:string; title:string; description?:string|null; progress:number; status:GoalStatus; targetDate?:string|null; completedAt?:string|null; createdAt:string; updatedAt:string; isOverdue:boolean }
export interface GoalInput { title:string; description?:string|null; progress:number; status:GoalStatus; targetDate?:string|null }
export interface GoalSummary { total:number; active:number; paused:number; completed:number; overdue:number; averageProgress:number }
