# SnorksLife Finance

Planejamento financeiro com limites mensais por categoria, compromissos recorrentes, confirmação manual de lançamento e metas de reserva. Todos os valores monetários são centavos inteiros.

A categoria é comparada sem espaços externos e sem distinção de maiúsculas e minúsculas. O recorte de mês é UTC. Um compromisso recorrente nunca gera uma movimentação automaticamente: a confirmação do mês cria uma movimentação real e um marcador único na mesma transação. A data planejada ajusta dias inexistentes para o último dia do mês. Remover um compromisso não apaga movimentações já registradas; remover uma movimentação não reabre o marcador mensal. A reserva informada é independente do saldo bancário e não realiza transferências.

Todos os dados começam vazios, são isolados por usuário, exportáveis em JSON e removidos em cascata. Testar confirmação concorrente, valores inválidos, orçamento, exportação e acesso cruzado antes de liberar.
