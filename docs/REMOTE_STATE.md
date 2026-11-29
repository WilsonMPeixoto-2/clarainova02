# Estado Remoto Canônico — CLARAINOVA02

## Última verificação consolidada
- Data: 2026-04-05
- Base local usada na verificação: `session/2026-04-04/HOME/CODEX/RAG-PLAN-RESET @ 053283e8c9b2958179f3a0e8a6ce88a17fd70434`
- Objetivo desta fotografia: evitar que mudanças feitas em dashboards, outra máquina ou outra ferramenta virem contexto implícito não versionado

## GitHub
- Repositório oficial: `https://github.com/WilsonMPeixoto-2/clarainova02.git`
- Branch oficial integrada: `origin/main`
- `origin/main` atualmente alinhada ao commit local preparado para publicação: `6770c85d62dd8d01fa1b7324fac03a88bdb6d099`
- Trabalho local em andamento fora de `main`:
  - branch ativa de sessão: `session/2026-04-04/HOME/CODEX/RAG-PLAN-RESET`
  - a branch de sessão foi publicada em `origin` até o commit `76334280b3525e2c1c8c5112f6d3f568f47f3959`
  - a linha principal continua íntegra em `main`, mas a produção foi manualmente atualizada a partir da branch de sessão
- Observação de análise remota:
  - a branch paralela `origin/session/2026-04-02/HOME/CODEX/BLOCO-3-SUPABASE-HARDENING` foi revisada e contém refinamentos úteis de chat/layout, mas não é candidata a merge integral
  - a branch `origin/copilot/analise-completa-codigos-e-layout` foi tratada apenas como fonte de leitura, não de integração
- Observação de continuidade:
  - a trilha principal deixou de depender da PR `#13`; o hardening atual segue diretamente a partir de `main`
  - o BLOCO 4C já está publicado em produção, o uplift paralelo do RAG já entrou na linha principal e o batch 1 de corpus governado do SEI.Rio já foi integrado

## Vercel
- Projeto canônico: `clarainova02`
- URL oficial de produção: `https://clarainova02.vercel.app`
- Expectativa operacional atual:
  - a produção agora reflete manualmente o fechamento `R6A-R6B`, o `5B`, o `5C`, o `5D` e o `5E`, tudo publicado a partir da branch `session/2026-04-04/HOME/CODEX/RAG-PLAN-RESET`, com runtime funcional no commit `76334280b3525e2c1c8c5112f6d3f568f47f3959`
  - isso inclui budget real por request, telemetria por estágio em `chat_metrics.metadata_json`, follow-up contextualizado no retrieval, breakdown explícito de prompt/histórico, retorno de `request_id` na `chat`, `submit-chat-feedback`, dashboard admin de gaps, degradacao segura para `keyword_only`, targeted keyword rescue, grounded fallback recalibrado para o dominio SEI-Rio, cache de embeddings de consulta com `TTL` de `7` dias, relatório estático de frescor do corpus no painel administrativo, benchmark estrutural de chunking/dimensionalidade, telemetria de uso do provedor Gemini para decisão sobre context caching, governança de retrieval por metadados reais dentro do SQL da busca híbrida, confirmação forte de source-target, contratos mais distintos entre `Direto` e `Didático` e transparência editorial no grounding sem depender de mudança de layout
  - `origin/main` continua sendo a fonte oficial integrada, então existe divergência intencional e documentada entre `main` e a produção até a próxima reconciliação
  - qualquer novo deploy manual precisa deixar rastro em relatório operacional e, se alterar o comportamento esperado, atualizar este arquivo
- Observação emergencial de 2026-04-05:
  - o caminho de fallback grounded entrou em regressão severa de qualidade e foi recuperado por publicação direta da Edge Function `chat` a partir do commit `212d57b`
  - a correção adicionou um piso editorial explícito para o fallback quando o provedor Gemini falha, sem tocar no layout web
  - não houve necessidade de novo deploy Vercel nesta rodada porque o incidente era backend-only
- Deploy canônico mais recente observado:
  - source: `preview_promote_recovery`
  - status: `READY`
  - deployment id: `dpl_EwXNZwfygkrSL8EsN7LpqQeKcLGt`
  - commit publicado: `76334280b3525e2c1c8c5112f6d3f568f47f3959`
  - inspector: `https://vercel.com/wilson-m-peixotos-projects/clarainova02/EwXNZwfygkrSL8EsN7LpqQeKcLGt`
  - aliases observados:
    - `https://clarainova02.vercel.app`
    - `https://clarainova02-29o7qgz43-wilson-m-peixotos-projects.vercel.app`

