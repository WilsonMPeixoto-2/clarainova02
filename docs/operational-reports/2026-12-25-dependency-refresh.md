# Atualização de dependências — 25/12/2026

Base: `85884b69cdcbb204f1f7fb315ef65ce6e695867d` (main). Sem deploy, migração de banco ou alteração dos SDKs de Edge Functions.

## Atualizações diretas npm

| Dependência | Antes | Depois |
|---|---:|---:|
| @fontsource-variable/fraunces | 5.3.0 | 5.3.2 |
| @fontsource-variable/manrope | 5.3.0 | 5.3.2 |
| @langchain/core | 1.5.1 | 1.5.7 |
| @radix-ui/react-accordion | 1.3.1 | 1.3.6 |
| @radix-ui/react-alert-dialog | 1.2.1 | 1.2.6 |
| @radix-ui/react-progress | 1.2.1 | 1.2.5 |
| @radix-ui/react-scroll-area | 1.4.0 | 1.4.5 |
| @radix-ui/react-slot | 1.5.0 | 1.5.4 |
| @radix-ui/react-tooltip | 1.4.1 | 1.5.1 |
| @supabase/supabase-js | 2.119.2 | 2.121.0 |
| @tanstack/react-query | 5.108.4 | 5.108.10 |
| lenis | 1.3.29 | 1.3.32 |
| react-router-dom | 7.18.7 | 7.18.8 |
| tailwind-merge | 3.7.1 | 3.7.3 |
| tw-animate-css | 1.4.0 | 1.5.0 |
| @types/node | 25.9.12 | 25.9.13 |
| @types/react | 19.3.3 | 19.3.4 |
| @vitejs/plugin-react | 6.3.0 | 6.4.0 |
| eslint | 10.16.0 | 10.17.0 |
| globals | 17.14.0 | 17.15.1 |
| jsdom | 31.0.1 | 31.3.0 |
| playwright | 1.65.1 | 1.66.1 |
| typescript-eslint | 8.74.0 | 8.77.0 |
| vite | 8.4.0 | 8.4.6 |


## Python (requisitos fixados)

- pypdfium2 5.15.2 → 5.16.0
- reportlab 5.1.2 → 5.2.0
- Cinco outras dependências diretas já atuais no PyPI.

## Evidências

- Consulta npm oficial: todas as atualizações dentro das faixas declaradas aplicadas.
- npm ci reproduzido após mudança; npm audit: 1 vulnerabilidade baixa (minimatch) antes e 0 depois.
- npm run continuity:check, npm run typecheck, npm run lint, npm test, npm run build: sucesso antes/depois; 34 suítes e 134 testes em ambas as execuções.
- tsc -p tsconfig.app.json --noEmit: sucesso antes/depois; tsc -p tsconfig.node.json --noEmit: mesmo diagnóstico preexistente TS2769 em vite.config.ts:24 (esbuild.drop não reconhecido).
- Bun 1.5.0: regeneração do lockfile e instalação --frozen-lockfile em diretório isolado concluídas.
- Python 3.12: instalação baseline/candidato em venvs separados; pip check em ambos sem inconsistências; geração ReportLab, PDF sintético de duas páginas, extração de texto pdfplumber, renderização pypdfium2 em 596 × 842, tudo aprovado nos dois ambientes.
- pip-audit: 1 alerta em Pillow 13.0.0 (CVE-2026-137940 / GHSA-rr9w-vmjp-9cg9), sem versão corrigida indicada; Pillow já é a versão mais atual. Não há uso de ImageMath nos scripts Python versionados; revisar a exposição indireta quando houver correção.
- Preexistente: aviso de chunk acima de 500 kB. Não alterado.

## Escopo preservado

As versões major fora das faixas aprovadas (fontes Fraunces/Manrope 6, Motion 15, unpdf 3, TypeScript 7, tipos Node 26) não foram assimiladas neste lote de manutenção. TypeScript 7 não satisfaz o peer de typescript-eslint 8.77.0 (>=4.8.4 <6.1.0), e tipos Node 26 não correspondem ao runtime Node 24. O SDK Deno permanece separado (Supabase 2.103.3 vs 2.121.0 disponível, Google GenAI 1.50.1 vs 1.52.0 na mesma major e 3.12.0 na nova major); sua homologação funcional continua bloqueada pelo acesso ao backend registrado anteriormente; a alteração do SDK npm de frontend não implica atualização automática do backend. A publicação exige validação do CI e aprovação explícita.
