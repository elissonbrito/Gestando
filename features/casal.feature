# language: pt
Funcionalidade: Acompanhar a gestação a dois
  Como pai ou parceria
  Quero que o Gestando converse comigo também
  Para me sentir parte da gestação e saber como cuidar

  Cenário: A mãe é tratada por "você"
    Dado que Ana está gestando há 20 semanas e Léo é a parceria
    Quando Ana abre o Gestando
    Então ela lê "Você está com 20 semanas"

  Cenário: A parceria recebe a mesma informação, falada para ela
    Dado que Ana está gestando há 20 semanas e Léo é a parceria
    Quando Léo abre o Gestando
    Então ele lê "Ana está com 20 semanas"
    E ele vê dicas "Para você, que cuida junto"

  Cenário: Os dados do casal podem ser guardados e restaurados
    Dado que Ana está gestando há 20 semanas e Léo é a parceria
    Quando o casal baixa uma cópia de segurança e restaura em outro aparelho
    Então o outro aparelho mostra a gestação de Ana
