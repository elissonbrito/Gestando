# Estudo de referência: Flo Health (flo.health/pt)

Levantamento feito em 22/12/2026 a partir das páginas públicas. Serve como referência para o projeto Gestando.

## 1. Arquitetura geral do ecossistema

| Camada | Domínio | Função |
|---|---|---|
| Site institucional / SEO | flo.health/pt | Páginas de produto, biblioteca de saúde, especialistas |
| Funil de aquisição | quiz.flo.health/pt-BR?topic=topic-N | Quiz de onboarding que segmenta pelo objetivo (1 = engravidar, 2 = ciclo, 4 = gravidez) |
| Web app | app.flo.health/pt-BR | Versão web, com botão flutuante "Experimente o Flo" |
| Apps nativos | App Store / Google Play (deep link onelink.me) | Produto principal |
| Suporte | help.flo.health/hc/pt (Zendesk) | FAQ, assinaturas e cobrança |
| Privacidade | /flo-privacy-faqs, /privacy-portal | Confiança e LGPD/RGPD |

## 2. Taxonomia de URLs

- Produto: `/pt/produto/<slug>`: calendario-menstrual, app-para-engravidar, aplicativo-de-gravidez, flo-a-dois, modo-anonimo, flo-app-opinioes
- Biblioteca: `/pt/biblioteca-de-saude`
  - Seu ciclo `/pt/seu-ciclo/saude/{sintomas-e-doencas, menstruacao, secrecao-vaginal}`
  - Saúde 360° `/pt/artigos-saude`
  - Engravidar `/pt/engravidar/tentando-engravidar/{testes-de-gravidez, sinais-de-gravidez}`
  - Gravidez `/pt/gravidez/{saude-na-gestacao/complicacoes, dar-a-luz/parto-e-trabalho-de-parto}`
  - Ser mãe `/pt/ser-mae/{criar-um-bebe/..., recuperando-se-do-parto/...}`
- Ferramentas: `/pt/ferramentas/{calculadora-de-ovulacao, calculadora-beta-hcg, quando-fazer-o-teste-de-gravidez}`
- Especialistas: `/experts/<categoria>` e `/about-us/<nome>` (somente em inglês)
- Inconsistências observadas: caminhos misturando PT e EN (`/pt/pregnancy/...`, `/pt/health-articles/...`) e `/pt/pt/` duplicado no JSON-LD.

## 3. Jornada de vida (modos do app)

O app troca de "modo" conforme o objetivo da usuária, definido em Avatar > Minha meta:

1. **Monitorar ciclo**: previsão de menstruação por IA, mais de 70 sintomas, padrões
2. **Engravidar**: janela fértil, TCB, registro de sexo, aviso para fazer teste, relatório para consultas
3. **Acompanhar gestação**: semana a semana (detalhes abaixo)
4. **Ser mãe**: pós-parto e bebê (no site, só conteúdo)

## 4. Modo gravidez (o mais relevante para o Gestando)

- Data prevista do parto = DUM + 40 semanas (o site escreve "41 semanas"), com edição manual
- Navegação entre semanas (avançar e voltar)
- Marcos do desenvolvimento fetal por semana
- Checklist semanal (ex.: quando fazer curso de preparação)
- FAQ por semana
- Registro de sintomas, com o que é normal em cada fase e quando ir ao pré-natal
- "É seguro?": alimentos, exercícios
- Ioga por trimestre
- Comunidade anônima (Papo Privado)
- Compartilhamento com parceiro (Flo a Dois)
- Biblioteca de vídeos e artigos (mais de 120 especialistas)
- O conteúdo semana a semana fica **dentro do app**. O site não tem páginas públicas de semanas, o que é uma oportunidade de SEO para o Gestando.

## 5. Gratuito x Premium

- **Grátis**: calendário, previsão de menstruação, ovulação, conta básica sem prazo
- **Premium**: padrões de ciclo, cursos em vídeo, Assistente de Saúde (IA) ilimitado, Verificador de Sintomas (SOP, endometriose; fora do Reino Unido e da UE), relatório médico (iOS, últimos 6 meses)
- Programa social "Pass It On": Premium grátis para quem precisa
- Preço não aparece no site; a cobrança é feita na loja ou na web

## 6. Pilares de confiança (padrão das páginas)

- Prova social: mais de 380 milhões de usuárias, 67 milhões ativas por mês, mais de 7 milhões de avaliações 5 estrelas, notas 4,8 (iOS) e 4,7 (Android), sempre com nota de rodapé citando a fonte
- Credibilidade médica: mais de 100 especialistas com perfil público e artigos "clinicamente verificados"
- Privacidade: criptografia, "nunca vendemos dados", Modo anônimo (cria uma conta nova sem identificadores; não funciona com Flo a Dois, plano Família, assinatura web nem wearables)
- Imprensa: Cosmopolitan, Women's Health

## 7. Template das páginas de produto

1. Banner da novidade (Flo a Dois)
2. Hero: H1 com benefício, botões das lojas, avaliações
3. Métricas com fonte
4. Recursos em blocos H3 (screenshot e texto)
5. Depoimentos
6. Imprensa
7. FAQ com links para a Central de Ajuda
8. CTA final para o quiz
9. Referências

Tom: segunda pessoa, acolhedor, verbos de ação ("Acompanhe", "Descubra", "Entenda").

## 8. Lições para o Gestando

- Funil site → quiz → app, com o quiz segmentando pelo objetivo
- Publicar conteúdo de semana a semana no site (o Flo não faz isso), com revisão médica identificada
- Privacidade como diferencial explícito (LGPD, modo anônimo)
- Compartilhamento com parceiro desde o MVP
- Freemium: o rastreamento básico é grátis e o Premium inclui IA, relatório médico e cursos
- Manter as URLs todas em português e evitar a mistura PT/EN do Flo
- Cuidado regulatório: o Flo desativa o Verificador de Sintomas na UE e no Reino Unido. No Brasil, avaliar RDC/ANVISA para software como dispositivo médico
