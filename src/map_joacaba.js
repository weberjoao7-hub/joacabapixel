// Mapa Pixel Art Noturno Expandido de Joaçaba - SC (2040 x 1560 px)
// Comporta 120+ casas residenciais (meta de 100+ moradores para eleição) e 28 locais reais de trabalho.

const WORLD_W = 2040;
const WORLD_H = 1560;

// Malha viária ortogonal noturna (ruas e avenidas reais de Joaçaba + Herval d'Oeste)
const ROADS = [
  // Verticais
  { id: 'v0', name: 'Av. Caetano Natal Branco', x: 180, y: 0, w: 50, h: WORLD_H, dir: 'v' },
  { id: 'v1', name: 'R. Getúlio Vargas', x: 540, y: 0, w: 52, h: WORLD_H, dir: 'v' },
  { id: 'v2', name: 'Av. XV de Novembro', x: 920, y: 0, w: 58, h: WORLD_H, dir: 'v' },
  { id: 'v3', name: 'Av. Beira Rio', x: 1320, y: 0, w: 52, h: WORLD_H, dir: 'v' },
  { id: 'v4', name: 'Av. Herval d\'Oeste', x: 1680, y: 0, w: 48, h: WORLD_H, dir: 'v' },
  // Horizontais
  { id: 'h0', name: 'BR-282 / Acesso Presídio & Aeroporto', x: 0, y: 120, w: WORLD_W, h: 48, dir: 'h' },
  { id: 'h1', name: 'Av. Barão do Rio Branco', x: 0, y: 420, w: WORLD_W, h: 52, dir: 'h' },
  { id: 'h2', name: 'Rua 12 de Outubro', x: 0, y: 740, w: WORLD_W, h: 52, dir: 'h' },
  { id: 'h3', name: 'Av. Santa Terezinha', x: 0, y: 1060, w: WORLD_W, h: 50, dir: 'h' },
  { id: 'h4', name: 'Contorno Sul / Cidade Alta', x: 0, y: 1380, w: WORLD_W, h: 48, dir: 'h' }
];

// Rio do Peixe (margem leste separando Joaçaba de Herval d'Oeste)
const RIVER = {
  x: 1470,
  width: 150
};

// As 3 pontes reais sobre o Rio do Peixe
const BRIDGES = [
  { id: 'baumgart', name: 'PONTE EMÍLIO BAUMGART', x: 1450, y: 116, w: 190, h: 56 },
  { id: 'lacerda', name: 'PONTE JORGE LACERDA', x: 1450, y: 416, w: 190, h: 60 },
  { id: 'trabalhador', name: 'PONTE DO TRABALHADOR', x: 1450, y: 736, w: 190, h: 60 },
  { id: 'passarela', name: 'PASSARELA ATÍLIO', x: 1450, y: 1056, w: 190, h: 58 }
];

