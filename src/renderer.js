// Renderizador 16-bit Pixel Art Noturno fiel à estética do @caraguapixel (adaptado para Joaçaba - SC)
(function () {
  const M = window.JOACABA_MAP;

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function outlineRect(ctx, x, y, w, h, fill, stroke = '#0d0f14', lw = 2) {
    px(ctx, x, y, w, h, fill);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
  }

  // ===== CENA 1: MAPA NOTURNO DE JOAÇABA - SC =====
  function drawWorld(ctx, tick, state, followedId, showNames, filledJobs) {
    // Grama verde-oliva noturna
    px(ctx, 0, 0, M.WORLD_W, M.WORLD_H, '#243828');

    // Textura sutil de gramado em blocos
    for (let y = 16; y < M.WORLD_H; y += 32) {
      for (let x = 16; x < M.WORLD_W; x += 48) {
        px(ctx, x, y, 6, 4, '#2b4230');
      }
    }

    // Rio do Peixe (azul-marinho profundo noturno à direita)
    const rx = M.RIVER.x;
    const rw = M.RIVER.width;
    // Margem / barranco areia-pedra
    px(ctx, rx - 14, 0, 14, M.WORLD_H, '#7d735d');
    px(ctx, rx + rw, 0, 14, M.WORLD_H, '#7d735d');
    // Espuma/borda d'água
    px(ctx, rx, 0, rw, M.WORLD_H, '#11223d');
    px(ctx, rx + 2, 0, 4, M.WORLD_H, '#395b82');
    px(ctx, rx + rw - 6, 0, 4, M.WORLD_H, '#395b82');
    // Ondinhas pixeladas
    for (let i = 0; i < 28; i++) {
      const wy = ((tick * 0.4 + i * 44) % M.WORLD_H);
      const wx = rx + 18 + ((i * 29) % (rw - 40));
      px(ctx, wx, wy, 12, 2, '#2d4e78');
    }

    // Ruas ortogonais escuras + calçadas
    for (const r of M.ROADS) {
      px(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, '#4a4f5c'); // calçada
      px(ctx, r.x, r.y, r.w, r.h, '#2a2e38'); // asfalto
      // Linha central tracejada cinza
      ctx.fillStyle = '#535969';
      if (r.dir === 'h') {
        for (let x = r.x + 8; x < r.x + r.w - 10; x += 22) {
          ctx.fillRect(x, Math.round(r.y + r.h / 2 - 1), 10, 2);
        }
      } else {
        for (let y = r.y + 8; y < r.y + r.h - 10; y += 22) {
          ctx.fillRect(Math.round(r.x + r.w / 2 - 1), y, 2, 10);
        }
      }
    }

    // Pontes reais sobre o Rio do Peixe
    for (const b of M.BRIDGES) {
      outlineRect(ctx, b.x, b.y, b.w, b.h, '#373c47', '#0f1218', 2);
      for (let x = b.x + 6; x < b.x + b.w - 8; x += 16) {
        px(ctx, x, b.y + 2, 8, 3, '#94a3b8');
        px(ctx, x, b.y + b.h - 5, 8, 3, '#94a3b8');
      }
      drawPixelTag(ctx, b.x + b.w / 2, b.y - 6, b.name, '#11141c', '#facc15', '#facc15', false);
    }

    // Quarteirões de casinhas pixeladas (idênticas ao vídeo!)
    for (let i = 0; i < M.HOUSES.length; i++) {
      const h = M.HOUSES[i];
      const occupied = i < state.residents.length;
      drawHouse(ctx, h, occupied);
    }

    // Prédios públicos & marcos reais de Joaçaba
    const popCount = state.residents.filter((r) => !r.isStarter).length;
    for (const l of M.LANDMARKS) {
      drawLandmark(ctx, l, tick, popCount);
    }

    // Props de rua (caminhão de lixo verde, lixeira verde, barco navegando no rio)
    for (const p of M.STREET_PROPS) {
      drawStreetProp(ctx, p, tick, filledJobs);
    }

    // Carros animados com faróis acesos nas avenidas de Joaçaba
    if (state.cars && state.cars.length > 0) {
      drawCars(ctx, state.cars);
    }

    // Moradores ordenados por Y (piloto voa dentro do avião no estúdio; no multiplayer só #1 real ganha VIP)
    const firstId = (!state.isMultiplayer && state.residents.length > 0 && !state.residents[0].isStarter) ? state.residents[0].id : null;
    const isPilot = (r) => !state.isMultiplayer && (r.workplaceId === 'aeroporto' || /pilot|aviad/i.test(r.job || ''));
    const pilot = state.residents.find(isPilot);
    const sorted = [...state.residents].filter((r) => !isPilot(r)).sort((a, b) => a.y - b.y);
    for (const r of sorted) {
      drawCharacter(ctx, r, tick, showNames, r.id === followedId, r.id === firstId || !!r.isFirstFollower);
    }

    // Avião animado do Aeroporto Santa Terezinha com o PILOTO dentro da cabine!
    drawAnimatedPlane(ctx, tick, pilot);

    // Papai Noel passando com trenó e renas jogando presentes pelo céu de Joaçaba!
    drawSantaSleigh(ctx, tick);

    // Tags de VAGAS flutuando sobre os prédios ainda sem funcionário
    for (const l of M.LANDMARKS) {
      if (l.id === 'prefeitura') {
        if (popCount < 100) {
          drawPixelTag(ctx, l.x + l.w / 2, l.y - 10, `🔒 TRANCADA (${popCount}/100)`, '#1a0c0e', '#ef4444', '#fde047', true);
        } else {
          drawPixelTag(ctx, l.x + l.w / 2, l.y - 10, '🏛️ ELEIÇÃO LIBERADA!', '#0f291a', '#4ade80', '#4ade80', true);
        }
      } else if (l.vacancy && !filledJobs.has(l.id)) {
        drawPixelTag(ctx, l.x + l.w / 2, l.y - 10, l.vacancy, '#11141c', '#facc15', '#facc15', true);
      } else if (l.shortName) {
        drawPixelTag(ctx, l.x + l.w / 2, l.y - 8, l.shortName, '#11141c', '#e2e8f0', '#e2e8f0', false);
      }
    }

    // Postes de luz quente com halo âmbar suave (atmosfera noturna exata do vídeo!)
    for (const lamp of M.STREET_LAMPS) {
      px(ctx, lamp.x - 1, lamp.y - 8, 2, 10, '#1e222b');
      px(ctx, lamp.x - 2, lamp.y - 10, 4, 3, '#fde08d');
      const grad = ctx.createRadialGradient(lamp.x, lamp.y, 2, lamp.x, lamp.y, 38);
      grad.addColorStop(0, 'rgba(255, 205, 115, 0.28)');
      grad.addColorStop(0.55, 'rgba(255, 190, 95, 0.10)');
      grad.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 38, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHouse(ctx, h, occupied) {
    const { x, y, w, h: hh, roofMain, roofStripe } = h;
    // Sombra embaixo
    px(ctx, x + 2, y + hh, w - 2, 6, 'rgba(0,0,0,0.42)');
    // Parede bege/creme
    outlineRect(ctx, x, y + 18, w, hh - 18, '#b8ac95', '#12151c', 2);
    // Telhado com listras horizontais (igual à screenshot!)
    outlineRect(ctx, x - 2, y, w + 4, 22, roofMain, '#12151c', 2);
    for (let sy = y + 4; sy < y + 20; sy += 5) {
      px(ctx, x, sy, w, 2, roofStripe);
    }
    // 2 janelinhas quadradas (acendem em amarelo quente se tiver morador!)
    const winColor = occupied ? '#f7cf6a' : '#242933';
    px(ctx, x + 6, y + 25, 8, 8, winColor);
    px(ctx, x + w - 14, y + 25, 8, 8, winColor);
    // Porta marrom centralizada
    px(ctx, x + w / 2 - 4, y + hh - 13, 8, 13, '#573a29');
  }

  function drawLandmark(ctx, l, tick, popCount = 0) {
    const { x, y, w, h, style } = l;
    px(ctx, x + 3, y + h, w - 2, 7, 'rgba(0,0,0,0.45)');

    if (style === 'airport') {
      // Aeroporto Municipal Santa Terezinha (Joaçaba - SC) completo!
      outlineRect(ctx, x, y, w, h, '#28303b', '#0d0f14', 2);
      // Terminal + Hangar à esquerda
      outlineRect(ctx, x + 8, y + 8, 64, 34, '#c4b89f', '#0d0f14', 2);
      outlineRect(ctx, x + 6, y + 4, 68, 12, '#3b647d', '#0d0f14', 2);
      px(ctx, x + 16, y + 22, 12, 10, '#f5cc66');
      px(ctx, x + 36, y + 22, 12, 10, '#f5cc66');
      // Torre de Controle com radar piscando
      outlineRect(ctx, x + 80, y + 6, 26, 36, '#cbd5e1', '#0d0f14', 2);
      outlineRect(ctx, x + 76, y + 2, 34, 14, '#38bdf8', '#0d0f14', 2);
      px(ctx, x + 92, y - 4, 3, 6, tick % 24 < 12 ? '#ef4444' : '#facc15');
      // Pista asfaltada longa com cabeceiras 09 / 27
      const rx = x + 16;
      const ry = y + 48;
      const rw = w - 32;
      const rh = 34;
      outlineRect(ctx, rx, ry, rw, rh, '#1b1f27', '#0d0f14', 2);
      // Faixas de cabeceira
      for (let i = 0; i < 4; i++) {
        px(ctx, rx + 8, ry + 5 + i * 7, 14, 3, '#e2e8f0');
        px(ctx, rx + rw - 22, ry + 5 + i * 7, 14, 3, '#e2e8f0');
      }
      // Linha central tracejada da pista
      for (let ax = rx + 32; ax < rx + rw - 36; ax += 24) {
        px(ctx, ax, ry + rh / 2 - 1, 14, 3, '#f8fafc');
      }
      // Luzes de balizamento noturno da pista (piscam em sequência!)
      for (let lx = rx + 10; lx < rx + rw - 10; lx += 28) {
        const bright = ((Math.floor(tick / 6) + Math.floor(lx / 28)) % 4) === 0;
        const col = bright ? '#fde047' : '#38bdf8';
        px(ctx, lx, ry - 3, 4, 3, col);
        px(ctx, lx, ry + rh, 4, 3, col);
      }
      return;
    }

    if (style === 'shipyard') {
      // Estaleiro de Lanchas Arthur Lins (na beira do Rio do Peixe!)
      outlineRect(ctx, x, y, w, h, '#283645', '#0d0f14', 2);
      outlineRect(ctx, x + 6, y + 10, w - 12, 64, '#cbd5e1', '#0d0f14', 2);
      outlineRect(ctx, x + 4, y + 4, w - 8, 18, '#0369a1', '#0d0f14', 2);
      px(ctx, x + 16, y + 30, 48, 36, '#1e293b');
      // Doca de madeira entrando no Rio do Peixe + Lancha esportiva!
      outlineRect(ctx, x + 14, y + 86, w + 26, 26, '#8a5a32', '#0d0f14', 2);
      const bob = Math.sin(tick * 0.08) * 2;
      outlineRect(ctx, x + w + 2, y + 124 + bob, 44, 22, '#f8fafc', '#0d0f14', 2);
      px(ctx, x + w + 8, y + 128 + bob, 32, 6, '#0284c7');
      px(ctx, x + w + 18, y + 135 + bob, 14, 8, '#38bdf8');
      return;
    }

    if (style === 'psychology') {
      // Clínica de Saúde Mental Dra. Márcia
      outlineRect(ctx, x, y + 18, w, h - 18, '#d9f2ee', '#0d0f14', 2);
      outlineRect(ctx, x - 2, y, w + 4, 22, '#0d9488', '#0d0f14', 2);
      px(ctx, x + w / 2 - 8, y + 32, 6, 6, '#14b8a6');
      px(ctx, x + w / 2 + 2, y + 32, 6, 6, '#14b8a6');
      px(ctx, x + w / 2 - 6, y + 37, 12, 6, '#14b8a6');
      px(ctx, x + w / 2 - 3, y + 43, 6, 4, '#14b8a6');
      px(ctx, x + w / 2 - 7, y + h - 16, 14, 16, '#334155');
      return;
    }

    if (style === 'tourism') {
      // Agência Souto Lins Viagens & Turismo
      outlineRect(ctx, x, y + 18, w, h - 18, '#e0f2fe', '#0d0f14', 2);
      outlineRect(ctx, x - 2, y, w + 4, 22, '#0284c7', '#0d0f14', 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.arc(x + w / 2, y + 40, 11, 0, Math.PI * 2); ctx.fill();
      px(ctx, x + w / 2 - 6, y + 36, 7, 5, '#22c55e');
      px(ctx, x + w / 2 + 1, y + 41, 6, 5, '#22c55e');
      px(ctx, x + w / 2 - 7, y + h - 16, 14, 16, '#1e3a8a');
      return;
    }

    if (style === 'drinks') {
      // Adega & Bebidas Misael
      outlineRect(ctx, x, y + 18, w, h - 18, '#d6c3a5', '#0d0f14', 2);
      outlineRect(ctx, x - 2, y, w + 4, 22, '#7c2d12', '#0d0f14', 2);
      outlineRect(ctx, x + 16, y + 32, 20, 24, '#92400e', '#0d0f14', 2);
      px(ctx, x + 16, y + 38, 20, 3, '#cbd5e1');
      px(ctx, x + 16, y + 48, 20, 3, '#cbd5e1');
      outlineRect(ctx, x + w - 34, y + 34, 14, 18, '#facc15', '#0d0f14', 2);
      px(ctx, x + w - 34, y + 32, 14, 5, '#ffffff');
      px(ctx, x + w / 2 - 7, y + h - 16, 14, 16, '#451a03');
      return;
    }

    if (style === 'judo') {
      // Dojô de Judô Maria Weber (com tatame azul/amarelo visível!)
      outlineRect(ctx, x, y + 18, w, h - 18, '#f1f5f9', '#0d0f14', 2);
      outlineRect(ctx, x - 2, y, w + 4, 22, '#1e293b', '#0d0f14', 2);
      outlineRect(ctx, x + 14, y + 28, w - 28, 36, '#eab308', '#0d0f14', 2);
      px(ctx, x + 22, y + 34, w - 44, 24, '#2563eb');
      px(ctx, x + w / 2 - 14, y + 44, 28, 4, '#0f172a');
      px(ctx, x + w / 2 - 7, y + h - 16, 14, 16, '#334155');
      return;
    }

    if (style === 'family_house') {
      // Casa Própria da Família Eduardo, Mariana & Bebê Mônica (em frente ao HUST!)
      // Jardim com cerquinha branca + florzinhas
      outlineRect(ctx, x, y, w, h, '#2c5433', '#e2e8f0', 2);
      px(ctx, x + 8, y + h - 10, 4, 4, '#f472b6');
      px(ctx, x + w - 12, y + h - 10, 4, 4, '#facc15');
      // Casa aconchegante com telhado vinho/terracota e chaminé
      outlineRect(ctx, x + 12, y + 26, w - 24, h - 34, '#fef3c7', '#0d0f14', 2);
      outlineRect(ctx, x + 8, y + 8, w - 16, 22, '#9f1239', '#0d0f14', 2);
      for (let sy = y + 13; sy < y + 28; sy += 5) px(ctx, x + 10, sy, w - 20, 2, '#881337');
      // Chaminé + fumacinha subindo
      outlineRect(ctx, x + w - 24, y + 2, 10, 12, '#78350f', '#0d0f14', 1.5);
      const sm = (tick * 0.3) % 14;
      px(ctx, x + w - 21, y - 4 - sm, 4, 4, 'rgba(226, 232, 240, 0.7)');
      // Janelas acesas bem quentinhas + coraçãozinho na porta!
      px(ctx, x + 18, y + 34, 12, 10, '#fde047');
      px(ctx, x + w - 30, y + 34, 12, 10, '#fde047');
      px(ctx, x + w / 2 - 6, y + 40, 12, 22, '#78350f');
      px(ctx, x + w / 2 - 2, y + 46, 4, 4, '#f43f5e');
      return;
    }

    if (style === 'christmas_tree') {
      // ÁRVORE DE NATAL GIGANTE DO CENTRO COM PISCA-PISCA, PRESENTES E NEVE CAINDO!
      const cx = x + w / 2;
      const baseY = y + h - 12;

      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 46, 18, 0, 0, Math.PI * 2); ctx.fill();
      outlineRect(ctx, cx - 8, baseY - 12, 16, 16, '#6b3e26', '#0d0f14', 2);

      const tiers = [
        { w: 72, y: baseY - 26, h: 18 },
        { w: 60, y: baseY - 42, h: 18 },
        { w: 48, y: baseY - 58, h: 18 },
        { w: 34, y: baseY - 72, h: 16 },
        { w: 20, y: baseY - 84, h: 14 }
      ];
      tiers.forEach((t, i) => {
        outlineRect(ctx, cx - t.w / 2, t.y, t.w, t.h, i % 2 === 0 ? '#15803d' : '#166534', '#0d0f14', 2);
        px(ctx, cx - t.w / 2 + 2, t.y + 2, t.w - 4, 3, '#e2e8f0');
      });

      // Estrela dourada pulsando no topo
      const starGlow = 20 + Math.sin(tick * 0.15) * 6;
      const sg = ctx.createRadialGradient(cx, baseY - 92, 2, cx, baseY - 92, starGlow);
      sg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      sg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(cx, baseY - 92, starGlow, 0, Math.PI * 2); ctx.fill();
      outlineRect(ctx, cx - 7, baseY - 99, 14, 14, '#facc15', '#0d0f14', 2);
      px(ctx, cx - 3, baseY - 95, 6, 6, '#fef9c3');

      // Pisca-pisca colorido animado
      const bulbColors = ['#ef4444', '#facc15', '#38bdf8', '#4ade80', '#f472b6', '#ffffff'];
      const bulbs = [
        [-24, -18], [-8, -16], [10, -18], [24, -15],
        [-20, -34], [-4, -32], [14, -35],
        [-14, -50], [2, -48], [14, -51],
        [-8, -64], [8, -63], [0, -76]
      ];
      bulbs.forEach(([bx, by], idx) => {
        const on = (Math.floor(tick / 10) + idx) % 3 !== 0;
        const col = bulbColors[(idx + Math.floor(tick / 20)) % bulbColors.length];
        px(ctx, cx + bx - 2, baseY + by - 2, 5, 5, on ? col : '#1e293b');
      });

      // Presentes coloridos em volta da árvore
      const gifts = [
        { gx: cx - 36, gy: baseY - 4, bg: '#ef4444', rib: '#facc15' },
        { gx: cx - 22, gy: baseY + 2, bg: '#3b82f6', rib: '#ffffff' },
        { gx: cx + 14, gy: baseY + 1, bg: '#22c55e', rib: '#ef4444' },
        { gx: cx + 28, gy: baseY - 5, bg: '#a855f7', rib: '#fde047' },
        { gx: cx - 4, gy: baseY + 5, bg: '#f59e0b', rib: '#dc2626' }
      ];
      for (const gf of gifts) {
        outlineRect(ctx, gf.gx, gf.gy, 13, 11, gf.bg, '#0d0f14', 1.5);
        px(ctx, gf.gx + 5, gf.gy, 3, 11, gf.rib);
        px(ctx, gf.gx, gf.gy + 4, 13, 3, gf.rib);
      }

      // Neve caindo em cima da árvore e do Centro!
      for (let i = 0; i < 32; i++) {
        const sx = cx - 64 + ((i * 23 + Math.sin(tick * 0.04 + i) * 14) % 128);
        const sy = y - 34 + ((tick * 0.85 + i * 19) % 150);
        px(ctx, sx, sy, 3, 3, 'rgba(255, 255, 255, 0.9)');
      }
      return;
    }

    if (style === 'farm') {
      // Área de Fazenda Vale (celeiro vermelho, plantação, pasto cercado, vaquinhas e trator!)
      outlineRect(ctx, x, y, w, h, '#284a2b', '#0d0f14', 2);
      // Cerca de madeira ao redor da fazenda
      for (let fx = x + 6; fx < x + w - 6; fx += 18) {
        px(ctx, fx, y + 4, 4, 8, '#8a5a32');
        px(ctx, fx, y + h - 12, 4, 8, '#8a5a32');
      }
      px(ctx, x + 6, y + 7, w - 12, 2, '#a36f41');
      px(ctx, x + 6, y + h - 9, w - 12, 2, '#a36f41');

      // Celeiro vermelho 16-bit (canto superior esquerdo)
      outlineRect(ctx, x + 16, y + 26, 78, 56, '#9e2b25', '#0d0f14', 2);
      outlineRect(ctx, x + 12, y + 14, 86, 18, '#6e1d19', '#0d0f14', 2);
      // Porta celeiro com X branco
      outlineRect(ctx, x + 42, y + 50, 26, 32, '#731e1a', '#f8fafc', 2);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 42, y + 50); ctx.lineTo(x + 68, y + 82);
      ctx.moveTo(x + 68, y + 50); ctx.lineTo(x + 42, y + 82);
      ctx.stroke();

      // Plantação em fileiras (metade direita)
      outlineRect(ctx, x + 112, y + 20, 144, 84, '#4d3726', '#0d0f14', 2);
      for (let row = 0; row < 5; row++) {
        const py = y + 28 + row * 15;
        for (let cx = x + 120; cx < x + 246; cx += 16) {
          px(ctx, cx, py, 10, 7, row % 2 === 0 ? '#4ade80' : '#eab308');
          px(ctx, cx + 2, py + 2, 6, 3, row % 2 === 0 ? '#22c55e' : '#ca8a04');
        }
      }

      // Pasto cercado embaixo com 3 vaquinhas pixel art andando!
      outlineRect(ctx, x + 16, y + 114, 152, 92, '#336136', '#8a5a32', 2);
      const cows = [
        { bx: x + 46 + Math.sin(tick * 0.025) * 16, by: y + 146 },
        { bx: x + 106 + Math.cos(tick * 0.02) * 18, by: y + 168 },
        { bx: x + 76 + Math.sin(tick * 0.03 + 2) * 14, by: y + 186 }
      ];
      for (const cow of cows) {
        outlineRect(ctx, cow.bx, cow.by, 18, 11, '#f8fafc', '#0d0f14', 1.5);
        px(ctx, cow.bx + 4, cow.by + 2, 5, 5, '#1e293b');
        px(ctx, cow.bx + 12, cow.by + 4, 4, 4, '#1e293b');
        px(ctx, cow.bx - 4, cow.by + 2, 5, 6, '#f8fafc');
      }

      // Tratorzinho verde/amarelo estacionado
      const tx = x + 190;
      const ty = y + 148;
      outlineRect(ctx, tx, ty, 38, 22, '#16a34a', '#0d0f14', 2);
      outlineRect(ctx, tx + 6, ty - 10, 18, 12, '#38bdf8', '#0d0f14', 2);
      outlineRect(ctx, tx + 2, ty + 14, 14, 14, '#1e293b', '#0d0f14', 2);
      px(ctx, tx + 6, ty + 18, 6, 6, '#facc15');
      outlineRect(ctx, tx + 28, ty + 16, 10, 10, '#1e293b', '#0d0f14', 2);
      return;
    }

    if (style === 'stadium') {
      // Estádio Municipal Oscar Rodrigues da Nova (Joaçaba - SC) completo com arquibancadas, gols e refletores!
      outlineRect(ctx, x, y, w, h, '#3a4250', '#0d0f14', 2);
      // Arquibancadas laterais (esquerda e direita)
      px(ctx, x + 4, y + 18, 12, h - 36, '#64748b');
      px(ctx, x + w - 16, y + 18, 12, h - 36, '#64748b');
      for (let sy = y + 24; sy < y + h - 24; sy += 10) {
        px(ctx, x + 6, sy, 8, 3, '#cbd5e1');
        px(ctx, x + w - 14, sy, 8, 3, '#cbd5e1');
      }
      // Gramado listrado
      const fx = x + 18;
      const fy = y + 18;
      const fw = w - 36;
      const fh = h - 36;
      outlineRect(ctx, fx, fy, fw, fh, '#26733f', '#f8fafc', 2);
      for (let gy = fy + 2; gy < fy + fh - 2; gy += 24) {
        px(ctx, fx + 2, gy, fw - 4, 12, '#2f854b');
      }
      // Linhas do campo, áreas e gols
      px(ctx, fx, fy + fh / 2 - 1, fw, 2, '#f8fafc');
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(fx + fw / 2, fy + fh / 2, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeRect(fx + fw / 2 - 22, fy, 44, 24);
      ctx.strokeRect(fx + fw / 2 - 22, fy + fh - 24, 44, 24);
      // Gols (traves brancas)
      px(ctx, fx + fw / 2 - 12, fy - 4, 24, 5, '#ffffff');
      px(ctx, fx + fw / 2 - 12, fy + fh - 1, 24, 5, '#ffffff');
      // Bolinha de futebol animada no centro
      const bx = fx + fw / 2 + Math.sin(tick * 0.09) * 14;
      const by = fy + fh / 2 + Math.cos(tick * 0.07) * 18;
      outlineRect(ctx, bx - 3, by - 3, 6, 6, '#ffffff', '#0d0f14', 1.5);
      // 4 Refletores noturnos iluminando o estádio!
      [[x + 6, y + 8], [x + w - 10, y + 8], [x + 6, y + h - 12], [x + w - 10, y + h - 12]].forEach(([rx, ry]) => {
        px(ctx, rx, ry, 5, 5, '#fef08a');
        const g = ctx.createRadialGradient(rx + 2, ry + 2, 2, rx + 2, ry + 2, 34);
        g.addColorStop(0, 'rgba(255, 245, 180, 0.35)');
        g.addColorStop(1, 'rgba(255, 245, 180, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(rx + 2, ry + 2, 34, 0, Math.PI * 2); ctx.fill();
      });
      return;
    }

    if (style === 'bank') {
      // Banco Central / Agência XV com teto dourado e colunas
      outlineRect(ctx, x, y + 22, w, h - 22, '#cfc9ba', '#0d0f14', 2);
      outlineRect(ctx, x - 2, y, w + 4, 24, '#a17b24', '#0d0f14', 2);
      for (let cx = x + 14; cx < x + w - 14; cx += 22) {
        px(ctx, cx, y + 28, 8, h - 38, '#e8e2d5');
      }
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 11px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('$', x + w / 2, y + 18);
      return;
    }

    if (style === 'court') {
      // Quadra esportiva azul ao norte da Câmara (igual ao vídeo!)
      outlineRect(ctx, x, y, w, h, '#28649e', '#10141c', 2);
      ctx.strokeStyle = '#d6e6f5';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
      px(ctx, x + w / 2 - 1, y + 8, 2, h - 16, '#d6e6f5');
      px(ctx, x + 8, y + h / 2 - 1, w - 16, 2, '#d6e6f5');
      return;
    }

    if (style === 'park') {
      // Praça/Parque Central com caminhos em cruz + fonte circular azul + bancos vermelhos
      outlineRect(ctx, x, y, w, h, '#2c4a32', '#10141c', 2);
      // Caminhos bege em cruz
      px(ctx, x + w / 2 - 10, y + 6, 20, h - 12, '#8b7e66');
      px(ctx, x + 6, y + h / 2 - 10, w - 12, 20, '#8b7e66');
      // Fonte circular azul no centro
      const cx = x + w / 2;
      const cy = y + h / 2;
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c82c9';
      ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#93d5ff';
      ctx.beginPath(); ctx.arc(cx, cy, 5 + Math.sin(tick * 0.15) * 1.5, 0, Math.PI * 2); ctx.fill();
      // Bancos vermelhos e arbustos
      px(ctx, x + 14, y + 22, 16, 6, '#b84339');
      px(ctx, x + w - 30, y + h - 28, 16, 6, '#b84339');
      drawBush(ctx, x + 16, y + h - 34);
      drawBush(ctx, x + w - 34, y + 20);
      return;
    }

    if (style === 'parking') {
      // Estacionamento com linhas brancas
      outlineRect(ctx, x, y, w, h, '#353a45', '#10141c', 2);
      for (let pxX = x + 16; pxX < x + w - 12; pxX += 20) {
        px(ctx, pxX, y + 8, 2, 26, '#cbd5e1');
        px(ctx, pxX, y + h - 34, 2, 26, '#cbd5e1');
      }
      return;
    }

    if (style === 'prison') {
      // Presídio Regional de Joaçaba com grades e guaritas
      outlineRect(ctx, x, y, w, h, '#47505e', '#0d0f14', 2);
      px(ctx, x + 8, y + 24, w - 16, h - 32, '#2d333d');
      for (let gx = x + 12; gx < x + w - 12; gx += 8) {
        px(ctx, gx, y + 24, 2, h - 32, '#94a3b8');
      }
      // Guaritas
      outlineRect(ctx, x - 2, y - 2, 14, 14, '#1e242e');
      outlineRect(ctx, x + w - 12, y - 2, 14, 14, '#1e242e');
      return;
    }

    if (style === 'hospital') {
      // HUST com cruz vermelha iluminada
      outlineRect(ctx, x, y + 18, w, h - 18, '#c9c4b8', '#0d0f14', 2);
      outlineRect(ctx, x - 2, y, w + 4, 24, '#9c3535', '#0d0f14', 2);
      px(ctx, x + w / 2 - 12, y + 32, 24, 24, '#f8fafc');
      px(ctx, x + w / 2 - 3, y + 36, 6, 16, '#dc2626');
      px(ctx, x + w / 2 - 8, y + 41, 16, 6, '#dc2626');
      px(ctx, x + w / 2 - 8, y + h - 16, 16, 16, '#334155');
      return;
    }

    if (style === 'prefeitura' || style === 'camara') {
      // Prédio cívico com colunas, escadaria e bandeiras verde/amarela
      outlineRect(ctx, x, y + 24, w, h - 24, '#c4b89f', '#0d0f14', 2);
      outlineRect(ctx, x - 2, y, w + 4, 28, style === 'camara' ? '#8f4837' : '#7a5a3a', '#0d0f14', 2);
      for (let sy = y + 5; sy < y + 24; sy += 6) {
        px(ctx, x, sy, w, 2, 'rgba(0,0,0,0.2)');
      }
      // Colunas verticais
      for (let cx = x + 12; cx < x + w - 12; cx += 18) {
        px(ctx, cx, y + 30, 8, h - 42, '#dcd2be');
      }
      // Escada e porta
      px(ctx, x + w / 2 - 14, y + h - 14, 28, 14, '#64748b');
      px(ctx, x + w / 2 - 6, y + h - 18, 12, 14, '#3e2a1f');
      // Bandeiras verde/amarela na frente
      px(ctx, x + 12, y + h - 22, 2, 22, '#e2e8f0');
      px(ctx, x + 14, y + h - 22, 9, 6, '#16a34a');
      px(ctx, x + 16, y + h - 20, 5, 2, '#facc15');

      // Prefeitura TRANCADA com correntes + CADEADO gigante até 100 moradores!
      if (style === 'prefeitura' && popCount < 100) {
        // Sombreado escuro de interditado
        ctx.fillStyle = 'rgba(10, 12, 18, 0.48)';
        ctx.fillRect(x, y, w, h);

        // Faixas cruzadas amarela/preta (interdição)
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 32);
        ctx.lineTo(x + w - 8, y + h - 8);
        ctx.moveTo(x + w - 8, y + 32);
        ctx.lineTo(x + 8, y + h - 8);
        ctx.stroke();
        ctx.restore();

        // Cadeado Pixel Art centralizado (pulsa levemente)
        const cx = x + w / 2;
        const cy = y + h / 2 + 8;
        const bob = Math.sin(tick * 0.12) * 1.5;
        // Argola metálica do cadeado
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy - 12 + bob, 9, Math.PI, 0);
        ctx.stroke();
        // Corpo do cadeado
        outlineRect(ctx, cx - 14, cy - 10 + bob, 28, 22, '#eab308', '#0d0f14', 2);
        px(ctx, cx - 11, cy - 7 + bob, 22, 4, '#fde047');
        // Fechadura
        px(ctx, cx - 2, cy - 2 + bob, 4, 4, '#0f172a');
        px(ctx, cx - 1, cy + 1 + bob, 2, 5, '#0f172a');
      }
      return;
    }

    if (style === 'cathedral') {
      outlineRect(ctx, x + 14, y + 22, w - 28, h - 22, '#cfc7b8', '#0d0f14', 2);
      outlineRect(ctx, x + 8, y + 4, 20, h - 8, '#ddd5c7', '#0d0f14', 2);
      outlineRect(ctx, x + w - 28, y + 4, 20, h - 8, '#ddd5c7', '#0d0f14', 2);
      px(ctx, x + 16, y - 6, 3, 10, '#facc15');
      px(ctx, x + w - 19, y - 6, 3, 10, '#facc15');
      px(ctx, x + w / 2 - 7, y + 34, 14, 14, '#f7cf6a');
      return;
    }

    if (style === 'freibruno') {
      outlineRect(ctx, x, y, w, h, '#28452e', '#0d0f14', 2);
      outlineRect(ctx, x + 28, y + 96, 60, 40, '#c7c1b4', '#0d0f14', 2);
      // Estátua de Frei Bruno
      const cx = x + 58;
      outlineRect(ctx, cx - 10, y + 44, 20, 52, '#824722', '#0d0f14', 2);
      px(ctx, cx - 22, y + 54, 12, 6, '#824722');
      px(ctx, cx + 10, y + 54, 12, 6, '#824722');
      outlineRect(ctx, cx - 6, y + 32, 12, 12, '#e6c391', '#0d0f14', 2);
      // Halo de iluminação noturna no monumento
      const g = ctx.createRadialGradient(cx, y + 60, 6, cx, y + 60, 52);
      g.addColorStop(0, 'rgba(255, 224, 130, 0.32)');
      g.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, y + 60, 52, 0, Math.PI * 2); ctx.fill();
      return;
    }

    // Prédios comerciais / delegacia / bombeiros / Unoesc
    const roofCol = l.roof || (style === 'police' ? '#2c4c8a' : style === 'fire' ? '#a62c2c' : '#5e6470');
    outlineRect(ctx, x, y + 20, w, h - 20, '#bab09b', '#0d0f14', 2);
    outlineRect(ctx, x - 2, y, w + 4, 24, roofCol, '#0d0f14', 2);
    for (let wx = x + 12; wx < x + w - 16; wx += 22) {
      px(ctx, wx, y + 30, 10, 10, '#f5cc66');
    }
    px(ctx, x + w / 2 - 7, y + h - 16, 14, 16, '#4a3224');
  }

  function drawStreetProp(ctx, p, tick, filledJobs) {
    if (p.type === 'garbage_truck') {
      // Caminhão de lixo verde-esmeralda (idêntico ao vídeo!)
      outlineRect(ctx, p.x, p.y, 40, 22, '#22a858', '#0d0f14', 2);
      outlineRect(ctx, p.x + 28, p.y + 3, 12, 16, '#e2e8f0', '#0d0f14', 2);
      px(ctx, p.x + 34, p.y + 5, 4, 12, '#38bdf8');
      if (p.vacancy && !filledJobs.has('gari')) {
        drawPixelTag(ctx, p.x + 20, p.y - 10, p.vacancy, '#11141c', '#facc15', '#facc15', true);
      }
    } else if (p.type === 'dumpster') {
      // Caçamba verde na calçada (exatamente ao lado do boneco VOCÊ na screenshot!)
      px(ctx, p.x + 2, p.y + 24, 24, 5, 'rgba(0,0,0,0.45)');
      outlineRect(ctx, p.x, p.y, 26, 24, '#249452', '#0d0f14', 2);
      px(ctx, p.x + 3, p.y + 3, 20, 4, '#1b733f');
    } else if (p.type === 'boat') {
      // Barco navegando suavemente no Rio do Peixe (com espaço pro barqueiro dentro!)
      const bx = p.x + Math.sin(tick * 0.02) * 6;
      const by = p.y + Math.sin(tick * 0.014) * 58;
      // Rastro na água
      px(ctx, bx + 8, by + 26, 16, 4, 'rgba(147, 213, 255, 0.35)');
      // Casco de madeira/branco do barco
      outlineRect(ctx, bx, by, 34, 24, '#e2e8f0', '#0d0f14', 2);
      px(ctx, bx + 4, by + 4, 26, 16, '#8f4837');
      px(ctx, bx + 7, by + 7, 20, 10, '#593325');
      if (p.vacancy && !filledJobs.has('barqueiro')) {
        drawPixelTag(ctx, bx + 17, by - 10, p.vacancy, '#11141c', '#facc15', '#facc15', true);
      }
    }
  }

  function drawCars(ctx, cars) {
    for (const c of cars) {
      const horiz = c.axis === 'h';
      const w = horiz ? 26 : 14;
      const h = horiz ? 14 : 26;
      const left = Math.round(c.x - w / 2);
      const top = Math.round(c.y - h / 2);

      // Faróis iluminando a rua noturna na frente do carro!
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      if (horiz) {
        const fx = c.dir > 0 ? left + w : left - 26;
        ctx.fillRect(fx, top + 1, 26, h - 2);
      } else {
        const fy = c.dir > 0 ? top + h : top - 26;
        ctx.fillRect(left + 1, fy, w - 2, 26);
      }

      // Corpo do carro pixel art
      outlineRect(ctx, left, top, w, h, c.color, '#0d0f14', 2);
      // Para-brisa
      px(ctx, left + 3, top + 3, w - 6, h - 6, '#1e293b');
      px(ctx, left + 4, top + 4, w - 8, h - 8, '#7dd3fc');
    }
  }

  // Avião Pixel Art Animado com o PILOTO dentro da cabine (decola, sobrevoa Joaçaba e pousa!)
  function drawAnimatedPlane(ctx, tick, pilot) {
    const cycle = 720; // ~12 segundos por ciclo completo de decolagem + sobrevoo
    const t = (tick % cycle) / cycle;

    let pxPos, pyPos, angle = 0, altitude = 0;

    if (t < 0.24) {
      // Taxia e acelera na pista (esquerda -> direita)
      const p = t / 0.24;
      pxPos = 58 + p * p * 430;
      pyPos = 79;
      angle = 0;
      altitude = p > 0.65 ? (p - 0.65) * 70 : 0;
    } else if (t < 0.72) {
      // Sobrevoa Joaçaba inteira (passa pelo Centro, Rio do Peixe e Frei Bruno)
      const p = (t - 0.24) / 0.48;
      pxPos = 488 + p * 1580;
      pyPos = 79 + Math.sin(p * Math.PI) * 520;
      angle = Math.atan2(Math.cos(p * Math.PI) * 520 * Math.PI, 1580);
      altitude = 24 + Math.sin(p * Math.PI) * 18;
    } else {
      // Retorno por cima voltando pra cabeceira da pista
      const p = (t - 0.72) / 0.28;
      pxPos = 2068 - p * 2010;
      pyPos = 79 - Math.sin(p * Math.PI) * 38;
      angle = Math.PI;
      altitude = (1 - p) * 24;
    }

    const scale = 1 + altitude * 0.012;

    // Sombra do avião no solo
    ctx.save();
    ctx.translate(pxPos - altitude * 0.5, pyPos + altitude * 1.15);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-16, -4, 32, 8);
    ctx.fillRect(-4, -18, 8, 36);
    ctx.restore();

    // Corpo do Avião 16-bit
    ctx.save();
    ctx.translate(pxPos, pyPos);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Asas principais
    outlineRect(ctx, -6, -22, 12, 44, '#e2e8f0', '#0d0f14', 2);
    px(ctx, -2, -20, 4, 40, '#38bdf8');
    // Cauda (estabilizador)
    outlineRect(ctx, -22, -10, 7, 20, '#dc2626', '#0d0f14', 2);
    // Fuselagem
    outlineRect(ctx, -22, -5, 42, 10, '#f8fafc', '#0d0f14', 2);
    // Cabine com o rosto do piloto visível dentro!
    px(ctx, 6, -4, 10, 8, '#0284c7');
    if (pilot) {
      px(ctx, 8, -3, 6, 6, pilot.skin || '#f2c594');
      px(ctx, 8, -3, 2, 6, pilot.hair || '#3b2417');
    }
    // Luzes de navegação nas pontas das asas (vermelha / verde piscando)
    if (tick % 18 < 9) {
      px(ctx, -2, -23, 4, 3, '#ef4444');
      px(ctx, -2, 20, 4, 3, '#22c55e');
    }
    ctx.restore();

    // Crachá duplo do Piloto voando junto com o avião (ex: ★ RAFA ASTRO / PILOTO DE AVIÃO)
    if (pilot) {
      const nameLabel = (pilot.isCouncil ? '★ ' : '') + pilot.name.toUpperCase();
      const jobLabel = (pilot.job || 'PILOTO DE AVIÃO').toUpperCase();
      drawCharacterBadge(ctx, pxPos, pyPos - 26, nameLabel, jobLabel, {
        border: '#38bdf8',
        nameColor: '#fde047',
        jobColor: '#bae6fd',
        bg: '#0f172a'
      }, tick);
    } else {
      drawPixelTag(ctx, pxPos, pyPos - 26, '✈️ VAGA: PILOTO', '#11141c', '#facc15', '#facc15', true);
    }
  }

  // Papai Noel + Trenó + 3 Renas (com Rudolph de nariz vermelho!) sobrevoando Joaçaba e jogando presentes!
  function drawSantaSleigh(ctx, tick) {
    const cycle = 1320;
    const phase = tick % cycle;
    if (phase > 680) return;

    const p = phase / 680;
    const sx = -120 + p * (M.WORLD_W + 260);
    const sy = 240 + Math.sin(p * Math.PI * 3) * 110;

    // Presentes caindo do trenó
    for (let i = 0; i < 3; i++) {
      const dropPhase = (tick + i * 35) % 95;
      const gx = sx - 18 - dropPhase * 0.6;
      const gy = sy + 14 + dropPhase * 2.1;
      const colors = ['#ef4444', '#22c55e', '#3b82f6'];
      outlineRect(ctx, gx, gy, 11, 10, colors[i], '#0d0f14', 1.5);
      px(ctx, gx + 4, gy, 3, 10, '#facc15');
      px(ctx, gx, gy + 4, 11, 2, '#facc15');
    }

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx + 18, sy + 4);
    ctx.lineTo(sx + 92, sy + 2);
    ctx.stroke();

    // 3 Renas na frente (Rudolph com nariz vermelho!)
    for (let r = 0; r < 3; r++) {
      const rx = sx + 34 + r * 26;
      const ry = sy - 2 + Math.sin(tick * 0.25 + r) * 3;
      outlineRect(ctx, rx, ry, 16, 10, '#92400e', '#0d0f14', 1.5);
      px(ctx, rx + 12, ry - 5, 6, 6, '#b45309');
      px(ctx, rx + 13, ry - 9, 2, 4, '#fde68a');
      if (r === 2) px(ctx, rx + 18, ry - 3, 3, 3, '#ef4444');
    }

    // Trenó vermelho + Papai Noel
    outlineRect(ctx, sx - 20, sy - 6, 38, 16, '#dc2626', '#0d0f14', 2);
    px(ctx, sx - 22, sy + 10, 42, 3, '#facc15');
    outlineRect(ctx, sx - 17, sy - 16, 14, 12, '#a16207', '#0d0f14', 1.5);
    outlineRect(ctx, sx, sy - 18, 12, 12, '#f2c594', '#0d0f14', 1.5);
    px(ctx, sx + 1, sy - 12, 10, 5, '#ffffff');
    px(ctx, sx, sy - 22, 12, 5, '#dc2626');
    px(ctx, sx - 2, sy - 22, 4, 4, '#ffffff');

    drawPixelTag(ctx, sx + 14, sy - 28, '🎅 HO HO HO! FELIZ NATAL!', '#7f1d1d', '#facc15', '#fef08a', true);
  }

  function drawBush(ctx, x, y) {
    outlineRect(ctx, x, y, 18, 14, '#1f3d26', '#0d0f14', 2);
    px(ctx, x + 3, y + 2, 10, 6, '#2f5c39');
  }

  // Boneco Chibi 16-bit com contorno preto grosso + halo quente (1º seguidor ganha aura VIP arco-íris!)
  function drawCharacter(ctx, r, tick, showNames, isFollowed, isFirst = false) {
    const x = Math.round(r.x);
    const y = Math.round(r.y);
    const moving = Math.abs(r.vx) > 0.04 || Math.abs(r.vy) > 0.04;
    const step = moving && Math.sin(tick * 0.28 + r.seed) > 0 ? 1 : 0;
    const rainbowHue = (tick * 4) % 360;

    // Luzinha quente ao redor do morador (ou aura VIP arco-íris no 1º seguidor!)
    const g = ctx.createRadialGradient(x, y - 8, 2, x, y - 8, isFirst ? 34 : 24);
    if (isFirst) {
      g.addColorStop(0, `hsla(${rainbowHue}, 100%, 65%, 0.55)`);
      g.addColorStop(0.55, `hsla(${(rainbowHue + 90) % 360}, 100%, 60%, 0.22)`);
      g.addColorStop(1, 'rgba(255, 225, 130, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 225, 130, 0.35)');
      g.addColorStop(1, 'rgba(255, 225, 130, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 8, isFirst ? 34 : 24, 0, Math.PI * 2); ctx.fill();

    // Sombra oval escura
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(x, y + 2, r.isBaby ? 5 : 8, r.isBaby ? 3 : 4, 0, 0, Math.PI * 2); ctx.fill();

    if (r.isBaby) {
      // Versão Bebê fofinha (Bebê Mônica andando junto com os pais!)
      outlineRect(ctx, x - 5, y - 9, 10, 8, '#f472b6', '#0d0f14', 1.5);
      outlineRect(ctx, x - 5, y - 18, 10, 9, r.skin, '#0d0f14', 1.5);
      px(ctx, x - 4, y - 17, 8, 3, r.hair);
      px(ctx, x + 2, y - 20, 4, 3, '#ec4899');
      px(ctx, x - 3, y - 13, 2, 2, '#0d0f14');
      px(ctx, x + 1, y - 13, 2, 2, '#0d0f14');
      px(ctx, x - 1, y - 11, 2, 2, '#38bdf8');
      if (showNames || isFollowed) {
        drawCharacterBadge(ctx, x, y - 24, `👶 ${r.name.toUpperCase()}`, 'BEBÊ', {
          border: '#f472b6', nameColor: '#fbcfe8', jobColor: '#fde047', bg: '#1e1024'
        });
      }
      return;
    }

    // Calça azul + passinho
    outlineRect(ctx, x - 6, y - 6 + step, 6, 7, '#25528a', '#0d0f14', 2);
    outlineRect(ctx, x, y - 6 + (1 - step), 6, 7, '#25528a', '#0d0f14', 2);

    // Camisa (laranja se preso, dourada VIP no 1º seguidor, senão da profissão)
    const shirt = r.status === 'jailed' ? '#f97316' : isFirst ? '#eab308' : r.shirt;
    outlineRect(ctx, x - 8, y - 16, 16, 11, shirt, isFirst ? '#fde047' : '#0d0f14', 2);

    // Cabeça chibi quadradinha com contorno preto 2px
    outlineRect(ctx, x - 7, y - 28, 14, 13, r.skin, '#0d0f14', 2);
    // Cabelo
    px(ctx, x - 6, y - 27, 12, 5, r.hair);
    px(ctx, x - 6, y - 24, 2, 4, r.hair);
    px(ctx, x + 4, y - 24, 2, 4, r.hair);
    // Coroa dourada especial do 1º Seguidor!
    if (isFirst) {
      px(ctx, x - 5, y - 32, 10, 4, '#facc15');
      px(ctx, x - 5, y - 34, 2, 2, '#fde047');
      px(ctx, x - 1, y - 35, 2, 3, '#fde047');
      px(ctx, x + 3, y - 34, 2, 2, '#fde047');
    }
    // Olhos quadrados pretos
    px(ctx, x - 4, y - 21, 2, 2, '#0d0f14');
    px(ctx, x + 2, y - 21, 2, 2, '#0d0f14');

    // Crachá flutuante com NOME + PROFISSÃO (com efeito letreiro lento se for comprido!)
    if (showNames || isFollowed || r.isStarter || isFirst) {
      if (isFirst) {
        const vipName = `#1 ${r.name.toUpperCase()}`;
        const vipJob = (r.job ? r.job.toUpperCase() : '1º SEGUIDOR VIP');
        drawCharacterBadge(ctx, x, y - 38, vipName, vipJob, {
          border: `hsl(${rainbowHue}, 100%, 62%)`,
          nameColor: `hsl(${(rainbowHue + 40) % 360}, 100%, 72%)`,
          jobColor: '#fde047',
          bg: '#181026'
        }, tick);
      } else {
        const nameLabel = (r.isMayor ? '👑 ' : r.isCouncil ? '★ ' : '') + r.name.toUpperCase();
        const jobLabel = r.job ? r.job.toUpperCase() : '';
        if (jobLabel && !r.isStarter) {
          drawCharacterBadge(ctx, x, y - 34, nameLabel, jobLabel, null, tick);
        } else {
          drawPixelTag(ctx, x, y - 34, nameLabel.slice(0, 16), '#12151e', '#facc15', '#fde047', true);
        }
      }
    }
  }

  function drawMarqueeLine(ctx, text, cx, baselineY, maxInnerW, font, color, tick) {
    ctx.font = font;
    ctx.fillStyle = color;
    const textW = ctx.measureText(text).width;
    if (textW <= maxInnerW) {
      ctx.textAlign = 'center';
      ctx.fillText(text, Math.round(cx), baselineY);
      return;
    }
    // Efeito letreiro contínuo e lento dentro da caixa recortada (clip)
    const gap = 22;
    const loopW = textW + gap;
    const offset = (tick * 0.32) % loopW;
    const leftEdge = Math.round(cx - maxInnerW / 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(leftEdge, baselineY - 10, maxInnerW, 13);
    ctx.clip();
    ctx.textAlign = 'left';
    ctx.fillText(text, leftEdge - offset, baselineY);
    ctx.fillText(text, leftEdge - offset + loopW, baselineY);
    ctx.restore();
  }

  function drawCharacterBadge(ctx, cx, y, nameText, jobText, theme = null, tick = 0) {
    const border = theme ? theme.border : '#facc15';
    const nameColor = theme ? theme.nameColor : '#fde047';
    const jobColor = theme ? theme.jobColor : '#e2e8f0';
    const bg = theme ? theme.bg : '#12151e';
    const maxInnerW = 92;

    ctx.font = 'bold 7px "Press Start 2P", monospace';
    const w1 = ctx.measureText(nameText).width;
    ctx.font = 'bold 5.5px "Press Start 2P", monospace';
    const w2 = ctx.measureText(jobText).width;

    const innerW = Math.min(maxInnerW, Math.max(w1, w2));
    const tw = Math.ceil(innerW) + 10;
    const h = 23;
    const left = Math.round(cx - tw / 2);
    const top = Math.round(y - h);

    outlineRect(ctx, left, top, tw, h, bg, border, theme ? 2 : 1.5);
    px(ctx, cx - 2, top + h, 4, 3, border);

    drawMarqueeLine(ctx, nameText, cx, top + 10, innerW, 'bold 7px "Press Start 2P", monospace', nameColor, tick);
    drawMarqueeLine(ctx, jobText, cx, top + 19, innerW, 'bold 5.5px "Press Start 2P", monospace', jobColor, tick);
  }

  function drawPixelTag(ctx, cx, y, text, bg, border, fg, pointer) {
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const tw = Math.ceil(ctx.measureText(text).width) + 10;
    const h = 15;
    const left = Math.round(cx - tw / 2);
    const top = Math.round(y - h);
    outlineRect(ctx, left, top, tw, h, bg, border, 1.5);
    if (pointer) {
      px(ctx, cx - 2, top + h, 4, 3, border);
    }
    ctx.fillStyle = fg;
    ctx.fillText(text, Math.round(cx), top + 11);
  }

  // ===== CENA 2: INTERIOR DA CÂMARA DE VEREADORES (15 PRIMEIROS) =====
  function drawCamaraInterior(ctx, W, H, tick, state) {
    // Fundo tijolo marrom-escuro
    px(ctx, 0, 0, W, H, '#2b1e1a');
    for (let y = 0; y < H; y += 20) {
      for (let x = (y % 40 === 0 ? 0 : 16); x < W; x += 32) {
        px(ctx, x, y, 28, 16, '#352520');
      }
    }

    // Tapete vermelho central com borda dourada
    const rw = Math.round(W * 0.44);
    const rh = Math.round(H * 0.56);
    const rx = Math.round((W - rw) / 2);
    const ry = Math.round(H * 0.24);
    outlineRect(ctx, rx, ry, rw, rh, '#8f1d24', '#eab308', 4);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx + 6, ry + 6, rw - 12, rh - 12);

    // Título do plenário
    const council = state.residents.slice(0, 15);
    drawPixelTag(ctx, W / 2, ry - 14, `CÂMARA DE JOAÇABA • ${council.length}/15 VEREADORES`, '#11141c', '#facc15', '#facc15', false);

    // Mesa da Presidência (topo)
    outlineRect(ctx, W / 2 - 54, ry + 16, 108, 22, '#6b442a', '#0d0f14', 2);
    drawPixelTag(ctx, W / 2, ry + 12, state.mayorName !== 'Sem Prefeito' ? state.mayorName.toUpperCase() : 'PRESIDÊNCIA (100)', '#11141c', '#fde047', '#ffffff', false);

    // 15 mesas em 3 fileiras organizadas (5 por linha) — 100% legíveis sem sobreposição!
    const cols = 3;
    const rows = 5;
    const startX = Math.round(W * 0.20);
    const stepX = Math.round(W * 0.30);
    const startY = ry + 84;
    const stepY = Math.round((rh - 96) / (rows - 1));

    for (let i = 0; i < 15; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const dx = startX + col * stepX;
      const dy = startY + row * stepY;

      // Mesa de madeira pixelada
      outlineRect(ctx, dx - 22, dy - 7, 44, 15, '#784c30', '#0d0f14', 2);

      const member = council[i];
      if (member) {
        // Vereador sentado! (1º seguidor ganha coroa + tag arco-íris na cadeira #1)
        const isFirst = i === 0;
        const hue = (tick * 4) % 360;
        outlineRect(ctx, dx - 7, dy - 22, 14, 13, member.skin, '#0d0f14', 2);
        px(ctx, dx - 6, dy - 21, 12, 4, member.hair);
        px(ctx, dx - 4, dy - 16, 2, 2, '#0d0f14');
        px(ctx, dx + 2, dy - 16, 2, 2, '#0d0f14');
        if (isFirst) {
          px(ctx, dx - 5, dy - 27, 10, 4, '#facc15');
          drawPixelTag(ctx, dx, dy - 29, ('#1 ' + member.name).slice(0, 11).toUpperCase(), '#181026', `hsl(${hue},100%,62%)`, `hsl(${(hue + 40) % 360},100%,72%)`, false);
        } else {
          drawPixelTag(ctx, dx, dy - 25, (`${i + 1}.` + member.name).slice(0, 11).toUpperCase(), '#11141c', '#facc15', '#fde047', false);
        }
      } else {
        // Vaga aberta (?)
        outlineRect(ctx, dx - 6, dy - 19, 12, 11, '#64748b', '#0d0f14', 2);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('?', Math.round(dx), Math.round(dy - 10));
      }
    }
  }

  // ===== CENA 3: URNA ELETRÔNICA BRASILEIRA 16-BIT (ELEIÇÃO AOS 100 MORADORES) =====
  function drawUrnaScene(ctx, W, H, tick, urna) {
    // Fundo escuro noturno estilizado
    px(ctx, 0, 0, W, H, '#121621');
    for (let y = 0; y < H; y += 24) {
      px(ctx, 0, y, W, 2, 'rgba(255,255,255,0.03)');
    }

    const ux = Math.round(W * 0.08);
    const uw = Math.round(W * 0.84);
    const uh = 250;
    const uy = Math.round(H * 0.30);

    // Título acima da urna
    drawPixelTag(ctx, W / 2, uy - 16, 'ELEIÇÃO PRA PREFEITO • 100 MOR.', '#11141c', '#facc15', '#facc15', false);

    // Sombra + Corpo principal da Urna Eletrônica
    px(ctx, ux + 6, uy + 8, uw, uh, 'rgba(0,0,0,0.55)');
    outlineRect(ctx, ux, uy, uw, uh, '#cfd6e0', '#0d0f14', 3);
    px(ctx, ux + 4, uy + 4, uw - 8, 12, '#e2e8f0');

    // Tela da Urna (esquerda)
    const sx = ux + 14;
    const sy = uy + 24;
    const sw = Math.round(uw * 0.54);
    const sh = uh - 44;
    outlineRect(ctx, sx, sy, sw, sh, '#d8e3d2', '#1e293b', 3);

    if (urna.confirmed) {
      // Tela "FIM" clássica da Urna!
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 34px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FIM', sx + sw / 2, sy + sh / 2 + 8);
      ctx.fillStyle = '#15803d';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.fillText('VOTOU • JOAÇABA', sx + sw / 2, sy + sh - 20);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SEU VOTO PARA', sx + 8, sy + 18);
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.fillText('PREFEITO', sx + 8, sy + 36);

      // Caixinhas dos 2 dígitos
      const d1 = urna.digits[0] || '';
      const d2 = urna.digits[1] || '';
      outlineRect(ctx, sx + 10, sy + 50, 28, 34, '#f8fafc', '#0f172a', 2);
      outlineRect(ctx, sx + 44, sy + 50, 28, 34, '#f8fafc', '#0f172a', 2);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 16px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(d1, sx + 24, sy + 75);
      ctx.fillText(d2, sx + 58, sy + 75);

      // Foto pixelada do candidato (?)
      outlineRect(ctx, sx + sw - 64, sy + 44, 54, 62, '#94a3b8', '#0f172a', 2);
      outlineRect(ctx, sx + sw - 47, sy + 56, 20, 18, '#f2c594', '#0f172a', 2);
      outlineRect(ctx, sx + sw - 51, sy + 76, 28, 22, '#1e3a8a', '#0f172a', 2);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 12px "Press Start 2P", monospace';
      ctx.fillText('?', sx + sw - 37, sy + 70);

      // Rodapé da tela
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('JOAÇABA - SC', sx + 8, sy + sh - 34);
      ctx.fillStyle = '#15803d';
      ctx.fillText('APERTE CONFIRMA', sx + 8, sy + sh - 16);
    }

    // Painel preto do teclado (direita)
    const kx = sx + sw + 12;
    const ky = uy + 24;
    const kw = uw - sw - 40;
    const kh = uh - 44;
    outlineRect(ctx, kx, ky, kw, kh, '#1b1f27', '#0d0f14', 2);

    // Topo "JUSTIÇA ELEITORAL"
    px(ctx, kx + 6, ky + 6, kw - 12, 16, '#cbd5e1');
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 5.5px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('JUSTIÇA PIXEL', kx + kw / 2, ky + 17);

    // Teclas 1..9 e 0
    const padX = kx + 10;
    const padY = ky + 30;
    const bw = Math.floor((kw - 28) / 3);
    const bh = 24;
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    keys.forEach((k, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const bx = padX + col * (bw + 4);
      const by = padY + row * (bh + 5);
      const pressed = urna.pressedKey === k;
      outlineRect(ctx, bx, by, bw, bh, pressed ? '#facc15' : '#2d333f', '#0d0f14', 2);
      ctx.fillStyle = pressed ? '#0f172a' : '#f8fafc';
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.fillText(k, bx + bw / 2, by + 16);
    });
    // Tecla 0
    const b0x = padX + (bw + 4);
    const b0y = padY + 3 * (bh + 5);
    const p0 = urna.pressedKey === '0';
    outlineRect(ctx, b0x, b0y, bw, bh, p0 ? '#facc15' : '#2d333f', '#0d0f14', 2);
    ctx.fillStyle = p0 ? '#0f172a' : '#f8fafc';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.fillText('0', b0x + bw / 2, b0y + 16);

    // Botões BRANCO, CORRIGE, CONFIRMA
    const actY = ky + kh - 34;
    const aw = Math.floor((kw - 20) / 3);
    outlineRect(ctx, kx + 6, actY + 4, aw, 22, '#f8fafc', '#0d0f14', 2);
    outlineRect(ctx, kx + 10 + aw, actY + 4, aw, 22, '#f97316', '#0d0f14', 2);
    const confFlash = urna.pressedKey === 'CONFIRMA' || (urna.confirmed && tick % 20 < 10);
    outlineRect(ctx, kx + 14 + aw * 2, actY, aw, 26, confFlash ? '#4ade80' : '#16a34a', '#0d0f14', 2);
  }

  // ===== OVERLAYS NO CANVAS (PARA EXPORTAÇÃO DE VÍDEO REELS COM HUD + LEGENDAS + POPUPS) =====
  function drawVideoOverlays(ctx, W, H, ov) {
    // 1. Barra HUD superior idêntica ao HTML
    px(ctx, 0, 0, W, 54, 'rgba(14, 16, 22, 0.88)');
    px(ctx, 0, 53, W, 2, 'rgba(255, 255, 255, 0.16)');

    ctx.textAlign = 'left';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(ov.hudTitle, 12, 22);

    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(ov.hudSub, 12, 41);

    ctx.textAlign = 'right';
    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.fillStyle = '#000000';
    ctx.fillText(ov.hudGoal, W - 10, 25);
    ctx.fillStyle = '#facc15';
    ctx.fillText(ov.hudGoal, W - 12, 23);

    // 2. Caixa "COMENTE NOME + PROFISSÃO"
    if (ov.showPrompt) {
      const bx = 14;
      const by = 64;
      const bw = W - 28;
      const bh = 48;
      outlineRect(ctx, bx, by, bw, bh, 'rgba(13, 15, 21, 0.95)', '#e2e8f0', 2);
      ctx.textAlign = 'left';
      ctx.font = 'bold 6.5px "Press Start 2P", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('COMENTE NOME + PROFISSÃO', bx + 10, by + 17);
      ctx.font = 'bold 11px "Press Start 2P", monospace';
      ctx.fillStyle = '#ffffff';
      const cursor = ov.tick % 40 < 20 ? '_' : '';
      ctx.fillText((ov.promptText || '') + cursor, bx + 10, by + 38);
    }

    // 3. Popups centrais da Intro / Dia 2
    if (ov.introCard) {
      const cy = Math.round(H * 0.27);
      const cw = W - 44;
      const cx = 22;
      if (ov.introCard.kind === 'followers') {
        outlineRect(ctx, cx, cy, cw, 92, 'rgba(12, 14, 20, 0.96)', '#f8fafc', 2);
        ctx.textAlign = 'center';
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(ov.introCard.top || 'ESSA PÁGINA TEM', W / 2, cy + 24);
        px(ctx, W / 2 - 28, cy + 34, 56, 28, '#facc15');
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        ctx.fillText(String(ov.introCard.count), W / 2, cy + 56);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.fillText(ov.introCard.bottom || 'SEGUIDORES', W / 2, cy + 80);
      } else if (ov.introCard.kind === 'plus1') {
        outlineRect(ctx, cx + 20, cy, cw - 40, 36, 'rgba(12, 14, 20, 0.96)', '#f8fafc', 2);
        outlineRect(ctx, cx + 10, cy + 44, cw - 20, 42, 'rgba(12, 14, 20, 0.96)', '#facc15', 2);
        ctx.textAlign = 'center';
        ctx.font = 'bold 10px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('CADA SEGUIDOR', W / 2, cy + 23);
        ctx.font = 'bold 12px "Press Start 2P", monospace';
        ctx.fillStyle = '#facc15';
        ctx.fillText('+1 MORADOR', W / 2, cy + 71);
      } else if (ov.introCard.kind === 'green') {
        outlineRect(ctx, cx + 8, cy + 12, cw - 16, 44, '#15803d', '#bbf7d0', 2);
        ctx.textAlign = 'center';
        ctx.font = 'bold 11px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('SEGUIU = MORADOR ✓', W / 2, cy + 40);
      } else if (ov.introCard.kind === 'locked') {
        outlineRect(ctx, cx, cy, cw, 64, 'rgba(12, 14, 20, 0.96)', '#facc15', 2);
        ctx.textAlign = 'center';
        ctx.font = 'bold 10px "Press Start 2P", monospace';
        ctx.fillStyle = '#facc15';
        ctx.fillText('🔒 PREFEITURA TRANCADA', W / 2, cy + 26);
        ctx.font = 'bold 8px "Press Start 2P", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(ov.introCard.sub || 'LIBERA COM 100 MORADORES', W / 2, cy + 48);
      }
    }

    // 4. Legenda inferior pixelada com borda preta grossa
    if (ov.subtitleLines && ov.subtitleLines.length > 0) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px "Press Start 2P", monospace';
      const baseY = H - 140;
      ov.subtitleLines.forEach((line, idx) => {
        const ly = baseY + idx * 24;
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#000000';
        ctx.strokeText(line.text, W / 2, ly);
        ctx.fillStyle = line.hl ? '#facc15' : '#ffffff';
        ctx.fillText(line.text, W / 2, ly);
      });
    }
  }

  window.JOACABA_RENDERER = {
    drawWorld,
    drawCamaraInterior,
    drawUrnaScene,
    drawVideoOverlays
  };
})();
