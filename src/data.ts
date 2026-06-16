/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Professional, Question, Article, Testimonial, PlayActivity } from './types';

export const INITIAL_PROFESSIONALS: Professional[] = [
  {
    id: 'prof-1',
    name: 'Dra. Adelaide Cassoma',
    initials: 'AC',
    specialty: 'Terapeuta da Fala',
    location: 'Talatona, Luanda',
    city: 'Luanda',
    phone: '+244 923 000 111',
    email: 'adelaide.cassoma@neuropais.ao',
    certified: true,
    isPremium: true,
    notes: 'Especializada em intervenção precoce de linguagem e estimulação de fala no ambiente familiar.'
  },
  {
    id: 'prof-2',
    name: 'Dra. Joana Pedro',
    initials: 'JP',
    specialty: 'Psicóloga Infantil',
    location: 'Cidade Alta, Huambo',
    city: 'Huambo',
    phone: '+244 923 666 777',
    email: 'joana.pedro@neuropais.ao',
    certified: true,
    notes: 'Apoio psicológico de base humanizada e suporte a famílias no processo de aceitação e estimulação.'
  },
  {
    id: 'prof-3',
    name: 'Dr. Mateus Kalunga',
    initials: 'MK',
    specialty: 'Pediatra do Desenvolvimento',
    location: 'Maianga, Luanda',
    city: 'Luanda',
    phone: '+244 923 222 333',
    email: 'mateus.kalunga@neuropais.ao',
    certified: true,
    notes: 'Diagnóstico precoce, acompanhamento do crescimento neuro-atípico e coordenação terapêutica.'
  },
  {
    id: 'prof-4',
    name: 'Núcleo Inclusivo Lubango',
    initials: 'NI',
    specialty: 'Apoio Educativo & Integração',
    location: 'Zona Comercial, Lubango, Huíla',
    city: 'Huíla',
    phone: '+244 923 888 999',
    email: 'contacto.nucleo@neuropais.ao',
    certified: true,
    notes: 'Equipa multidisciplinar focada no desenvolvimento motor, cognitivo e adaptação escolar inclusiva.'
  },
  {
    id: 'prof-5',
    name: 'Centro Crescer Bem',
    initials: 'CB',
    specialty: 'Centro Multidisciplinar',
    location: 'Centro, Benguela',
    city: 'Benguela',
    phone: '+244 923 444 555',
    email: 'info.crescerbem@neuropais.ao',
    certified: true,
    isPremium: true,
    notes: 'Consultas integradas de pediatria, terapia ocupacional e apoio psicopedagógico na província de Benguela.'
  }
];

export interface AgeGroupDetail {
  id: 'bebes' | 'primeira_infancia' | 'pre_escolar';
  name: string;
  range: string;
  description: string;
  icon: string;
  tips: string;
}

export const AGE_GROUPS: AgeGroupDetail[] = [
  {
    id: 'bebes',
    name: 'Bebés',
    range: '12 a 24 meses',
    description: 'Foco nos marcos iniciais da comunicação não-verbal, sorriso social respondente, contacto visual e gestos de apontar no contexto do neurodesenvolvimento precoce.',
    icon: 'Baby',
    tips: 'Ideal para bebés que começam a gatinhar, andar e ensaiar as primeiras palavras.'
  },
  {
    id: 'primeira_infancia',
    name: 'Primeira Infância',
    range: '2 a 3 anos (25m - 36m)',
    description: 'Foco na linguagem falada funcional, na imitação de rotinas familiares, na socialização inicial e nas reações a novos estímulos cotidianos.',
    icon: 'Smile',
    tips: 'Excelente para crianças que começam a juntar pares de palavras e brincar de imitação.'
  },
  {
    id: 'pre_escolar',
    name: 'Pré-Escolar',
    range: '4 a 5 anos (37m - 60m)',
    description: 'Foco nas interações com o grupo escolar ou vizinhos, jogo de faz-de-conta imaginativo complexo, regulação sensorial e transições de rotina.',
    icon: 'BookOpen',
    tips: 'Altamente recomendado para a fase de ingresso à creche, jardim de infância ou pré-primária.'
  }
];

