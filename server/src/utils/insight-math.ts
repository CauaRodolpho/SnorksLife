export function percentChange(current:number,previous:number){
  if(previous===0)return null
  return Math.round(((current-previous)/previous)*100)
}

export function focusLevelFromScore(score:number){
  if(score>=12)return 'high' as const
  if(score>=5)return 'medium' as const
  return 'low' as const
}
