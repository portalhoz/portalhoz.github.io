// Efectos navideños: nieve (canvas) + campanitas (Web Audio, sin archivos de audio)
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Nieve ---------------- */
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let flakes = [], w = 0, h = 0, running = !reduceMotion;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(Math.min(120, w / 6));
    while (flakes.length < target) flakes.push(newFlake(true));
    flakes.length = target;
  }

  function newFlake(anywhere) {
    const r = Math.random() * 2.6 + 0.8;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -5,
      r,
      vy: r * 0.35 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      sway: Math.random() * 0.6 + 0.2,
      a: Math.random() * 0.5 + 0.45
    };
  }

  function draw(move) {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      if (move) {
        f.y += f.vy;
        f.phase += 0.012;
        f.x += Math.sin(f.phase) * f.sway;
        if (f.y > h + 5) Object.assign(f, newFlake(false));
        if (f.x > w + 5) f.x = -5; else if (f.x < -5) f.x = w + 5;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.fill();
    }
  }

  function tick() {
    if (!running) return;
    draw(true);
    requestAnimationFrame(tick);
  }

  // Con "reducir movimiento" activo: nieve quieta (sin animación)
  window.addEventListener('resize', () => { resize(); if (reduceMotion) draw(false); });
  document.addEventListener('visibilitychange', () => {
    const should = !document.hidden && !reduceMotion;
    if (should && !running) { running = true; requestAnimationFrame(tick); }
    else if (!should) running = false;
  });
  resize();
  if (running) requestAnimationFrame(tick); else draw(false);

  /* ---------------- Campanitas ---------------- */
  let actx = null, master = null, musicOn = false, loopTimer = null;

  function audio() {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain();
      master.gain.value = 0.35;
      master.connect(actx.destination);
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }

  // Tono de campana: fundamental + parciales inarmónicos con caída exponencial
  function bell(freq, t, dur = 1.2, vol = 0.5) {
    [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(([mult, amp]) => {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * amp, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur / mult ** 0.5);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, C6: 1046.5 };
  // Jingle Bells (dominio público) — [nota, tiempos]
  const MELODY = [
    ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
    ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
    ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
    ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2]
  ];
  const BEAT = 0.24;

  function playMelody() {
    if (!musicOn) return;
    let t = audio().currentTime + 0.05;
    for (const [note, beats] of MELODY) {
      bell(N[note], t, 1.1, 0.45);
      t += beats * BEAT;
    }
    const total = MELODY.reduce((s, [, b]) => s + b, 0) * BEAT;
    loopTimer = setTimeout(playMelody, (total + 1.5) * 1000);
  }

  // Sonido de celebración (se usa al enviar la inscripción)
  window.sonarCelebracion = function () {
    try {
      const t = audio().currentTime + 0.02;
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bell(f, t + i * 0.09, 1.4, 0.5));
      bell(N.C6 * 1.5, t + 0.45, 1.8, 0.3);
    } catch (e) { /* sin audio */ }
  };

  // Cascabeles de trineo (durante el vuelo de Papá Noel)
  window.sonarCascabeles = function (segundos = 3) {
    try {
      const t0 = audio().currentTime + 0.02;
      for (let t = 0; t < segundos; t += 0.07 + Math.random() * 0.05) {
        const f = 2200 + Math.random() * 1400;
        const vol = 0.12 * (1 - t / segundos * 0.6);
        bell(f, t0 + t, 0.25, vol);
        if (Math.random() < 0.5) bell(f * 1.19, t0 + t + 0.015, 0.2, vol * 0.7);
      }
    } catch (e) { /* sin audio */ }
  };

  /* Botón flotante */
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:50;width:52px;height:52px;border-radius:9999px;' +
    'border:2px solid rgba(255,255,255,.6);background:#b91c1c;color:#fff;font-size:24px;line-height:1;' +
    'box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer;transition:transform .15s';
  function paint() {
    btn.textContent = musicOn ? '🔔' : '🔕';
    btn.setAttribute('aria-label', musicOn ? 'Apagar música navideña' : 'Encender música navideña');
    btn.title = btn.getAttribute('aria-label');
    btn.style.transform = musicOn ? 'scale(1.05)' : 'scale(1)';
  }
  btn.addEventListener('click', () => {
    musicOn = !musicOn;
    clearTimeout(loopTimer);
    if (musicOn) playMelody();
    paint();
  });
  paint();
  document.body.appendChild(btn);

  // Permite ocultar los efectos (p. ej. en el panel de administración)
  window.navidad = {
    mostrar(visible) {
      canvas.style.display = visible ? '' : 'none';
      btn.style.display = visible ? '' : 'none';
      if (!visible) {
        running = false;
        if (musicOn) { musicOn = false; clearTimeout(loopTimer); paint(); }
      } else if (!reduceMotion && !running && !document.hidden) {
        running = true; requestAnimationFrame(tick);
      }
    }
  };
})();
