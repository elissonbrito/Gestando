# language: pt
Funcionalidade: Sinais de alerta no diário
  Como gestante ou parceria
  Quero que o Gestando me avise quando algo registrado for preocupante
  Para procurar ajuda na hora certa, sem pânico e sem demora

  Cenário: Sintomas comuns não assustam
    Dado que registrei os sintomas "enjoo, azia"
    Então não recebo nenhum alerta

  Cenário: Sangramento pede atendimento imediato
    Dado que registrei os sintomas "enjoo, sangramento"
    Então sou orientada a procurar atendimento agora

  Cenário: Pressão alta pede contato com a equipe no mesmo dia
    Dado que registrei a pressão 142 por 92
    Então sou orientada a falar com a equipe hoje

  Cenário: Pressão muito alta é emergência
    Dado que registrei a pressão 165 por 112
    Então sou orientada a procurar atendimento agora
