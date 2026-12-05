// Animaciones navideñas: cargador en forma de regalo y vuelo de Papá Noel al enviar
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Estilos ---------------- */
  const css = `
  .gift{position:relative;width:84px;height:104px;margin:0 auto}
  .gift .hop{position:absolute;left:6px;bottom:10px;width:72px;height:76px;transform-origin:50% 100%;animation:gift-hop 1.3s cubic-bezier(.4,0,.6,1) infinite}
  .gift .box{position:absolute;bottom:0;left:8px;width:56px;height:44px;background:linear-gradient(#ef4444,#b91c1c);border-radius:6px;box-shadow:inset 0 -6px 0 rgba(0,0,0,.12)}
  .gift .box::before{content:"";position:absolute;left:50%;top:0;width:12px;height:100%;margin-left:-6px;background:#fbbf24}
  .gift .lid{position:absolute;top:18px;left:3px;width:66px;height:16px;background:linear-gradient(#f87171,#dc2626);border-radius:5px;transform-origin:50% 100%;animation:gift-lid 1.3s ease-in-out infinite;z-index:2}
  .gift .lid::before{content:"";position:absolute;left:50%;top:0;width:12px;height:100%;margin-left:-6px;background:#fcd34d}
  .gift .bow{position:absolute;left:50%;top:-14px;width:0;height:0}
  .gift .bow::before,.gift .bow::after{content:"";position:absolute;top:0;width:20px;height:14px;border:4px solid #fbbf24;border-radius:50% 50% 50% 50%/60% 60% 40% 40%}
  .gift .bow::before{right:0;transform:rotate(-25deg)}
  .gift .bow::after{left:0;transform:rotate(25deg)}
  .gift .shadow{position:absolute;left:50%;bottom:2px;width:62px;height:10px;margin-left:-31px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.7),transparent);animation:gift-shadow 1.3s cubic-bezier(.4,0,.6,1) infinite}
  .gift .spark{position:absolute;top:20px;left:50%;margin-left:-6px;font-size:14px;line-height:1;color:#fef3c7;text-shadow:0 0 6px #fbbf24;opacity:0;z-index:1;animation:gift-spark 1.3s ease-out infinite}
  .gift .s1{--sx:-24px}.gift .s2{--sx:2px;font-size:19px;animation-delay:.05s}.gift .s3{--sx:26px;animation-delay:.1s}
  .gift.abierto .hop,.gift.abierto .shadow{animation:none}
  .gift.abierto .spark{display:none}
  .gift.abierto .lid{animation:gift-open .9s cubic-bezier(.3,1.6,.5,1) forwards}
  @keyframes gift-hop{
    0%{transform:translateY(0) scale(1.12,.86)}
    18%{transform:translateY(-20px) scale(.94,1.08) rotate(-5deg)}
    34%{transform:translateY(-28px) scale(1) rotate(3deg)}
    50%{transform:translateY(0) scale(1.14,.84) rotate(0)}
    62%{transform:translateY(-6px) scale(.97,1.04) rotate(-2deg)}
    74%{transform:translateY(0) scale(1.04,.96)}
    86%{transform:translateY(0) scale(1) rotate(2deg)}
    100%{transform:translateY(0) scale(1.12,.86)}}
  @keyframes gift-lid{0%,40%{transform:translateY(0) rotate(0)}18%{transform:translateY(2px)}52%{transform:translateY(-12px) rotate(-9deg)}62%{transform:translateY(-4px) rotate(7deg)}72%{transform:translateY(-6px) rotate(-3deg)}82%,100%{transform:translateY(0) rotate(0)}}
  @keyframes gift-shadow{0%,50%,100%{transform:scale(1.1);opacity:1}34%{transform:scale(.55);opacity:.4}62%{transform:scale(.9)}74%{transform:scale(1.05)}}
  @keyframes gift-spark{0%,48%{opacity:0;transform:translate(var(--sx),0) scale(.3)}56%{opacity:1}85%,100%{opacity:0;transform:translate(calc(var(--sx) * 1.6),-36px) scale(1.15)}}
  @keyframes gift-shake{0%,55%,100%{transform:rotate(0)}60%{transform:rotate(-4deg)}70%{transform:rotate(4deg)}80%{transform:rotate(-2deg)}}
  @keyframes gift-open{to{transform:translate(18px,-30px) rotate(28deg)}}
  .regalo-shake{display:inline-block;animation:gift-shake .9s ease-in-out infinite}
  .puntos::after{content:"";display:inline-block;width:1.2em;text-align:left;animation:puntos 1.2s steps(1) infinite}
  @keyframes puntos{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}

  .cn-overlay{position:fixed;inset:0;z-index:100;overflow:hidden;cursor:pointer;
    background:radial-gradient(ellipse at 50% 120%,#1e3a8a 0%,#0b1440 45%,#020617 100%);opacity:0;transition:opacity .4s}
  .cn-overlay.on{opacity:1}
  .cn-moon{position:absolute;right:8%;top:9%;width:min(26vw,140px);aspect-ratio:1;border-radius:50%;
    background:radial-gradient(circle at 35% 35%,#fffbeb,#fde68a 60%,#fcd34d);box-shadow:0 0 60px 20px rgba(253,230,138,.35)}
  .cn-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;animation:cn-twinkle 1.6s ease-in-out infinite}
  @keyframes cn-twinkle{50%{opacity:.25}}
  .cn-sleigh{position:absolute;left:0;top:0;width:min(92vw,440px);will-change:transform;animation:cn-fly 3.4s cubic-bezier(.45,.05,.55,.95) forwards}
  @keyframes cn-fly{
    0%{transform:translate(-105%,62vh) rotate(-4deg)}
    30%{transform:translate(8vw,44vh) rotate(-7deg)}
    55%{transform:translate(40vw,36vh) rotate(-3deg)}
    100%{transform:translate(112vw,6vh) rotate(-12deg)}}
  .cn-overlay .legs-a{animation:cn-gallop .32s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}
  .cn-overlay .legs-b{animation:cn-gallop .32s ease-in-out infinite alternate-reverse;transform-box:fill-box;transform-origin:50% 0}
  @keyframes cn-gallop{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
  .cn-trail{position:absolute;pointer-events:none;color:#fde68a;font-size:14px;text-shadow:0 0 8px #fbbf24;animation:cn-trail 1.1s ease-out forwards}
  @keyframes cn-trail{to{transform:translate(var(--dx),40px) scale(.2);opacity:0}}
  .cn-msg{position:absolute;left:0;right:0;bottom:12%;text-align:center;color:#fff;font-weight:800;font-size:clamp(18px,5vw,28px);
    text-shadow:0 2px 12px rgba(0,0,0,.6);padding:0 16px;animation:cn-pop .6s .5s both}
  .cn-msg small{display:block;font-weight:500;font-size:13px;color:#c7d2fe;margin-top:6px}
  @keyframes cn-pop{from{opacity:0;transform:translateY(20px) scale(.9)}}
  .cn-confeti{position:absolute;left:50%;top:45%;pointer-events:none;animation:cn-burst 1.6s cubic-bezier(.15,.7,.35,1) forwards}
  @keyframes cn-burst{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}
    100%{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r)) scale(1);opacity:0}}
  .cn-reno{position:absolute;left:50%;top:34%;width:min(64vw,290px);transform-origin:50% 50%;margin-left:calc(min(64vw,290px) / -2);animation:cn-reno-in .8s cubic-bezier(.2,.8,.3,1) both}
  .cn-reno .bob{animation:cn-bob .64s ease-in-out infinite alternate}
  .cn-reno.sale{animation:cn-reno-out .75s cubic-bezier(.5,0,.8,.4) forwards}
  @keyframes cn-reno-in{from{transform:translateX(-110vw) rotate(-8deg)}}
  @keyframes cn-bob{from{transform:translateY(-8px) rotate(-3deg)}to{transform:translateY(8px) rotate(2deg)}}
  @keyframes cn-reno-out{to{transform:translate(85vw,-55vh) scale(.3) rotate(-18deg);opacity:.15}}
  .cn-reno .carta{animation:cn-carta .64s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:20% 0}
  @keyframes cn-carta{from{transform:rotate(-6deg)}to{transform:rotate(10deg)}}
  .cn-cloud{position:absolute;left:0;height:26px;border-radius:999px;background:rgba(255,255,255,.13);animation:cn-cloud linear infinite}
  .cn-cloud::before{content:"";position:absolute;left:22%;top:-13px;width:42%;height:28px;border-radius:999px;background:inherit}
  @keyframes cn-cloud{from{transform:translateX(110vw)}to{transform:translateX(-140%)}}
  .cn-msg.sale{transition:opacity .4s;opacity:0}
  .chip-nino{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:9999px;background:#ecfdf5;color:#065f46;font-size:13px;font-weight:600;
    animation:cn-pop .4s both}
  .cn-loader{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;
    background:rgba(2,6,23,.55);backdrop-filter:blur(3px);color:#fff;font-weight:600;font-size:14px}
  @media (prefers-reduced-motion: reduce){.gift .hop,.gift .shadow,.regalo-shake{animation:none}.gift .spark{display:none}.gift .lid{animation-duration:2.6s}}
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const GIFT_INNER = '<div class="hop"><div class="lid"><span class="bow"></span></div><div class="box"></div>' +
    '<span class="spark s1">✦</span><span class="spark s2">✦</span><span class="spark s3">✦</span></div><span class="shadow"></span>';
  const GIFT = `<div class="gift" aria-hidden="true">${GIFT_INNER}</div>`;
  // Completa los regalos que ya están en la página (cargador y tarjeta de éxito)
  document.querySelectorAll('.gift').forEach(g => g.innerHTML = GIFT_INNER);

  /* ---------------- Trineo (SVG propio) ---------------- */
  function reno(x, y, narizRoja) {
    const c = '#8b5a2b', claro = '#c08a55';
    return `<g transform="translate(${x},${y})">
      <g class="legs-a" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round">
        <path d="M15 6 L28 15 L35 13"/><path d="M-17 5 L-31 12 L-38 10"/></g>
      <g class="legs-b" fill="none" stroke="#6f4520" stroke-width="4.5" stroke-linecap="round">
        <path d="M10 8 L21 19"/><path d="M-12 8 L-25 19"/></g>
      <ellipse cx="-27" cy="-6" rx="5" ry="3.5" fill="#fff"/>
      <ellipse cx="0" cy="0" rx="26" ry="11.5" fill="${c}"/>
      <ellipse cx="2" cy="5" rx="17" ry="5" fill="${claro}"/>
      <path d="M16 -6 L29 -24 L37 -19 L25 3 Z" fill="${c}"/>
      <path d="M17 -2 L22 -1" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>
      <circle cx="20" cy="2" r="2.5" fill="#fbbf24"/>
      <g fill="none" stroke="#e7c08f" stroke-width="2.6" stroke-linecap="round">
        <path d="M32 -28 L28 -41 M28 -41 L22 -46 M28 -41 L32 -49 M29.5 -35 L24 -37"/>
        <path d="M37 -27 L39 -40 M39 -40 L36 -48 M39 -40 L45 -44"/></g>
      <ellipse cx="31" cy="-28" rx="4" ry="2" fill="${c}" transform="rotate(-30 31 -28)"/>
      <ellipse cx="37" cy="-23" rx="9.5" ry="6.5" fill="${c}"/>
      <ellipse cx="45" cy="-21" rx="5" ry="3.6" fill="${claro}"/>
      <circle cx="${narizRoja ? 49.5 : 49}" cy="-21.5" r="${narizRoja ? 3.4 : 2}" fill="${narizRoja ? '#ef4444' : '#3f2a17'}"/>
      ${narizRoja ? '<circle cx="49.5" cy="-21.5" r="6" fill="#ef4444" opacity=".25"/>' : ''}
      <circle cx="38" cy="-25" r="1.4" fill="#111827"/>
    </g>`;
  }

  const SLEIGH_SVG = `
  <svg viewBox="0 0 440 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Papá Noel en su trineo con renos">
    <!-- riendas -->
    <path d="M128 50 Q170 40 205 52 Q250 40 300 44" fill="none" stroke="#fbbf24" stroke-width="1.6"/>
    <path d="M128 50 Q190 70 228 62 M228 62 Q290 62 322 56" fill="none" stroke="#fbbf24" stroke-width="1.2" opacity=".8"/>
    ${reno(212, 70, false)}
    ${reno(318, 62, true)}
    <!-- saco de regalos -->
    <g>
      <rect x="30" y="20" width="16" height="14" rx="2" fill="#22c55e"/><rect x="36" y="20" width="4" height="14" fill="#fde047"/>
      <rect x="48" y="14" width="14" height="18" rx="2" fill="#3b82f6"/><rect x="48" y="21" width="14" height="4" fill="#fde047"/>
      <ellipse cx="46" cy="46" rx="22" ry="18" fill="#a16207"/>
      <path d="M32 32 Q46 26 60 32" stroke="#713f12" stroke-width="3" fill="none"/>
    </g>
    <!-- Papá Noel -->
    <g>
      <ellipse cx="88" cy="58" rx="17" ry="16" fill="#dc2626"/>
      <rect x="72" y="58" width="32" height="6" fill="#111827"/><rect x="85" y="57" width="7" height="8" rx="1" fill="#fbbf24"/>
      <path d="M98 50 L118 46" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>
      <circle cx="121" cy="46" r="5" fill="#15803d"/>
      <circle cx="93" cy="34" r="9.5" fill="#fcd5b5"/>
      <path d="M83 36 Q84 52 95 52 Q105 50 103 36 Q99 42 93 42 Q87 42 83 36 Z" fill="#fff"/>
      <circle cx="97" cy="31" r="1.4" fill="#111827"/>
      <circle cx="101" cy="35" r="2.4" fill="#fca5a5"/>
      <path d="M82 28 Q90 10 108 14 L114 22 Q100 18 100 26 Z" fill="#dc2626"/>
      <circle cx="115" cy="23" r="4" fill="#fff"/>
      <rect x="80" y="24" width="23" height="6" rx="3" fill="#fff"/>
    </g>
    <!-- trineo -->
    <path d="M14 40 C8 40 8 48 11 55 L22 84 C24 89 28 91 34 91 L114 91 C122 91 127 87 130 80 L136 62 L44 62 L36 40 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="2"/>
    <path d="M18 54 C26 52 30 60 26 66" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 80 L128 80" stroke="#fbbf24" stroke-width="3"/>
    <path d="M40 91 L40 104 M110 91 L110 104" stroke="#fbbf24" stroke-width="3"/>
    <path d="M18 104 L124 104 C140 104 146 94 138 86" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
  </svg>`;

  const RENO_CARTA_SVG = `
  <svg viewBox="-52 -58 136 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Reno llevando una carta">
    <g class="bob">
      ${reno(0, 0, true)}
      <g transform="translate(44,-18) rotate(14)"><g class="carta">
        <rect x="0" y="2" width="26" height="18" rx="2" fill="#fff" stroke="#cbd5e1" stroke-width="1"/>
        <path d="M0.5 3 L13 12 L25.5 3" fill="none" stroke="#94a3b8" stroke-width="1.2"/>
        <circle cx="13" cy="12" r="3.6" fill="#dc2626"/>
        <path d="M11.6 11.4 a1.1 1.1 0 0 1 1.4 -0.6 a1.1 1.1 0 0 1 1.4 0.6 q0 1 -1.4 2 q-1.4 -1 -1.4 -2z" fill="#fecaca"/>
        <path d="M2 0 L6 3" stroke="#8b5a2b" stroke-width="2" stroke-linecap="round"/>
      </g></g>
    </g>
  </svg>`;

  const esperar = ms => new Promise(r => setTimeout(r, ms));

  function crearCielo() {
    const ov = document.createElement('div');
    ov.className = 'cn-overlay';
    ov.setAttribute('role', 'status');
    let stars = '';
    for (let i = 0; i < 45; i++) {
      stars += `<span class="cn-star" style="left:${Math.random() * 100}%;top:${Math.random() * 70}%;animation-delay:${(Math.random() * 1.6).toFixed(2)}s;opacity:${(0.4 + Math.random() * 0.6).toFixed(2)}"></span>`;
    }
    ov.innerHTML = `${stars}<div class="cn-moon"></div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('on'));
    return ov;
  }

  // Estela de estrellas que sale de un elemento (fx, fy = posición relativa dentro del elemento)
  function estela(ov, el, fx, fy, dx) {
    return setInterval(() => {
      const r = el.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'cn-trail';
      s.textContent = Math.random() < 0.7 ? '✦' : '❄';
      s.style.left = (r.left + r.width * fx + Math.random() * 14) + 'px';
      s.style.top = (r.top + r.height * fy + Math.random() * 12) + 'px';
      s.style.setProperty('--dx', (dx - Math.random() * 40) + 'px');
      ov.appendChild(s);
      setTimeout(() => s.remove(), 1100);
    }, 45);
  }

  // Reno llevando la carta mientras se envía la inscripción
  let envio = null;
  window.enviando = {
    iniciar() {
      if (reduceMotion || envio) return;
      const ov = crearCielo();
      let nubes = '';
      for (let i = 0; i < 7; i++) {
        const dur = 1.4 + Math.random() * 1.8;
        nubes += `<span class="cn-cloud" style="top:${12 + Math.random() * 70}%;width:${70 + Math.random() * 110}px;` +
          `animation-duration:${dur.toFixed(2)}s;animation-delay:-${(Math.random() * dur).toFixed(2)}s"></span>`;
      }
      ov.insertAdjacentHTML('beforeend', `${nubes}<div class="cn-reno">${RENO_CARTA_SVG}</div>
        <div class="cn-msg">🦌 Un reno lleva tu carta al Polo Norte<span class="puntos"></span><small>Estamos guardando tu inscripción</small></div>`);
      const reno = ov.querySelector('.cn-reno');
      envio = { ov, reno, trail: estela(ov, reno, 0.12, 0.62, -90), t0: performance.now() };
      if (window.sonarCascabeles) window.sonarCascabeles(1.6);
    },
    // ok=true: el reno sale volando y devuelve el cielo para seguir con Papá Noel; ok=false: se cierra.
    async terminar(ok) {
      if (!envio) return null;
      const e = envio;
      envio = null;
      const falta = 1800 - (performance.now() - e.t0);
      if (falta > 0) await esperar(falta);
      if (!ok) {
        clearInterval(e.trail);
        e.ov.classList.remove('on');
        await esperar(400);
        e.ov.remove();
        return null;
      }
      e.reno.classList.add('sale');
      e.ov.querySelector('.cn-msg').classList.add('sale');
      await esperar(750);
      clearInterval(e.trail);
      e.ov.querySelectorAll('.cn-reno, .cn-cloud, .cn-msg').forEach(n => n.remove());
      return e.ov;
    }
  };

  /* ---------------- API ---------------- */

  let loaderEl = null;
  window.regalo = {
    html: GIFT,
    // Pantalla de carga con regalo (true/false)
    cargando(on, texto) {
      if (on && !loaderEl) {
        loaderEl = document.createElement('div');
        loaderEl.className = 'cn-loader';
        loaderEl.innerHTML = GIFT + `<span>${(texto || 'Cargando').replace(/…$/, '')}<span class="puntos"></span></span>`;
        document.body.appendChild(loaderEl);
      } else if (!on && loaderEl) {
        loaderEl.remove();
        loaderEl = null;
      }
    }
  };

  // Vuelo de Papá Noel. Devuelve una promesa que termina al cerrarse (o al tocar la pantalla).
  window.celebrar = function (cieloPrevio) {
    if (window.sonarCelebracion && reduceMotion) window.sonarCelebracion();
    if (reduceMotion) return Promise.resolve();

    return new Promise((resolve) => {
      const ov = cieloPrevio || crearCielo();
      ov.insertAdjacentHTML('beforeend', `<div class="cn-sleigh">${SLEIGH_SVG}</div>
        <div class="cn-msg">¡Tu lista va camino al Polo Norte! 🎅<small>Toca para continuar</small></div>`);
      if (window.sonarCascabeles) window.sonarCascabeles(3.2);

      const sleigh = ov.querySelector('.cn-sleigh');
      const trail = setInterval(() => {
        const r = sleigh.getBoundingClientRect();
        const s = document.createElement('span');
        s.className = 'cn-trail';
        s.textContent = Math.random() < 0.7 ? '✦' : '❄';
        s.style.left = (r.left + r.width * 0.04 + Math.random() * 14) + 'px';
        s.style.top = (r.top + r.height * 0.78 + Math.random() * 12) + 'px';
        s.style.setProperty('--dx', (-20 - Math.random() * 40) + 'px');
        ov.appendChild(s);
        setTimeout(() => s.remove(), 1100);
      }, 45);

      let cerrado = false;
      const timers = [];
      function cerrar() {
        if (cerrado) return;
        cerrado = true;
        clearInterval(trail);
        timers.forEach(clearTimeout);
        ov.classList.remove('on');
        setTimeout(() => { ov.remove(); resolve(); }, 400);
      }

      // Al terminar el vuelo: explosión de regalos y confeti
      timers.push(setTimeout(() => {
        clearInterval(trail);
        if (window.sonarCelebracion) window.sonarCelebracion();
        const piezas = ['🎁', '⭐', '❄️', '🎄', '🎁', '✨'];
        const colores = ['#ef4444', '#22c55e', '#fbbf24', '#3b82f6', '#f472b6', '#fff'];
        for (let i = 0; i < 70; i++) {
          const p = document.createElement('span');
          p.className = 'cn-confeti';
          const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * Math.min(window.innerWidth, 520) * 0.6;
          p.style.setProperty('--x', Math.cos(ang) * dist + 'px');
          p.style.setProperty('--y', Math.sin(ang) * dist + 60 + 'px');
          p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
          if (i % 3 === 0) {
            p.textContent = piezas[i % piezas.length];
            p.style.fontSize = (18 + Math.random() * 16) + 'px';
          } else {
            p.style.cssText += `width:${6 + Math.random() * 6}px;height:${10 + Math.random() * 8}px;background:${colores[i % colores.length]};border-radius:2px`;
          }
          ov.appendChild(p);
        }
      }, 3000));
      timers.push(setTimeout(cerrar, 4700));
      ov.addEventListener('click', cerrar);
    });
  };
})();
