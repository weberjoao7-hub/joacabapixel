// Cliente Multiplayer Online de Joaçaba Pixel (@joacabapixel)
(function () {
  const M = window.JOACABA_MAP;
  const P = window.JOACABA_PROFESSIONS;
  const R = window.JOACABA_RENDERER;

  const canvas = document.getElementById('worldCanvas');
  const ctx = canvas.getContext('2d');
  const loginOverlay = document.getElementById('loginOverlay');
  const loginForm = document.getElementById('loginForm');
  const handleInput = document.getElementById('handleInput');
  const pinInput = document.getElementById('pinInput');
  const loginError = document.getElementById('loginError');
  const verifyBox = document.getElementById('verifyBox');
  const verifyHandle = document.getElementById('verifyHandle');
  const verifyCode = document.getElementById('verifyCode');
  const btnVerifyNow = document.getElementById('btnVerifyNow');
  const officialChips = document.getElementById('officialChips');

  // Permite rodar o frontend no GitHub Pages apontando para o backend do OMV/Cloudflare!
  const BACKEND_HTTP = (window.JOACABA_BACKEND_URL || location.origin).replace(/\/$/, '');
  const BACKEND_WS = BACKEND_HTTP.replace(/^http/, 'ws') + '/ws';
  const onlineBadge = document.getElementById('onlineBadge');
  const chatLog = document.getElementById('chatLog');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  resize();

  let ws = null;
  let selfPlayer = null;
  const onlinePlayers = new Map(); // id -> player obj
  const speechBubbles = new Map(); // playerId -> { text, until }
  let officialData = { followers_count: 33, residents: [] };
  let npcResidents = [];

  function buildNpcResidents(list) {
    const skins = ['#f2c594', '#e5b07d', '#c78a57', '#8d5a36', '#f7d5b2'];
    const hairs = ['#3b2417', '#1a1a1f', '#784824', '#c9933b', '#2b2019'];
    const out = [];
    list.forEach((r, idx) => {
      const prof = P.classifyProfession(r.job || '');
      const lm = M.getLandmark(prof.workplaceId) || M.getLandmark('hust');
      const lowJob = (r.job || '').toLowerCase();
      let bx = lm ? lm.doorX : 195;
      let by = lm ? lm.doorY : 350;
      if ((r.name || '').toLowerCase() === 'eduardo') { bx = 290; by = 402; }
      else if (lowJob.includes('primeiro seguidor')) { bx = 1226; by = 668; }
      else if (lowJob.includes('doom') || lowJob.includes('imperador')) { bx = 1736; by = 295; }
      else if (prof.workplaceId === 'estadio') { bx = 92; by = 1240; }
      else if (prof.workplaceId === 'aeroporto') { bx = 245; by = 112; }
      else if (lowJob.includes('barqueir')) { bx = 1553; by = 599; }
      // Espalhamento leve por índice
      const angle = (idx % 6) * (Math.PI / 3);
      const ring = Math.floor(idx / 6) % 2;
      const x = bx + Math.cos(angle) * ring * 34;
      const y = by + Math.sin(angle) * ring * 26;
      out.push({
        id: 'npc_' + idx,
        accountKey: (r.ig_username || r.name || '').toLowerCase().replace(/^@/, ''),
        name: r.name,
        job: r.job || '',
        workplaceId: prof.workplaceId,
        shirt: idx === 0 ? '#eab308' : prof.shirt,
        skin: skins[idx % skins.length],
        hair: hairs[idx % hairs.length],
        isFirstFollower: idx === 0,
        isCouncil: idx < 15,
        familyOf: r.familyOf || null,
        isBaby: !!r.isBaby,
        x, y, workX: x, workY: y, targetX: x, targetY: y, vx: 0, vy: 0, seed: idx * 7.3
      });
    });
    return out;
  }

  const keys = { up: false, down: false, left: false, right: false };
  const camera = { x: 745, y: 605, zoom: window.innerWidth < 700 ? 1.05 : 1.3 };
  let tick = 0;
  let lastSent = 0;

  // Carros circulando na cidade
  const cars = (M.CAR_ROUTES || []).map((route, idx) => ({
    ...route,
    x: route.axis === 'v' ? route.x : route.min + ((idx * 240) % (route.max - route.min)),
    y: route.axis === 'h' ? route.y : route.min + ((idx * 210) % (route.max - route.min))
  }));

  // Carrega moradores oficiais para chips de escolha rápida + NPCs vivos na cidade online!
  fetch(BACKEND_HTTP + '/api/state?t=' + Date.now())
    .then((r) => r.json())
    .then((data) => {
      officialData = data;
      npcResidents = buildNpcResidents(data.residents || []);
      (data.residents || []).forEach((r) => {
        if (r.familyOf) return;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip';
        chip.textContent = `${r.name}${r.job ? ' · ' + r.job : ''}`;
        chip.addEventListener('click', () => {
          handleInput.value = r.ig_username || r.name;
        });
        officialChips.appendChild(chip);
      });
    })
    .catch(() => {});

  function appendChat(entry) {
    const div = document.createElement('div');
    div.className = 'chat-msg';
    const tag = entry.isAdmin ? '🛡️ ' : entry.isFirst ? '👑 #1 ' : '';
    const color = entry.isAdmin ? '#f87171' : '#fde047';
    div.innerHTML = `<strong style="color:${color}">${tag}${escapeHtml(entry.name)}:</strong> ${escapeHtml(entry.text)}`;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
    if (entry.playerId) {
      speechBubbles.set(entry.playerId, { text: entry.text, until: Date.now() + 5500 });
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function updateOnlineBadge() {
    onlineBadge.textContent = `🟢 ${Math.max(1, onlinePlayers.size)} ONLINE • JOAÇABA-SC`;
  }

  let lastCredentials = null;

  function connect(handle, pin, verifyNow = false) {
    lastCredentials = { handle, pin };
    loginError.style.display = 'none';
    if (!verifyNow) verifyBox.style.display = 'none';
    if (ws) { try { ws.close(); } catch (_) {} }
    ws = new WebSocket(BACKEND_WS);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', handle, pin, verifyNow }));
    };

    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'need_verify') {
        verifyHandle.textContent = msg.handle || handle;
        verifyCode.textContent = msg.code || 'JBA-000';
        verifyBox.style.display = 'block';
        if (msg.error) {
          loginError.textContent = msg.error;
          loginError.style.display = 'block';
        }
        return;
      }
      if (msg.type === 'join_error') {
        loginError.textContent = msg.message || 'Não foi possível entrar.';
        loginError.style.display = 'block';
        return;
      }
      if (msg.type === 'welcome') {
        verifyBox.style.display = 'none';
        selfPlayer = msg.self;
        onlinePlayers.clear();
        (msg.players || []).forEach((p) => onlinePlayers.set(p.id, { ...p, tx: p.x, ty: p.y, vx: 0, vy: 0, seed: Math.random() * 50 }));
        loginOverlay.classList.add('hidden');
        (msg.chatHistory || []).forEach(appendChat);
        updateOnlineBadge();
      } else if (msg.type === 'player_join') {
        const p = msg.player;
        onlinePlayers.set(p.id, { ...p, tx: p.x, ty: p.y, vx: 0, vy: 0, seed: Math.random() * 50 });
        updateOnlineBadge();
      } else if (msg.type === 'player_move') {
        const p = onlinePlayers.get(msg.id);
        if (p) {
          p.tx = msg.x;
          p.ty = msg.y;
        }
      } else if (msg.type === 'player_leave') {
        onlinePlayers.delete(msg.id);
        updateOnlineBadge();
      } else if (msg.type === 'chat') {
        appendChat(msg.entry);
      }
    };

    ws.onclose = () => {
      onlineBadge.textContent = '🔴 RECONECTANDO...';
      setTimeout(() => { if (selfPlayer && lastCredentials) connect(lastCredentials.handle, lastCredentials.pin); }, 2500);
    };
  }

  const btnCopyPhrase = document.getElementById('btnCopyPhrase');
  if (btnCopyPhrase) {
    btnCopyPhrase.addEventListener('click', async () => {
      const txt = (verifyCode.textContent || '').trim();
      if (!txt) return;
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(txt);
          copied = true;
        }
      } catch (_) {}
      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = txt;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '-9999px';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, txt.length);
          copied = document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (_) {}
      }
      btnCopyPhrase.textContent = copied ? '✅ Copiado!' : 'Segure o texto acima';
      setTimeout(() => (btnCopyPhrase.textContent = '📋 Copiar frase'), 2000);
    });
  }

  btnVerifyNow.addEventListener('click', () => {
    if (!lastCredentials) return;
    loginError.style.display = 'none';
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify({ type: 'join', handle: lastCredentials.handle, pin: lastCredentials.pin, verifyNow: true }));
    } else {
      connect(lastCredentials.handle, lastCredentials.pin, true);
    }
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const h = handleInput.value.trim();
    const p = pinInput.value.trim();
    if (!h || !/^\d{4}$/.test(p)) {
      loginError.textContent = 'Preencha seu @ e um PIN numérico de 4 dígitos.';
      loginError.style.display = 'block';
      return;
    }
    connect(h, p);
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text || !ws || ws.readyState !== 1) return;
    ws.send(JSON.stringify({ type: 'chat', text }));
    chatInput.value = '';
    chatInput.blur();
  });

  // Teclado WASD / Setas
  window.addEventListener('keydown', (e) => {
    if (document.activeElement === chatInput || document.activeElement === handleInput) return;
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.up = true;
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.down = true;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.left = true;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.right = true;
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') keys.up = false;
    if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') keys.down = false;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.right = false;
  });

  // Bloqueia menu de toque longo ("Copiar / Copiar imagem") no celular fora de campos de texto
  document.addEventListener('contextmenu', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.id === 'verifyCode')) return;
    e.preventDefault();
  });
  document.addEventListener('selectstart', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.id === 'verifyCode')) return;
    e.preventDefault();
  });

  // D-Pad SVG touch/mouse (100% livre de seleção de texto no Android/iOS!)
  document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
    const dir = btn.dataset.dir;
    const onDown = (e) => { e.preventDefault(); e.stopPropagation(); keys[dir] = true; btn.classList.add('pressed'); };
    const onUp = (e) => { e.preventDefault(); keys[dir] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('touchstart', onDown, { passive: false });
    btn.addEventListener('touchend', onUp, { passive: false });
    btn.addEventListener('touchcancel', onUp, { passive: false });
    btn.addEventListener('mousedown', onDown);
    btn.addEventListener('mouseup', onUp);
    btn.addEventListener('mouseleave', onUp);
  });

  // Teleporte rápido
  document.querySelectorAll('.tp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selfPlayer) return;
      const me = onlinePlayers.get(selfPlayer.id);
      if (!me) return;
      const [tx, ty] = btn.dataset.tp.split(',').map(Number);
      me.x = tx; me.y = ty; me.tx = tx; me.ty = ty;
      if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'move', x: me.x, y: me.y }));
      }
    });
  });

  function update() {
    tick++;
    for (const c of cars) {
      if (c.axis === 'h') {
        c.x += c.speed * c.dir;
        if (c.dir > 0 && c.x > c.max) c.x = c.min;
        if (c.dir < 0 && c.x < c.min) c.x = c.max;
      } else {
        c.y += c.speed * c.dir;
        if (c.dir > 0 && c.y > c.max) c.y = c.min;
        if (c.dir < 0 && c.y < c.min) c.y = c.max;
      }
    }

    if (selfPlayer) {
      const me = onlinePlayers.get(selfPlayer.id);
      if (me) {
        const speed = 2.8;
        let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        let dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
        if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }
        me.vx = dx * speed;
        me.vy = dy * speed;
        if (dx !== 0 || dy !== 0) {
          me.x = Math.max(20, Math.min(M.WORLD_W - 20, me.x + me.vx));
          me.y = Math.max(20, Math.min(M.WORLD_H - 20, me.y + me.vy));
          const now = Date.now();
          if (ws && ws.readyState === 1 && now - lastSent > 65) {
            ws.send(JSON.stringify({ type: 'move', x: me.x, y: me.y }));
            lastSent = now;
          }
        }
        camera.x += (me.x - camera.x) * 0.12;
        camera.y += (me.y - camera.y) * 0.12;
      }
    }

    // Atualiza NPCs oficiais (barqueiro no barco, família do Eduardo junta, passeio perto do trabalho)
    const boatProp = M.STREET_PROPS.find((p) => p.type === 'boat');
    for (const n of npcResidents) {
      if (boatProp && (n.job || '').toLowerCase().includes('barqueir')) {
        n.x = boatProp.x + Math.sin(tick * 0.02) * 6 + 17;
        n.y = boatProp.y + Math.sin(tick * 0.014) * 58 + 16;
        continue;
      }
      if (n.familyOf) {
        const parent = npcResidents.find((p) => p.name.toLowerCase() === n.familyOf.toLowerCase());
        if (parent) {
          n.x += (parent.x + (n.isBaby ? 18 : -20) - n.x) * 0.14;
          n.y += (parent.y + (n.isBaby ? 6 : 2) - n.y) * 0.14;
          continue;
        }
      }
      const dx = n.targetX - n.x;
      const dy = n.targetY - n.y;
      if (Math.hypot(dx, dy) > 2) {
        n.vx = (dx / Math.hypot(dx, dy)) * 0.7;
        n.vy = (dy / Math.hypot(dx, dy)) * 0.7;
        n.x += n.vx; n.y += n.vy;
      } else {
        n.vx = 0; n.vy = 0;
        if (Math.random() < 0.01) {
          n.targetX = n.workX + (Math.random() - 0.5) * 28;
          n.targetY = n.workY + (Math.random() - 0.5) * 22;
        }
      }
    }

    // Interpola outros jogadores
    for (const [id, p] of onlinePlayers.entries()) {
      if (selfPlayer && id === selfPlayer.id) continue;
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      p.vx = dx * 0.2;
      p.vy = dy * 0.2;
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    const onlineKeys = new Set(
      [...onlinePlayers.values()].map((p) => (p.ig || p.name || '').toLowerCase().replace(/^@/, ''))
    );
    const visibleNpcs = npcResidents.filter((n) => !onlineKeys.has(n.accountKey));
    const playersArr = [
      ...visibleNpcs,
      ...[...onlinePlayers.values()].map((p) => ({
        ...p,
        isFirstFollower: p.isFirst
      }))
    ];

    R.drawWorld(
      ctx,
      tick,
      { residents: playersArr, cars, isMultiplayer: true },
      selfPlayer ? selfPlayer.id : null,
      true,
      new Set()
    );

    // Balões de fala do chat acima da cabeça!
    const now = Date.now();
    for (const [pid, b] of speechBubbles.entries()) {
      if (now > b.until) { speechBubbles.delete(pid); continue; }
      const p = onlinePlayers.get(pid);
      if (!p) continue;
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      const txt = b.text.slice(0, 34);
      const tw = ctx.measureText(txt).width + 12;
      const bx = Math.round(p.x - tw / 2);
      const by = Math.round(p.y - 76);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, tw, 16);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, tw, 16);
      ctx.fillStyle = '#0f172a';
      ctx.fillText(txt, Math.round(p.x), by + 11);
    }

    ctx.restore();
  }

  function loop() {
    update();
    render();
    requestAnimationFrame(loop);
  }

  loop();
})();
