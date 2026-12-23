import type { CareMilestone } from '@/domain/care/careMilestones';
import type { Trimester } from '@/domain/pregnancy/gestationalAge';

/**
 * Recomendações baseadas em: Caderneta da Gestante (MS, 2022+), Rede Alyne
 * (Portaria GM/MS 5.350/2024), Calendário Nacional de Vacinação da Gestante
 * (PNI 2025/2026), FEBRASGO e OMS. Conteúdo educativo: não substitui a equipe
 * que acompanha a gestação. Revisar anualmente (ver docs/conteudo-medico.md).
 */

export const SOURCES = [
  { label: 'Caderneta da Gestante — Ministério da Saúde', url: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf' },
  { label: 'Calendário de Vacinação da Gestante — PNI', url: 'https://www.gov.br/saude/pt-br/vacinacao/calendario-tecnico/calendario-tecnico-nacional-de-vacinacao-gestante' },
  { label: 'Vacinação contra o VSR em gestantes — MS', url: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/v/vsr/publicacoes/estrategia-de-vacinacao-contra-o-virus-sincicial-respiratorio-em-gestantes' },
  { label: 'Rede Alyne — Portaria GM/MS nº 5.350/2024', url: 'https://saude.campinas.sp.gov.br/lista_legislacoes/legis_2024/U_PT-MS-GM-5350_120924.pdf' },
  { label: 'Calendário de vacinação da gestante — SBIm', url: 'https://sbim.org.br/images/gestante-Calend-SBIm-2026-27-260619.pdf_2026-06-19.pdf' },
] as const;

export interface CareItem extends CareMilestone {
  description: string;
  why: string;
  /** Mostrar só quando aplicável (ex.: Rh negativo). */
  condition?: 'rh-negativo';
}

export const CARE_MILESTONES: readonly CareItem[] = [
  // ---------- Consultas ----------
  {
    id: 'consulta-inicio',
    kind: 'consulta',
    title: 'Primeira consulta de pré-natal',
    fromWeek: 0,
    toWeek: 12,
    description: 'Procure a UBS ou seu obstetra assim que souber da gravidez. O ideal é começar até 12 semanas.',
    why: 'Começar cedo permite identificar riscos, iniciar suplementos e pedir os exames no momento certo. O SUS prevê no mínimo 7 consultas.',
  },
  {
    id: 'consulta-odonto',
    kind: 'consulta',
    title: 'Consulta com dentista',
    fromWeek: 0,
    toWeek: 36,
    description: 'Pelo menos uma consulta de saúde bucal durante a gestação. O 2º trimestre é o período mais confortável.',
    why: 'Inflamação na gengiva é comum na gravidez e o tratamento dentário é seguro e faz parte do pré-natal.',
  },
  // ---------- 1º trimestre ----------
  {
    id: 'exames-1tri',
    kind: 'exame',
    title: 'Exames de sangue e urina do 1º trimestre',
    fromWeek: 0,
    toWeek: 13,
    description:
      'Hemograma, tipo sanguíneo e fator Rh, glicemia de jejum, urina tipo 1 e urocultura, testes para HIV, sífilis, hepatites B e C, HTLV e toxoplasmose.',
    why: 'Identificam anemia, infecções que podem passar para o bebê e o risco de diabetes. Quase tudo tem tratamento quando descoberto cedo.',
  },
  {
    id: 'us-1tri',
    kind: 'exame',
    title: 'Ultrassom do 1º trimestre (com translucência nucal)',
    fromWeek: 11,
    toWeek: 13,
    description: 'Feito entre 11 semanas e 13 semanas e 6 dias. Confirma a idade gestacional e avalia o desenvolvimento inicial.',
    why: 'É o exame que melhor acerta a data provável do parto e ajuda a rastrear algumas condições genéticas.',
  },
  // ---------- 2º trimestre ----------
  {
    id: 'us-morfologico',
    kind: 'exame',
    title: 'Ultrassom morfológico do 2º trimestre',
    fromWeek: 20,
    toWeek: 24,
    description: 'Avalia detalhadamente a formação dos órgãos do bebê, a placenta e o líquido amniótico.',
    why: 'É o momento ideal para ver coração, coluna, rins e rostinho com clareza.',
  },
  {
    id: 'totg',
    kind: 'exame',
    title: 'Curva glicêmica (TOTG 75 g)',
    fromWeek: 24,
    toWeek: 28,
    description: 'Exame em jejum com bebida doce e coletas por cerca de 2 horas.',
    why: 'Rastreia o diabetes gestacional, que costuma não dar sintomas e tem bom controle quando descoberto.',
  },
  {
    id: 'coombs-anti-d',
    kind: 'cuidado',
    title: 'Coombs indireto e imunoglobulina anti-D',
    fromWeek: 26,
    toWeek: 30,
    condition: 'rh-negativo',
    description: 'Para quem tem sangue Rh negativo: exame de Coombs e, se indicado, a imunoglobulina anti-D por volta de 28 semanas.',
    why: 'Evita que seu corpo produza anticorpos contra o sangue do bebê, protegendo esta e as próximas gestações.',
  },
  // ---------- 3º trimestre ----------
  {
    id: 'exames-3tri',
    kind: 'exame',
    title: 'Exames do 3º trimestre',
    fromWeek: 28,
    toWeek: 32,
    description: 'Repetição de hemograma, glicemia, urina, HIV, sífilis, hepatite B e toxoplasmose (se ainda não for imune).',
    why: 'Infecções podem ter acontecido durante a gestação. Detectar antes do parto protege o bebê.',
  },
  {
    id: 'plano-parto',
    kind: 'cuidado',
    title: 'Plano de parto',
    fromWeek: 28,
    toWeek: 34,
    description: 'Escreva suas preferências para o trabalho de parto, o parto e os primeiros cuidados com o bebê.',
    why: 'Ajuda a equipe a conhecer seus desejos e abre espaço para conversar sobre medos e expectativas.',
  },
  {
    id: 'visita-maternidade',
    kind: 'cuidado',
    title: 'Conhecer a maternidade',
    fromWeek: 28,
    toWeek: 36,
    description: 'Visite a maternidade de referência e veja o caminho, os documentos exigidos e as regras para acompanhante.',
    why: 'A Lei 11.634/2007 garante à gestante do SUS o direito de conhecer e se vincular à maternidade.',
  },
  {
    id: 'gbs',
    kind: 'exame',
    title: 'Pesquisa de estreptococo do grupo B',
    fromWeek: 35,
    toWeek: 37,
    description: 'Coleta simples com cotonete na vagina e no ânus. Pergunte à sua equipe se ela é indicada para você.',
    why: 'Se positivo, um antibiótico durante o parto protege o bebê de uma infecção grave.',
  },
  {
    id: 'mala-pronta',
    kind: 'cuidado',
    title: 'Mala da maternidade pronta',
    fromWeek: 34,
    toWeek: 36,
    description: 'Separe as coisas da mãe, do bebê e do acompanhante, além dos documentos. Veja a lista em "Listas".',
    why: 'Bebês podem chegar antes. Mala pronta é uma preocupação a menos.',
  },
  // ---------- Vacinas ----------
  {
    id: 'vacina-influenza',
    kind: 'vacina',
    title: 'Vacina da gripe (influenza)',
    fromWeek: 0,
    toWeek: 42,
    description: 'Em qualquer fase da gestação, durante a campanha anual.',
    why: 'Gestantes têm mais risco de gripe grave, e os anticorpos passam para o bebê.',
  },
  {
    id: 'vacina-covid',
    kind: 'vacina',
    title: 'Vacina COVID-19',
    fromWeek: 0,
    toWeek: 42,
    description: 'Uma dose em cada gestação, em qualquer idade gestacional.',
    why: 'Reduz o risco de COVID grave na mãe e de prematuridade.',
  },
  {
    id: 'vacina-hepatite-b',
    kind: 'vacina',
    title: 'Hepatite B',
    fromWeek: 0,
    toWeek: 42,
    description: 'Se você não tem as 3 doses comprovadas, complete o esquema em qualquer fase da gestação.',
    why: 'A hepatite B pode passar para o bebê no parto. A vacina é segura na gestação.',
  },
  {
    id: 'vacina-dt',
    kind: 'vacina',
    title: 'Dupla adulto (dT)',
    fromWeek: 0,
    toWeek: 42,
    description: 'Atualize conforme seu histórico vacinal (a dTpa conta como uma das doses).',
    why: 'Protege você e o bebê contra o tétano.',
  },
  {
    id: 'vacina-dtpa',
    kind: 'vacina',
    title: 'dTpa (coqueluche)',
    fromWeek: 20,
    toWeek: 42,
    description: 'Uma dose a partir de 20 semanas, em toda gestação, mesmo que já tenha tomado antes.',
    why: 'Os anticorpos passam para o bebê e o protegem da coqueluche até ele poder se vacinar.',
  },
  {
    id: 'vacina-vsr',
    kind: 'vacina',
    title: 'VSR (bronquiolite)',
    fromWeek: 28,
    toWeek: 42,
    description: 'Dose única por gestação, a partir de 28 semanas, disponível no SUS.',
    why: 'O vírus sincicial respiratório é a principal causa de bronquiolite em bebês. A vacina protege nos primeiros meses de vida.',
  },
];

export interface Supplement {
  id: string;
  title: string;
  dose: string;
  when: string;
  why: string;
}

export const SUPPLEMENTS: readonly Supplement[] = [
  {
    id: 'acido-folico',
    title: 'Ácido fólico',
    dose: '0,4 mg (400 mcg) por dia',
    when: 'Idealmente 30 dias antes de engravidar até 12 semanas, ou como a equipe orientar.',
    why: 'Previne malformações do tubo neural (cérebro e coluna) do bebê.',
  },
  {
    id: 'ferro',
    title: 'Sulfato ferroso',
    dose: '40 mg de ferro elementar por dia',
    when: 'Durante toda a gestação e até 3 meses depois do parto.',
    why: 'Previne anemia, que causa cansaço e aumenta riscos para mãe e bebê. Tomar longe de leite e café melhora a absorção.',
  },
  {
    id: 'calcio',
    title: 'Cálcio',
    dose: 'Conforme orientação da equipe',
    when: 'Geralmente a partir de 12 semanas, principalmente se a alimentação tem pouco cálcio.',
    why: 'Ajuda a prevenir a pré-eclâmpsia. Não tome junto com o ferro: separe os horários.',
  },
];

export interface WarningSign {
  id: string;
  label: string;
  urgency: 'agora' | 'hoje';
}

/** IDs devem coincidir com src/domain/journal/warningSigns.ts */
export const WARNING_SIGNS: readonly WarningSign[] = [
  { id: 'sangramento', label: 'Sangramento pela vagina', urgency: 'agora' },
  { id: 'perda-de-liquido', label: 'Perda de líquido (bolsa rompeu)', urgency: 'agora' },
  { id: 'dor-de-cabeca-forte-visao', label: 'Dor de cabeça forte, visão embaçada ou pontos de luz', urgency: 'agora' },
  { id: 'febre', label: 'Febre (38 °C ou mais)', urgency: 'agora' },
  { id: 'convulsao', label: 'Convulsão ou desmaio', urgency: 'agora' },
  { id: 'dor-abdominal-forte', label: 'Dor forte na barriga que não passa', urgency: 'agora' },
  { id: 'bebe-mexendo-menos', label: 'Bebê mexendo menos que o normal (após 28 semanas)', urgency: 'agora' },
  { id: 'falta-de-ar', label: 'Falta de ar forte ou dor no peito', urgency: 'agora' },
  { id: 'inchaco-subito', label: 'Inchaço repentino no rosto, nas mãos ou nos pés', urgency: 'hoje' },
  { id: 'ardencia-urinar', label: 'Ardência ou dor ao fazer xixi', urgency: 'hoje' },
  { id: 'vomitos-persistentes', label: 'Vômitos que impedem de comer ou beber', urgency: 'hoje' },
  { id: 'coceira-intensa', label: 'Coceira intensa no corpo, principalmente mãos e pés', urgency: 'hoje' },
];

export interface CommonSymptom {
  id: string;
  label: string;
  emoji: string;
  relief?: string;
}

export const COMMON_SYMPTOMS: readonly CommonSymptom[] = [
  { id: 'enjoo', label: 'Enjoo', emoji: '🤢', relief: 'Coma pouco e várias vezes, biscoito salgado ao acordar, gengibre.' },
  { id: 'azia', label: 'Azia', emoji: '🔥', relief: 'Refeições menores, evitar deitar após comer, menos fritura e café.' },
  { id: 'cansaco', label: 'Cansaço', emoji: '😴', relief: 'Descanse sem culpa. Se for muito intenso, peça para checar anemia.' },
  { id: 'dor-costas', label: 'Dor nas costas', emoji: '🫸', relief: 'Alongamento, calor local, postura e sapato confortável.' },
  { id: 'prisao-ventre', label: 'Prisão de ventre', emoji: '🚽', relief: 'Mais água, fibras, frutas e movimento.' },
  { id: 'colicas-leves', label: 'Cólicas leves', emoji: '🌀', relief: 'Repouso e hidratação. Se forem fortes, ritmadas ou com sangramento, procure atendimento.' },
  { id: 'inchaco-pes', label: 'Pés inchados', emoji: '🦶', relief: 'Pernas para cima, água e caminhadas leves.' },
  { id: 'insonia', label: 'Insônia', emoji: '🌙', relief: 'Rotina calma, travesseiro entre os joelhos, menos telas.' },
  { id: 'caimbras', label: 'Câimbras', emoji: '🦵', relief: 'Alongar a panturrilha e manter boa hidratação.' },
  { id: 'emotiva', label: 'Emoções à flor da pele', emoji: '🥹', relief: 'É muito comum. Falar sobre o que sente ajuda, e tristeza persistente merece atenção profissional.' },
  { id: 'ansiedade', label: 'Ansiedade', emoji: '💭', relief: 'Respiração lenta, conversa com quem você confia e com a equipe.' },
  { id: 'dor-cabeca', label: 'Dor de cabeça leve', emoji: '🤕', relief: 'Hidratação e descanso. Forte ou com alteração visual é sinal de alerta.' },
  { id: 'corrimento', label: 'Mais corrimento', emoji: '💧', relief: 'Claro e sem cheiro é normal. Com cheiro, coceira ou cor diferente, converse com a equipe.' },
];

export const MOODS = [
  { id: 'radiante', emoji: '🥰', label: 'Radiante' },
  { id: 'bem', emoji: '😊', label: 'Bem' },
  { id: 'neutra', emoji: '😐', label: 'Mais ou menos' },
  { id: 'cansada', emoji: '😮‍💨', label: 'Cansada' },
  { id: 'triste', emoji: '😢', label: 'Triste' },
  { id: 'ansiosa', emoji: '😟', label: 'Ansiosa' },
] as const;

export interface SafetyItem {
  topic: string;
  status: 'pode' | 'com-cuidado' | 'evite';
  text: string;
}

export const SAFETY: readonly SafetyItem[] = [
  { topic: 'Álcool', status: 'evite', text: 'Não existe quantidade segura de álcool na gestação.' },
  { topic: 'Cigarro e vape', status: 'evite', text: 'Aumentam o risco de aborto, prematuridade e baixo peso. Peça ajuda para parar, o SUS oferece tratamento.' },
  { topic: 'Carne crua ou malpassada', status: 'evite', text: 'Risco de toxoplasmose. Prefira bem passada.' },
  { topic: 'Peixe cru (sushi, ceviche)', status: 'evite', text: 'Risco de parasitas e bactérias. Sushi só com peixe cozido ou empanado.' },
  { topic: 'Ovo cru ou mole', status: 'evite', text: 'Risco de salmonela. Gema bem cozida.' },
  { topic: 'Leite e queijos não pasteurizados', status: 'evite', text: 'Risco de listeria. Prefira laticínios pasteurizados.' },
  { topic: 'Frutas e verduras', status: 'com-cuidado', text: 'Pode e deve! Lave bem e deixe de molho em água com hipoclorito.' },
  { topic: 'Café e cafeína', status: 'com-cuidado', text: 'Até 200 mg por dia (cerca de 2 xícaras pequenas de café coado). Chá-mate, chá-preto e refrigerante de cola também contam.' },
  { topic: 'Peixes grandes (cação, peixe-espada, atum fresco)', status: 'com-cuidado', text: 'Têm mais mercúrio. Prefira sardinha, tilápia e salmão, 2 a 3 vezes por semana.' },
  { topic: 'Chás de ervas', status: 'com-cuidado', text: 'Vários chás (como arruda, canela em grande quantidade e boldo) não são seguros. Pergunte antes.' },
  { topic: 'Remédios', status: 'com-cuidado', text: 'Nada por conta própria, nem os "naturais". Paracetamol costuma ser o analgésico indicado, mas confirme a dose.' },
  { topic: 'Caixa de areia do gato', status: 'com-cuidado', text: 'Peça para outra pessoa limpar ou use luvas. Quem pode ajudar aqui é a parceria!' },
  { topic: 'Atividade física', status: 'pode', text: '150 minutos por semana de atividade moderada, se não houver contraindicação (OMS). Evite esportes de contato e risco de queda.' },
  { topic: 'Relações sexuais', status: 'pode', text: 'Liberadas na maioria das gestações. Evite se houver sangramento, placenta baixa ou orientação contrária.' },
  { topic: 'Viagens', status: 'pode', text: 'Levante-se e caminhe a cada 2 horas. Companhias aéreas costumam pedir atestado após 28 semanas.' },
  { topic: 'Tintura de cabelo', status: 'com-cuidado', text: 'Prefira após o 1º trimestre, em local ventilado e sem amônia.' },
  { topic: 'Dormir de barriga para cima', status: 'com-cuidado', text: 'A partir de 28 semanas, adormeça de lado (de preferência o esquerdo). Se acordar de barriga para cima, só vire.' },
];

export interface TrimesterGuide {
  trimester: Trimester;
  title: string;
  weeks: string;
  summary: string;
  focus: string[];
  emotional: string;
}

export const TRIMESTERS: readonly TrimesterGuide[] = [
  {
    trimester: 1,
    title: '1º trimestre',
    weeks: '1 a 13 semanas',
    summary: 'Tudo está se formando. O corpo trabalha muito, mesmo quando ainda não aparece por fora.',
    focus: [
      'Começar o pré-natal até 12 semanas',
      'Ácido fólico todos os dias',
      'Exames de sangue e urina iniciais',
      'Ultrassom entre 11 e 14 semanas',
      'Vacinas: gripe, COVID-19 e hepatite B, se pendente',
    ],
    emotional: 'Alegria, medo e dúvida podem vir juntos. Está tudo bem sentir tudo isso ao mesmo tempo.',
  },
  {
    trimester: 2,
    title: '2º trimestre',
    weeks: '14 a 27 semanas',
    summary: 'Mais energia, a barriga aparece e chegam os primeiros chutinhos.',
    focus: [
      'Consultas mensais',
      'Ultrassom morfológico (20–24 semanas)',
      'Curva glicêmica (24–28 semanas)',
      'Vacina dTpa a partir de 20 semanas',
      'Dentista e atividade física',
    ],
    emotional: 'Muitas famílias se sentem mais conectadas agora. Bom momento para planejar juntos.',
  },
  {
    trimester: 3,
    title: '3º trimestre',
    weeks: '28 semanas até o parto',
    summary: 'O bebê ganha peso e se prepara para nascer. É reta final!',
    focus: [
      'Consultas quinzenais até 36 semanas, depois semanais',
      'Exames do 3º trimestre e vacina contra o VSR',
      'Contar os movimentos do bebê',
      'Plano de parto, visita à maternidade e mala pronta',
      'Conhecer os sinais de trabalho de parto',
    ],
    emotional: 'A ansiedade pela chegada é natural. Descanse, peça ajuda e deixe-se cuidar.',
  },
];

export const RIGHTS: readonly { title: string; text: string }[] = [
  { title: 'Acompanhante no parto', text: 'Você tem direito a um acompanhante de sua escolha no pré-parto, parto e pós-parto (Lei 11.108/2005).' },
  { title: 'Conhecer a maternidade', text: 'No SUS, você pode saber e visitar antes a maternidade onde vai ter o bebê (Lei 11.634/2007).' },
  { title: 'Consultas no horário de trabalho', text: 'A CLT garante à gestante dispensa do trabalho para no mínimo 6 consultas e exames. O pai ou a parceria pode faltar até 2 dias para acompanhar consultas e exames.' },
  { title: 'Estabilidade no emprego', text: 'Da confirmação da gravidez até 5 meses após o parto.' },
  { title: 'Licença-maternidade', text: '120 dias (180 em empresas do programa Empresa Cidadã).' },
  { title: 'Licença-paternidade', text: 'Garantida por lei e ampliada em empresas do programa Empresa Cidadã. Confira com o RH a duração atual.' },
];

export const DAILY_MESSAGES: readonly string[] = [
  'Você está fazendo um trabalho incrível, mesmo nos dias em que não parece.',
  'Respire fundo. Um dia de cada vez é o suficiente.',
  'Seu corpo sabe o que está fazendo. Confie e descanse quando puder.',
  'Pedir ajuda também é cuidar do bebê.',
  'Hoje é um ótimo dia para beber uma água e conversar com a barriga.',
  'Não existe gestação perfeita, existe a de vocês. E ela é linda.',
  'Cada pequena mudança é um sinal de vida crescendo aí dentro.',
  'Você não está sozinha nessa. Nem você, que está acompanhando.',
];