## Supabase
- Projeto oficial: `jasqctuzeznwdtbcuixn`
- URL oficial: `https://jasqctuzeznwdtbcuixn.supabase.co`
- Observação: qualquer troca de projeto, ref ou credencial canônica deve ser registrada aqui no mesmo bloco em que ocorrer

## Edge Functions verificadas
- `chat`
  - status: `ACTIVE`
  - versão observada: `43`
  - última atualização observada: `2026-04-05 21:35:55 UTC`
- `submit-chat-feedback`
  - status: `ACTIVE`
  - versão observada: `1`
  - última atualização observada: `2026-04-05 11:14:19 UTC`
- `embed-chunks`
  - status: `ACTIVE`
  - versão observada: `21`
  - última atualização observada: `2026-04-05 12:10:36 UTC`
- `get-usage-stats`
  - status: `ACTIVE`
  - versão observada: `12`
  - última atualização observada: `2026-04-05 11:26:14 UTC`

## Estado operacional externo conhecido
- Hardening Supabase / RLS:
  - status: `reconciliado nesta branch`
  - situação conhecida:
    - este ambiente já consulta o Postgres remoto oficial do projeto `jasqctuzeznwdtbcuixn`
    - as tabelas `ingestion_jobs`, `document_processing_events`, `chat_metrics`, `search_metrics` e `query_analytics` já estão com `RLS` habilitado e sem policies para `public`/`anon`
    - o banco remoto usa policies administrativas baseadas em `public.is_admin_user()` e na tabela `public.admin_users`
    - o repositório local agora foi alinhado à mesma cadeia canônica de migrations registrada no remoto:
      - `20260328230351_clara_foundation_tables_and_indexes.sql`
      - `20260329001517_clara_rls_policies_and_search_functions.sql`
      - `20260329001619_clara_check_rate_limit_function.sql`
      - `20260401213217_harden_admin_authorization.sql`
    - `supabase migration list` voltou a alinhar local e remoto sem versões faltantes
    - `supabase db push --dry-run` agora retorna `Remote database is up to date`
- Google OAuth do admin:
  - status: `pendente`
  - evidência conhecida: Supabase respondeu `Unsupported provider: provider is not enabled`
  - estado do código:
    - `AdminAuth.tsx` já chama `signInWithOAuth({ provider: "google" })`
    - o callback `/auth/callback` já está implementado
    - a interface pública mantém Google como rota em habilitação por decisão consciente
  - pendências externas conhecidas:
    - habilitar provider no Supabase
    - conferir `Client ID` e `Client Secret`
    - alinhar redirect URLs no Supabase e no Google Console
- Gemini / embeddings:
  - status: `pacote R0-R6B publicado, 5B-5E já integrados em produção, 5F operacionalizado por R5C, com recuperação operacional do incidente externo de quota/embeddings, cache de embeddings de consulta ativo no código, checagem manual de frescor do manifesto já servida na produção web e decisão explícita de não promover mudanças de runtime em chunking/dimensionalidade ou context caching nesta rodada`
  - situação conhecida:
    - a Edge Function remota `chat` já foi republicada na versão `37` com follow-up contextualizado no retrieval, suporte a `contextSummary` vindo do chat web, budget real, métricas por estágio, breakdown explícito de prompt/histórico, retorno de `X-Clara-Request-Id`, `keyword_only` seguro, rescue lexical dirigido, grounded fallback recalibrado, cache de embeddings de consulta, telemetria `provider_usage_*` para decisão sobre caching, governança de retrieval por metadados reais no próprio RPC `hybrid_search_chunks`, confirmação forte de source-target, contratos mais distintos entre `Direto` e `Didático` e transparência editorial no grounding
    - a nova Edge Function remota `submit-chat-feedback` já está ativa na versão `1`
    - a Edge Function remota `embed-chunks` já está ativa na versão `21`, preservando o contrato textual assimétrico de embeddings introduzido em `R2`
    - a produção web foi atualizada por promoção de preview `READY`, chegando ao pacote do repositório até o commit `7633428`
    - a migration remota `20260405121500_add_query_feedback_fields.sql` já foi aplicada e abriu o contrato de feedback em `query_analytics`
    - a migration remota `20260405235500_add_query_embedding_cache.sql` já foi aplicada e criou `public.embedding_cache`
    - a migration remota `20260406000500_add_metadata_filters_to_hybrid_search.sql` já foi aplicada e expandiu `public.hybrid_search_chunks` com filtros opcionais por `topic_scope`, `source_name`, `document name` e `version_label`
    - a Edge Function remota `get-usage-stats` já foi republicada na versão `12`, com agrupamento por `topic_label`, lacunas recentes e sinais de baixa confiança / feedback negativo
    - a migration remota `20260404084500_refine_hybrid_search_for_governed_corpus.sql` já foi aplicada e alinhou `hybrid_search_chunks` ao corpus governado por `título`, `origem`, `versão` e `section_title`
    - a migration remota `20260404134500_add_targeted_chunk_retrieval.sql` também já está aplicada no projeto oficial
    - a migration remota `20260405114000_normalize_term_document_metadata.sql` normalizou o `document_kind` do `Termo de Uso` para `termo`
  - implementação declarada no código:
    - geração: roteamento entre `gemini-3.1-flash-lite-preview` e `gemini-3.1-pro-preview` por complexidade, com `thinkingLevel` e temperatura dinâmica
    - embeddings: `gemini-embedding-2-preview`
    - dimensionalidade esperada: `768`
    - secret requerido nas functions: `GEMINI_API_KEY`
    - expansão de query: `gemini-3.1-flash-lite-preview` com timeout de `3s`
    - recuperação híbrida: `match_count = 12`
    - telemetria nova: `rag_quality_score`, `expanded_query`, breakdown explícito de `prompt_tokens_*` / `history_*`, feedback explícito do usuário em `query_analytics` e status de cache de embeddings em `chat_metrics.metadata_json`
    - source-target routing: perguntas que nomeiam explicitamente nota oficial, wiki, UFSCar ou manual PEN agora passam por recuperação em dois estágios (`hybrid_search_chunks` + `fetch_targeted_chunks`) e, sob indisponibilidade de embeddings, por resgate lexical dirigido (`fetch_targeted_keyword_chunks`)
    - contrato atual de embedding: framing textual explícito para query/documento, com `taskType` e `title` preservados como pistas complementares de API
