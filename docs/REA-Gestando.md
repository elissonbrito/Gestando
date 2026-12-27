# REA: Gestando

**Requisitos, Especificação e Arquitetura**
Versão 0.1 · 22/12/2026 · Uso pessoal (mãe e pai/parceria)

> O Gestando acompanha a gestação semana a semana, com recomendações médicas por fase e uma linguagem acolhedora, para quem gesta e para quem cuida junto. Ele oferece, para uso pessoal, o equivalente ao modo gravidez do Flo Premium.

---

## 1. Premissas e perguntas em aberto

| # | Premissa (decidida com o usuário em 22/12/2026) |
|---|---|
| P1 | O uso é pessoal: um casal, uma gestação por vez. Não é um produto comercial. |
| P2 | A plataforma é um **PWA** (web instalável no Android e no iPhone, sem loja). |
| P3 | Os dados ficam na **nuvem com login do casal** (Supabase). Existe também um modo local, que funciona sem servidor. |
| P4 | A stack é **TypeScript/React**, que o usuário já domina. Ele também conhece Python, mas o MVP não precisa de back-end próprio. |
| P5 | A metodologia é **TDD + BDD + Clean Code**. |

**Em aberto**

- Q1: o casal quer o Assistente de IA (perguntas em linguagem natural)? Ver a fase 3.
- Q2: lembretes por notificação push, que exigem configuração extra no iPhone?
- Q3: depois do nascimento, o app continua com um modo "Ser mãe/pai" (0 a 12 meses)?
- Q4: um profissional de saúde de confiança vai revisar o conteúdo médico? Recomendado, ver a seção 12.

## 2. Leitura crítica da ideia

**Pontos fortes**
- O Flo deixa o semana a semana preso dentro do app, em inglês ou traduzido. O Gestando é nativo em pt-BR, segue o protocolo do SUS (Rede Alyne, PNI e Caderneta da Gestante) e trata a parceria como usuário de primeira classe, não como convidado.
- O uso pessoal elimina custos de aquisição, cobrança e escala. Tudo pode ir para a qualidade do cuidado.

**Fraquezas e riscos**
- **Conteúdo médico desatualizado** é o maior risco: vacinas e protocolos mudam (a vacina contra o VSR entrou no SUS em dez/2025). Mitigação: o conteúdo fica isolado em `src/content`, com fontes citadas, revisão anual e testes de integridade.
- **Falsa sensação de segurança**: o app não diagnostica nada. Mitigação: os alertas sempre empurram para a equipe ou a emergência e nunca dizem "está tudo bem" diante de um sinal de alerta.
- **Sincronização do casal**: duas pessoas podem editar a mesma lista ao mesmo tempo. Mitigação: um documento por registro e a regra de "última escrita vence" por chave (ADR-004).

**O que validar antes de crescer**: se o casal realmente usa o diário (o hábito), se os alertas são claros sem assustar e se a parceria abre o app sozinha.

## 3. Regras e riscos legais

| Regra | Aplica? | Impacto prático |
|---|---|---|
| **LGPD (Lei 13.709/2018)** | O art. 4º, I exclui o tratamento feito por pessoa natural para fins exclusivamente particulares e não econômicos. **No uso pessoal, a lei não se aplica ao casal.** | Mesmo assim, os dados de saúde são sensíveis (art. 5º, II). Seguimos boas práticas: RLS, nada de analytics de terceiros, exportação e exclusão dos dados pelo próprio casal. **Se o app virar produto, a LGPD passa a valer** (base legal do art. 11, RIPD, encarregado). |
| ANVISA, software como dispositivo médico (RDC 657/2022) | Não para uso pessoal e não comercial. | O app é **educativo**, não diagnostica e não prescreve. Se for comercializado, avaliar o enquadramento, principalmente dos alertas automáticos. |
| ECA Digital (Lei 15.211/2025) | Não: o público são adultos. | Se o app for aberto ao público, considerar gestantes adolescentes. |
| CDC | Não (sem consumo). | — |
| Acessibilidade (LBI 13.146/2015, WCAG 2.2 AA) | Boa prática. | Contraste, foco visível, alvos de 44 px ou mais, `prefers-reduced-motion`, rótulos ARIA. |

> Números de artigos citados de memória. Confira na fonte oficial antes de qualquer uso comercial.

## 4. Requisitos

### 4.1 Funcionais (MoSCoW)

Paridade com o Flo Premium, modo gravidez:

