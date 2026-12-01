# LifeTracker Assistente — Fase 22.1 (Gemini + local-first)

## Prioridade: custo zero
O LifeTracker tenta interpretar cada pergunta localmente primeiro.

Fluxo:
1. usuário envia a pergunta;
2. roteador determinístico local tenta reconhecer a intenção;
3. se reconhecer, consulta o PostgreSQL sem chamar IA externa;
4. somente se o resultado local for `unknown`, o backend chama Gemini;
5. Gemini devolve uma intenção estruturada;
6. o backend executa a consulta determinística;
7. Prisma/PostgreSQL continuam sendo a fonte dos números.

Isso reduz chamadas externas e prioriza o Free Tier.

## Gemini
SDK oficial: `@google/genai`.

```env
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.1-flash-lite
```

A chave fica apenas no backend.

## Dados enviados ao Gemini
Somente o texto da pergunta que não foi entendido localmente.
O Gemini não recebe acesso direto ao PostgreSQL nem recebe um dump dos dados do usuário.

## Structured Output
O classificador aceita apenas intenções pré-definidas e retorna JSON estruturado com:
- `intent`
- `confidence`

Confidence abaixo de 0.55 ou intenção `unknown` não executam uma consulta nova.

## Fallback
Sem `GEMINI_API_KEY`, se a pergunta local não for reconhecida, o sistema informa que ainda não consegue responder com segurança.

## Observação sobre Free Tier
Disponibilidade, limites e termos do Free Tier são definidos pelo Google e podem mudar. Consulte a página oficial de pricing/rate limits antes de produção.
