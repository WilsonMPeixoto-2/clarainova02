# Manutenção de dependências da interface — 27/12/2026

Base oficial: `8dcf114de1b3d0dfd147ed1a9fbae7825ab83b63` (main, PR #31, produção READY observada). Escopo: patches de manutenção de UI e cache, sem mudança de geração nem código funcional. Não alterar credenciais, ambientes, dados, regras RLS, Edge Functions, faturamento ou proteções de branch.

## Atualizações diretas

| Dependência | Antes | Depois |
|---|---:|---:|
| @radix-ui/react-accordion | 1.3.6 | 1.3.8 |
| @radix-ui/react-alert-dialog | 1.2.6 | 1.2.8 |
| @radix-ui/react-progress | 1.2.5 | 1.2.7 |
| @radix-ui/react-scroll-area | 1.4.5 | 1.4.7 |
| @radix-ui/react-slot | 1.5.4 | 1.5.6 |
| @radix-ui/react-tooltip | 1.5.1 | 1.5.3 |
| @tanstack/react-query | 5.108.10 | 5.108.11 |

npm e Bun concordam em todas as 27 versões alteradas (exclusivamente Radix/TanStack); nenhuma entrada adicionada/removida do grafo npm. 51 dependências diretas; as demais permanecem como estavam. Duas transitivas Radix têm avanço minor (dismissable-layer e focus-scope), motivando a validação de foco, teclado e modal.

## Investigação de diferença de comportamento e conclusão

Comparação em Chromium 161.0.8219.4, com fixture compilada idêntica para baseline e candidato: após clicar Confirm no AlertDialog, aguardar fechamento, e chamar `focus()` no botão do Tooltip, a baseline abre o tooltip e o candidato não abre (o botão recebe foco nos dois). Foco inicial, Tab, hover, Escape, Tab pós-modal e hover pós-modal funcionam em ambos. Não confundir com crash/timeout de memória observado antes do teste controlado.

A comparação do código publicado em npm dos pacotes `@radix-ui/react-tooltip@1.5.1` e `1.5.3` confirma mudança deliberada: versão nova adiciona `trackInteractions(ownerDocument)`, marcando pointerdown e keydown globalmente; em `onFocus` retorna antes de abrir se `isLastInteractionPointer` estiver verdadeiro. Na anterior, só havia bloqueio de pointerdown local do trigger. Portanto a diferença impede abrir tooltip involuntário por foco programático depois de clique, sem prejudicar navegação por teclado/hover. No código da aplicação, o único foco programático de ChatSheet é o input de pergunta, não o trigger; controles usam aria-label. Confirmado pela fixture em browser com Tab real após diálogo e pela abertura/edição/fechamento do chat real. Também foi validado o fallback isolado TanStack (134 testes, audit 0), mas o conjunto original completo foi restaurado, reinstalado e novamente validado (134 testes). Conclusão: compatível nesta aplicação; não separar transitivas Radix.

## Evidências independentes

- Node 24.15.0 (pino do projeto), npm 11.21.3, Bun 1.5.0. `npm ci`: 454 pacotes; `bun install --frozen-lockfile --ignore-scripts` em diretório isolado: 454, sete versões conferidas. `npm ls --depth=0`: íntegro.
- Baseline e candidato: 34 suítes, 134 testes, build. A primeira execução baseline sofreu timeout de workers no ambiente concorrente; repetição serial 34/34, 134/134, build aprovado.
- Candidato: continuidade, typecheck, lint, `tsc -p tsconfig.app.json --noEmit` explícito, npm audit (0 vulnerabilidades). Primeira checagem explícita interrompida por pressão de memória; repetição com heap limitado a 1536 MiB aprovada.
- Bundle de produção: 87 arquivos, JS de 4.368.355 para 4.379.828 bytes (+11.473; +0,26%), total de 71.274.133 para 71.285.606 bytes. Aviso preexistente de chunk >500 kB e configuração esbuild/oxc já observado.
- Requisitos Python imutáveis (SHA-256 cf1c2b045f1d98439c5d32262716f34a9e51dd9c9e7512939c4e330d74755754). Venv Python 3.12.16 instalado com os sete pinos; pip check sem inconsistências; PDF sintético duas páginas gerado, texto extraído 2/2, renderização passa. O alerta de Pillow 13.0.0 GHSA-rr9w-vmjp-9cg9 continua registrado e acompanhado separadamente; não foi feita troca de versão.
- Fixture de UI baseline e candidato com componentes reais da aplicação, ambos PASS, Chromium 161.0.8219.4, rede externa bloqueada. Verificações: abertura/colapso e teclado do Accordion, foco inicial no Cancel, trap Tab, Escape, confirmação do AlertDialog, foco/hover/Escape do Tooltip, ScrollArea scrollTop 150, Slot asChild (link, handler e navegação), QueryClient remount (uma chamada sintética), Progress transformação visual -55% para valor45.
- Na baseline, o Progress apresenta `aria-valuenow=null`: defeito preexistente do wrapper que não passa o parâmetro value ao Root. Não é regressão de dependência; acompanhar correção de acessibilidade específica. Nenhuma ação em backend, dados institucionais ou autenticação real.

- Browser de produção local (candidato), sem credenciais/serviços externos: home abre, chat abre, edição de pergunta sintética sem envio, fechamento; rotas /privacidade e /termos carregam. Zero page errors, zero requisições externas. FAQSection está no código mas não montado pela home atual; Accordion foi validado com wrapper real na fixture em vez de alegar teste E2E de FAQ inexistente.