export const ASSESSMENT_QUESTIONS: Question[] = [
  // --- GRUPO 1: BEBÉS (12 a 24 meses) ---
  {
    id: 1,
    text: 'A sua criança responde ou reage quando é chamada pelo seu próprio nome?',
    category: 'interacao',
    categoryLabel: 'Interação Social',
    helpText: 'Observe se ela olha, interrompe o que está a fazer ou se vira na sua direção quando a chama na sala ou quintal.',
    ageGroup: 'bebes'
  },
  {
    id: 2,
    text: 'Ela faz contacto visual direto com os seus olhos enquanto interage, é alimentada ou brinca?',
    category: 'interacao',
    categoryLabel: 'Interação Social',
    helpText: 'O contacto não precisa de ser constante, mas repare se ela evita olhar diretamente na cara das pessoas quando lhe dão atenção.',
    ageGroup: 'bebes'
  },
  {
    id: 3,
    text: 'A sua criança usa gestos expressivos para comunicar (como apontar com o dedo para lhe mostrar um brinquedo interessante ou acenar com a mão)?',
    category: 'comunicacao',
    categoryLabel: 'Comunicação',
    helpText: 'Apontar para expressar interesse e partilhar uma alegria é um marco de comunicação não-verbal muito importante.',
    ageGroup: 'bebes'
  },
  {
    id: 4,
    text: 'Ela tenta imitar ações simples que você faz de forma lúdica (como bater palmas, dar tchau ou mandar um beijo com a mão)?',
    category: 'comunicacao',
    categoryLabel: 'Comunicação',
    helpText: 'A imitação espontânea de gestos sociais simples é um pilar crucial na aprendizagem e comunicação precoce.',
    ageGroup: 'bebes'
  },
  {
    id: 5,
    text: 'Apresenta movimentos corporais repetitivos ou invulgares (como abanar as mãos junto às orelhas, balançar o tronco ou andar recorrentemente na ponta dos pés)?',
    category: 'repetitivo',
    categoryLabel: 'Comportamento',
    helpText: 'Estes movimentos (geralmente de autorregulação) tendem a manifestar-se mais quando a criança está muito feliz ou ansiosa.',
    ageGroup: 'bebes'
  },
  {
    id: 6,
    text: 'A criança foca-se excessivamente em partes específicas dos brinquedos (como o movimento giratório das rodas de um carrinho) em vez de brincar com o objeto todo?',
    category: 'repetitivo',
    categoryLabel: 'Comportamento',
    helpText: 'Refere-se ao brincar repetitivo e não funcional, no qual a criança passa largos minutos apenas na atividade isolada.',
    ageGroup: 'bebes'
  },
  {
    id: 7,
    text: 'Ela demonstra pânico ou choro inconsolável extremo perante ruídos normais do dia-a-dia (como um gerador, liquidificador ou aspirador de pó)?',
    category: 'sensorial',
    categoryLabel: 'Reações Sensoriais',
    helpText: 'Observe se ela tapa os ouvidos com força demonstrando dor física ou pavor face a esses aparelhos domésticos.',
    ageGroup: 'bebes'
  },
  {
    id: 8,
    text: 'Ela recusa intensamente o toque físico ou carinho (como ser abraçada ou segurada ao colo), demonstrando rigidez ou irritação invulgar?',
    category: 'sensorial',
    categoryLabel: 'Reações Sensoriais',
    helpText: 'Verifique se há uma intolerância acentuada a sintonias de contacto corporal direto de familiares próximos.',
    ageGroup: 'bebes'
  },

  // --- GRUPO 2: PRIMEIRA INFÂNCIA (25 a 36 meses / 2 a 3 anos) ---
  {
    id: 9,
    text: 'A sua criança consegue juntar pelo menos duas palavras com sentido próprio para pedir algo (ex: "quero água", "dá bola", "ir rua")?',
    category: 'comunicacao',
    categoryLabel: 'Comunicação',
    helpText: 'O falar funcional conta com a combinação espontânea de palavras, e não apenas repetir palavras isoladas ou falas de desenhos animados.',
    ageGroup: 'primeira_infancia'
  },
  {
    id: 10,
    text: 'A sua criança demonstra interesse genuíno por outras crianças aproximando-se delas, sorrindo ou tentando interagir no quintal?',
    category: 'interacao',
    categoryLabel: 'Interação Social',
    helpText: 'Observe se ela tenta partilhar o mesmo espaço de brincadeira ou se prefere isolar-se persistentemente mesmo quando incentivada.',
    ageGroup: 'primeira_infancia'
  },
  {
    id: 11,
    text: 'Ela parece compreender instruções simples do dia-a-dia sem que precise de lhes fazer gestos exagerados (ex: "Traz os sapatos" ou "Vem comer")?',
    category: 'comunicacao',
    categoryLabel: 'Comunicação',
    helpText: 'Isso avalia a capacidade da criança de descodificar instruções básicas do quotidiano de forma verbal direta.',
    ageGroup: 'primeira_infancia'
  },
  {
    id: 12,
    text: 'Ela imita as vossas tarefas no dia-a-dia (como fingiar que limpa o chão, cozinha com panelas vazias ou fingir falar ao telemóvel)?',
    category: 'interacao',
    categoryLabel: 'Interação Social',
    helpText: 'Trata-se de uma fase inicial muito importante do brincar simbólico ou imitação de papéis sociais.',
    ageGroup: 'primeira_infancia'
  },
  {
    id: 13,
    text: 'Costuma alinhar brinquedos ou objetos de forma perfeitamente rígida em fileiras longas repetidamente, manifestando crises extremas se alguém mexer?',
    category: 'repetitivo',
    categoryLabel: 'Comportamento',
    helpText: 'O alinhamento obsessivo em detrimento da brincadeira imaginativa livre pode refletir uma propensão para a rigidez cognitiva.',
    ageGroup: 'primeira_infancia'
  },
  {
    id: 14,
    text: 'Ela demonstra apego excessivo a rotinas fixas e reage com choro muito intenso se houver pequenas mudanças (como alterar o caminho habitual do bairro)?',
    category: 'repetitivo',
    categoryLabel: 'Comportamento',
    helpText: 'Irritabilidade extrema face a alterações imprevistas de rotinas que seriam toleráveis para a maioria das crianças.',
    ageGroup: 'primeira_infancia'
  },
  {
    id: 15,
    text: 'Apresenta uma sensibilidade excessiva ou recusa categórica e persistente de certos alimentos devido puramente ao aspeto, cor ou textura (seletividade extrema)?',
    category: 'sensorial',
    categoryLabel: 'Reações Sensoriais',
    helpText: 'Observe se há alimentos saudáveis que ela recusa liminarmente por tocarem entre si ou por serem pastosos ou secos.',
    ageGroup: 'primeira_infancia'
  },
  {
    id: 16,
    text: 'Fica muito incomodada com etiquetas de roupas, texturas específicas ou chora intensamente se ficar com as mãos sujas na areia ou lama?',
    category: 'sensorial',
    categoryLabel: 'Reações Sensoriais',
    helpText: 'Sensibilidade tátil exagerada que gera reações de mal-estar profundo perante estímulos táteis inofensivos.',
    ageGroup: 'primeira_infancia'
  },

  // --- GRUPO 3: PRÉ-ESCOLAR (37 a 60 meses / 4 a 5 anos) ---
  {
    id: 17,
    text: 'A sua criança consegue participar em jogos de grupo simples com regras partilhadas (como jogar às escondidas, à apanhada ou rodas de canções)?',
    category: 'interacao',
    categoryLabel: 'Interação Social',
    helpText: 'Observe se ela compreende a dinâmica da sua vez de jogar e interage ativamente, ou se apenas corre em círculos sem rumo.',
    ageGroup: 'pre_escolar'
  },
  {
    id: 18,
    text: 'Ela consegue manter um pequeno diálogo recíproco de idas e voltas sobre um tema de interesse comum?',
    category: 'comunicacao',
    categoryLabel: 'Comunicação',
    helpText: 'Fale com ela sobre algo neutro e verifique se ela ouve as vossas respostas ou se mantem apenas discursos fechados (monólogos).',
    ageGroup: 'pre_escolar'
  },
  {
    id: 19,
    text: 'A criança usa a imaginação de forma espontânea para brincar de faz-de-conta complexo (como inventar papéis, fingir que uma caixa é uma nave espacial)?',
    category: 'comunicacao',
    categoryLabel: 'Comunicação',
    helpText: 'Criação de histórias lúdicas partilhadas de ficção, que são típicas e saudáveis nesta faixa etária pré-escolar.',
    ageGroup: 'pre_escolar'
  },
  {
    id: 20,
    text: 'Ela partilha conquistas e emoções mostrando orgulho (por exemplo, chamando-os com "Olha o que fiz!") ou tentando confortá-los?',
    category: 'interacao',
    categoryLabel: 'Interação Social',
    helpText: 'A busca de aprovação partilhada e o início da empatia social consolidam-se fortemente nesta faixa etária.',
    ageGroup: 'pre_escolar'
  },
  {
    id: 21,
    text: 'Apresenta um interesse invulgarmente obsessivo por um tema muito específico (ex: dinossauros, marcas de automóveis, mapas), sabendo detalhes de cor?',
    category: 'repetitivo',
    categoryLabel: 'Comportamento',
    helpText: 'Interesses de foco restrito e extremo em que a criança prefere falar ou pesquisar exaustivamente um único assunto.',
    ageGroup: 'pre_escolar'
  },
  {
    id: 22,
    text: 'Ela manifesta crises severas ou rigidez extrema na transição entre atividades do dia-a-dia (como desligar a TV ou sair para a creche)?',
    category: 'repetitivo',
    categoryLabel: 'Comportamento',
    helpText: 'Mudar de foco ou terminar um evento prazeroso gera frustração descontrolada e persistente.',
    ageGroup: 'pre_escolar'
  },
  {
    id: 23,
    text: 'Ela procura ativamente sensações intensas, como cheirar objetos não alimentares, dar toques em tudo ou rodar constantemente sem ficar tonta?',
    category: 'sensorial',
    categoryLabel: 'Reações Sensoriais',
    helpText: 'Padrão de busca de estímulo físico de auto-estimulação proprioceptivo e vestibular para organizar o foco cerebral.',
    ageGroup: 'pre_escolar'
  },
  {
    id: 24,
    text: 'Costuma tapar os seus próprios ouvidos com frequência mesmo perante ruídos de nível absolutamente normal no lar ou no convívio escolar?',
    category: 'sensorial',
    categoryLabel: 'Reações Sensoriais',
    helpText: 'A hipersensibilidade auditiva pode perturbar o foco escolar e originar crises de choro e sobrecarga em salas com outras crianças.',
    ageGroup: 'pre_escolar'
  }
];