// 28 Prédios públicos, marcos e locais de trabalho reais de Joaçaba - SC
const LANDMARKS = [
  // === OESTE (BR-282, Aeroporto Santa Terezinha expandido, Flor da Serra, Cruzeiro do Sul) ===
  { id: 'aeroporto', shortName: 'AEROPORTO SANTA TEREZINHA', name: 'Aeroporto Municipal Santa Terezinha', vacancy: 'VAGA: PILOTO', x: 24, y: 14, w: 486, h: 92, doorX: 250, doorY: 112, style: 'airport' },
  { id: 'presidio', shortName: 'PRESÍDIO', name: 'Presídio Regional de Joaçaba', vacancy: 'VAGA: AGENTE PENAL', x: 24, y: 186, w: 138, h: 94, doorX: 170, doorY: 235, style: 'prison' },
  { id: 'hust', shortName: 'HUST', name: 'Hospital Univ. Santa Terezinha', vacancy: 'VAGA: MÉDICO', x: 24, y: 298, w: 138, h: 104, doorX: 170, doorY: 350, style: 'hospital' },
  { id: 'unoesc', shortName: 'UNOESC', name: 'UNOESC Campus Joaçaba', vacancy: 'VAGA: PROFESSOR', x: 24, y: 492, w: 138, h: 112, doorX: 170, doorY: 548, style: 'civic', roof: '#3a5885' },
  { id: 'delegacia', shortName: 'DELEGACIA', name: 'Delegacia & Polícia Militar', vacancy: 'VAGA: POLICIAL', x: 24, y: 622, w: 138, h: 98, doorX: 170, doorY: 670, style: 'police' },
  { id: 'bombeiros', shortName: 'BOMBEIROS', name: 'Corpo de Bombeiros', vacancy: 'VAGA: BOMBEIRO', x: 24, y: 812, w: 138, h: 98, doorX: 170, doorY: 860, style: 'fire' },
  { id: 'rodoviaria', shortName: 'RODOVIÁRIA', name: 'Rodoviária & Logística', vacancy: 'VAGA: MOTORISTA', x: 24, y: 930, w: 138, h: 108, doorX: 170, doorY: 980, style: 'civic', roof: '#4e5d73' },
  { id: 'estadio', shortName: 'ESTÁDIO', name: 'Estádio Municipal Oscar Rodrigues', vacancy: 'VAGA: ATLETA', x: 24, y: 1130, w: 138, h: 224, doorX: 170, doorY: 1240, style: 'stadium' },

  // === CENTRO (Av. XV de Novembro, Praça da Catedral, Câmara, Parque Central) ===
  { id: 'prefeitura', shortName: 'PREFEITURA', name: 'Prefeitura Municipal de Joaçaba', vacancy: 'VAGA: PREFEITO (100)', x: 998, y: 186, w: 146, h: 98, doorX: 988, doorY: 235, style: 'prefeitura' },
  { id: 'forum', shortName: 'FÓRUM', name: 'Fórum da Comarca de Joaçaba', vacancy: 'VAGA: ADVOGADO', x: 1160, y: 186, w: 140, h: 98, doorX: 1230, doorY: 174, style: 'civic', roof: '#525b6b' },
  { id: 'catedral', shortName: 'CATEDRAL', name: 'Catedral Santa Teresinha', vacancy: 'VAGA: PADRE', x: 998, y: 300, w: 146, h: 100, doorX: 988, doorY: 350, style: 'cathedral' },
  { id: 'banco', shortName: 'BANCO', name: 'Banco Central / Agência XV', vacancy: 'VAGA: BANCÁRIO', x: 1160, y: 300, w: 140, h: 100, doorX: 1230, doorY: 408, style: 'bank' },

  { id: 'quadra', shortName: '', name: 'Quadra Esportiva', vacancy: null, x: 998, y: 492, w: 136, h: 92, doorX: 1066, doorY: 482, style: 'court' },
  { id: 'camara', shortName: 'CÂMARA', name: 'Câmara de Vereadores (15 vagas)', vacancy: '15 VEREADORES', x: 998, y: 600, w: 136, h: 118, doorX: 1066, doorY: 728, style: 'camara' },
  { id: 'parque', shortName: 'PARQUE CENTRAL', name: 'Parque Central Ivan Oreste Bonato', vacancy: null, x: 1150, y: 492, w: 152, h: 226, doorX: 1226, doorY: 728, style: 'park' },

  { id: 'padaria', shortName: 'PADARIA XV', name: 'Padaria & Café da XV', vacancy: 'VAGA: PADEIRO', x: 998, y: 812, w: 142, h: 102, doorX: 988, doorY: 862, style: 'shop', roof: '#9e4d37' },
  { id: 'mercado', shortName: 'MERCADO', name: 'Supermercado Centro', vacancy: 'VAGA: VENDEDOR', x: 1156, y: 812, w: 144, h: 102, doorX: 1228, doorY: 802, style: 'shop', roof: '#2e7054' },
  { id: 'farmacia', shortName: 'FARMÁCIA', name: 'Farmácia Central XV', vacancy: 'VAGA: FARMACÊUTICO', x: 998, y: 932, w: 142, h: 106, doorX: 988, doorY: 985, style: 'shop', roof: '#2f6d99' },
  { id: 'salao', shortName: 'SALÃO / BARB.', name: 'Salão & Barbearia XV', vacancy: 'VAGA: CABELEIREIRA', x: 1156, y: 932, w: 144, h: 106, doorX: 1228, doorY: 1048, style: 'shop', roof: '#8c3f73' },

  { id: 'teatro', shortName: 'TEATRO', name: 'Teatro Alfredo Sigwalt', vacancy: 'VAGA: ARTISTA', x: 998, y: 1130, w: 142, h: 106, doorX: 988, doorY: 1180, style: 'civic', roof: '#8f3a4a' },
  { id: 'radio', shortName: 'RÁDIO / TV', name: 'Rádio Catarinense & Mídia', vacancy: 'VAGA: JORNALISTA', x: 1156, y: 1130, w: 144, h: 106, doorX: 1228, doorY: 1118, style: 'civic', roof: '#6b4c8a' },
  { id: 'techhub', shortName: 'HUB TECH', name: 'Polo Inovação / Tech', vacancy: 'VAGA: PROGRAMADOR', x: 998, y: 1254, w: 142, h: 104, doorX: 988, doorY: 1304, style: 'civic', roof: '#3b647d' },
  { id: 'correios', shortName: 'CORREIOS', name: 'Agência dos Correios', vacancy: 'VAGA: CARTEIRO', x: 1156, y: 1254, w: 144, h: 104, doorX: 1228, doorY: 1368, style: 'shop', roof: '#b58d24' },

  // === SUL / POLO SERVIÇOS ===
  { id: 'oficina', shortName: 'OFICINA', name: 'Oficina & Construtora Vale', vacancy: 'VAGA: MECÂNICO', x: 252, y: 1130, w: 128, h: 104, doorX: 316, doorY: 1118, style: 'shop', roof: '#7a5238' },
  { id: 'petshop', shortName: 'VET / PET', name: 'Clínica Veterinária & Pet', vacancy: 'VAGA: VETERINÁRIO', x: 396, y: 1130, w: 128, h: 104, doorX: 460, doorY: 1118, style: 'shop', roof: '#3c7a6b' },
  { id: 'feira', shortName: 'FEIRA AGRO', name: 'Feira Colonial & Agro Vale', vacancy: 'VAGA: AGRÔNOMO', x: 252, y: 1254, w: 128, h: 104, doorX: 316, doorY: 1368, style: 'shop', roof: '#3a6b46' },
  { id: 'comercio', shortName: 'COMÉRCIO XV', name: 'Galeria Comercial XV', vacancy: 'VAGA: EMPRESÁRIO', x: 396, y: 1254, w: 128, h: 104, doorX: 460, doorY: 1368, style: 'shop', roof: '#5d4a7a' },

  // === NOVOS PRÉDIOS PEDIDOS PELOS SEGUIDORES + PRAÇA DE NATAL ===
  { id: 'estaleiro', shortName: 'ESTALEIRO LANCHAS', name: 'Estaleiro Naval Arthur Lins', vacancy: null, x: 1384, y: 812, w: 80, h: 170, doorX: 1378, doorY: 896, style: 'shipyard' },
  { id: 'psicologia', shortName: 'CLÍNICA MENTE', name: 'Clínica Psicóloga Dra. Márcia', vacancy: null, x: 998, y: 20, w: 142, h: 86, doorX: 1069, doorY: 112, style: 'psychology' },
  { id: 'turismo', shortName: 'TURISMO JBA', name: 'Souto Lins Viagens & Turismo', vacancy: null, x: 1158, y: 20, w: 142, h: 86, doorX: 1229, doorY: 112, style: 'tourism' },
  { id: 'adega', shortName: 'ADEGA MISAEL', name: 'Empório & Bebidas Misael', vacancy: null, x: 612, y: 20, w: 134, h: 86, doorX: 679, doorY: 112, style: 'drinks' },
  { id: 'judo', shortName: 'DOJÔ DE JUDÔ', name: 'Academia de Judô Maria Weber', vacancy: null, x: 764, y: 20, w: 136, h: 86, doorX: 832, doorY: 112, style: 'judo' },
  { id: 'natal_centro', shortName: 'NATAL JOAÇABA', name: 'Árvore de Natal Gigante do Centro', vacancy: null, x: 1188, y: 555, w: 76, h: 105, doorX: 1226, doorY: 668, style: 'christmas_tree' },
  { id: 'casa_eduardo', shortName: '❤️ CASA EDUARDO', name: 'Casa da Família Eduardo, Mariana & Mônica', vacancy: null, x: 248, y: 324, w: 84, h: 72, doorX: 290, doorY: 402, style: 'family_house' },

  // === LESTE (Morro Panorâmico & Área Rural / Fazenda Vale) ===
  { id: 'freibruno', shortName: 'FREI BRUNO', name: 'Monumento Frei Bruno (37m)', vacancy: null, x: 1756, y: 190, w: 168, h: 210, doorX: 1736, doorY: 295, style: 'freibruno' },
  { id: 'fazenda', shortName: 'FAZENDA VALE', name: 'Fazenda & Área Rural', vacancy: 'VAGA: FAZENDEIRO', x: 1746, y: 1130, w: 272, h: 228, doorX: 1734, doorY: 1244, style: 'farm' }
];

