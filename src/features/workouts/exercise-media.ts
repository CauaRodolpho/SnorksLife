import { normalizeExerciseName } from './workout-session'
export const muscularGroups=["Pernas e glúteos","Peito","Costas","Ombros","Braços","Abdômen","Cardio"] as const
export type MuscleGroup=typeof muscularGroups[number]
export type ExerciseMedia={name:string;group:MuscleGroup;mediaId?:string;motion?:string;equipment:string}
export const visualExercises:ExerciseMedia[]= [
  {
    "name": "Agachamento livre",
    "group": "Pernas e glúteos",
    "mediaId": "0122",
    "equipment": "Barra",
    "motion": "squat"
  },
  {
    "name": "Agachamento goblet",
    "group": "Pernas e glúteos",
    "equipment": "Halteres",
    "motion": "goblet-squat"
  },
  {
    "name": "Leg press",
    "group": "Pernas e glúteos",
    "mediaId": "0127",
    "equipment": "Máquina",
    "motion": "leg-press"
  },
  {
    "name": "Cadeira extensora",
    "group": "Pernas e glúteos",
    "mediaId": "0142",
    "equipment": "Máquina",
    "motion": "leg-extension"
  },
  {
    "name": "Mesa flexora",
    "group": "Pernas e glúteos",
    "mediaId": "0117",
    "equipment": "Máquina",
    "motion": "lying-leg-curl"
  },
  {
    "name": "Cadeira flexora",
    "group": "Pernas e glúteos",
    "mediaId": "0119",
    "equipment": "Máquina",
    "motion": "seated-leg-curl"
  },
  {
    "name": "Levantamento terra",
    "group": "Pernas e glúteos",
    "mediaId": "0099",
    "equipment": "Barra",
    "motion": "deadlift"
  },
  {
    "name": "Levantamento terra romeno",
    "group": "Pernas e glúteos",
    "mediaId": "0118",
    "equipment": "Barra",
    "motion": "romanian-deadlift"
  },
  {
    "name": "Elevação pélvica",
    "group": "Pernas e glúteos",
    "mediaId": "0109",
    "equipment": "Peso corporal",
    "motion": "glute-bridge"
  },
  {
    "name": "Afundo",
    "group": "Pernas e glúteos",
    "mediaId": "0115",
    "equipment": "Halteres",
    "motion": "walking-lunge"
  },
  {
    "name": "Panturrilha em pé",
    "group": "Pernas e glúteos",
    "mediaId": "0282",
    "equipment": "Máquina",
    "motion": "standing-calf-raise"
  },
  {
    "name": "Panturrilha sentado",
    "group": "Pernas e glúteos",
    "mediaId": "0279",
    "equipment": "Máquina",
    "motion": "seated-calf-raise"
  },
  {
    "name": "Supino reto",
    "group": "Peito",
    "mediaId": "0042",
    "equipment": "Barra",
    "motion": "bench-press"
  },
  {
    "name": "Supino inclinado",
    "group": "Peito",
    "mediaId": "0043",
    "equipment": "Barra",
    "motion": "incline-bench-press"
  },
  {
    "name": "Crucifixo com halteres",
    "group": "Peito",
    "mediaId": "0056",
    "equipment": "Halteres",
    "motion": "dumbbell-fly"
  },
  {
    "name": "Flexão de braço",
    "group": "Peito",
    "mediaId": "0077",
    "equipment": "Peso corporal",
    "motion": "push-up"
  },
  {
    "name": "Puxada frontal",
    "group": "Costas",
    "equipment": "Polia",
    "motion": "lat-pulldown"
  },
  {
    "name": "Remada baixa",
    "group": "Costas",
    "mediaId": "0025",
    "equipment": "Polia",
    "motion": "seated-row"
  },
  {
    "name": "Remada curvada",
    "group": "Costas",
    "equipment": "Barra",
    "motion": "barbell-row"
  },
  {
    "name": "Remada unilateral",
    "group": "Costas",
    "equipment": "Halteres",
    "motion": "one-arm-dumbbell-row"
  },
  {
    "name": "Barra fixa",
    "group": "Costas",
    "mediaId": "0087",
    "equipment": "Peso corporal",
    "motion": "pull-up"
  },
  {
    "name": "Remada no aparelho",
    "group": "Costas",
    "equipment": "Máquina",
    "motion": "machine-row"
  },
  {
    "name": "Desenvolvimento com halteres",
    "group": "Ombros",
    "equipment": "Halteres",
    "motion": "seated-dumbbell-press"
  },
  {
    "name": "Elevação lateral",
    "group": "Ombros",
    "mediaId": "0018",
    "equipment": "Halteres",
    "motion": "lateral-raise"
  },
  {
    "name": "Face pull",
    "group": "Ombros",
    "equipment": "Polia",
    "motion": "face-pull"
  },
  {
    "name": "Rosca direta",
    "group": "Braços",
    "mediaId": "0211",
    "equipment": "Barra",
    "motion": "bicep-curl"
  },
  {
    "name": "Rosca martelo",
    "group": "Braços",
    "mediaId": "0227",
    "equipment": "Halteres",
    "motion": "hammer-curl"
  },
  {
    "name": "Tríceps na polia",
    "group": "Braços",
    "mediaId": "0205",
    "equipment": "Polia",
    "motion": "tricep-pushdown"
  },
  {
    "name": "Tríceps francês",
    "group": "Braços",
    "mediaId": "0192",
    "equipment": "Halteres",
    "motion": "dumbbell-overhead-tricep-extension"
  },
  {
    "name": "Prancha",
    "group": "Abdômen",
    "equipment": "Peso corporal",
    "motion": "plank"
  },
  {
    "name": "Abdominal",
    "group": "Abdômen",
    "mediaId": "0291",
    "equipment": "Peso corporal",
    "motion": "crunch"
  },
  {
    "name": "Caminhada",
    "group": "Cardio",
    "equipment": "Peso corporal",
    "motion": "walking"
  },
  {
    "name": "Supino com halteres",
    "group": "Peito",
    "mediaId": "0055",
    "equipment": "Halteres",
    "motion": "dumbbell-bench-press"
  },
  {
    "name": "Crossover na polia",
    "group": "Peito",
    "mediaId": "0048",
    "equipment": "Polia",
    "motion": "cable-fly"
  },
  {
    "name": "Supino inclinado com halteres",
    "group": "Peito",
    "mediaId": "0061",
    "equipment": "Halteres",
    "motion": "incline-dumbbell-press"
  },
  {
    "name": "Remada cavalinho",
    "group": "Costas",
    "mediaId": "0029",
    "equipment": "Máquina",
    "motion": "t-bar-row"
  },
  {
    "name": "Puxada com triângulo",
    "group": "Costas",
    "mediaId": "0096",
    "equipment": "Polia",
    "motion": "close-grip-lat-pulldown"
  },
  {
    "name": "Elevação frontal com halteres",
    "group": "Ombros",
    "mediaId": "0033",
    "equipment": "Halteres",
    "motion": "front-raise"
  },
  {
    "name": "Rosca concentrada",
    "group": "Braços",
    "mediaId": "0220",
    "equipment": "Halteres",
    "motion": "concentration-curl"
  },
  {
    "name": "Tríceps corda",
    "group": "Braços",
    "mediaId": "0206",
    "equipment": "Polia",
    "motion": "rope-tricep-pushdown"
  },
  {
    "name": "Prancha lateral",
    "group": "Abdômen",
    "mediaId": "0113",
    "equipment": "Peso corporal",
    "motion": "side-plank"
  },
  {
    "name": "Abdominal com polia",
    "group": "Abdômen",
    "mediaId": "0288",
    "equipment": "Polia",
    "motion": "cable-crunch"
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
  },
  {
    "name": "Agachamento",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "bodyweight-squat"
  },
  {
    "name": "Avanço sem carga",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "forward-lunge"
  },
  {
    "name": "Afundo lateral",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "lateral-lunge"
  },
  {
    "name": "Agachamento com salto",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "jump-squat"
  },
  {
    "name": "Ponte unilateral",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "single-leg-glute-bridge"
  },
  {
    "name": "Elevação de panturrilhas sem carga",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "calf-raise"
  },
  {
    "name": "Abdução de quadril deitado",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "side-lying-hip-abduction"
  },
  {
    "name": "Extensão de quadril em quatro apoios",
    "group": "Pernas e glúteos",
    "equipment": "Peso corporal",
    "motion": "donkey-kick"
  },
  {
    "name": "Flexão com joelhos apoiados",
    "group": "Peito",
    "equipment": "Peso corporal",
    "motion": "knee-push-up"
  },
  {
    "name": "Flexão na parede",
    "group": "Peito",
    "equipment": "Peso corporal",
    "motion": "wall-push-up"
  },
  {
    "name": "Flexão aberta",
    "group": "Peito",
    "equipment": "Peso corporal",
    "motion": "wide-push-up"
  },
  {
    "name": "Flexão diamante",
    "group": "Peito",
    "equipment": "Peso corporal",
    "motion": "diamond-push-up"
  },
  {
    "name": "Superman",
    "group": "Costas",
    "equipment": "Peso corporal",
    "motion": "superman"
  },
  {
    "name": "Elevação em Y no chão",
    "group": "Costas",
    "equipment": "Peso corporal",
    "motion": "prone-y-raise"
  },
  {
    "name": "Elevação em T no chão",
    "group": "Costas",
    "equipment": "Peso corporal",
    "motion": "prone-t-raise"
  },
  {
    "name": "Flexão pike",
    "group": "Ombros",
    "equipment": "Peso corporal",
    "motion": "pike-push-up"
  },
  {
    "name": "Círculos com os braços",
    "group": "Ombros",
    "equipment": "Peso corporal",
    "motion": "arm-circles"
  },
  {
    "name": "Abdominal bicicleta",
    "group": "Abdômen",
    "equipment": "Peso corporal",
    "motion": "bicycle-crunch"
  },
  {
    "name": "Abdominal reverso",
    "group": "Abdômen",
    "equipment": "Peso corporal",
    "motion": "reverse-crunch"
  },
  {
    "name": "Prancha com toque nos ombros",
    "group": "Abdômen",
    "equipment": "Peso corporal",
    "motion": "plank-shoulder-tap"
  },
  {
    "name": "Perdigueiro",
    "group": "Abdômen",
    "equipment": "Peso corporal",
    "motion": "bird-dog"
  },
  {
    "name": "Dead bug",
    "group": "Abdômen",
    "equipment": "Peso corporal",
    "motion": "dead-bug"
  },
  {
    "name": "Elevação de pernas no chão",
    "group": "Abdômen",
    "equipment": "Peso corporal",
    "motion": "lying-leg-raise"
  },
  {
    "name": "Polichinelo",
    "group": "Cardio",
    "equipment": "Peso corporal",
    "motion": "jumping-jack"
  },
  {
    "name": "Corrida com joelhos altos",
    "group": "Cardio",
    "equipment": "Peso corporal",
    "motion": "high-knees"
  },
  {
    "name": "Escalador",
    "group": "Cardio",
    "equipment": "Peso corporal",
    "motion": "mountain-climber"
  },
  {
    "name": "Burpee",
    "group": "Cardio",
    "equipment": "Peso corporal",
    "motion": "burpee"
  },
  {
    "name": "Passos laterais",
    "group": "Cardio",
    "equipment": "Peso corporal",
    "motion": "lateral-shuffle"
  }
]
export function findExerciseMedia(name:string){const key=normalizeExerciseName(name);return visualExercises.find(item=>normalizeExerciseName(item.name)===key)}
export function exerciseImage(id:string,pose:'relaxation'|'tension'){return '/exercises/'+id+'-'+pose+'.png'}
export const mediaSource='https://github.com/everkinetic/data'
export const mediaLicense='https://creativecommons.org/licenses/by-sa/4.0/'
