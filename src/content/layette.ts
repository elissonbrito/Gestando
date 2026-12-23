import type { LayetteItem, Tier } from '@/domain/layette/layette';

/**
 * Enxoval completo do bebê, em três níveis.
 * Bases: Sociedade Brasileira de Pediatria (sono seguro, amamentação), Ministério da Saúde (cuidados com o recém-nascido),
 * Inmetro (berços e cadeirinhas com certificação obrigatória) e Código de Trânsito (cadeirinha no carro).
 * Quantidades são referências para os primeiros meses; ajustem à estação do ano e à rotina de lavar roupa.
 */

export const LAYETTE_LIST_ID = 'enxoval';

export interface LayetteEntry extends LayetteItem {
  label: string;
  qty?: string;
  note?: string;
}

export interface LayetteCategory {
  id: string;
  title: string;
  emoji: string;
  tip?: string;
  items: LayetteEntry[];
}

export const TIER_INFO: Record<Tier, { label: string; plural: string; emoji: string; description: string }> = {
  essencial: {
    label: 'Essencial',
    plural: 'Essenciais',
    emoji: '✅',
    description: 'O que o bebê realmente precisa nos primeiros meses, com segurança. Comecem por aqui.',
  },
  opcional: {
    label: 'Opcional',
    plural: 'Opcionais',
    emoji: '✨',
    description: 'Facilita a rotina, mas dá para viver sem. Vale esperar para ver se vão sentir falta.',
  },
  luxo: {
    label: 'Luxo',
    plural: 'Luxo',
    emoji: '💎',
    description: 'Mimos e conforto extra. Lindo de ter, nada que faça falta para o bebê.',
  },
};

type Raw = [tier: Tier, label: string, qty?: string, note?: string];

const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const category = (id: string, title: string, emoji: string, raw: Raw[], tip?: string): LayetteCategory => ({
  id,
  title,
  emoji,
  tip,
  items: raw.map(([tier, label, qty, note]) => ({ id: `${LAYETTE_LIST_ID}:${id}:${slug(label)}`, tier, label, qty, note })),
});

