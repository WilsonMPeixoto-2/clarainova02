# HANDOFF — CLARAINOVA02

> Fonte oficial de verdade: `origin/main`

## Última atualização
- Data: 27/12/2026
- Branch candidata: `chore/clara-ui-deps-20261227`
- Base oficial observada: `8dcf114de1b3d0dfd147ed1a9fbae7825ab83b63`
- Relatório: `docs/operational-reports/2026-12-27-ui-dependency-refresh.md`

## Estado
- PR #31 de 25/12 integrado, produção Vercel READY no commit de base observado.
- Sete patches diretos Radix/TanStack e 27 versões totais alteradas; lockfiles npm/Bun concordam. Diferença de tooltip pós-clique demonstrada como mudança deliberada no código upstream; teclado e funcionalidade real preservados. Chromium fixture e home/chat/rotas legais passaram. Node 24.15.0, 34 suítes/134 testes, build, auditoria npm 0, checagem TypeScript da aplicação, Python isolado/pip check/PDF sintético.
- O registro de 29/11 sobre 111 erros TypeScript da aplicação está superado pelos relatórios de 25 e 27/12; permanece diagnóstico Vite TS2769 documentado em 25/12.
- Deno: 67 erros preexistentes registrados em 29/11; conector Supabase oficial inacessível, backend não alterado.

## Pendências
- Confirmar CI, integração e publicação do candidato.
- Acompanhar alerta da versão Pillow 13.0.0, sem alteração neste lote; verificar correção do atributo de acessibilidade do wrapper Progress.
- Revisar tipos/SDK das Edge Functions quando houver acesso; TypeScript 7 bloqueado pelo peer range, tipos Node 26 não promovidos.
- Recuperar acesso ao Supabase oficial, estabilizar IA e realizar benchmark remoto. Etapa 3 parcial, etapa 2 pendente.

## Preambulo obrigatório para qualquer IA
1. Tratar `origin/main` como única fonte oficial de verdade.
2. Ler, nesta ordem: `.continuity/current-state.json`, `docs/HANDOFF.md`, `docs/MIGRATION_STATUS.md`, relatório mais recente em `docs/operational-reports/`.
3. Confirmar main atual, branch ativa, estado, pendências e próxima ação.
4. Complementar a leitura com `docs/BLOCK_PLAN.md` e `docs/REMOTE_STATE.md`.
