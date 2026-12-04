# Registro de decisões

Estas notas foram reconstruídas retrospectivamente a partir do código e do histórico do projeto. Não são documentos escritos na data original de cada implementação.

| Decisão | Motivo e alternativa | Consequência / limite |
|---|---|---|
| Monólito modular Express | Entrega e operação mais simples que vários serviços para um projeto individual. | Controllers ainda misturam HTTP e regras; extração deve acompanhar complexidade real. |
| API via proxy de mesma origem | Preserva cookies Strict no navegador; evita depender de cookies cross-site. | `CLIENT_URL`, proxy e HTTPS precisam corresponder ao domínio publicado. |
| Prisma e PostgreSQL | Modelo relacional, migrations e transações para dados relacionados. | ORM não substitui índices, paginação e análise de consultas. |
| Centavos inteiros para dinheiro | Evita tratar valores monetários persistidos como floats. | Conversão e apresentação devem continuar consistentes em exportações e formulários. |
| Sessão HTTP-only e versão por senha | Evita token de sessão em localStorage e revoga sessões antigas após troca de senha. | Sem revogação individual de token copiado no logout. |
| Assistente determinístico + Gemini opcional | Respostas conhecidas sem custo externo obrigatório; interpretação livre quando configurada. | Limites, privacidade, falhas e custo do provedor precisam de controle. |
| Confirmação antes de escrita da IA | Pessoa confere proposta antes dos efeitos. | Não confundir uma intenção classificada com autorização irrestrita. |
| Código de recuperação de uso único | Disponibiliza recuperação sem infraestrutura de envio de e-mail. | Precisa ser gerado e guardado antes; não substitui verificação de e-mail. |
| Cache PWA restrito a recursos públicos | Instalação e fallback sem armazenar API pessoal no SW. | Não oferece operação offline completa. |
| Demonstração isolada no cliente | Avaliação sem senha compartilhada, seed em produção ou leitura de pessoas reais. | Não substitui teste do fluxo real autenticado. |
| Infraestrutura gratuita nesta fase | Respeita a restrição do projeto e permite beta acompanhado. | Suspensão, capacidade e ausência de SLA impedem promessas de disponibilidade contínua. |

## Decisões que dependem de trabalho adicional

Backup de produção requer destino protegido e política de retenção; não basta gerar um dump. Rate limit e scheduler precisam de desenho compartilhado antes de múltiplas instâncias. Marca, bases legais, responsável e transferências internacionais precisam de análise específica. Essas pendências não são resolvidas por este documento.
