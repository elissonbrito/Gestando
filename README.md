# 🤍 Gestando

Acompanhamento acolhedor da gestação, semana a semana, para quem gesta e para quem cuida junto.

PWA em React + TypeScript, feito com **TDD, BDD e Clean Code**. É de uso pessoal.

## O que tem

- **Hoje**: semanas e dias, trimestre, tamanho do bebê (com fruta), dias para a DPP, mensagem do dia
- **Semanas 1 a 42**: o bebê, o corpo, a dica da semana e uma mensagem para o pai ou parceria
- **Cuidados por fase**: exames, vacinas (incluindo dTpa e VSR), consultas, suplementos, "pode ou não pode", sinais de alerta, direitos
- **Diário**: humor, sintomas (com dicas de alívio), peso, pressão, com **alertas automáticos**
- **Ferramentas**: contrações (5-1-1), movimentos do bebê (10 em 2 h), ganho de peso pelo IMC
- **Enxoval completo** (móveis, cama, roupas, banho, troca, amamentação, passeio, segurança e saúde), separado em essencial, opcional e luxo, com orientações de sono seguro
- **Consultas**, **listas** (mala, plano de parto) e **relatório imprimível** para o médico
- **Botão "Preciso de ajuda"** com SAMU 192 e CVV 188
- **Modo casal** na nuvem (Supabase) ou **modo local** (sem servidor)
- Tema claro e escuro, funciona offline e pode ser instalado no celular

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unidade + componentes + BDD
npm run test:bdd   # só os cenários Gherkin (features/)
npm run build      # PWA de produção em dist/
```

Para instalar no celular, abra a URL publicada e use **"Adicionar à tela inicial"**.

## Modo casal (opcional)

Sem configuração, os dados ficam só no aparelho. Para mãe e pai compartilharem a mesma gestação:

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode o arquivo `supabase/migrations/20261222000000_gestando.sql`.
3. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (em Project Settings → API).
4. A primeira pessoa cria a conta e toca em **"Começar uma nova gestação"**. O código do convite aparece em **Mais → Ajustes**.
5. A segunda pessoa cria a própria conta e entra com o código.

Os dados ficam protegidos por Row Level Security: só os dois membros daquela gestação leem ou escrevem.

## Publicar no GitHub Pages

O workflow `.github/workflows/deploy.yml` testa, gera e publica o app a cada push na `main`.

1. **Settings → Pages → Source:** escolha **GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables:** crie `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (use a chave *publishable*, nunca a secret).
3. **Supabase → Authentication → URL Configuration:** Site URL `https://<usuário>.github.io/Gestando/` e, em Redirect URLs, esse endereço e `http://localhost:5173`.

O caminho `/Gestando/` vem do nome do repositório (`BASE_PATH`); localmente o app continua na raiz.

## Estrutura

```
src/
  domain/          regras puras (idade gestacional, contrações, alertas, peso…)
  application/     casos de uso (Gestando), portas e modelo
  infrastructure/  memória, localStorage, Supabase
  content/         conteúdo médico tipado (semanas, cuidados, listas)
  ui/              React (pages, components, app)
features/          cenários BDD em português (.feature + steps)
supabase/          migração SQL com RLS
docs/              REA, ADRs, conteúdo médico, estudo do Flo
```

## Documentação

- [REA: Requisitos, Especificação e Arquitetura](docs/REA-Gestando.md)
- [Decisões de arquitetura (ADRs)](docs/adr/)
- [Conteúdo médico: fontes e revisão](docs/conteudo-medico.md)
- [Estudo do Flo Health](docs/estudo-flo-health.md)

> ⚠️ O conteúdo é educativo e não substitui o acompanhamento pré-natal. Em emergência, ligue 192.