// 124 Casinhas residenciais organizadas em quarteirões densos (comporta 100+ moradores!)
const HOUSES = [];
(function buildResidentialBlocks() {
  const roofPalettes = [
    ['#8f4837', '#75382a'],
    ['#6e5446', '#594236'],
    ['#5e6470', '#4b505c']
  ];

  const blocks = [
    // Bloco Principal do Dia 1 (entre Getúlio Vargas e Av. XV — cena icônica!)
    { x0: 612, y0: 492, cols: 5, rows: 3, dx: 58, dy: 74 },
    // Bloco Centro Norte (entre Getúlio e XV)
    { x0: 612, y0: 186, cols: 5, rows: 3, dx: 58, dy: 74 },
    // Bloco Centro Sul (entre Getúlio e XV)
    { x0: 612, y0: 812, cols: 5, rows: 3, dx: 58, dy: 74 },
    // Bloco Cidade Alta Sul (entre Getúlio e XV)
    { x0: 612, y0: 1130, cols: 5, rows: 3, dx: 58, dy: 74 },
    // Bloco Flor da Serra (entre Caetano e Getúlio)
    { x0: 252, y0: 186, cols: 4, rows: 3, dx: 64, dy: 74 },
    // Bloco Santa Tereza (entre Caetano e Getúlio)
    { x0: 252, y0: 492, cols: 4, rows: 3, dx: 64, dy: 74 },
    // Bloco Cruzeiro do Sul (entre Caetano e Getúlio)
    { x0: 252, y0: 812, cols: 4, rows: 3, dx: 64, dy: 74 },
    // Herval d'Oeste (margem direita do Rio do Peixe)
    { x0: 1756, y0: 492, cols: 4, rows: 3, dx: 62, dy: 74 },
    { x0: 1756, y0: 812, cols: 4, rows: 3, dx: 62, dy: 74 }
  ];

  let idx = 0;
  for (const b of blocks) {
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const hx = b.x0 + c * b.dx;
        const hy = b.y0 + r * b.dy;
        // Reserva espaço limpo para a Casa Própria da Família Eduardo (em frente ao HUST)
        if (hx >= 240 && hx <= 340 && hy >= 315 && hy <= 405) continue;
        const pal = roofPalettes[(idx + r) % roofPalettes.length];
        HOUSES.push({
          id: idx,
          x: hx,
          y: hy,
          w: 44,
          h: 44,
          roofMain: pal[0],
          roofStripe: pal[1]
        });
        idx++;
      }
    }
  }
})();

