import { normalizeExerciseName } from './workout-session'
export const muscularGroups=["Pernas e glúteos","Peito","Costas","Ombros","Braços","Abdômen","Cardio"] as const
export type MuscleGroup=typeof muscularGroups[number]
export type ExerciseMedia={name:string;group:MuscleGroup;mediaId?:string;equipment:string}
export const visualExercises:ExerciseMedia[]=[
  {
    "name": "Agachamento livre",
    "group": "Pernas e glúteos",
    "mediaId": "0122",
    "equipment": "Barra"
  },
  {
    "name": "Agachamento goblet",
    "group": "Pernas e glúteos",
    "equipment": "Halteres"
  },
  {
    "name": "Leg press",
    "group": "Pernas e glúteos",
    "mediaId": "0127",
    "equipment": "Máquina"
  },
  {
    "name": "Cadeira extensora",
    "group": "Pernas e glúteos",
    "mediaId": "0142",
    "equipment": "Máquina"
  },
  {
    "name": "Mesa flexora",
    "group": "Pernas e glúteos",
    "mediaId": "0117",
    "equipment": "Máquina"
  },
  {
    "name": "Cadeira flexora",
    "group": "Pernas e glúteos",
    "mediaId": "0119",
    "equipment": "Máquina"
  },
  {
    "name": "Levantamento terra",
    "group": "Pernas e glúteos",
    "mediaId": "0099",
    "equipment": "Barra"
  },
  {
    "name": "Levantamento terra romeno",
    "group": "Pernas e glúteos",
    "mediaId": "0118",
    "equipment": "Barra"
  },
  {
    "name": "Elevação pélvica",
    "group": "Pernas e glúteos",
    "mediaId": "0109",
    "equipment": "Peso corporal"
  },
  {
    "name": "Afundo",
    "group": "Pernas e glúteos",
    "mediaId": "0115",
    "equipment": "Halteres"
  },
  {
    "name": "Panturrilha em pé",
    "group": "Pernas e glúteos",
    "mediaId": "0282",
    "equipment": "Máquina"
  },
  {
    "name": "Panturrilha sentado",
    "group": "Pernas e glúteos",
    "mediaId": "0279",
    "equipment": "Máquina"
  },
  {
    "name": "Supino reto",
    "group": "Peito",
    "mediaId": "0042",
    "equipment": "Barra"
  },
  {
    "name": "Supino inclinado",
    "group": "Peito",
    "mediaId": "0043",
    "equipment": "Barra"
  },
  {
    "name": "Crucifixo com halteres",
    "group": "Peito",
    "mediaId": "0056",
    "equipment": "Halteres"
  },
  {
    "name": "Flexão de braço",
    "group": "Peito",
    "mediaId": "0077",
    "equipment": "Peso corporal"
  },
  {
    "name": "Puxada frontal",
    "group": "Costas",
    "equipment": "Polia"
  },
  {
    "name": "Remada baixa",
    "group": "Costas",
    "mediaId": "0025",
    "equipment": "Polia"
  },
  {
    "name": "Remada curvada",
    "group": "Costas",
    "equipment": "Barra"
  },
  {
    "name": "Remada unilateral",
    "group": "Costas",
    "equipment": "Halteres"
  },
  {
    "name": "Barra fixa",
    "group": "Costas",
    "mediaId": "0087",
    "equipment": "Peso corporal"
  },
  {
    "name": "Remada no aparelho",
    "group": "Costas",
    "equipment": "Máquina"
  },
  {
    "name": "Desenvolvimento com halteres",
    "group": "Ombros",
    "equipment": "Halteres"
  },
  {
    "name": "Elevação lateral",
    "group": "Ombros",
    "mediaId": "0018",
    "equipment": "Halteres"
  },
  {
    "name": "Face pull",
    "group": "Ombros",
    "equipment": "Polia"
  },
  {
    "name": "Rosca direta",
    "group": "Braços",
    "mediaId": "0211",
    "equipment": "Barra"
  },
  {
    "name": "Rosca martelo",
    "group": "Braços",
    "mediaId": "0227",
    "equipment": "Halteres"
  },
  {
    "name": "Tríceps na polia",
    "group": "Braços",
    "mediaId": "0205",
    "equipment": "Polia"
  },
  {
    "name": "Tríceps francês",
    "group": "Braços",
    "mediaId": "0192",
    "equipment": "Halteres"
  },
  {
    "name": "Prancha",
    "group": "Abdômen",
    "equipment": "Peso corporal"
  },
  {
    "name": "Abdominal",
    "group": "Abdômen",
    "mediaId": "0291",
    "equipment": "Peso corporal"
  },
  {
    "name": "Caminhada",
    "group": "Cardio",
    "equipment": "Peso corporal"
  },
  {
    "name": "Supino com halteres",
    "group": "Peito",
    "mediaId": "0055",
    "equipment": "Halteres"
  },
  {
    "name": "Crossover na polia",
    "group": "Peito",
    "mediaId": "0048",
    "equipment": "Polia"
  },
  {
    "name": "Supino inclinado com halteres",
    "group": "Peito",
    "mediaId": "0061",
    "equipment": "Halteres"
  },
  {
    "name": "Remada cavalinho",
    "group": "Costas",
    "mediaId": "0029",
    "equipment": "Máquina"
  },
  {
    "name": "Puxada com triângulo",
    "group": "Costas",
    "mediaId": "0096",
    "equipment": "Polia"
  },
  {
    "name": "Elevação frontal com halteres",
    "group": "Ombros",
    "mediaId": "0033",
    "equipment": "Halteres"
  },
  {
    "name": "Rosca concentrada",
    "group": "Braços",
    "mediaId": "0220",
    "equipment": "Halteres"
  },
  {
    "name": "Tríceps corda",
    "group": "Braços",
    "mediaId": "0206",
    "equipment": "Polia"
  },
  {
    "name": "Prancha lateral",
    "group": "Abdômen",
    "mediaId": "0113",
    "equipment": "Peso corporal"
  },
  {
    "name": "Abdominal com polia",
    "group": "Abdômen",
    "mediaId": "0288",
    "equipment": "Polia"
  },
  {
    "name": "Afundo com barra",
    "group": "Pernas e glúteos",
    "mediaId": "0114",
    "equipment": "Barra"
  },
  {
    "name": "Elevação de pernas no banco",
    "group": "Abdômen",
    "mediaId": "0021",
    "equipment": "Peso corporal"
  }
]
export function findExerciseMedia(name:string){const key=normalizeExerciseName(name);return visualExercises.find(item=>normalizeExerciseName(item.name)===key)}
export function exerciseImage(id:string,pose:'relaxation'|'tension'){return '/exercises/'+id+'-'+pose+'.png'}
export const mediaSource='https://github.com/everkinetic/data'
export const mediaLicense='https://creativecommons.org/licenses/by-sa/4.0/'