export const ARTICLES_DATA: Article[] = [
  {
    id: 'art-1',
    title: '5 atividades práticas para estimular a fala em casa',
    category: 'Estimulação',
    excerpt: 'Dicas simples e afetivas para integrar na rotina da culinária, brincadeiras tradicionais e encontros em família.',
    readTime: '5 min',
    author: 'Dra. Adelaide Cassoma',
    angolanContext: 'Adaptado à vivência do quintal e das grandes mesas familiares de Angola.',
    badge: 'Popular',
    imageUrl: '/images/art_estimulacao_fala_1781348552274.jpg',
    content: [
      'Estimular a comunicação não requer brinquedos caros ou consultórios cheios de tecnologia. O melhor estímulo acontece nas conversas do dia-a-dia, onde a criança ouve e participa ativamente.',
      'Aqui estão 5 atividades que pode incorporar facilmente no dia-a-dia da sua família em Angola:',
      '1. Narrar as tarefas diárias: Enquanto prepara o mufete ou arruma a sala, fale em voz alta o que está a fazer. Use frases curtas e expressivas: "Olha a água! A água está quente. Vamos pôr o peixe."',
      '2. Brincar com canções tradicionais: Cantar em conjunto com ritmos que facilitem a memorização e repetição de fonemas. Deixe lacunas no fim da frase para a criança preencher com o som dela.',
      '3. Estimular a escolha ativa no prato: À hora do lanche ou do almoço, em vez de servir diretamente, mostre duas opções e pergunte com entusiasmo: "Queres banana ou queres manga?". Aguarde alguns segundos inclinando-se ligeiramente na direção da criança, dando tempo para ela tentar apontar ou responder.',
      '4. Brincadeiras no quintal: Jogar à bola com turnos bem ensaiados. Diga "VAI!" e mande para o primo, depois treine o "DÁ!" pedindo de volta. O ritmo no brincar desenvolve a reciprocidade exigida no diálogo.',
      '5. Valorize cada tentativa de comunicação: Se o seu filho apontar e fizer um som ("mu!"), confirme imediatamente o interesse dele: "Sim! É o senhor do táxi!" ou "É a água!". Ao ver que a sua tentativa tem resposta, ela ganhará mais confiança para continuar a tentar.'
    ]
  },
  {
    id: 'art-2',
    title: 'Sinais de alerta no desenvolvimento: do nascimento aos 5 anos',
    category: 'Desenvolvimento',
    excerpt: 'Aprenda a observar de forma tranquila mas atenta os marcos cruciais que mostram se o ritmo da sua criança precisa de apoio.',
    readTime: '6 min',
    author: 'Dr. Mateus Kalunga',
    angolanContext: 'Abordagem equilibrada que respeita o crescimento de cada criança sem alarmismos.',
    badge: 'Fundamental',
    imageUrl: '/images/art_sinais_alerta_1781348567900.jpg',
    content: [
      'Cada criança tem o seu próprio ritmo, e é perfeitamente normal que umas comecem a gatinhar mais cedo e outras levem mais tempo para falar. No entanto, existem marcos que servem como referências amigáveis.',
      'Aos 12 meses: A criança deve fazer contacto visual consistente, responder com sorrisos e balbuciar (emitir pequenos sons imitativos de sílabas repetidas, como "ba-ba", "da-da"). É expectável que comece a atender quando a chamam.',
      'Aos 18 meses: É importante notar se a criança já usa gestos comunicativos, tais como apontar para pedir coisas que quer ou mostrar entusiasmo nas rotinas familiares. O aparecimento das primeiras palavras isoladas começa a consolidar-se nesta fase.',
      'Aos 2 anos: A maioria das crianças nesta idade já consegue juntar duas pequenas palavras com sentido prático ("dá pão", "quer água"). Observar se a criança responde a comandos simples sem precisar que gesticule exaustivamente.',
      'Aos 3 anos em diante: A fala torna-se progressivamente mais clara para pessoas de fora da família. Caso a criança perca alguma habilidade de comunicação que já tinha (se falava e parou de falar), isto é um sinal de alerta indispensável que merece consulta médica imediata.',
      'Lembre-se: Identificar sinais precocemente não define o futuro da criança de forma negativa, pelo contrário, abre portas cruciais para que o cérebro dela receba os estímulos adequados no momento de maior flexibilidade (neuroplasticidade).'
    ]
  },
  {
    id: 'art-3',
    title: 'Como explicar o autismo e o atraso de fala à nossa família',
    category: 'Apoio Familiar',
    excerpt: 'Conselhos práticos para lidar com palpites ou preconceito de avós, tios e vizinhos, unindo toda a rede de apoio.',
    readTime: '4 min',
    author: 'Dra. Joana Pedro',
    angolanContext: 'Enfoque em comunidades unidas onde avós, tios e primos cuidam todos juntos.',
    badge: 'Inspirador',
    imageUrl: '/images/art_apoio_familiar_1781348579901.jpg',
    content: [
      'Cuidar de uma criança em Angola envolve muitas vezes uma verdadeira rede de apoio comunitário. Diz o provérbio que "é preciso uma aldeia inteira para educar uma criança". No entanto, essa proximidade familiar também atrai muitos comentários bem-intencionados, mas por vezes dolorosos: "Isto é preguiça", "No meu tempo falava-se mais tarde" ou "Vão levar à igreja porque é coisa espiritual".',
      'Como podemos traduzir a neurodiversidade sem gerar atritos com os mais velhos ou com os vizinhos?',
      'Traduza em termos simples e sem termos técnicos pesados. Explique que o cérebro da criança funciona como um telemóvel com um sistema operativo diferente: "O cérebro dele aprende num ritmo diferente. Ele ouve tudo o que dizemos, mas precisa de apoio extra para organizar a fala nas saídas."',
      'Envolva a família na prática: Em vez de defender-se ou brigar com os tios pela forma como olham, dê-lhes uma tarefa concreta: "Tia, o pediatra pediu para falarmos de forma calma e pausada com ele. Quando estiver com ele, pode cantar aquela música e esperar que ele responda?". Isso transforma o palpite em compromisso ativo.',
      'Defina limites com amor e firmeza: Se alguém insistir em rotular a criança de "estranha" ou "atrasada", responda com carinho e proteção: "Nós estamos a acompanhar tudo de perto com profissionais. O nosso filho é muito inteligente e carinhoso, apenas tem um tempo diferente para falar que estamos todos a respeitar."'
    ]
  },
  {
    id: 'art-4',
    title: 'O que perguntar ao médico ou pediatra na primeira consulta',
    category: 'Orientação',
    excerpt: 'Um guia com perguntas prontas para levar no caderno à consulta médica e aproveitar ao máximo o seu tempo de atendimento.',
    readTime: '4 min',
    author: 'Dr. Mateus Kalunga',
    angolanContext: 'focado na realidade das consultas do sistema de saúde privado e público em Angola.',
    badge: 'Útil',
    imageUrl: '/images/art_consulta_medica_1781348593386.jpg',
    content: [
      'A primeira consulta para falar de suspeitas de neurodiversidade pode causar muita ansiedade e esquecimento. Levar um caderno pequeno com anotações é a melhor ferramenta para pais proativos.',
      'Antes da consulta, anote uma lista curta de comportamentos que geram dúvida ou preocupação na sua rotina semanal. Registe em que momentos acontecem (se é só quando há muito barulho, se é só em casa, etc.).',
      'Aqui estão perguntas chave para fazer ao pediatra ou terapeuta:',
      '1. "Doutor, os marcos de interação social dele estão adequados para estes meses de vida?"',
      '2. "O atraso de fala que observamos justifica fazermos uma avaliação com um terapeuta da fala desde já?"',
      '3. "Existem exames auditivos que devemos realizar para descartar qualquer problema físico de audição?"',
      '4. "Que exercícios caseiros de conversação ou brincadeira o doutor recomenda que comecemos com ele hoje?"',
      'Não saia da consulta com dúvidas não respondidas. Se o profissional usar termos difíceis, peça educadamente para explicar de forma mais simples: "Doutor, pode explicar-me o que isso significa em linguagem do nosso dia-a-dia para eu poder contar em casa ao pai e aos avós?"'
    ]
  }
];

