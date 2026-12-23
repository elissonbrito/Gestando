# language: pt
Funcionalidade: Contrações e movimentos do bebê
  Como casal na reta final da gestação
  Quero cronometrar as contrações e contar os movimentos do bebê
  Para saber quando é hora de ir para a maternidade

  Cenário: Contrações regulares há uma hora indicam a hora de ir
    Dado que cronometramos 13 contrações a cada 5 minutos durando 60 segundos
    Então o Gestando orienta ir para a maternidade

  Cenário: Contrações irregulares pedem apenas observação
    Dado que cronometramos 4 contrações a cada 15 minutos durando 30 segundos
    Então o Gestando orienta observar com calma

  Cenário: Dez movimentos em menos de duas horas
    Dado que começamos a contar os movimentos
    Quando o bebê se mexer 10 vezes em 40 minutos
    Então a contagem fica tranquila

  Cenário: Poucos movimentos em duas horas
    Dado que começamos a contar os movimentos
    Quando o bebê se mexer 4 vezes em 125 minutos
    Então o Gestando orienta procurar atendimento
