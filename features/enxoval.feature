# language: pt
Funcionalidade: Enxoval completo do bebê
  Como mãe ou pai se preparando para a chegada do bebê
  Quero uma lista de enxoval separada em essencial, opcional e luxo
  Para comprar o que importa primeiro, sem exageros e com segurança

  Contexto:
    Dado que abrimos a aba Enxoval

  Cenário: A lista cobre cama, roupas, móveis e segurança
    Então vemos as categorias "Cama e sono", "Roupas", "Móveis e quarto" e "Segurança da casa"

  Cenário: Ver só o que é essencial
    Quando escolhemos ver só os "Essenciais"
    Então vemos "Berço com selo do Inmetro"
    E não vemos "Quarto planejado sob medida"

  Cenário: Marcar uma compra atualiza o progresso
    Quando marcamos "Bebê-conforto com selo do Inmetro" como comprado
    Então o progresso dos essenciais mostra 1 item comprado

  Cenário: Esconder o que já foi comprado
    Quando marcamos "Bebê-conforto com selo do Inmetro" como comprado
    E escolhemos esconder o que já compramos
    Então não vemos "Bebê-conforto com selo do Inmetro"

  Cenário: Orientação de sono seguro
    Então somos avisados de que o berço não precisa de "Protetor de berço"