export const TESTIMONIALS_DATA: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Eunice Domingos',
    role: 'Mãe do pequeno Cláudio (4 anos)',
    city: 'Luanda',
    quote: 'Sentia-me muito perdida. Na nossa família diziam sempre "é preguiça de rapaz". O questionário do NeuroPais ajudou-me a ver com clareza os sinais do Cláudio. Encontrei a Dra. Adelaide aqui e o meu filho hoje já aponta e junta palavras. Foi a luz que precisávamos.',
    date: 'Fevereiro 2026'
  },
  {
    id: 'test-2',
    name: 'Mateus Chipindo',
    role: 'Pai da pequena Kieza (3 anos)',
    city: 'Huambo',
    quote: 'Moro no Huambo e achava que apoio especializado existia apenas em Luanda. Graças ao site, soube da Dra. Joana. O facto de ser focado na nossa cultura, sem termos que nos assustam, tranquilizou toda a nossa família e uniu os tios no cuidado.',
    date: 'Abril 2026'
  },
  {
    id: 'test-3',
    name: 'Clara Ndala',
    role: 'Avó e cuidadora do Miguel (5 anos)',
    city: 'Benguela',
    quote: 'O Miguel chorava muito com barulhos de moto e geradores do bairro e ríamos disso. Ao ler o artigo sobre reações sensoriais aqui no NeuroPais, percebi que era desconforto real. Hoje temos outra paciência e encaminhámos o Miguel para consultas de apoio. Um bem haja a este site.',
    date: 'Maio 2026'
  }
];