| ID | Requisito | Prioridade | Equivalente no Flo | Status |
|---|---|---|---|---|
| RF01 | Calcular a idade gestacional pela DUM, pela DPP ou pelo ultrassom | Must | Cálculo de semana/DPP | ✅ |
| RF02 | Tela "Hoje" com semana, trimestre, tamanho do bebê, dias para a DPP e progresso | Must | Tela principal | ✅ |
| RF03 | Conteúdo das semanas 1 a 42: bebê, corpo, dica e mensagem para a parceria | Must | Semana a semana | ✅ |
| RF04 | Cuidados por fase: exames, vacinas, consultas e cuidados, com janela de semanas e "por quê" | Must | Checklist semanal | ✅ |
| RF05 | Diário: humor, sintomas, peso, pressão e anotações | Must | Registro de sintomas | ✅ |
| RF06 | Alertas automáticos para sinais de perigo e pressão alta | Must | Verificador de sintomas (parcial) | ✅ |
| RF07 | Linguagem adaptada a quem usa (mãe ou parceria) | Must | Flo a Dois | ✅ |
| RF08 | Compartilhamento do casal na nuvem com código de convite | Must | Flo a Dois | ✅ (precisa configurar o Supabase) |
| RF09 | Contador de contrações com a regra 5-1-1 | Should | — | ✅ |
| RF10 | Contador de movimentos (10 em 2 h) | Should | — | ✅ |
| RF11 | Ganho de peso recomendado pelo IMC pré-gestacional | Should | — | ✅ |
| RF12 | Agenda de consultas com periodicidade recomendada e dúvidas para levar | Should | — | ✅ |
| RF13 | Listas: mala da maternidade, plano de parto | Should | — | ✅ |
| RF13a | Enxoval completo por categoria, em três níveis (essencial, opcional, luxo), com progresso por nível, filtro e orientações de segurança (SBP, Inmetro, CTB) | Should | features/enxoval.feature | ✅ |
| RF14 | Relatório em PDF para a consulta (30 dias), com a identidade do Gestando e crédito "Desenvolvido por Elitech" | Should | Relatório médico (Premium) | ✅ |
| RF15 | "Pode ou não pode": alimentação, remédios, atividades | Should | Guia "é seguro?" | ✅ |
| RF16 | Suplementos, direitos da gestante e fontes | Should | Biblioteca | ✅ |
| RF17 | Botão "Preciso de ajuda" com SAMU 192 e CVV 188 | Must | — | ✅ |
| RF18 | Backup e restauração (JSON) | Must | — | ✅ |
| RF19 | Assistente de IA para dúvidas | Could | Assistente Flo (Premium) | 🔜 Fase 3 |
| RF20 | Lembretes (push) de consultas, vacinas e suplementos | Could | Notificações | 🔜 Fase 2 |
| RF21 | Cursos e áudios (respiração, yoga por trimestre) | Could | Cursos em vídeo | 🔜 Fase 3 |
| RF22 | Álbum da barriga (foto por semana) | Could | — | 🔜 Fase 2 |
| RF23 | Modo pós-parto e bebê | Won't (agora) | Modo "ser mãe" | — |
| RF24 | Comunidade ou chat com outras gestantes | Won't | Papo Privado | Fora do escopo pessoal |

### 4.2 Não funcionais (com métrica)

| ID | Requisito | Meta |
|---|---|---|
| RNF01 | Desempenho | JS menor que 100 kB gzip; a tela "Hoje" fica interativa em menos de 2 s no 4G (hoje: 87 kB) |
| RNF02 | Offline | O conteúdo e o modo local funcionam sem rede (service worker/Workbox) |
| RNF03 | Acessibilidade | WCAG 2.2 AA; navegação por teclado; leitores de tela |
| RNF04 | Privacidade | RLS em 100% das tabelas; nenhum SDK de terceiros; dados exportáveis |
| RNF05 | Qualidade | Domínio com cobertura alta via TDD; todo requisito Must coberto por um cenário BDD |
| RNF06 | Manutenibilidade | Domínio sem React nem Supabase; trocar o provedor de dados = um adaptador novo |
| RNF07 | Tom de voz | Segunda pessoa, acolhedor, sem jargão; cada termo técnico vem explicado ("por quê?") |

### 4.3 Histórias de usuário (BDD)

Os critérios de aceite executáveis estão em `features/*.feature` (Gherkin em português):

| Feature | Cobre |
|---|---|
| `acompanhamento_semanal.feature` | RF01, RF02, RF03 |
| `cuidados_por_fase.feature` | RF04, RF12 |
| `sinais_de_alerta.feature` | RF05, RF06 |
| `trabalho_de_parto.feature` | RF09, RF10 |
| `casal.feature` | RF07, RF18 |

## 5. Arquitetura

### 5.1 Estilo: Clean Architecture (hexagonal) em um PWA

