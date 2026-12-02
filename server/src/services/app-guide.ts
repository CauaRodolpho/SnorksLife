export const appGuide = [
  { path: '/habits', name: 'Hábitos', description: 'Atividades que você quer repetir. Crie um hábito, escolha a frequência e marque quando cumprir.', example: 'Exemplo: ler 15 minutos todos os dias. Cada conclusão representa um dia, não uma quantidade medida.' },
  { path: '/tasks', name: 'Tarefas', description: 'Coisas que precisam ser feitas e concluídas. Defina uma prioridade e, se quiser, um prazo.', example: 'Exemplo: pagar uma conta até sexta. Para atividades recorrentes, use Hábitos.' },
  { path: '/goals', name: 'Metas', description: 'Objetivos que levam tempo. Defina o resultado desejado e atualize o progresso de 0 a 100%.', example: 'Exemplo: formar uma reserva financeira. O progresso é informado por você; ele não movimenta dinheiro.' },
  { path: '/finance', name: 'Finanças', description: 'Registre o dinheiro que entrou e saiu. O saldo é calculado a partir dessas movimentações.', example: 'Exemplo: registre o salário como receita e uma compra como despesa. Não há conexão automática com seu banco.' },
  { path: '/workouts', name: 'Treinos', description: 'Registre treinos realizados, exercícios, séries e cargas para acompanhar seu histórico.', example: 'Para planejar treinar três vezes por semana, crie um hábito. Registre aqui somente as sessões realizadas.' },
  { path: '/nutrition', name: 'Alimentação e água', description: 'Registre refeições e a água que você bebeu. Ajuste os valores conforme sua rotina.', example: 'Registre apenas o que consumiu. Um hábito de beber água ajuda na rotina, mas não registra automaticamente o volume aqui.' },
  { path: '/calendar', name: 'Agenda', description: 'Organize compromissos com data e horário e consulte os registros que aparecem no calendário.', example: 'Exemplo: consulta ou reunião. Lembretes dependem das suas preferências e da disponibilidade do serviço.' },
  { path: '/analytics', name: 'Relatórios', description: 'Veja resumos e tendências dos registros que você já fez no LifeTracker.', example: 'Comece registrando sua rotina. Sem registros, os gráficos ainda não têm informações para mostrar.' },
  { path: '/assistant', name: 'Assistente', description: 'Tire dúvidas sobre o app, consulte seus registros ou peça ajuda para criar uma tarefa.', example: 'Exemplo: “Como usar os hábitos?” ou “Qual é meu saldo?”. Revise as propostas antes de confirmar qualquer alteração.' },
  { path: '/automations', name: 'Automações', description: 'Configure regras para gerar ações ou lembretes em horários definidos.', example: 'Recurso avançado: comece organizando sua rotina manualmente. No plano gratuito, a execução pode atrasar quando o servidor estiver inativo.' },
  { path: '/insights', name: 'Sugestões da sua rotina', description: 'Encontre observações baseadas no que você registrou para ajudar a revisar sua rotina.', example: 'As sugestões dependem dos seus dados e não substituem sua decisão.' },
  { path: '/integrations', name: 'Vínculos entre registros', description: 'Relacione registros do LifeTracker para enxergar como eles contribuem para seus objetivos.', example: 'Exemplo: vincular uma tarefa a uma meta. São relações dentro do app, não conexões com serviços externos.' },
] as const

export function findGuide(question: string) {
  const q = question.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  if (/como (foi|esta|estao|andam)/.test(q) || !/(como|onde|explic|serve|ajud|comec|conhecer|apresent|funciona|diferenca)/.test(q)) return undefined
  if (q.includes('diferenca')) return { path: '/guide', name: 'Hábitos, tarefas e metas', description: 'Tarefa é algo a concluir, como pagar uma conta. Hábito é algo a repetir, como ler diariamente. Meta é um resultado de longo prazo, como concluir um livro.', example: 'Você pode usar as três áreas juntas, mas não precisa começar por todas. Abra Conhecer o app para experimentar uma sugestão editável.' }
  const aliases: Record<string, string> = { habito: '/habits', tarefa: '/tasks', meta: '/goals', financ: '/finance', saldo: '/finance', treino: '/workouts', aliment: '/nutrition', nutricao: '/nutrition', agua: '/nutrition', agenda: '/calendar', calendario: '/calendar', relatorio: '/analytics', analytics: '/analytics', automac: '/automations', vinculo: '/integrations', conex: '/integrations', notific: '/settings', instalar: '/settings' }
  for (const [word, path] of Object.entries(aliases)) if (q.includes(word)) {
    if (path === '/settings') return { path, name: 'Configurações', description: 'Em Configurações você pode instalar o aplicativo, escolher tema e controlar lembretes. Desligar uma notificação não esconde o módulo.', example: 'A instalação abre a confirmação do navegador quando disponível. Caso contrário, o botão mostra as instruções.' }
    return appGuide.find(item => item.path === path)
  }
  if (/(app|lifetracker|comec|ajud)/.test(q)) return { path: '/guide', name: 'Conhecer o app', description: 'O LifeTracker reúne tarefas, hábitos, metas, finanças, treinos e alimentação. Comece com uma área e use uma sugestão editável.', example: 'Tarefa é algo a concluir; hábito é algo a repetir; meta é um objetivo acompanhado ao longo do tempo. Você decide o que usar.' }
}