// Props de rua icônicos (caminhão de lixo verde, caçamba verde do Dia 1, barco no Rio do Peixe, moto entrega)
const STREET_PROPS = [
  { id: 'garbage_truck', type: 'garbage_truck', x: 1326, y: 550, vacancy: 'VAGA: GARI', jobKey: 'gari' },
  { id: 'dumpster_spawn', type: 'dumpster', x: 760, y: 654, vacancy: null },
  { id: 'boat_river', type: 'boat', x: 1536, y: 585, vacancy: 'VAGA: BARQUEIRO', jobKey: 'barqueiro' }
];

// Postes de luz quente ao longo de todas as avenidas
const STREET_LAMPS = [];
(function buildLamps() {
  const xs = [174, 236, 534, 598, 914, 984, 1314, 1378, 1674, 1734];
  for (let y = 70; y < WORLD_H; y += 160) {
    for (const x of xs) {
      STREET_LAMPS.push({ x, y });
    }
  }
})();

// Rotas de carros pixel art circulando nas ruas e pontes de Joaçaba à noite
const CAR_ROUTES = [
  { axis: 'v', x: 936, min: 40, max: 1510, dir: 1, speed: 1.35, color: '#dc2626' },
  { axis: 'v', x: 960, min: 40, max: 1510, dir: -1, speed: 1.5, color: '#3b82f6' },
  { axis: 'v', x: 554, min: 40, max: 1510, dir: 1, speed: 1.25, color: '#eab308' },
  { axis: 'v', x: 576, min: 40, max: 1510, dir: -1, speed: 1.4, color: '#e2e8f0' },
  { axis: 'v', x: 1334, min: 60, max: 1490, dir: 1, speed: 1.2, color: '#22c55e' },
  { axis: 'h', y: 434, min: 40, max: 1990, dir: 1, speed: 1.45, color: '#f97316' },
  { axis: 'h', y: 458, min: 40, max: 1990, dir: -1, speed: 1.3, color: '#a855f7' },
  { axis: 'h', y: 754, min: 40, max: 1990, dir: 1, speed: 1.55, color: '#38bdf8' },
  { axis: 'h', y: 778, min: 40, max: 1990, dir: -1, speed: 1.25, color: '#f43f5e' },
  { axis: 'h', y: 1074, min: 40, max: 1990, dir: 1, speed: 1.35, color: '#facc15' },
  { axis: 'h', y: 134, min: 40, max: 1990, dir: 1, speed: 1.6, color: '#94a3b8' }
];