```
┌──────────────────────────── UI (React) ─────────────────────────────┐
│ pages/  components/  app/(context, Layout, Bootstrap, CloudGate)     │
└───────────────▲───────────────────────────────────────────────────────┘
                │ usa somente
┌───────────────┴──────── application/ ─────────────────────────────────┐
│ Gestando (casos de uso) · overview · model · ports (DocumentStore,    │
│ Clock, IdGenerator)                                                    │
└───────▲──────────────────────────────▲────────────────────────────────┘
        │ regras puras                 │ implementa as portas
┌───────┴──────── domain/ ───────┐  ┌──┴──────────── infrastructure/ ────┐
│ pregnancy · care · contractions│  │ MemoryDocumentStore (testes)        │
│ kicks · journal · checklist    │  │ LocalStorageDocumentStore (local)   │
│ shared/localDate               │  │ SupabaseDocumentStore (casal)       │
│ (TS puro, 100% testável)       │  │ CloudSession (auth + convite)       │
└────────────────────────────────┘  └─────────────────────────────────────┘
        content/ (dados médicos tipados: weeks, care, checklists)
```

**Regra de dependência**: `domain` não importa nada; `application` importa `domain` e `content`; `infrastructure` implementa `application/ports`; `ui` importa `application`. Trocar o Supabase por um back-end Python (FastAPI) significa escrever um `HttpDocumentStore`, e nada acima da porta muda.

### 5.2 Dados

O modelo é de **documentos JSON por chave**, escopados a uma gestação:

| Chave | Conteúdo |
|---|---|
| `profile` | nomes, DUM, Rh, peso pré-gestacional, altura |
| `care-done` | ids dos cuidados realizados |
| `checklist:<id>` | ids dos itens marcados |
| `journal:<uuid>` | um registro do diário |
| `appointment:<uuid>` | uma consulta |
| `kicks:<uuid>` | uma sessão de contagem de movimentos |
| `contractions` | sessão atual de contrações |

No Supabase (`supabase/migrations/…_gestando.sql`): `gestando_pregnancies`, `gestando_members` (no máximo 2) e `gestando_docs (pregnancy_id, key, value jsonb)`, com **RLS** pela função `gestando_is_member()`. A criação de gestação e a entrada por convite acontecem só por RPC `security definer`. O código do convite tem 10 caracteres aleatórios. As mudanças chegam ao outro aparelho por **Realtime**.

### 5.3 Decisões (ADRs)

| ADR | Decisão | Custo para mudar depois | Gatilho para revisitar |
|---|---|---|---|
| [001](adr/001-pwa-react-typescript.md) | PWA com React + TypeScript + Vite | Médio: a UI é reescrita, domínio e aplicação são reaproveitados em React Native | Precisar de push rico ou widgets nativos |
| [002](adr/002-clean-architecture.md) | Clean Architecture com portas e adaptadores | Baixo | — |
| [003](adr/003-supabase-documentos.md) | Supabase + documentos JSON por chave | Baixo: um adaptador | Mais de ~5 mil documentos, ou consultas analíticas |
| [004](adr/004-sincronizacao-ultima-escrita.md) | "Última escrita vence" por documento | Médio | Conflitos reais relatados pelo casal |
| [005](adr/005-conteudo-medico-versionado.md) | Conteúdo médico no código, tipado e testado | Baixo: pode migrar para um CMS | Revisor não técnico precisar editar |
| [006](adr/006-tdd-bdd.md) | TDD (Vitest) + BDD (Gherkin pt-BR com vitest-cucumber) | — | — |

**Alternativas descartadas**: app nativo (exige loja ou sideload no iPhone e mais custo agora); back-end próprio em Python (servidor para manter sem ganho no MVP, podendo vir depois pela porta); Firebase (menos SQL/RLS e mais aprisionamento); IndexedDB no lugar de localStorage (o volume é pequeno e a porta permite trocar).

## 6. Stack

| Camada | Escolha | Por quê |
|---|---|---|
| UI | React 18, React Router 6, CSS com tokens próprios | É a stack que o usuário domina; sem framework CSS pesado; tema claro e escuro |
| Build/PWA | Vite 7, vite-plugin-pwa (Workbox) | Build rápido, service worker e manifest |
| Testes | Vitest 5, Testing Library, jsdom, @amiceli/vitest-cucumber | Um só runner para unidade, componente e BDD |
| Dados | Supabase (Postgres + Auth + Realtime + RLS) | Gratuito para 2 pessoas, SQL aberto, sem servidor para manter |
| Tipografia | Fraunces (títulos) + Nunito (texto) | Calor humano com legibilidade |

## 7. Estratégia de evolução

- **Simples de propósito agora**: documentos JSON, sem filas, sem back-end próprio, sem i18n.
- **Pronto para crescer**: a porta `DocumentStore` (troca de provedor), o domínio puro (reuso em React Native), o conteúdo isolado (pode virar CMS) e o `Clock` injetável (permite lembretes e testes de tempo).
- **Remodelagem planejada**: no modo pós-parto, um novo módulo `domain/baby` e a chave `baby:*`, sem tocar nos atuais. Para a IA, a porta `AssistantPort` com adaptador Claude, chamada por uma Edge Function do Supabase (a chave nunca vai para o navegador).