export const ANGOLA_PROVINCES = [
  'Bengo',
  'Benguela',
  'Bié',
  'Cabinda',
  'Cuando',
  'Cubango',
  'Cuanza Norte',
  'Cuanza Sul',
  'Cunene',
  'Huambo',
  'Huíla',
  'Ícolo e Bengo',
  'Luanda',
  'Lunda Norte',
  'Lunda Sul',
  'Malanje',
  'Moxico',
  'Moxico Leste',
  'Namibe',
  'Uíge',
  'Zaire'
];

export const CLINICAL_SPECIALTIES = [
  'Terapeuta da Fala',
  'Psicologia Infantil / Pedopsicologia',
  'Pediatra do Desenvolvimento',
  'Terapia Ocupacional',
  'Fisioterapeuta Pediátrico',
  'Neuropediatra',
  'Apoio Pedagógico & Inclusão',
  'Centro Multidisciplinar'
];

export const PLAY_ACTIVITIES_DATA: PlayActivity[] = [
  {
    id: 'play-1',
    title: 'O Tambor do Quintal',
    ageGroup: 'bebes',
    developmentArea: 'sensorial',
    areaLabel: 'Regulação Sensorial & Ritmo',
    resources: ['Latas Vazias (Leite Nido ou Kero)', 'Colheres de Pau', 'Tampinhas de Gasosa'],
    difficulty: 'Fácil',
    duration: '10-15 min',
    goal: 'Estimular a discriminação sonora, coordenação motora grosseira e a reciprocidade social através da repetição rítmica e turnos.',
    steps: [
      'Lave bem uma lata grande vazia de leite em pó ou alumínio e certifique-se de que não existem bordas cortantes.',
      'Sente-se no chão em frente ao seu bebé, no quintal ou na sala, mantendo o contacto visual direto.',
      'Bata na lata duas vezes de forma entusiasmada fazendo um som: "BUM, BUM!" e sorria.',
      'Passe a colher de pau ao bebé e incentive-o a bater. Espere pacientemente pela resposta dele.',
      'Quando ele bater, comemore com festa: "Boa! O tambor do meu filho!" e repita o ciclo de turnos: "Toma lá - dá cá".'
    ],
    inclusiveTips: 'Para bebés com hipersensibilidade auditiva ou reações de pânico a ruídos, cubra a boca da lata com uma meia ou pano Samakaka esticado e preso por um elástico. Isto abafará o som metálico agudo, tornando-o numa vibração grave, suave e agradável.',
    localHeritage: 'Inspirado na musicalidade típica dos batuques dos nossos óbitos, casamentos e festas de roda, adaptando os recipientes domésticos comuns como os primeiros instrumentos de percussão do bebé.'
  },
  {
    id: 'play-2',
    title: 'Madié no Barro do Bengo',
    ageGroup: 'primeira_infancia',
    developmentArea: 'sensorial',
    areaLabel: 'Integração Sensorial Táctil',
    resources: ['Argila Natural ou Barro limpo do quintal', 'Sementes de cabaço ou feijão', 'Água'],
    difficulty: 'Fácil',
    duration: '15-20 min',
    goal: 'Ajudar a diminuir a hipersensibilidade táctil (recusa de texturas), fortalecer os músculos dos dedos para a escrita futura e acalmar o sistema nervoso.',
    steps: [
      'Prepare um pouco de barro ou argila natural húmida (não muito líquida) numa bacia larga.',
      'Espalhe algumas sementes grease por cima do barro e misture ligeiramente.',
      'Incentive a criança a meter as mãos para "salvar as sementes", retirando-as uma a uma e colocando-as numa garrafa vazia.',
      'Deixe-a moldar formas simples (como bolinhas ("madiés") de barro ou carrinhos) e deixe a secar ao sol no quintal.'
    ],
    inclusiveTips: 'Muitas crianças neurodivergentes sentem aversão tátil ou autêntica agonia ao tocar em substâncias pegajosas ou húmidas. Se for o caso, introduza o barro dentro de um saco plástico transparente fechado tipo ziploc. Deixe-a amassar por fora do saco primeiro. Depois, faça pequenos buracos no saco para ela espreitar e tocar com um só dedo, avançando ao seu próprio ritmo confortável.',
    localHeritage: 'Moldar brinquedos com barro é um passatempo ancestral nas províncias do Bengo, Huambo e Huíla, que resgata a conexão saudável com a terra e estimula a imaginação livre de forma orgânica.'
  },
  {
    id: 'play-3',
    title: 'Dando Brilho às Caricas',
    ageGroup: 'primeira_infancia',
    developmentArea: 'motor',
    areaLabel: 'Atenção e Coordenação Fina',
    resources: ['Tampinhas de Gasosa', 'Garrafa de plástico com tampa', 'Bacia com água'],
    difficulty: 'Médio',
    duration: '10-20 min',
    goal: 'Treinar o movimento de pinça digital (polegar e indicador), coordenação visual-motora olho-mão e foco prolongado.',
    steps: [
      'Encha uma bacia com água e coloque 10 a 15 caricas (tampinhas de gasosa) a flutuar ou submersas.',
      'Sente-se com a criança e peça-lhe que apanhe uma carica de cada vez usando apenas os dedos indicador e polegar (estilo "pinça").',
      'Depois de retirar a carica da água, ela deve colocá-la cuidadosamente dentro da garrafa de plástico estreita.',
      'Quando terminar, feche a garrafa com a rosca e abane-a para fazer um chocalho comemorativo festivo!'
    ],
    inclusiveTips: 'Se a criança demonstrar muita frustração ou dificuldades motoras rígidas, substitua a bacia de água por uma tigela seca para diminuir o desafio visual e tátil. Use caricas de plástico antes das caricas de metal para que o peso seja menor e as arestas sejam totalmente lisas.',
    localHeritage: 'A carica (tampinha) é o brinquedo de eleição mais popular nos musseques angolanos. Foi usada historicamente para jogos lendários como os matraquilhos de pregos na madeira ou tampinhas no chão.'
  },
  {
    id: 'play-4',
    title: 'Telefone de Lata "Kero-Nido"',
    ageGroup: 'pre_escolar',
    developmentArea: 'linguagem',
    areaLabel: 'Comunicação e Turnos da Fala',
    resources: ['Duas Latas vazias limpas', 'Fio de barbante ou fio de sisal (3 metros)', 'Prego e Martelo (para uso do adulto)'],
    difficulty: 'Médio',
    duration: '15-25 min',
    goal: 'Aprender as regras invisíveis da conversa: falar quando o outro escuta, escutar quando o outro fala, e manter o foco numa interação fono-auditiva.',
    steps: [
      'Fure o fundo das duas latas no centro com o prego e passe o barbante, dando um nó firme por dentro para prender.',
      'Estique bem o fio entre si e a criança de forma a tensionar a vibração mecânica do barbante.',
      'Coloque a sua lata na boca e sussurre uma palavra divertida: "Manga!" ou "Gis!" ou faça o som de um animal (como "Muuu!").',
      'A criança deve colocar a lata dela no ouvido e adivinhar o som secreto, trocando logo de seguida os papéis.'
    ],
    inclusiveTips: 'Esta brincadeira ajuda imenso no contacto visual indirecto, pois a criança está ligada física e visualmente pelo fio. Se a criança tem atraso de fala ou ecolália (repete tudo), use sons curtos de interjeição ("Ah!", "Oh!", "Bum!") ou palavras simples do dia-a-dia da casa para facilitar a imitação descontraída.',
    localHeritage: 'Uma das maiores engenhocas de criatividade dos subúrbios do nosso País, onde a curiosidade infantil recria brinquedos funcionais ricos e cheios de humor.'
  },
  {
    id: 'play-5',
    title: 'Apanhada do Lenço de Muandji',
    ageGroup: 'pre_escolar',
    developmentArea: 'socializacao',
    areaLabel: 'Interação Social e Regras',
    resources: ['Pano colorido de Samakaka', 'Pano de Muandji', 'Quintal ou Sala espaçosa'],
    difficulty: 'Avançado',
    duration: '15-30 min',
    goal: 'Aprender a participar em dinâmicas de grupo, compreender o conceito de regras partilhadas, aceitar a frustração de perder e correr de forma planeada.',
    steps: [
      'Reúna membros da família (pais, irmãos, primos) sentados em círculo no chão.',
      'Um dos participantes anda à volta do círculo segurando e abanando o pano Samakaka enquanto todos cantam juntos uma canção tradicional.',
      'O portador deixa cair suavemente o pano atrás das costas de alguém e continua a andar rápido.',
      'O escolhido deve detetar o pano, levantar-se, agarrá-lo e correr atrás do outro para tentar apanhá-lo antes que este se sente no seu lugar vazio.'
    ],
    inclusiveTips: 'Crianças no espectro do autismo ou com défice de atenção podem sentir-se assoberbadas com a velocidade do grupo ou incapazes de reagir se o pano for deixado atrás de si. Simplifique imenso as coisas jogando apenas entre três pessoas (mãe, pai, criança). Diga claramente o nome da criança ao deixar cair o pano: "Caiu no Miguel!". Use o pano de Samakaka que tem forte contraste de cores para facilitar o rastreio visual.',
    localHeritage: 'Adaptação dos jogos de roda familiares muito populares em toda a África Austral, celebrando a camaradagem e a alegria partilhada no pôr-do-sol dos nossos quintais.'
  },
  {
    id: 'play-6',
    title: 'Corrida de Sacos de Mandioca',
    ageGroup: 'pre_escolar',
    developmentArea: 'motor',
    areaLabel: 'Planeamento Motor Grosseiro',
    resources: ['Sacos de serapilheira vazios', 'Frascos de plástico reciclados (para marcação)'],
    difficulty: 'Avançado',
    duration: '15-20 min',
    goal: 'Desenvolver a força proprioceptiva das pernas, destreza no salto, equilíbrio vestibulomotor e descarregar tensões ou energia acumulada.',
    steps: [
      'Coloque os frascos de plástico vazios a 5 metros de distância como a meta de chegada.',
      'Ajude a criança a entrar no saco de serapilheira amplo, segurando as bordas com as suas duas mãos junto à cintura.',
      'Diga "UM, DOIS, TRÊS e... SALTA!" e incentive-a a saltar como um coelho até contornar o marcador e voltar.',
      'Faça com ela em paralelo para exemplificar visualmente a sequência dos saltos.'
    ],
    inclusiveTips: 'Crianças com dificuldades de coordenação global ou tónus muscular flácido (hipotonia) podem assustar-se ou cair. Adapte os passos: em vez de saltar dentro do saco fechado, permita-lhe apenas arrastar o saco cheio de areia ou gatinhar de quatro por cima do pano, promovendo a descarga sensorial sem risco de quedas.',
    localHeritage: 'Um marco lendário das nossas celebrações de efemérides e do dia da criança em Angola, espalhando sorrisos rasgados de Cabinda ao Cunene.'
  },
  {
    id: 'play-7',
    title: 'Garrafas dos Sons e Luzes',
    ageGroup: 'bebes',
    developmentArea: 'sensorial',
    areaLabel: 'Regulação de Crise & Foco',
    resources: ['Garrafa plástica limpa', 'Água e algumas gotas de óleo alimentar', 'Sementes de milho', 'Miçangas ou botões coloridos'],
    difficulty: 'Fácil',
    duration: '10-15 min',
    goal: 'Acelerar o foco visual e audiotáctil, acalmar o bebé perante crises de choro inconsolável e incentivar o movimento de rotação do punho.',
    steps: [
      'Coloque as sementes de milho e botões de alta cor dentro da garrafa vazia.',
      'Encha dois terços da garrafa com água límpida e complete o resto com umas colheres de óleo vegetal para criar o efeito visual de densidade lenta.',
      'Feche a garrafa com cola cola-tudo forte ou fita-cola industrial na rosca para evitar vazamentos.',
      'Entregue a garrafa ao bebé e demonstre como abaná-la para ouvir o som das sementes ("chocalho") ou virá-la ao contrário para ver a descida lenta das cores.'
    ],
    inclusiveTips: 'Esta garrafa é uma ferramenta perfeita de regulação física em momentos de sobrecarga nervosa ou birras fortes. Quando notar o bebé sobrecarregado por barulho ou fadiga, sente-se silenciosamente ao seu lado e faça balançar a garrafa lentamente diante dos olhos dele para ancorar a respiração e focar a sua atenção visual de forma pacífica.',
    localHeritage: 'União da sabedoria de materiais rústicos do nosso dia-a-dia angolano com a ciência de regulação sensorial recomendada mundialmente para acalmar a estimulação excessiva.'
  },
  {
    id: 'play-8',
    title: 'Fazer Compras na Quitatinha',
    ageGroup: 'primeira_infancia',
    developmentArea: 'linguagem',
    areaLabel: 'Linguagem Social e Interação',
    resources: ['Caixas de papelão recicladas', 'Frutas reais ou folhas de árvore (do quintal)', 'Pratos de plástico ou tigelas'],
    difficulty: 'Médio',
    duration: '10-25 min',
    goal: 'Aprender novos vocábulos práticos de alimentos, interagir de forma cooperativa simétrica e expressar intenções funcionais de pedir e dar.',
    steps: [
      'Monte uma banca de feira ("quitatinha") rústica por cima de uma caixa de papelão com mangas, limões ou folhas largas que imitam legumes.',
      'Sente-se como a compradora ("mami") e dê à criança algumas folhas de árvore como se fossem as moedas de Kwanza.',
      'Vá à banca e fale com sotaque alegre de quitandeira: "A banana de Malanje está muito doce! Miguel, queres uma banana bonita?"',
      'Incentive-o a apontar, dar o dinheiro de folha e pedir o fruto dizendo uma palavra simples, entregando de seguida o prémio real.',
      'Pratique a troca: "Dá-me o kwanza e toma a laranja!" para dar ritmo ao diálogo de doação e ganho.'
    ],
    inclusiveTips: 'Se a criança for pouco falante ou não-verbal, o jogo da Quitatinha foca-se na intencionalidade partilhada. Aceite um simples contacto de olhar, um som de vogal ou o esticar da mão como "pagamento" válido, retribuindo sempre com o nome repetido da fruta de forma evidente: "Toma a BANANA! Hum, doce!".',
    localHeritage: 'A quitandinha é o faz-de-conta mais tradicional das crianças de Angola, imitando as nossas fortes guerreiras (quitandeiras) das praças populares que movem o comércio nacional com cantos e humor.'
  }
];

