# Conteúdo médico: fontes, critérios e revisão

> O Gestando é **educativo**. Ele não substitui a equipe de pré-natal, não diagnostica e não prescreve. Toda recomendação aponta para a equipe ou para a emergência.

## Onde está cada conteúdo

| Arquivo | O quê |
|---|---|
| `src/content/weeks.ts` | Semanas 1 a 42: tamanho e peso aproximados, bebê, corpo, dica e parceria |
| `src/content/care.ts` | Marcos de cuidado (exames, vacinas, consultas), suplementos, sinais de alerta, sintomas comuns e alívio, "pode ou não pode", trimestres, direitos, mensagens |
| `src/content/checklists.ts` | Mala da maternidade, plano de parto, enxoval |
| `src/domain/journal/warningSigns.ts` | Limiares de pressão e sintomas de urgência |
| `src/domain/journal/weightGain.ts` | Faixas de ganho de peso (IOM 2009) |
| `src/domain/contractions/contractions.ts` | Regra 5-1-1 |
| `src/domain/kicks/kickCounter.ts` | 10 movimentos em até 2 horas |
| `src/domain/care/prenatalVisits.ts` | Periodicidade das consultas |

## Recomendações por fase (resumo)

### 1º trimestre (0 a 13s6d)
- Pré-natal iniciado **até 12 semanas**; mínimo de **7 consultas** (Rede Alyne, Portaria GM/MS 5.350/2024) e 1 consulta de saúde bucal.
- Exames: hemograma, tipo sanguíneo e Rh, glicemia de jejum, urina tipo 1 e urocultura, HIV, sífilis, hepatites B e C, **HTLV** (incluído pela Rede Alyne), toxoplasmose.
- Ultrassom de 11 a 13s6d (datação e translucência nucal).
- Ácido fólico 0,4 mg/dia (idealmente desde 30 dias antes até 12 semanas); sulfato ferroso 40 mg de ferro elementar por dia.
- Vacinas: influenza (campanha), COVID-19 (uma dose em cada gestação), hepatite B (completar o esquema), dT (conforme o histórico).

### 2º trimestre (14 a 27s6d)
- Consultas mensais.
- Ultrassom morfológico de 20 a 24 semanas.
- TOTG 75 g de 24 a 28 semanas.
- **dTpa a partir de 20 semanas**, em toda gestação.
- Rh negativo: Coombs indireto e imunoglobulina anti-D por volta de 28 semanas (conforme a equipe).

### 3º trimestre (28 semanas em diante)
- Consultas **quinzenais até 36** e **semanais depois**.
- Repetir sorologias e exames de sangue e urina.
- **Vacina VSR a partir de 28 semanas**, dose única por gestação (SUS desde dez/2025).
- Estreptococo B de 35 a 37 semanas (rastreio universal pela FEBRASGO; no SUS, conforme o protocolo local, por isso o app diz "pergunte à equipe").
- Contagem de movimentos; plano de parto; visita à maternidade (Lei 11.634/2007); mala pronta até 36 semanas.
- Dormir de lado a partir de 28 semanas.

### Sinais de alerta
- **Agora (emergência)**: sangramento, perda de líquido, dor de cabeça forte com alteração visual, febre de 38 °C ou mais, convulsão ou desmaio, dor abdominal forte, bebê mexendo menos, falta de ar ou dor no peito, pressão de 160/110 ou mais, contrações 5-1-1.
- **Hoje (contato no mesmo dia)**: pressão de 140/90 ou mais, inchaço súbito, ardência ao urinar, vômitos persistentes, coceira intensa (risco de colestase).

## Fontes

- Ministério da Saúde: [Caderneta da Gestante](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf)
- PNI: [Calendário Técnico de Vacinação da Gestante](https://www.gov.br/saude/pt-br/vacinacao/calendario-tecnico/calendario-tecnico-nacional-de-vacinacao-gestante)
- MS: [Estratégia de vacinação contra o VSR em gestantes](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/v/vsr/publicacoes/estrategia-de-vacinacao-contra-o-virus-sincicial-respiratorio-em-gestantes)
- Agência Gov: [Gestantes já podem se vacinar contra a bronquiolite (dez/2025)](https://agenciagov.ebc.com.br/noticias/202512/gestantes-ja-podem-se-vacinar-contra-a-bronquiolite)
- [Portaria GM/MS nº 5.350/2024 (Rede Alyne)](https://saude.campinas.sp.gov.br/lista_legislacoes/legis_2024/U_PT-MS-GM-5350_120924.pdf)
- [SBIm: Calendário da gestante 2026/27](https://sbim.org.br/images/gestante-Calend-SBIm-2026-27-260619.pdf_2026-06-19.pdf)
- Institute of Medicine (2009): Weight Gain During Pregnancy
- OMS: atividade física (150 min/semana) e recomendações de pré-natal

## O que foi conferido na web em 22/12/2026 e o que veio de memória

- **Conferido na web**: vacina VSR a partir de 28 semanas no SUS; Rede Alyne com mínimo de 7 consultas e inclusão do HTLV; dTpa a partir de 20 semanas; COVID-19 no calendário da gestante.
- **De memória (revisar)**: doses de suplementos (cálcio principalmente), limiares de 140/90 e 160/110, IOM 2009, 5-1-1, contagem de 10 movimentos, tamanhos e pesos por semana (médias populacionais), direitos trabalhistas (CLT art. 392 e art. 473; licença-paternidade em mudança).

## Política de revisão

1. Revisão **anual** (todo mês de janeiro), ou quando o PNI ou o MS publicarem novo calendário ou nota técnica.
2. Toda mudança de conteúdo passa por um PR com a fonte citada e roda `npm test`, que valida a integridade.
3. **Recomendado**: revisão por obstetra ou enfermeira obstetra antes do uso diário.