## 8. Roadmap

| Fase | Entregáveis | Critério de saída | Riscos |
|---|---|---|---|
| **0. Descoberta** ✅ | Estudo do Flo e esta REA | REA aprovada pelo casal | — |
| **1. MVP** ✅ | RF01–RF18, 177 testes verdes, PWA com build | Casal usando 2 semanas seguidas sem bug bloqueante | Conteúdo sem revisão profissional |
| 2. Hábito | Push de lembretes (consultas, suplementos, vacinas), álbum da barriga, gráfico de peso e pressão, teste E2E (Playwright) | 80% dos dias com registro no diário | Push no iOS exige o PWA instalado |
| 3. Premium+ | Assistente de IA com respostas citando as fontes do app, áudios de respiração e yoga por trimestre | Respostas avaliadas como úteis e seguras pelo revisor | Alucinação, que exige guardrails e fontes obrigatórias |
| 4. Ser mãe/pai | Pós-parto, amamentação, vacinas do bebê, marcos do desenvolvimento | — | Conteúdo pediátrico novo para revisar |

## 9. Testes e qualidade

**Pirâmide**

| Nível | Onde | Quantidade hoje |
|---|---|---|
| Unidade (TDD) | `src/domain/**/*.test.ts` | cálculos de IG, trimestre, termo, Naegele, 5-1-1, chutes, pressão, peso, cuidados |
| Contrato | `src/infrastructure/documentStoreContract.ts` | o mesmo contrato roda em memória e em localStorage (e deve rodar no Supabase via integração) |
| Integridade do conteúdo | `src/content/content.test.ts` | 42 semanas, pesos crescentes, ids únicos, alertas coerentes com o domínio |
| Casos de uso | `src/application/*.test.ts` | perfil, diário, cuidados, consultas, contrações, chutes, backup |
| Componente/UI | `src/ui/App.test.tsx` | onboarding, hoje, linguagem mãe × parceria, diário, semanas |
| Aceitação (BDD) | `features/*.feature` | 5 funcionalidades, 17 cenários (25 execuções com os exemplos) |

**Ciclo TDD aplicado**: teste vermelho → implementação mínima → verde → refatorar. Exemplos reais do projeto: um teste de cuidados que estava errado (horizonte de 6 semanas) foi corrigido no teste, não no código; a regra de "conteúdo por semanas completas" nasceu de um teste vermelho depois que a inspeção visual mostrou uma incoerência de trimestre.

**Critério de pronto**: `npm test` verde, `npm run typecheck` limpo, `npm run build` ok e um cenário BDD para cada requisito Must novo.

## 10. Operação e segurança

- **Ambientes**: local (`npm run dev`) e produção (hospedagem estática como Vercel, Netlify ou Cloudflare Pages, mais Supabase).
- **Segredos**: só a `anon key` pública vai para o front; a proteção é a RLS. `.env` fica no `.gitignore`.
- **Backups**: botão "Baixar cópia" (JSON), mais o backup diário do Supabase (plano free: confira a retenção). RPO de 24 h e RTO de 1 h (restaurar o JSON).
- **Modelo de ameaças (resumo)**: acesso de terceiros à gestação (mitigado por RLS e convite de 10 caracteres com no máximo 2 membros); XSS (React escapa por padrão; não há `dangerouslySetInnerHTML`); perda do aparelho (dados na nuvem, logout); vazamento por analytics (não há nenhum).
- **Revisão antes de publicar**: rode a skill `revisao-final-seguranca` antes de expor a URL.

## 11. Documentos

| Documento | Status |
|---|---|
| Estudo do Flo (`docs/estudo-flo-health.md`) | ✅ |
| REA, este documento | ✅ |
| ADRs (`docs/adr/`) | ✅ |
| Conteúdo médico e fontes (`docs/conteudo-medico.md`) | ✅ |
| Features BDD (`features/`) | ✅ |
| README (rodar, testar, configurar o casal) | ✅ |
| Política de privacidade e termos | Só se o app virar público (exige revisão de advogado) |

## 12. Próximos 3 passos

1. **Usar de verdade**: instalar o PWA nos dois celulares no modo local ou configurar o Supabase (README → "Modo casal").
2. **Revisão médica**: pedir a obstetra ou enfermeira obstetra da equipe de pré-natal que leia `docs/conteudo-medico.md` e o conteúdo das semanas.
3. **Fase 2**: lembretes por push e gráfico de peso e pressão, começando pelos testes.
