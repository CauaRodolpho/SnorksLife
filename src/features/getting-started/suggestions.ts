import type { HabitInput } from '../habits/habit.types'
import type { TaskInput } from '../tasks/task.types'
import type { GoalInput } from '../goals/goal.types'

export type Suggestion<T> = { id: string; title: string; detail: string; values: T }
export const habitSuggestions: Suggestion<HabitInput>[] = [
  { id: 'water', title: 'Beber água', detail: 'Lembrar de beber água ao longo do dia. Defina sua própria quantidade.', values: { name: 'Beber água ao longo do dia', description: 'Definir uma quantidade adequada à minha rotina. Marcar quando cumprir meu objetivo do dia. O volume consumido pode ser registrado em Alimentação e água.', frequency: 'daily', targetPerWeek: 7, isActive: true } },
  { id: 'reading', title: 'Ler 15 minutos', detail: 'Um exemplo de rotina diária. Tempo e frequência são editáveis.', values: { name: 'Ler 15 minutos', description: 'Escolher uma leitura e reservar um momento do dia. Posso ajustar o tempo ao meu ritmo.', frequency: 'daily', targetPerWeek: 7, isActive: true } },
  { id: 'training', title: 'Treinar 3 vezes por semana', detail: 'Acompanhar frequência, sem registrar treinos como já realizados.', values: { name: 'Treinar 3 vezes por semana', description: 'Escolher os dias conforme minha disponibilidade. Marcar cada dia em que treinar; registrar os exercícios realizados na tela Treinos.', frequency: 'weekly', targetPerWeek: 3, isActive: true } },
]
export const taskSuggestions: Suggestion<TaskInput>[] = [
  { id: 'plan-week', title: 'Planejar minha semana', detail: 'Liste suas prioridades e escolha um prazo, se quiser.', values: { title: 'Planejar minha semana', description: 'Revisar compromissos e escolher as três prioridades da semana.', priority: 'medium', status: 'pending', dueAt: null } },
  { id: 'review-expenses', title: 'Revisar meus gastos', detail: 'Organizar as contas antes de começar a acompanhar o saldo.', values: { title: 'Revisar meus gastos', description: 'Separar receitas e despesas e registrar as movimentações reais na tela Finanças.', priority: 'medium', status: 'pending', dueAt: null } },
]
export const goalSuggestions: Suggestion<GoalInput>[] = [
  { id: 'reserve', title: 'Criar uma reserva financeira', detail: 'Exemplo de R$ 100 por mês. Ajuste o valor e defina o resultado que deseja alcançar.', values: { title: 'Criar minha reserva financeira', description: 'Exemplo editável: reservar R$ 100 por mês. Definir meu valor total e prazo. Atualizar manualmente o progresso; esta meta não transfere dinheiro nem cria movimentações.', progress: 0, status: 'active', targetDate: null } },
  { id: 'finish-book', title: 'Concluir um livro', detail: 'Escolha o livro, o prazo e atualize o progresso conforme avançar.', values: { title: 'Concluir um livro', description: 'Escolher o livro e definir meu ritmo de leitura. Atualizar a porcentagem conforme avançar.', progress: 0, status: 'active', targetDate: null } },
]
