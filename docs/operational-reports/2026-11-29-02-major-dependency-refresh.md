# Relatório operacional — Atualizações principais e testes (29/11/2026, segunda rodada)

Base oficial: `origin/main @ 8239b82b945f51a5cafcf1a0fa48313403532029`. PR #29 integrado e produção Vercel publicada (deployment dpl_FaP8RQSRwvy8hxsqibQLciP6Hq1M). Manutenção ampliada autorizada pelo usuário durante período sem uso. A branch candidata não contém os workflows temporários usados para resolver lockfiles.

## Atualizações validadas
- Motion 12.43.0 → 14.14.0; unpdf 1.9.1 → 2.2.3; @testing-library/jest-dom 6.9.1 → 8.0.0; jsdom 29.1.1 → 31.0.1; Vitest e @vitest/coverage-v8 4.1.12 → 5.1.2.
- Vitest 5 inicialmente introduziu novos erros de tipagem de matchers. Alteração da importação de setup para @testing-library/jest-dom/vitest resolveu a regressão.
- Python: beautifulsoup4 4.15.0, pdfminer.six 20260107, pdfplumber 0.11.11, Pillow 13.0.0, pypdfium2 5.15.2, reportlab 5.1.2, requests 2.34.2.
- Falha de runtime preexistente no ChatSheet (responseModePresentation indefinido no estado de carregamento, e referência showSizeControlLabel indefinida) corrigida restaurando as declarações históricas. Dois novos testes de regressão: falharam antes e passaram depois. Nenhuma alteração em RAG, autorização ou banco.

## Evidências e limites
- Run 46315686672: quatro migrações principais aprovadas após instalação, suíte, build, audit e comparação das mensagens de diagnóstico de tipos com baseline.
- Run 46316514581: Vitest 5 e cobertura, instalação limpa, 34 suítes/134 testes, build, lockfiles npm/Bun e audit aprovados. Commit gerador 6dfb5373fe59fd8e23266484cdfca815a02bee52.
- Sandbox: 134 testes aprovados, build aprovado; npm audit 0 vulnerabilidades reportadas; pip check sem dependências quebradas; pip-audit: 16 dependências auditadas, 0 vulnerabilidades reportadas; compileall dos scripts Python; PDF real de duas páginas gerado, extraído e renderizado com Python, e texto das duas páginas extraído com unpdf 2.
- A checagem explícita `tsc -p tsconfig.app.json` (mais rigorosa que o script padrão, cujo tsconfig raiz não lista arquivos) detectou 115 diagnósticos preexistentes; após correção ChatSheet, 111 remanescentes. A migração Vitest não acrescentou diagnósticos; `tsc -p tsconfig.node.json` detectou um erro preexistente. Não considerar o TypeScript integralmente aprovado; o gate padrão não cobre toda a aplicação.
- Deno 2.9.6: quatro funções da base apresentaram 67 diagnósticos. Candidato com Supabase JS 2.119.2, Google GenAI 3.6.1 e Zod 4.6.7 também falhou (67 diagnósticos com diferenças). Não aplicado. O conector Supabase negou acesso ao projeto oficial jasqctuzeznwdtbcuixn; não é possível certificar schema, executar benchmark remoto ou implantar as funções por ele.
- TypeScript 7.0.2 não aceito pelo peer range atual de typescript-eslint (<6.1.0). Não forçado. @types/node 26 não promovido: CI usa Node 24, portanto não aumentar incompatibilidade de tipos com runtime. Alinhamento Node/types em rodada própria.
- Teste browser inicial bloqueado pela ausência de bibliotecas compartilhadas do Chromium no sandbox; resultado posterior, se obtido, deverá ser anexado ao PR. Testes jsdom não substituem validação em browser real.
- Sem alteração de credenciais, fornecedor/modelo IA, corpus, banco, migrations ou SDKs Deno. Sem certificação de resposta real do provedor IA.

## Próxima ação
Integrar a atualização validada após checks do PR e confirmar deploy. Depois, reconciliar acesso ao Supabase oficial e tratar tipagem real da aplicação/Edge Functions antes de promover SDKs e TS major. Etapa 3 do roadmap ainda parcial; etapa 2 permanece pendente.
