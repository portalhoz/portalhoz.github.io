// Motor de los manuales: cada página define su lista de pestañas con estas ayudas y llama a mostrarManual(lista).
(function () {
  const I = {
    casa: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    cel: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    caja: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    pers: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    grupo: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><circle cx="17" cy="7" r="2.5"/><path d="M17 12.5c3 0 5 1.6 5 4.5"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    peso: '<path d="M12 3v18M16 7c-1-1.5-2.5-2-4-2-2.5 0-4 1.3-4 3s1.5 2.5 4 3 4 1.4 4 3.2-1.6 2.8-4 2.8c-1.8 0-3.3-.7-4.2-2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    tel: '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    llave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    ojo: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
    carro: '<path d="M3 13l2-6h14l2 6v5h-3v-2H6v2H3z"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
    aviso: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    pata: '<circle cx="7" cy="9" r="2"/><circle cx="17" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="14" cy="5" r="2"/><path d="M12 12c-3 0-5 3-5 5.5 0 2 2 2.5 5 2.5s5-.5 5-2.5C17 15 15 12 12 12z"/>',
    mano: '<path d="M7 11l3-3 3 2 4-4 4 4-6 6-3-2-3 3z"/><path d="M3 13l4-2M14 16l-2 2"/>',
    graf: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    ajuste: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    nube: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.5 4.5 0 0 0 1 9z"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    libro: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/>',
    megafono: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
    herr: '<path d="M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/>',
    escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    tienda: '<path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
    voto: '<path d="M4 13h16v8H4z"/><path d="M8 13V5h8v8M10 9l2 2 3-4"/>',
    codigo: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 4l-4 16"/>',
    descarga: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
    luz: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>'
  };
  const ic = k => '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[k] || I.check) + '</svg></span>';
  window.M = {
    item: (k, t, d) => '<li>' + ic(k) + '<div><b>' + t + '</b><span>' + d + '</span></div></li>',
    items: (...xs) => '<ul class="items">' + xs.join('') + '</ul>',
    paso: (t, d) => '<li><div><b>' + t + '</b><span>' + (d || '') + '</span></div></li>',
    pasos: (...xs) => '<ol class="pasos">' + xs.join('') + '</ol>',
    leer: (c, t, d) => '<li class="' + c + '"><b>' + t + '</b><span>' + d + '</span></li>',
    leerLista: (...xs) => '<ul class="leer">' + xs.join('') + '</ul>',
    nota: (t, verde) => '<p class="nota' + (verde ? ' verde' : '') + '">' + t + '</p>',
    gran: (...pares) => '<div class="gran">' + pares.map(p => '<div><b>' + p[0] + '</b><span>' + p[1] + '</span></div>').join('') + '</div>',
    tabla: (enc, filas) => '<table class="tabla"><tr>' + enc.map(e => '<th>' + e + '</th>').join('') + '</tr>' + filas.map(f => '<tr>' + f.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table>',
    faq: (...pares) => '<div class="faq">' + pares.map(p => '<div><b>' + p[0] + '</b><p>' + p[1] + '</p></div>').join('') + '</div>',
    pc: (img, alt, pie) => '<div class="pc"><a class="marco" href="img/' + img + '" target="_blank" rel="noopener" title="Ver en tamaño real"><img src="img/' + img + '" alt="' + alt + '" loading="lazy"></a><div class="base"></div><p class="pie">' + (pie ? pie + ' · ' : '') + 'toca la imagen para verla en grande</p></div>',
    cel: (img, alt, pie) => '<div><div class="cel"><img src="img/' + img + '" alt="' + alt + '" loading="lazy"></div>' + (pie ? '<p class="pie">' + pie + '</p>' : '') + '</div>',
    // La misma pantalla en computador y en celular; el botón «Ver en celular» de arriba cambia cuál se ve
    ambos: (imgPc, imgCel, alt, pie) => '<div class="vista">' + M.pc(imgPc, alt, pie) + '<div class="celv"><div class="cel"><img src="img/' + imgCel + '" alt="' + alt + ' (celular)" loading="lazy"></div>' + (pie ? '<p class="pie">' + pie + '</p>' : '') + '</div></div>',
    dos: (a, b, pie) => '<div><div class="dos"><div class="cel"><img src="img/' + a[0] + '" alt="' + a[1] + '" loading="lazy"></div><div class="cel"><img src="img/' + b[0] + '" alt="' + b[1] + '" loading="lazy"></div></div>' + (pie ? '<p class="pie">' + pie + '</p>' : '') + '</div>'
  };
  window.mostrarManual = function (S) {
    const tabs = document.getElementById('tabs'), main = document.getElementById('main');
    tabs.innerHTML = S.map((s, i) => '<button role="tab" type="button" id="t-' + s.id + '" aria-controls="main" data-i="' + i + '">' + s.t + '</button>').join('');
    let actual = 0;
    // Vista computador / celular (solo en manuales con «ambos»): se recuerda en este equipo; en pantallas angostas, celular
    const btnVista = document.getElementById('vistaBtn');
    let enCel = false;
    if (btnVista) {
      let guardada = null;
      try { guardada = localStorage.getItem('ph_manual_vista'); } catch (e) {}
      enCel = guardada ? guardada === 'cel' : window.innerWidth < 700;
      const pintarBtn = () => { document.documentElement.classList.toggle('ver-cel', enCel); btnVista.textContent = enCel ? 'Ver en computador' : 'Ver en celular'; };
      pintarBtn();
      btnVista.onclick = () => { enCel = !enCel; try { localStorage.setItem('ph_manual_vista', enCel ? 'cel' : 'pc'); } catch (e) {} pintarBtn(); ver(actual, false); };
    }
    function ver(i, moverHash) {
      actual = Math.max(0, Math.min(S.length - 1, i));
      const s = S[actual];
      const esVista = s.p && s.p.indexOf('class="vista"') !== -1;
      const clase = !s.p ? ' solo' : ((esVista ? enCel : s.p.indexOf('class="cel"') !== -1) ? ' celular' : '');
      main.innerHTML = '<section class="panel' + clase + '" role="tabpanel" aria-labelledby="t-' + s.id + '"><div><h2>' + s.h + '</h2>' + (s.l ? '<p class="lead">' + s.l + '</p>' : '') + s.x + '</div>' + (s.p || '') + '</section>';
      tabs.querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-selected', k === actual ? 'true' : 'false'); b.tabIndex = k === actual ? 0 : -1; });
      const b = tabs.children[actual]; if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      document.getElementById('cuenta').textContent = (actual + 1) + ' de ' + S.length;
      document.getElementById('ant').disabled = actual === 0;
      document.getElementById('sig').disabled = actual === S.length - 1;
      if (moverHash) { history.replaceState(null, '', '#' + s.id); window.scrollTo({ top: 0 }); }
    }
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ver(+b.dataset.i, true); });
    document.getElementById('ant').onclick = () => ver(actual - 1, true);
    document.getElementById('sig').onclick = () => ver(actual + 1, true);
    document.addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); ver(actual + 1, true); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); ver(actual - 1, true); }
      if (e.key === 'Home') ver(0, true);
      if (e.key === 'End') ver(S.length - 1, true);
    });
    const pant = document.getElementById('pant');
    if (pant) pant.onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} };
    const desdeHash = () => { const k = S.findIndex(s => '#' + s.id === location.hash); ver(k < 0 ? 0 : k, false); };
    window.addEventListener('hashchange', desdeHash);
    desdeHash();
  };
})();