// Presets de câmera rápida
const CAMERA_PRESETS = [
  { id: 'spawn', label: '🏠 Bairro (Dia 1)', x: 745, y: 605, zoom: 1.4 },
  { id: 'natal', label: '🎄 Árvore de Natal', x: 1226, y: 605, zoom: 1.45 },
  { id: 'aeroporto', label: '✈️ Aeroporto & Avião', x: 265, y: 90, zoom: 1.1 },
  { id: 'estaleiro', label: '🚤 Estaleiro Lanchas', x: 1435, y: 896, zoom: 1.3 },
  { id: 'novos', label: '🥋 Judô/Adega/Turismo', x: 960, y: 85, zoom: 0.9 },
  { id: 'overview', label: '🗺️ Toda Joaçaba', x: 1020, y: 780, zoom: 0.56 },
  { id: 'camara', label: '🏛️ Câmara & Parque', x: 1140, y: 605, zoom: 1.2 },
  { id: 'prefeitura', label: '🏛️ Prefeitura & Banco', x: 1140, y: 290, zoom: 1.25 },
  { id: 'hust', label: '🏥 HUST & Presídio', x: 120, y: 310, zoom: 1.25 },
  { id: 'rio', label: '🌊 Rio & Barqueiro', x: 1520, y: 580, zoom: 1.25 },
  { id: 'freibruno', label: '🗽 Frei Bruno', x: 1830, y: 295, zoom: 1.25 },
  { id: 'estadio', label: '⚽ Estádio Municipal', x: 120, y: 1240, zoom: 1.25 },
  { id: 'fazenda', label: '🚜 Fazenda Vale', x: 1880, y: 1244, zoom: 1.2 }
];

function getLandmark(id) {
  return LANDMARKS.find((l) => l.id === id);
}

window.JOACABA_MAP = {
  WORLD_W,
  WORLD_H,
  ROADS,
  RIVER,
  BRIDGES,
  LANDMARKS,
  HOUSES,
  STREET_PROPS,
  STREET_LAMPS,
  CAR_ROUTES,
  CAMERA_PRESETS,
  getLandmark
};
