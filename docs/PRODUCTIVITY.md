# SnorksLife Productivity

Sessões de foco reais para estudos, trabalho e atividades pessoais, cronômetro com prazo, meta de duração escolhida pelo usuário, histórico e total registrado. A sessão ativa é persistida no banco e volta após recarregar ou trocar de dispositivo.

O servidor registra horário de início e término; o cliente calcula a visualização do cronômetro, mas não controla os timestamps persistidos. Um índice parcial no PostgreSQL impede duas sessões simultâneas por conta. Finalizar é explícito; atingir a meta não registra conclusão automaticamente. Cancelar ou excluir remove o registro. O total apresentado é a soma de até 200 sessões finalizadas mais recentes; não é uma medição automática de atenção. Sem dados fictícios. Integração automática com tarefas, agenda, hábitos e Gemini fica para entrega posterior.

Migração aditiva, exportação JSON e exclusão em cascata. Validar retomada, concorrência, isolamento e finalização no CI e navegador antes de liberar.
