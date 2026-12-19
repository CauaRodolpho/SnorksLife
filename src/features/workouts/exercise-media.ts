import { normalizeExerciseName } from './workout-session'
export const muscularGroups=["Pernas e glúteos","Peito","Costas","Ombros","Braços","Abdômen","Cardio"] as const
export type MuscleGroup=typeof muscularGroups[number]
export type ExerciseMedia={name:string;group:MuscleGroup;mediaId?:string}
export const visualExercises:ExerciseMedia[]=[
  {
    "name": "Agachamento livre",
    "group": "Pernas e glúteos",
    "mediaId": "0122"
  },
  {
    "name": "Agachamento goblet",
    "group": "Pernas e glúteos"
  },
  {
    "name": "Leg press",
    "group": "Pernas e glúteos",
    "mediaId": "0127"
  },
  {
    "name": "Cadeira extensora",
    "group": "Pernas e glúteos",
    "mediaId": "0142"
  },
  {
    "name": "Mesa flexora",
    "group": "Pernas e glúteos",
    "mediaId": "0117"
  },
  {
    "name": "Cadeira flexora",
    "group": "Pernas e glúteos",
    "mediaId": "0119"
  },
  {
    "name": "Levantamento terra",
    "group": "Pernas e glúteos",
    "mediaId": "0099"
  },
  {
    "name": "Levantamento terra romeno",
    "group": "Pernas e glúteos",
    "mediaId": "0118"
  },
  {
    "name": "Elevação pélvica",
    "group": "Pernas e glúteos",
    "mediaId": "0109"
  },
  {
    "name": "Afundo",
    "group": "Pernas e glúteos",
    "mediaId": "0115"
  },
  {
    "name": "Panturrilha em pé",
    "group": "Pernas e glúteos",
    "mediaId": "0282"
  },
  {
    "name": "Panturrilha sentado",
    "group": "Pernas e glúteos",
    "mediaId": "0279"
  },
  {
    "name": "Supino reto",
    "group": "Peito",
    "mediaId": "0042"
  },
  {
    "name": "Supino inclinado",
    "group": "Peito",
    "mediaId": "0043"
  },
  {
    "name": "Crucifixo com halteres",
    "group": "Peito",
    "mediaId": "0056"
  },
  {
    "name": "Flexão de braço",
    "group": "Peito",
    "mediaId": "0077"
  },
  {
    "name": "Puxada frontal",
    "group": "Costas"
  },
  {
    "name": "Remada baixa",
    "group": "Costas",
    "mediaId": "0025"
  },
  {
    "name": "Remada curvada",
    "group": "Costas"
  },
  {
    "name": "Remada unilateral",
    "group": "Costas"
  },
  {
    "name": "Barra fixa",
    "group": "Costas",
    "mediaId": "0087"
  },
  {
    "name": "Remada no aparelho",
    "group": "Costas"
  },
  {
    "name": "Desenvolvimento com halteres",
    "group": "Ombros"
  },
  {
    "name": "Elevação lateral",
    "group": "Ombros",
    "mediaId": "0018"
  },
  {
    "name": "Face pull",
    "group": "Ombros"
  },
  {
    "name": "Rosca direta",
    "group": "Braços",
    "mediaId": "0211"
  },
  {
    "name": "Rosca martelo",
    "group": "Braços",
    "mediaId": "0227"
  },
  {
    "name": "Tríceps na polia",
    "group": "Braços",
    "mediaId": "0205"
  },
  {
    "name": "Tríceps francês",
    "group": "Braços",
    "mediaId": "0192"
  },
  {
    "name": "Prancha",
    "group": "Abdômen"
  },
  {
    "name": "Abdominal",
    "group": "Abdômen",
    "mediaId": "0291"
  },
  {
    "name": "Caminhada",
    "group": "Cardio"
  }
]
export function findExerciseMedia(name:string){const key=normalizeExerciseName(name);return visualExercises.find(item=>normalizeExerciseName(item.name)===key)}
export function exerciseImage(id:string,pose:'relaxation'|'tension'){return '/exercises/'+id+'-'+pose+'.png'}
export const mediaSource='https://github.com/everkinetic/data'
export const mediaLicense='https://creativecommons.org/licenses/by-sa/4.0/'
