# language: pt
Funcionalidade: Acompanhamento semana a semana
  Como mãe ou pai que está esperando um bebê
  Quero saber em que semana estamos e o que está acontecendo
  Para viver cada fase com tranquilidade e informação

  Cenário: Calcular as semanas a partir da última menstruação
    Dado que a última menstruação foi em "2026-06-01"
    Quando hoje for "2026-08-01"
    Então a gestação está com 8 semanas e 5 dias
    E estamos vivendo a 9ª semana
    E a data provável do parto é "2027-03-08"

  Esquema do Cenário: Saber em qual trimestre estamos
    Dado que a última menstruação foi em "2026-06-01"
    Quando hoje for "<hoje>"
    Então estamos no <trimestre>º trimestre

    Exemplos:
      | hoje       | trimestre |
      | 2026-09-06 | 1         |
      | 2026-09-07 | 2         |
      | 2026-12-14 | 3         |

  Cenário: O conteúdo da semana sempre tem algo para quem cuida junto
    Dado que a última menstruação foi em "2026-06-01"
    Quando hoje for "2026-10-19"
    Então o bebê tem o tamanho de "uma banana"
    E existe uma mensagem para o pai ou parceria