- Corpus inicial:
  - status: `núcleo local, cobertura PEN e apoio versionado ativos`
  - situação conhecida:
    - o corpus ativo já contém um núcleo local do SEI.Rio formado por decretos, resolução, guias, FAQs e termo de uso oficiais
    - o batch local ingerido inclui:
      - Decreto Rio nº 57.250/2025
      - Resolução CVL nº 237/2025
      - Guia do usuário interno – SEI.Rio
      - Guia de migração – SEI.Rio
      - Guia do usuário externo – SEI.Rio
      - FAQ do servidor – SEI.Rio
      - FAQ do cidadão – SEI.Rio
      - Termo de Uso e Aviso de Privacidade do SEI.Rio
    - o documento `SEI-Guia-do-usuario-Versao-final.pdf` segue ativo como cobertura operacional e pode competir em perguntas amplas, mas não substitui o núcleo local
    - o documento legado `MODELO_DE_OFICIO_PDDE.pdf` foi inativado por estar fora do escopo SEI
    - o Decreto Rio nº 55.615/2025 está fora do corpus ativo por captura ainda parcial
    - materiais `COBERTURA_P2` do PEN já foram ingeridos com precedência editorial inferior ao núcleo SEI.Rio
    - materiais `APOIO_P3` versionado já foram ingeridos com `topic_scope = interface_update` e peso reduzido
    - uploads futuros, sob o pacote `R2` já publicado nas functions, voltam a usar chunking semântico com `sectionTitle` e `chunk.content` limpo, preservando fonte/página em metadados estruturados
    - a avaliação inicial do RAG sobre o núcleo local registrou `9/9` respostas `HTTP 200`, sem web fallback e com escopo exato
    - a avaliação ampliada do lote 3 registrou `16/16` respostas `HTTP 200`, `16/16` sem web fallback, `15/16` com `answerScopeMatch = exact` e `13/16` com a referência esperada explicitamente presente
    - o corpus remoto foi auditado e limpo: o guia legado de `88` chunks virou `NUCLEO_P1`, a versão governada inferior foi desativada e o `MODELO_DE_OFICIO_PDDE.pdf` saiu do corpus ativo
    - o `topic_scope` do Termo de Uso foi corrigido para `sei_rio_termo` e o `document_kind` remoto agora está normalizado para `termo`
    - a avaliação batch 3 pós source-routing registrou `16/16` perfeito em todas as métricas principais
    - o benchmark canônico remoto pós-publicação do `R4A` ficou green:
      - `Didático`: `16/16 expectedAllMet`, `15/16 scopeExact`, `avgFinalConfidence 0.9906`
      - `Direto`: `16/16 expectedAllMet`, `16/16 scopeExact`, `avgFinalConfidence 1.0`
    - o drift severo observado logo após o `R4B` foi fechado operacionalmente no `R5A`:
      - `Didático`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
      - `Direto`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
      - a recuperação combinou `keyword_only` seguro, targeted keyword rescue, grounded fallback recalibrado e ajuste do teto de rate limit
    - a prova de ponta a ponta do feedback foi validada em produção com `request_id` retornado no header da `chat`, `submit-chat-feedback` respondendo `ok = true` e persistência confirmada em `query_analytics`
    - o benchmark canônico remoto pós-publicação do `R5B` permaneceu green:
      - `Didático`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
      - `Direto`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
    - nesta janela, `public.embedding_cache` permaneceu com `0` linhas porque as consultas recentes continuaram caindo em `keyword_only_no_embedding`, coerente com a indisponibilidade externa do Gemini para embeddings de consulta
    - a produção web agora também serve `https://clarainova02.vercel.app/data/latest-corpus-freshness.json`, gerado pelo script `scripts/corpus/validate_corpus_freshness.py`
    - a checagem atual do manifesto ficou em `17/17` entradas verificadas, `6` fontes `current`, `0` `changed`, `0` `request_failed` e `11` em `headers_missing`
    - o `R6A` concluiu que os perfis `current`, `balanced_1400` e `context_1800` ficaram idênticos (`408` chunks, `avgChunkChars = 1089.29`), então o chunking maior não foi promovido
    - o `R6A` também registrou que apenas `36.5%` das `200` linhas mais recentes de `search_metrics` usaram embedding de consulta semântico real, o que bloqueia a promoção de um experimento de `1536` dimensões
    - o `R6B` concluiu que a amostra recente de `chat_metrics` está dominada por `grounded_fallback` (`180/200` linhas, `90%`), com `avgPromptTokens = 4508.62`, `p95PromptTokens = 5718`, `prompt_over_10k = 0` e `providerUsageRows = 0`; por isso, context caching explícito não foi priorizado
    - o benchmark canônico remoto pós-publicação do fechamento `R6A-R6B` ficou green:
      - `Didático`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
      - `Direto`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
    - o benchmark canônico remoto pós-publicação do `5C`, do `5D` e do `5E` permaneceu green:
      - `Didático`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
      - `Direto`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.98`
    - o `5F` fica operacionalizado por `R5C`, então a próxima frente recomendada deixa de ser `5C-5F` e passa a ser BLOCO 6 + pendências residuais de corpus
    - a rodada emergencial de 2026-04-05 repôs um piso de qualidade no fallback grounded, com benchmark canônico remoto novamente green:
      - `Didático`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.9656`
      - `Direto`: `16/16 HTTP 200`, `16/16 scopeExact`, `15/16 expectedAllMet`, `avgFinalConfidence 0.9656`

