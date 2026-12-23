# language: pt
Funcionalidade: Recomendações médicas por fase
  Como gestante
  Quero saber quais exames, vacinas e cuidados são para agora
  Para não esquecer nada importante do pré-natal

  Esquema do Cenário: Cuidados da fase atual
    Dado uma gestação com <semanas> semanas completas
    Então "<cuidado>" aparece como cuidado para agora

    Exemplos:
      | semanas | cuidado                                          |
      | 8       | Exames de sangue e urina do 1º trimestre         |
      | 12      | Ultrassom do 1º trimestre (com translucência nucal) |
      | 21      | dTpa (coqueluche)                                |
      | 22      | Ultrassom morfológico do 2º trimestre            |
      | 25      | Curva glicêmica (TOTG 75 g)                      |
      | 29      | VSR (bronquiolite)                               |
      | 36      | Pesquisa de estreptococo do grupo B              |

  Cenário: O que já foi feito sai da lista de pendências
    Dado uma gestação com 25 semanas completas
    Quando marcamos "Curva glicêmica (TOTG 75 g)" como feito
    Então "Curva glicêmica (TOTG 75 g)" aparece entre os cuidados já realizados

  Cenário: Consultas ficam mais frequentes no fim da gestação
    Dado uma gestação com 37 semanas completas
    Então a próxima consulta é sugerida 7 dias depois da última