export const LAYETTE_CATEGORIES: readonly LayetteCategory[] = [
  category(
    'moveis',
    'Móveis e quarto',
    '🛏️',
    [
      ['essencial', 'Berço com selo do Inmetro', '1', 'Espaço entre as grades de no máximo 6 cm. Nos primeiros 6 meses, o ideal é o berço ficar no quarto dos pais.'],
      ['essencial', 'Colchão firme do tamanho exato do berço', '1', 'Não pode afundar nem deixar frestas: se couberem mais de dois dedos entre colchão e grade, está pequeno.'],
      ['essencial', 'Cômoda ou gaveteiro para as roupas', '1', 'Prenda na parede: móveis que tombam são um risco quando o bebê começar a escalar.'],
      ['essencial', 'Trocador (sobre a cômoda ou de parede)', '1', 'Na altura da cintura de quem troca, para poupar as costas.'],
      ['opcional', 'Poltrona de amamentação com apoio para os pés', '1', 'Ajuda muito nas mamadas da madrugada.'],
      ['opcional', 'Moisés ou berço acoplado à cama dos pais', '1', 'Prático nos primeiros meses. Precisa ter colchão firme e laterais seguras.'],
      ['opcional', 'Luz noturna de luz quente e baixa', '1', 'Para trocas e mamadas sem acordar de vez o bebê.'],
      ['opcional', 'Cortina blackout', '1'],
      ['opcional', 'Mesinha de apoio ao lado da poltrona', '1', 'Para água, celular e paninho durante a mamada.'],
      ['opcional', 'Guarda-roupa infantil', '1'],
      ['luxo', 'Quarto planejado sob medida', '1'],
      ['luxo', 'Poltrona reclinável com balanço (glider)', '1'],
      ['luxo', 'Berço que vira mini-cama', '1'],
      ['luxo', 'Decoração temática, papel de parede e quadros', undefined, 'Quadros e prateleiras longe do berço e bem fixados.'],
    ],
    'Montem o quarto até umas 34 semanas, assim sobra tempo para lavar e arrumar tudo com calma.',
  ),
  category(
    'cama',
    'Cama e sono',
    '🌙',
    [
      ['essencial', 'Lençol com elástico para o berço', '3 a 4', 'Bem justo no colchão.'],
      ['essencial', 'Protetor de colchão impermeável', '2'],
      ['essencial', 'Saco de dormir ou manta leve', '2', 'O saco de dormir é a opção mais segura: o bebê não fica coberto até o rosto.'],
      ['essencial', 'Cueiro', '4 a 6', 'Para enrolar, aconchegar e forrar.'],
      ['essencial', 'Manta para colo e passeio', '2 a 3'],
      ['opcional', 'Lençol com elástico para o moisés ou carrinho', '2'],
      ['opcional', 'Cueiro com velcro (charutinho)', '2', 'Parem de usar quando o bebê começar a tentar rolar.'],
      ['opcional', 'Mosquiteiro para o berço', '1', 'Útil em regiões com dengue e muitos mosquitos.'],
      ['opcional', 'Aparelho de ruído branco', '1', 'Volume baixo e longe do berço.'],
      ['luxo', 'Jogo de cama bordado ou decorativo', '1', 'Só para enfeitar: na hora de dormir, o berço fica só com o lençol.'],
      ['luxo', 'Lençóis de algodão premium', '2'],
      ['luxo', 'Saco de dormir de lã merino', '1'],
    ],
    'Sono seguro: bebê sempre de barriga para cima, em colchão firme, só com lençol de elástico e sem nada solto no berço.',
  ),
  category(
    'roupas',
    'Roupas',
    '👕',
    [
      ['essencial', 'Body de manga curta', 'RN: 4 · P: 6 · M: 6', 'Prefiram algodão e abertura fácil no pescoço.'],
      ['essencial', 'Body de manga longa', 'RN: 4 · P: 6 · M: 6'],
      ['essencial', 'Mijão ou calça com pé', 'RN: 4 · P: 6 · M: 6'],
      ['essencial', 'Macacão', 'RN: 2 · P: 4 · M: 4', 'Zíper ou botões na frente facilitam muito a troca.'],
      ['essencial', 'Casaquinho', '2 a 3'],
      ['essencial', 'Meias', '6 pares'],
      ['essencial', 'Roupa de saída da maternidade', '1', 'Confiram a estação: no calor, um body e uma manta leve bastam.'],
      ['opcional', 'Luvas (para os primeiros dias)', '2 pares', 'Evitam arranhões até as unhas poderem ser cortadas.'],
      ['opcional', 'Touca', '1 a 2', 'Só no frio. Dentro de casa e para dormir, não precisa.'],
      ['opcional', 'Pijama de malha para o inverno', '3'],
      ['opcional', 'Conjunto de tricô ou plush', '2'],
      ['luxo', 'Saída de maternidade bordada e personalizada', '1'],
      ['luxo', 'Sapatinhos', undefined, 'O bebê não precisa de sapato até começar a andar.'],
      ['luxo', 'Roupas de grife e conjuntos de festa', undefined],
    ],
    'Comprem pouco no tamanho RN: tem bebê que nasce usando P. Lavem tudo antes com sabão neutro e sem amaciante.',
  ),
  category(
    'banho',
    'Banho e higiene',
    '🛁',
    [
      ['essencial', 'Banheira ou balde (ofurô) com suporte firme', '1'],
      ['essencial', 'Toalha com capuz', '3'],
      ['essencial', 'Sabonete líquido neutro, sem perfume', '1'],
      ['essencial', 'Algodão e gaze', undefined],
      ['essencial', 'Álcool 70% para o coto do umbigo', '1', 'Limpar a base do coto a cada troca até ele cair, deixando sempre seco.'],
      ['essencial', 'Pomada para assaduras (com óxido de zinco)', '1'],
      ['essencial', 'Tesourinha de ponta redonda ou cortador de unha infantil', '1'],
      ['opcional', 'Shampoo infantil', '1'],
      ['opcional', 'Escova de cabelo de cerdas macias', '1'],
      ['opcional', 'Termômetro de banho', '1', 'A água deve ficar em torno de 36 °C a 37 °C. O cotovelo também serve de teste.'],
      ['opcional', 'Banheira com trocador acoplado', '1'],
      ['luxo', 'Kit de higiene em porcelana', '1'],
      ['luxo', 'Banheira ofurô com aquecimento', '1'],
      ['luxo', 'Aquecedor de lenços umedecidos', '1'],
    ],
    'Talco não é recomendado: o pó pode ser inalado pelo bebê.',
  ),
  category(
    'troca',
    'Troca e fraldas',
    '🧷',
    [
      ['essencial', 'Fraldas descartáveis', 'RN: 1 a 2 pacotes · P e M: mais', 'O bebê troca de 8 a 12 fraldas por dia no começo. Não estoquem muito RN.'],
      ['essencial', 'Fraldas de pano multiuso', '8 a 12', 'Servem para tudo: ombro, trocador, babador, colo.'],
      ['essencial', 'Trocador portátil ou colchonete de troca', '1'],
      ['essencial', 'Lenços umedecidos sem perfume', undefined, 'Nas primeiras semanas, algodão com água morna é o mais suave.'],
      ['opcional', 'Lixeira com tampa para fraldas', '1'],
      ['opcional', 'Organizador de fraldas e pomadas', '1'],
      ['opcional', 'Fraldas de pano ecológicas reutilizáveis', '10 a 20'],
      ['luxo', 'Lixeira de fraldas com vedação automática', '1'],
      ['luxo', 'Trocador acolchoado premium', '1'],
    ],
  ),
  category(
    'alimentacao',
    'Amamentação e alimentação',
    '🍼',
    [
      ['essencial', 'Paninhos de boca', '6 a 10'],
      ['essencial', 'Sutiã de amamentação (para a mãe)', '2 a 3'],
      ['essencial', 'Absorventes para os seios', '1 caixa'],
      ['essencial', 'Contato do banco de leite ou de uma consultora de amamentação', undefined, 'Anotar antes do parto faz diferença nos primeiros dias.'],
      ['opcional', 'Almofada de amamentação', '1'],
      ['opcional', 'Bomba tira-leite manual', '1'],
      ['opcional', 'Potes de vidro com tampa de plástico para leite materno', '6', 'O mesmo modelo usado pelos bancos de leite.'],
      ['opcional', 'Babadores (para depois dos 6 meses)', '4'],
      ['opcional', 'Cadeira de alimentação (a partir dos 6 meses)', '1'],
      ['luxo', 'Bomba tira-leite elétrica dupla', '1'],
      ['luxo', 'Esterilizador elétrico', '1'],
      ['luxo', 'Kit de introdução alimentar em silicone', '1'],
    ],
    'Mamadeira e chupeta não entram no essencial: podem atrapalhar a amamentação. Se precisarem, conversem com o pediatra.',
  ),
  category(
    'passeio',
    'Passeio e transporte',
    '🚗',
    [
      ['essencial', 'Bebê-conforto com selo do Inmetro', '1', 'Obrigatório no carro desde a saída da maternidade, sempre de costas para o movimento e no banco de trás.'],
      ['essencial', 'Bolsa do bebê', '1'],
      ['opcional', 'Carrinho que reclina por completo', '1', 'Recém-nascido precisa ficar deitado, com as costas retas.'],
      ['opcional', 'Sling ou carregador ergonômico', '1', 'Bebê com o rosto sempre visível, queixo fora do peito e perninhas em M.'],
      ['opcional', 'Base Isofix para o bebê-conforto', '1', 'Facilita a instalação correta.'],
      ['opcional', 'Mosquiteiro para o carrinho', '1'],
      ['opcional', 'Para-sol para a janela do carro', '2'],
      ['luxo', 'Travel system premium (carrinho, bebê-conforto e base)', '1'],
      ['luxo', 'Cadeirinha giratória 360°', '1'],
      ['luxo', 'Carrinho de corrida (jogger)', '1'],
    ],
    'Protetor solar só depois dos 6 meses. Antes disso, sombra, roupa leve e evitar o sol forte.',
  ),
  category(
    'seguranca',
    'Segurança da casa',
    '🛡️',
    [
      ['essencial', 'Telas ou redes de proteção em janelas e sacadas', undefined, 'Instalação por empresa especializada.'],
      ['essencial', 'Fixadores para prender móveis na parede', undefined, 'Cômodas, estantes e TVs.'],
      ['essencial', 'Protetores de tomada', '10 ou mais', 'Antes de o bebê começar a engatinhar (por volta dos 6 meses).'],
      ['essencial', 'Travas para armários e gavetas com produtos de limpeza e remédios', '6 ou mais'],
      ['essencial', 'Telefones de emergência anotados na geladeira', undefined, 'SAMU 192, Bombeiros 193, Disque-Intoxicação 0800 722 6001 e o telefone do pediatra.'],
      ['opcional', 'Babá eletrônica (áudio ou vídeo)', '1'],
      ['opcional', 'Portão de segurança para escadas', '1 a 2'],
      ['opcional', 'Protetores de quina para mesas e móveis', '1 kit'],
      ['opcional', 'Tapete antiderrapante para o banho', '1'],
      ['luxo', 'Babá eletrônica com monitor de respiração', '1', 'Não previne a morte súbita. O que protege o bebê é o sono seguro.'],
      ['luxo', 'Câmera Wi-Fi com aplicativo', '1'],
      ['luxo', 'Cercadinho de atividades', '1'],
    ],
    'Andador não é recomendado pela Sociedade Brasileira de Pediatria: causa muitas quedas e não ajuda a andar.',
  ),
  category(
    'saude',
    'Saúde e farmacinha',
    '🩹',
    [
      ['essencial', 'Termômetro digital', '1', 'Nunca de mercúrio.'],
      ['essencial', 'Soro fisiológico 0,9% (flaconetes)', '1 caixa', 'Para limpar o nariz.'],
      ['essencial', 'Caderneta da Criança', '1', 'Vocês recebem na maternidade. Levem a todas as consultas e vacinas.'],
      ['opcional', 'Aspirador nasal', '1'],
      ['opcional', 'Umidificador de ar', '1', 'Útil em tempo seco. Limpem com frequência.'],
      ['opcional', 'Caixinha organizadora para remédios', '1', 'Sempre fora do alcance das crianças.'],
      ['luxo', 'Termômetro infravermelho de testa', '1', 'O digital de axila já é suficiente.'],
    ],
    'Remédios, só com orientação do pediatra, inclusive os que parecem simples.',
  ),
];

export const LAYETTE_ITEMS: readonly LayetteEntry[] = LAYETTE_CATEGORIES.flatMap((c) => c.items);

/** O que não entra no berço (Sociedade Brasileira de Pediatria: sono seguro). */
export const SAFE_SLEEP_AVOID: readonly string[] = [
  'Protetor de berço (rolinho ou almofadado nas grades)',
  'Travesseiro',
  'Edredom, cobertor pesado ou manta solta',
  'Bichinhos de pelúcia e brinquedos',
  'Ninho redutor ou posicionador para dormir',
];
