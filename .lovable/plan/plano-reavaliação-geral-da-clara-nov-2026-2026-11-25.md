## Plano: Reavaliação geral da CLARA (Nov/2026)

### Onde paramos (constatado agora)
- Stack já está mais nova do que a memória registrava: React 19.2, Vite 8, Tailwind 4.2, TypeScript 6, Vitest 4, Motion 12.
- Backend: 15 migrações, funções `chat`, `embed-chunks`, `get-usage-stats`, `submit-chat-feedback`. RAG híbrido com cache de embeddings e de respostas.
- Modelos usados: `gemini-3.1-pro-preview`, `gemini-3.1-flash-lite-preview` e `gemini-embedding-2-preview` — todos "preview", com risco de terem sido descontinuados nesses meses (provável causa de "CLARA não responde").
- O último registro de build mostra erros de tipos na página Admin (tabelas de ingestão). Precisa confirmar se ainda estão ativos.
- Pacotes: só atualizações menores pendentes, exceto saltos grandes em Motion (12 → 14), TypeScript (6 → 7), Vitest (4 → 5) e jsdom.

### Etapa 1 — Diagnóstico (sem mudar nada visível)
1. Confirmar build e testes atuais; listar erros reais.
2. Testar a função de chat ao vivo e ver logs: qual modelo falha e por quê.
3. Checar no banco: documentos, chunks, embeddings (dimensão), uso recente.
4. Relatório curto com o que funciona, o que quebrou e prioridades.

### Etapa 2 — Estabilizar
- Corrigir erros de build da Admin (alinhar tipos ao banco real).
- Trocar modelos preview descontinuados por versões estáveis atuais, mantendo a cascata de fallback e temperatura 0.1. Se o modelo de embedding mudar, reprocessar a base (768 dimensões).
- Decidir a forma de acesso à IA: chave Gemini própria (custo zero no free tier, conforme objetivo de independência) ou Lovable AI.

### Etapa 3 — Atualizar dependências com segurança
- Aplicar atualizações menores (Radix, Tailwind 4.3, zod, sonner, etc.).
- Avaliar separadamente os saltos grandes (Motion 14, TypeScript 7, Vitest 5) — só se não quebrarem animações e testes.
- Rodar varredura de vulnerabilidades.

### Etapa 4 — Revisar abordagens
- Avaliar se a ingestão de PDFs no navegador ainda é a melhor opção ou se vale mover para o backend.
- Revisar qualidade das respostas com o conjunto de perguntas canônicas já existente.
- Conferir visual mobile (piscar do Hero/chat relatado antes).

Ao fim de cada etapa, apresento o resultado antes de seguir.
