// 24 Categorias de Profissões em PT-BR (150+ palavras-chave) -> 28 Locais Reais de Joaçaba-SC
const PROFESSION_RULES = [
  {
    id: 'vereador',
    keywords: ['veread', 'camara', 'legislat'],
    workplaceId: 'camara',
    workLabel: 'Câmara de Vereadores',
    shirt: '#1e3a8a',
    accent: '#facc15',
    hat: 'none',
    salary: 520,
    quotes: ['Sessão na Câmara!', 'Projeto aprovado!']
  },
  {
    id: 'prefeito',
    keywords: ['prefeit', 'secretar', 'politic', 'governad', 'president', 'prefeitura', 'servidor'],
    workplaceId: 'prefeitura',
    workLabel: 'Prefeitura de Joaçaba',
    shirt: '#1e3a8a',
    accent: '#fbbf24',
    hat: 'crown',
    salary: 650,
    quotes: ['Assinando decreto!', 'Obra na XV!', 'Orçamento aprovado!']
  },
  {
    id: 'naval',
    keywords: ['naval', 'estaleir', 'lancha', 'iate', 'embarcac'],
    workplaceId: 'estaleiro',
    workLabel: 'Estaleiro de Lanchas',
    shirt: '#0369a1',
    accent: '#f8fafc',
    hat: 'helmet',
    salary: 620,
    quotes: ['Construindo lanchas!', 'Mais empregos em JBA!']
  },
  {
    id: 'psicologia',
    keywords: ['psicolog', 'terapeut', 'saude mental', 'psicanal'],
    workplaceId: 'psicologia',
    workLabel: 'Clínica de Psicologia',
    shirt: '#ccfbf1',
    accent: '#14b8a6',
    hat: 'none',
    salary: 540,
    quotes: ['Cuidando da mente!', 'Respira fundo!']
  },
  {
    id: 'turismo',
    keywords: ['turism', 'viag', 'guia', 'hotel', 'pousad'],
    workplaceId: 'turismo',
    workLabel: 'Agência de Turismo JBA',
    shirt: '#0284c7',
    accent: '#facc15',
    hat: 'cap',
    salary: 480,
    quotes: ['Venha conhecer Joaçaba!', 'Roteiro turístico pronto!']
  },
  {
    id: 'bebidas',
    keywords: ['bebid', 'adega', 'cervej', 'chopp', 'vinho', 'distribuidor', 'emporio', 'bar '],
    workplaceId: 'adega',
    workLabel: 'Adega & Bebidas Misael',
    shirt: '#7c2d12',
    accent: '#fbbf24',
    hat: 'none',
    salary: 510,
    quotes: ['Bebida gelada!', 'Saúde, Joaçaba!']
  },
  {
    id: 'judo',
    keywords: ['judo', 'judô', 'karate', 'jiu', 'artes marciais', 'sensei', 'dojo'],
    workplaceId: 'judo',
    workLabel: 'Dojô de Judô',
    shirt: '#f8fafc',
    accent: '#0f172a',
    hat: 'none',
    salary: 470,
    quotes: ['Ippon!', 'Disciplina no tatame!']
  },
  {
    id: 'saude',
    keywords: ['medic', 'enferm', 'dentist', 'fisio', 'nutri', 'saude', 'doutor', 'dr ', 'hospital', 'hust', 'socorrist', 'biomedic', 'cirurg'],
    workplaceId: 'hust',
    workLabel: 'HUST — Hospital Santa Terezinha',
    shirt: '#f8fafc',
    accent: '#ef4444',
    hat: 'cross',
    salary: 580,
    quotes: ['Plantão no HUST!', 'Saúde em dia!', 'Emergência atendida!']
  },
  {
    id: 'farmacia',
    keywords: ['farmac', 'drogaria', 'balconista de farmacia', 'bioquim'],
    workplaceId: 'farmacia',
    workLabel: 'Farmácia Central XV',
    shirt: '#e0f2fe',
    accent: '#0284c7',
    hat: 'cross',
    salary: 440,
    quotes: ['Receita conferida!', 'Vitamina em dia!']
  },
  {
    id: 'vet',
    keywords: ['veterin', 'pet', 'tosador', 'adestrador', 'zootecn'],
    workplaceId: 'petshop',
    workLabel: 'Clínica Vet & Pet',
    shirt: '#ccfbf1',
    accent: '#0d9488',
    hat: 'none',
    salary: 460,
    quotes: ['Cuidando dos pets!', 'Banho e tosa pronto!']
  },
  {
    id: 'policia',
    keywords: ['polic', 'delegad', 'pm', 'guarda', 'segur', 'militar', 'investigad', 'agente penal', 'carcereir', 'vigilant', 'detetiv'],
    workplaceId: 'delegacia',
    workLabel: 'Delegacia & PM',
    shirt: '#1d4ed8',
    accent: '#facc15',
    hat: 'police',
    salary: 460,
    quotes: ['Patrulha na XV!', 'Ordem no Centro!']
  },
  {
    id: 'bombeiro',
    keywords: ['bombeir', 'resgate', 'salva', 'defesa civil'],
    workplaceId: 'bombeiros',
    workLabel: 'Corpo de Bombeiros',
    shirt: '#dc2626',
    accent: '#facc15',
    hat: 'helmet',
    salary: 450,
    quotes: ['Sirene ligada!', 'Pronto pro resgate!']
  },
  {
    id: 'direito',
    keywords: ['advog', 'juiz', 'promotor', 'direito', 'desembarg', 'tabeli', 'cartori', 'defensor'],
    workplaceId: 'forum',
    workLabel: 'Fórum de Joaçaba',
    shirt: '#1e293b',
    accent: '#e2e8f0',
    hat: 'none',
    salary: 600,
    quotes: ['Audiência no Fórum!', 'Lei cumprida!']
  },
  {
    id: 'banco',
    keywords: ['bancar', 'banco', 'economist', 'financ', 'investid', 'trader', 'contad', 'tesoureir', 'auditor'],
    workplaceId: 'banco',
    workLabel: 'Banco Central / Agência XV',
    shirt: '#0f172a',
    accent: '#eab308',
    hat: 'none',
    salary: 570,
    quotes: ['Juros ajustados!', 'Pix caiu na conta!']
  },
  {
    id: 'educacao',
    keywords: ['prof', 'educ', 'pedagog', 'estud', 'univers', 'unoesc', 'cientist', 'pesquis', 'reitor', 'bibliot', 'biolog', 'historiad', 'matemat'],
    workplaceId: 'unoesc',
    workLabel: 'UNOESC Campus Joaçaba',
    shirt: '#2563eb',
    accent: '#fde047',
    hat: 'cap',
    salary: 420,
    quotes: ['Partiu Unoesc!', 'Aula boa hoje!']
  },
  {
    id: 'gastronomia',
    keywords: ['padeir', 'cozinh', 'chef', 'confeit', 'pizz', 'hamburg', 'garcom', 'barist', 'churras', 'acoug', 'doceir', 'cafe', 'restaur', 'xis', 'salgad', 'sushiman', 'bartend'],
    workplaceId: 'padaria',
    workLabel: 'Padaria & Café da XV',
    shirt: '#fffbeb',
    accent: '#f97316',
    hat: 'chef',
    salary: 380,
    quotes: ['Pão quentinho!', 'Saindo um xis!']
  },
  {
    id: 'beleza',
    keywords: ['cabeleir', 'barbeir', 'manicur', 'pedicur', 'estetic', 'maquiad', 'sobrancelh', 'lash', 'depilad', 'salao'],
    workplaceId: 'salao',
    workLabel: 'Salão & Barbearia XV',
    shirt: '#db2777',
    accent: '#fbcfe8',
    hat: 'none',
    salary: 400,
    quotes: ['Corte na régua!', 'Visual renovado!']
  },
  {
    id: 'mercado',
    keywords: ['supermercad', 'mercad', 'caixa', 'repositor', 'estoquist', 'atendent', 'balconist', 'feirant'],
    workplaceId: 'mercado',
    workLabel: 'Supermercado Centro',
    shirt: '#15803d',
    accent: '#fde047',
    hat: 'cap',
    salary: 340,
    quotes: ['Oferta do dia!', 'Caixa livre!']
  },
  {
    id: 'carros',
    keywords: ['carro', 'concessionar', 'catireir', 'automov', 'veicul', 'revend'],
    workplaceId: 'oficina',
    workLabel: 'Loja de Carros & Oficina',
    shirt: '#b91c1c',
    accent: '#facc15',
    hat: 'cap',
    salary: 490,
    quotes: ['Carro revisado!', 'Negócio fechado!']
  },
  {
    id: 'comercio',
    keywords: ['vend', 'comerc', 'loj', 'empresar', 'empreend', 'corretor', 'gerent', 'adm', 'administrad', 'rh', 'consultor', 'lojista', 'operac'],
    workplaceId: 'comercio',
    workLabel: 'Galeria Comercial XV',
    shirt: '#7c3aed',
    accent: '#f472b6',
    hat: 'none',
    salary: 430,
    quotes: ['Promoção na XV!', 'Negócio fechado!']
  },
  {
    id: 'tech',
    keywords: ['dev', 'program', 't.i.', 'softw', 'dados', 'design', 'edit', 'video', 'social', 'market', 'stream', 'gamer', 'tech', 'analista', 'web', 'cyber', 'suporte'],
    workplaceId: 'techhub',
    workLabel: 'Polo Inovação / Hub Tech',
    shirt: '#0f172a',
    accent: '#38bdf8',
    hat: 'headphones',
    salary: 540,
    quotes: ['Deploy em prod!', 'Sem bugs hoje!']
  },
  {
    id: 'midia',
    keywords: ['jornalist', 'report', 'radialist', 'apresentad', 'influencer', 'youtub', 'tiktok', 'foto', 'cinegraf', 'publicit', 'locutor'],
    workplaceId: 'radio',
    workLabel: 'Rádio Catarinense & Mídia',
    shirt: '#9333ea',
    accent: '#facc15',
    hat: 'headphones',
    salary: 450,
    quotes: ['Ao vivo de Joaçaba!', 'Plantão no ar!']
  },
  {
    id: 'cultura',
    keywords: ['music', 'cantor', 'artist', 'danc', 'teatro', 'dj', 'carnaval', 'samba', 'ator', 'atriz', 'tatuad', 'escritor', 'ilustrad'],
    workplaceId: 'teatro',
    workLabel: 'Teatro Alfredo Sigwalt',
    shirt: '#ec4899',
    accent: '#a3e635',
    hat: 'beret',
    salary: 390,
    quotes: ['Da fé à folia!', 'Show no Sigwalt!']
  },
  {
    id: 'esporte',
    keywords: ['atlet', 'jogad', 'futebol', 'personal', 'treinad', 'academi', 'educador fisic', 'lutad', 'corredor', 'ciclist', 'nadad'],
    workplaceId: 'estadio',
    workLabel: 'Estádio Municipal',
    shirt: '#16a34a',
    accent: '#facc15',
    hat: 'cap',
    salary: 430,
    quotes: ['Treino pago!', 'Golaço em Joaçaba!']
  },
  {
    id: 'transporte',
    keywords: ['motorist', 'uber', 'entreg', 'motoboy', 'caminhon', 'taxist', 'logist', 'frentist', 'onibus', 'frete'],
    workplaceId: 'rodoviaria',
    workLabel: 'Rodoviária & Logística',
    shirt: '#0ea5e9',
    accent: '#f97316',
    hat: 'cap',
    salary: 390,
    quotes: ['Cruzando a ponte!', 'Entrega rápida!']
  },
  {
    id: 'aviacao',
    keywords: ['pilot', 'aviad', 'comissar', 'aeromoc', 'aeroport', 'controlador de voo'],
    workplaceId: 'aeroporto',
    workLabel: 'Aeroporto Santa Terezinha',
    shirt: '#1e293b',
    accent: '#facc15',
    hat: 'police',
    salary: 620,
    quotes: ['Pista liberada!', 'Decolando de JBA!']
  },
  {
    id: 'correios',
    keywords: ['carteir', 'correi', 'postal', 'sedex'],
    workplaceId: 'correios',
    workLabel: 'Agência dos Correios',
    shirt: '#eab308',
    accent: '#1d4ed8',
    hat: 'cap',
    salary: 370,
    quotes: ['Encomenda chegou!', 'Sedex entregue!']
  },
  {
    id: 'obra',
    keywords: ['pedreir', 'predeir', 'engenh', 'arquit', 'eletric', 'encanad', 'marceneir', 'pintor', 'serralh', 'mecan', 'obra', 'constru', 'soldad', 'torneir', 'tecnic', 'gari', 'limpez', 'faxin', 'zelad'],
    workplaceId: 'oficina',
    workLabel: 'Oficina & Serviços Urbanos',
    shirt: '#ea580c',
    accent: '#facc15',
    hat: 'helmet',
    salary: 430,
    quotes: ['Obra firme!', 'Cidade limpinha!']
  },
  {
    id: 'agro',
    keywords: ['agro', 'fazend', 'agricult', 'rural', 'jardin', 'paisag', 'produtor', 'leite', 'campo', 'colono', 'pescad', 'barqueir', 'pecuar', 'trator'],
    workplaceId: 'fazenda',
    workLabel: 'Fazenda Vale',
    shirt: '#16a34a',
    accent: '#a16207',
    hat: 'straw',
    salary: 400,
    quotes: ['Queijo colonial!', 'Colheita boa!']
  },
  {
    id: 'fe',
    keywords: ['padr', 'pastor', 'frei', 'freir', 'missionar', 'teolog'],
    workplaceId: 'catedral',
    workLabel: 'Catedral Santa Teresinha',
    shirt: '#475569',
    accent: '#f8fafc',
    hat: 'none',
    salary: 350,
    quotes: ['Paz e bem!', 'Bênçãos em Joaçaba!']
  },
  {
    id: 'ladrao',
    keywords: ['ladr', 'bandid', 'vilao', 'mafia', 'hacker', 'caloteir', 'contraband', 'preso', 'detent', 'bicheir', 'agiota', 'estelionat'],
    workplaceId: 'presidio',
    workLabel: 'Presídio Regional (Detento)',
    shirt: '#f97316',
    accent: '#1e293b',
    hat: 'none',
    salary: 0,
    startsJailed: true,
    quotes: ['Fui pego na XV!', 'Cadê meu advogado?']
  }
];

const DEFAULT_PROFESSION = {
  id: 'aguardando',
  workplaceId: 'hust',
  workLabel: 'HUST (Aguardando Profissão)',
  shirt: '#64748b',
  accent: '#94a3b8',
  hat: 'none',
  salary: 0,
  quotes: ['Esperando meu nome!', 'Comenta minha profissão!']
};

function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function classifyProfession(jobText) {
  const norm = normalizeText(jobText);
  for (const rule of PROFESSION_RULES) {
    if (rule.keywords.some((kw) => norm.includes(kw))) {
      return rule;
    }
  }
  return DEFAULT_PROFESSION;
}

window.JOACABA_PROFESSIONS = {
  classifyProfession,
  PROFESSION_RULES
};
