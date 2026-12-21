export type TrainingPlace='all'|'home'|'gym'
export function fitsPlace(item:{name:string;equipment:string},place:TrainingPlace){
  if(place==='all')return true
  const noGear=item.equipment==='Peso corporal'&&!['Barra fixa','Elevação de pernas no banco'].includes(item.name)
  return place==='home'?noGear:!noGear
}
