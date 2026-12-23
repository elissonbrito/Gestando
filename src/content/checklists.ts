export interface ChecklistGroup {
  title: string;
  items: { id: string; label: string }[];
}

export interface ChecklistDefinition {
  id: string;
  title: string;
  emoji: string;
  intro: string;
  groups: ChecklistGroup[];
}

const item = (prefix: string, label: string) => ({
  id: `${prefix}:${label.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}`,
  label,
});

const items = (prefix: string, labels: string[]) => labels.map((l) => item(prefix, l));

export const CHECKLISTS: readonly ChecklistDefinition[] = [
  {
    id: 'mala',
    title: 'Mala da maternidade',
    emoji: '🧳',
    intro: 'O ideal é deixá-la pronta entre 34 e 36 semanas. Confira a lista da sua maternidade, porque algumas pedem itens específicos.',
    groups: [
      {
        title: 'Documentos',
        items: items('mala', [
          'Documento com foto (RG ou CNH)',
          'Cartão do SUS ou carteirinha do plano',
          'Caderneta da gestante / cartão do pré-natal',
          'Exames e ultrassons',
          'Plano de parto impresso',
        ]),
      },
      {
        title: 'Para a mãe',
        items: items('mala', [
          '3 camisolas ou pijamas com abertura na frente',
          '2 sutiãs de amamentação',
          'Calcinhas confortáveis (de cintura alta)',
          'Absorventes pós-parto',
          'Chinelo e meias',
          'Itens de higiene e escova de cabelo',
          'Protetor para os seios',
          'Roupa para a saída',
        ]),
      },
      {
        title: 'Para o bebê',
        items: items('mala', [
          '6 bodies',
          '6 mijões ou calças',
          '2 macacões',
          'Meias, luvas e touca',
          '2 mantas',
          'Fraldas para recém-nascido',
          'Lenços umedecidos ou algodão',
          'Saída da maternidade',
          'Bebê-conforto instalado no carro',
        ]),
      },
      {
        title: 'Para o acompanhante',
        items: items('mala', [
          'Muda de roupa e agasalho',
          'Itens de higiene',
          'Carregador de celular',
          'Lanchinhos e garrafa de água',
          'Lista de contatos para avisar',
        ]),
      },
    ],
  },
  {
    id: 'plano-parto',
    title: 'Plano de parto',
    emoji: '📝',
    intro: 'Marque o que é importante para vocês e leve para conversar com a equipe. Não existe resposta certa: são preferências.',
    groups: [
      {
        title: 'Trabalho de parto',
        items: items('plano', [
          'Quero ter liberdade para me movimentar',
          'Quero poder beber água e comer algo leve',
          'Quero usar métodos sem remédio para dor (chuveiro, bola, massagem)',
          'Quero saber sobre analgesia e escolher na hora',
          'Prefiro luz baixa e ambiente tranquilo',
          'Quero uma doula comigo',
        ]),
      },
      {
        title: 'Parto',
        items: items('plano', [
          'Quero escolher a posição para o parto',
          'Prefiro evitar episiotomia, se possível',
          'Meu acompanhante quer cortar o cordão',
          'Clampeamento tardio do cordão',
        ]),
      },
      {
        title: 'Primeiros cuidados com o bebê',
        items: items('plano', [
          'Contato pele a pele logo após o nascimento',
          'Amamentar na primeira hora',
          'Procedimentos do bebê feitos perto de mim',
          'Alojamento conjunto (bebê no quarto comigo)',
        ]),
      },
    ],
  },
  {
    id: 'enxoval',
    title: 'Enxoval essencial',
    emoji: '🧸',
    intro: 'Bebês crescem rápido. Comece pelo essencial e evite exageros no tamanho RN.',
    groups: [
      {
        title: 'Sono',
        items: items('enxoval', ['Berço com colchão firme', 'Lençóis com elástico', 'Saco de dormir ou manta leve']),
      },
      {
        title: 'Higiene',
        items: items('enxoval', ['Banheira', 'Toalhas com capuz', 'Sabonete neutro', 'Trocador', 'Termômetro']),
      },
      {
        title: 'Passeio',
        items: items('enxoval', ['Bebê-conforto', 'Carrinho ou sling', 'Bolsa de bebê']),
      },
      {
        title: 'Alimentação',
        items: items('enxoval', ['Almofada de amamentação', 'Paninhos de boca', 'Contato de um banco de leite ou consultoria de amamentação']),
      },
    ],
  },
];

export function checklistById(id: string): ChecklistDefinition | undefined {
  return CHECKLISTS.find((c) => c.id === id);
}

export function allItemIds(list: ChecklistDefinition): string[] {
  return list.groups.flatMap((g) => g.items.map((i) => i.id));
}