## Divergências remotas que exigem cuidado
- a produção web e as functions `chat` / `embed-chunks` / `submit-chat-feedback` / `get-usage-stats` estão à frente de `origin/main`, porque os deploys manuais de `2026-04-05` partiram da branch de sessão e o último runtime funcional publicado nesta trilha está no commit `7633428`
- Google OAuth do admin continua fora do código e precisa ser confirmado diretamente no painel do Supabase/Google
- o corpus remoto atual não mostra mistura entre gerações de embedding, mas ainda há um documento legado sem embeddings e sem metadados novos
- o histórico documental anterior ainda contém leituras que assumiam prefixo textual em `chunk.content`; sob `R2`, o fluxo novo voltou a separar conteúdo vetorial limpo e metadado de citação
- o source-target routing precisa ser monitorado para evitar overboost quando a fonte nomeada estiver semanticamente fraca ou tangencial

## Regras de atualização deste arquivo
- Atualize este arquivo sempre que mudar algo em:
  - GitHub (PR canônica, branch base, ordem de merge)
  - Vercel (deploy oficial, troca de projeto, env vars canônicas)
  - Supabase (project ref, providers de auth, funções publicadas, secrets ou modelo/provedor de embeddings)
- Nunca deixe uma mudança remota importante apenas em dashboard ou memória oral

## 29/11/2026 — manutenção de dependências
Base GitHub verificada: `28f6ed186bfd72c0620d2f5060d4aca977937b51`. Candidato `chore/deps-safe-20261129`; validações registradas no [relatório](operational-reports/2026-11-29-safe-dependency-refresh.md). Não houve alteração direta em Vercel Production ou Supabase nem certificação do estado remoto nesta rodada. As informações anteriores são históricas.

## 29/11/2026 — segunda rodada
PR #29 integrado em `8239b82b945f51a5cafcf1a0fa48313403532029`; Vercel Production dpl_FaP8RQSRwvy8hxsqibQLciP6Hq1M confirmado READY no fechamento anterior. Novo candidato `chore/major-dependencies-20261129`. Supabase oficial jasqctuzeznwdtbcuixn: acesso negado pelo conector; nenhuma alteração ou certificação do estado remoto.
