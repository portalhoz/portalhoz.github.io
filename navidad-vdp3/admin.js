// Panel de administración (mismo enlace, sección #admin, protegida con clave)
(() => {
  const PIN_KEY = 'navidad_admin_pin';
  // Paleta validada (CVD-safe). El color sigue a la categoría en todas las gráficas.
  const C = { nina: '#f47230', nino: '#257de0', unisex: '#00b894', single: '#047857', grid: '#e2e8f0', text: '#475569' };
  const GIFT_COLORS = { 'Para niña': C.nina, 'Para niño': C.nino, 'Unisex': C.unisex };
  const $ = id => document.getElementById(id);
  const esc = util.escapeHtml;

  let pin = null;
  let registros = [], filtrados = [], unidades = [], config = null;
  const charts = {};

  /* ---------------- Sesión ---------------- */

  function pinGuardado() { return localStorage.getItem(PIN_KEY) || sessionStorage.getItem(PIN_KEY); }
  function guardarPin(p, recordar) {
    sessionStorage.setItem(PIN_KEY, p);
    if (recordar) localStorage.setItem(PIN_KEY, p); else localStorage.removeItem(PIN_KEY);
  }
  function borrarPin() { localStorage.removeItem(PIN_KEY); sessionStorage.removeItem(PIN_KEY); pin = null; }

  function mostrarLogin(msg) {
    router.mostrar('vista-login');
    $('login-error').hidden = !msg;
    $('login-error').textContent = msg || '';
    setTimeout(() => $('input-pin').focus(), 50);
  }

  async function cargar(p, recordar) {
    $('btn-login').disabled = $('btn-refresh').disabled = true;
    $('btn-login').textContent = 'Verificando…';
    if (window.regalo) regalo.cargando(true, 'Abriendo el panel…');
    try {
      const res = await apiPost({ action: 'admin', pin: p });
      if (!res.ok) {
        if (res.authError) borrarPin();
        return mostrarLogin(res.error || 'Acceso denegado.');
      }
      pin = p;
      if (recordar !== undefined) guardarPin(p, recordar);
      registros = res.registros || [];
      unidades = res.unidades || [];
      config = res.config;
      aplicarTextos(config);
      router.mostrar('vista-admin');
      $('last-update').textContent = 'Actualizado ' + new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
      pintarConfig();
      pintarTodo();
    } catch (e) {
      mostrarLogin('Error de conexión con Google Apps Script.');
    } finally {
      if (window.regalo) regalo.cargando(false);
      $('btn-login').disabled = $('btn-refresh').disabled = false;
      $('btn-login').textContent = '🔓 Ingresar al Panel';
    }
  }

  window.admin = {
    entrar() {
      const p = pin || pinGuardado();
      if (p) cargar(p); else mostrarLogin();
    }
  };

  $('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const p = $('input-pin').value.trim();
    if (p) cargar(p, $('input-recordar').checked);
  });
  $('btn-refresh').addEventListener('click', () => pin && cargar(pin));
  $('btn-logout').addEventListener('click', () => {
    borrarPin();
    registros = [];
    $('input-pin').value = '';
    location.hash = '';
  });

  /* ---------------- Dashboard ---------------- */

  function pintarTodo() {
    const count = (k, v) => registros.filter(r => r[k] === v).length;
    const aptosConNinos = new Set(registros.map(r => r.unit)).size;
    $('kpi-total').textContent = registros.length;
    $('kpi-units').textContent = aptosConNinos;
    $('kpi-units-sub').textContent = unidades.length
      ? `de ${unidades.length} (${Math.round(aptosConNinos * 100 / unidades.length)}%)`
      : 'Unidades únicas registradas';
    $('kpi-sex').textContent = `${count('sex', 'Niña')} / ${count('sex', 'Niño')}`;
    $('kpi-gift').textContent = `${count('giftType', 'Para niña')} / ${count('giftType', 'Para niño')} / ${count('giftType', 'Unisex')}`;
    $('estado-inscripciones').textContent = config.abierto ? '🟢 Inscripciones abiertas' : '🔴 Inscripciones cerradas';
    pintarEstado(aptosConNinos);

    const torres = [...new Set([...unidades.map(util.torreDe), ...registros.map(r => r.tower)].filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    const actual = $('filter-tower').value;
    $('filter-tower').innerHTML = '<option value="">Todas las torres</option>' +
      torres.map(t => `<option value="${esc(t)}">Torre ${esc(t)}</option>`).join('');
    if (torres.includes(actual)) $('filter-tower').value = actual;

    pintarGraficas();
    filtrar();
  }

  let chartPromesa = null;
  function cargarChart() {
    if (!chartPromesa) {
      chartPromesa = new Promise((ok, fallo) => {
        const sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.6/dist/chart.umd.min.js';
        sc.onload = ok;
        sc.onerror = () => { chartPromesa = null; sc.remove(); fallo(); };
        document.head.appendChild(sc);
      });
    }
    return chartPromesa;
  }

  function makeChart(id, cfg) {
    if (charts[id]) charts[id].destroy();
    charts[id] = new Chart($(id), cfg);
  }
  const baseTooltip = { padding: 10, cornerRadius: 8, displayColors: true, boxPadding: 4 };
  const countAxis = { beginAtZero: true, ticks: { precision: 0 }, grid: { color: C.grid }, border: { display: false } };

  function dona(id, labels, data, colors) {
    const total = data.reduce((a, b) => a + b, 0);
    const pct = v => total ? Math.round(v * 100 / total) : 0;
    makeChart(id, {
      type: 'doughnut',
      data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 2, borderColor: '#ffffff', hoverOffset: 6 }] },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '58%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12, padding: 14, font: { size: 12 },
              generateLabels: (chart) => Chart.overrides.doughnut.plugins.legend.labels.generateLabels(chart)
                .map((l, i) => ({ ...l, text: `${labels[i]}: ${data[i]} (${pct(data[i])}%)` }))
            }
          },
          tooltip: { ...baseTooltip, callbacks: { label: (c) => ` ${c.label}: ${c.raw} (${pct(c.raw)}%)` } }
        }
      }
    });
  }

  function barras(id, labels, data, horizontal) {
    makeChart(id, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Niños', data, backgroundColor: C.single, borderRadius: 4, borderSkipped: 'start', maxBarThickness: 36 }] },
      options: {
        responsive: true, maintainAspectRatio: false, indexAxis: horizontal ? 'y' : 'x',
        plugins: { legend: { display: false }, tooltip: { ...baseTooltip, displayColors: false, callbacks: { label: (c) => ` ${c.raw} niño(s)` } } },
        scales: horizontal
          ? { x: countAxis, y: { grid: { display: false }, border: { display: false } } }
          : { y: countAxis, x: { grid: { display: false }, border: { display: false } } }
      }
    });
  }

  function pintarGraficas() {
    if (!window.Chart) {
      // Chart.js solo se descarga al abrir el panel (los vecinos no lo necesitan)
      cargarChart().then(pintarGraficas).catch(() => {
        document.querySelectorAll('#vista-admin canvas').forEach(c => {
          c.hidden = true;
          if (!c.parentElement.querySelector('.chart-error')) {
            c.insertAdjacentHTML('afterend', '<p class="chart-error h-full flex items-center justify-center text-xs text-slate-400 text-center px-4">' +
              'No se pudieron cargar las gráficas (conexión lenta). Toca «Actualizar» para reintentar.</p>');
          }
        });
      });
      return;
    }
    document.querySelectorAll('#vista-admin .chart-error').forEach(p => p.remove());
    document.querySelectorAll('#vista-admin canvas').forEach(c => { c.hidden = false; });
    Chart.defaults.font.family = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    Chart.defaults.color = C.text;

    const ninas = new Array(13).fill(0), ninos = new Array(13).fill(0);
    const grupos = [0, 0, 0, 0];
    const porTorre = {};
    registros.forEach(r => {
      const age = Number(r.age);
      if (age >= 0 && age <= 12) {
        (r.sex === 'Niña' ? ninas : ninos)[age]++;
        grupos[age <= 2 ? 0 : age <= 5 ? 1 : age <= 9 ? 2 : 3]++;
      }
      const t = r.tower || '—';
      porTorre[t] = (porTorre[t] || 0) + 1;
    });

    const bar = (label, data, color) => ({ label, data, backgroundColor: color, borderRadius: 4, borderSkipped: 'start', borderColor: '#fff', borderWidth: { top: 2 }, maxBarThickness: 40 });
    makeChart('chart-ages', {
      type: 'bar',
      data: { labels: Array.from({ length: 13 }, (_, i) => i === 0 ? '<1' : String(i)), datasets: [bar('Niñas', ninas, C.nina), bar('Niños', ninos, C.nino)] },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, padding: 14, font: { size: 12 } } },
          tooltip: {
            ...baseTooltip,
            callbacks: {
              title: (it) => `Edad: ${it[0].dataIndex === 0 ? 'menor de 1 año' : it[0].label + ' años'}`,
              label: (c) => ` ${c.dataset.label}: ${c.raw}`,
              footer: (it) => `Total: ${it.reduce((a, i) => a + i.raw, 0)}`
            }
          }
        },
        scales: {
          x: { stacked: true, grid: { display: false }, border: { display: false }, title: { display: true, text: 'Edad (años)' } },
          y: { ...countAxis, stacked: true }
        }
      }
    });

    const sum = a => a.reduce((x, y) => x + y, 0);
    dona('chart-sex', ['Niñas', 'Niños'], [sum(ninas), sum(ninos)], [C.nina, C.nino]);
    const tipos = ['Para niña', 'Para niño', 'Unisex'];
    dona('chart-gift', tipos, tipos.map(g => registros.filter(r => r.giftType === g).length), tipos.map(g => GIFT_COLORS[g]));
    barras('chart-groups', ['0–2 Bebé', '3–5 Infancia', '6–9 Niñez', '10–12 Preadol.'], grupos, true);
    const tk = Object.keys(porTorre).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    barras('chart-towers', tk.map(t => 'T' + t), tk.map(t => porTorre[t]), false);
  }

  function filtrar() {
    const q = $('filter-search').value.trim().toLowerCase();
    const tower = $('filter-tower').value, grp = $('filter-group').value, sex = $('filter-sex').value;
    const rangos = { '0-2': [0, 2], '3-5': [3, 5], '6-9': [6, 9], '10-12': [10, 12] };
    filtrados = registros.filter(r => {
      if (tower && r.tower !== tower) return false;
      if (sex && r.sex !== sex) return false;
      if (grp) { const [a, b] = rangos[grp]; if (r.age < a || r.age > b) return false; }
      if (q && !`${r.unit} ${r.name} ${r.guardian} ${r.giftType} ${r.wish}`.toLowerCase().includes(q)) return false;
      return true;
    });
    $('table-count-label').textContent = `Mostrando ${filtrados.length} de ${registros.length} registros`;
    const edad = a => a === 0 ? '<1 año' : a + (a === 1 ? ' año' : ' años');

    if (!filtrados.length) {
      const vacio = '<p class="py-8 text-center text-sm text-slate-400">No hay registros que coincidan.</p>';
      $('table-body').innerHTML = `<tr><td colspan="8">${vacio}</td></tr>`;
      $('card-list').innerHTML = vacio;
      return;
    }
    $('table-body').innerHTML = filtrados.map(r => `
      <tr class="hover:bg-slate-50">
        <td class="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">${esc(r.unit)}</td>
        <td class="py-3 px-4 font-semibold text-slate-800">${esc(r.name)}</td>
        <td class="py-3 px-4 text-center"><span class="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold whitespace-nowrap">${edad(r.age)}</span></td>
        <td class="py-3 px-4 whitespace-nowrap">${esc(r.sex)}</td>
        <td class="py-3 px-4 whitespace-nowrap">${esc(r.giftType)}</td>
        <td class="py-3 px-4 text-slate-600 max-w-xs truncate" title="${esc(r.wish)}">${esc(r.wish || '—')}</td>
        <td class="py-3 px-4 whitespace-nowrap">${esc(r.guardian)}<br><span class="text-slate-400">${esc(r.phone)}</span></td>
        <td class="py-3 px-4 text-slate-400 whitespace-nowrap">${esc(r.fecha)}</td>
      </tr>`).join('');
    $('card-list').innerHTML = filtrados.map(r => `
      <div class="p-4 space-y-1.5">
        <div class="flex items-start justify-between gap-2">
          <p class="font-bold text-slate-900 text-sm">${esc(r.name)}</p>
          <span class="shrink-0 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">${edad(r.age)}</span>
        </div>
        <p class="text-xs text-slate-600"><strong>${esc(r.unit)}</strong> · ${esc(r.sex)} · 🎁 ${esc(r.giftType)}</p>
        ${r.wish ? `<p class="text-xs text-slate-500 italic">“${esc(r.wish)}”</p>` : ''}
        <p class="text-[11px] text-slate-400">${esc(r.guardian)} · <a class="underline" href="tel:${esc(String(r.phone).replace(/\s/g, ''))}">${esc(r.phone)}</a> · ${esc(r.fecha)}</p>
      </div>`).join('');
  }

  $('filter-search').addEventListener('input', filtrar);
  ['filter-tower', 'filter-group', 'filter-sex'].forEach(id => $(id).addEventListener('change', filtrar));

  $('btn-export-csv').addEventListener('click', () => {
    if (!filtrados.length) return;
    const headers = ['Unidad', 'Torre', 'Apartamento', 'Nombre Niño', 'Edad', 'Grupo Etario', 'Sexo', 'Tipo de Regalo', 'Deseo / Nota', 'Acudiente', 'Teléfono', 'Fecha Registro'];
    const rows = [headers.join(';')];
    filtrados.forEach(r => rows.push(
      [r.unit, r.tower, r.apt, r.name, r.age, r.ageGroup, r.sex, r.giftType, r.wish, r.guardian, r.phone, r.fecha]
        .map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')));
    const blob = new Blob(['﻿' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Regalos_Navidad_${config.anio}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  /* ---------------- Abrir / cerrar inscripciones ---------------- */

  let relojEstado = null;
  function pintarEstado(aptos) {
    const bar = $('estado-bar'), btn = $('btn-abrir-cerrar');
    const n = registros.length;
    const pintar = () => {
      const cierre = util.fecha(config.cierre);
      if (config.abierto) {
        bar.className = bar.className.replace(/bg-\S+ border-\S+/g, '') + ' bg-emerald-50 border-emerald-200';
        $('estado-icono').textContent = '🟢';
        $('estado-titulo').textContent = 'Inscripciones abiertas';
        $('estado-titulo').className = 'font-extrabold text-sm sm:text-base text-emerald-900';
        $('estado-sub').className = 'text-xs mt-0.5 text-emerald-800';
        $('estado-sub').textContent = cierre
          ? `Cierre automático: ${util.fmtFecha(cierre)} (faltan ${util.faltan(cierre - Date.now())}).`
          : 'Sin fecha de cierre: ciérralas cuando termine la convocatoria para hacer el conteo final.';
        btn.textContent = '🔒 Cerrar inscripciones';
        btn.className = btn.className.replace(/bg-\S+ hover:bg-\S+/g, '') + ' bg-red-700 hover:bg-red-800';
        if (cierre && cierre <= Date.now()) cargar(pin); // se acaba de vencer: refrescar desde el servidor
      } else {
        bar.className = bar.className.replace(/bg-\S+ border-\S+/g, '') + ' bg-red-50 border-red-200';
        $('estado-icono').textContent = '🔴';
        $('estado-titulo').textContent = `Inscripciones cerradas · Conteo final: ${n} ${n === 1 ? 'niño' : 'niños'} en ${aptos} apto${aptos === 1 ? '' : 's'}`;
        $('estado-titulo').className = 'font-extrabold text-sm sm:text-base text-red-900';
        $('estado-sub').className = 'text-xs mt-0.5 text-red-800';
        const cuando = util.fecha(config.cerradoEn);
        $('estado-sub').textContent = (cuando ? `Cerradas el ${util.fmtFecha(cuando)}${config.vencido ? ' (cierre automático)' : ''} · ` : '') +
          'Los vecinos ya no pueden inscribir más niños.';
        btn.textContent = '🔓 Reabrir inscripciones';
        btn.className = btn.className.replace(/bg-\S+ hover:bg-\S+/g, '') + ' bg-emerald-700 hover:bg-emerald-800';
      }
    };
    clearInterval(relojEstado);
    pintar();
    if (config.abierto && util.fecha(config.cierre)) relojEstado = setInterval(pintar, 30000);
  }

  $('btn-abrir-cerrar').addEventListener('click', async () => {
    const abrir = !config.abierto;
    const n = registros.length, aptos = new Set(registros.map(r => r.unit)).size;
    const msg = abrir
      ? '¿Reabrir las inscripciones?\n\nLos vecinos podrán volver a inscribir niños y el conteo final puede cambiar.' +
        (config.vencido ? '\nSe quitará la fecha de cierre automático, que ya pasó.' : '')
      : `¿Cerrar las inscripciones ahora?\n\nConteo final: ${n} niños en ${aptos} apartamentos.\n` +
        'Los vecinos verán «Inscripciones cerradas» y ya no podrán inscribir más niños.';
    if (!confirm(msg)) return;
    const btn = $('btn-abrir-cerrar');
    btn.disabled = true;
    btn.textContent = abrir ? 'Abriendo…' : 'Cerrando…';
    try {
      const res = await apiPost({ action: 'abrirCerrar', pin, abierto: abrir });
      if (!res.ok) {
        if (res.authError) { borrarPin(); return mostrarLogin(res.error); }
        alert(res.error || 'No se pudo cambiar el estado.');
        return pintarTodo();
      }
      registros = res.registros || [];
      unidades = res.unidades || [];
      config = res.config;
      pintarConfig();
      pintarTodo();
    } catch (e) {
      alert('Error de conexión. Intenta de nuevo.');
      pintarTodo();
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------------- Configuración ---------------- */

  function pintarConfig() {
    $('cfg-conjunto').value = config.conjunto;
    $('cfg-anio').value = config.anio;
    $('cfg-abierto').checked = config.abiertoManual !== undefined ? !!config.abiertoManual : !!config.abierto;
    $('cfg-cierre').value = config.cierre || '';
    $('cfg-unidades').value = unidades.join(', ');
    contarDetectadas();
    if (!unidades.length) $('config-panel').open = true;
  }

  function contarDetectadas() {
    const lista = util.parsearUnidades($('cfg-unidades').value);
    const torres = new Set(lista.map(util.torreDe)).size;
    $('cfg-detectadas').textContent = lista.length
      ? `✅ Detectados ${lista.length} apartamentos en ${torres} torre(s).`
      : 'Sin lista: el formulario pedirá torre y apartamento a mano.';
    return lista;
  }

  function cfgMsg(texto, ok) {
    const el = $('cfg-msg');
    el.hidden = false;
    el.textContent = texto;
    el.className = 'text-sm font-semibold rounded-xl px-3 py-2 ' + (ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700');
  }

  $('cfg-unidades').addEventListener('input', contarDetectadas);
  $('btn-quitar-cierre').addEventListener('click', () => { $('cfg-cierre').value = ''; });
  $('cfg-archivo').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    $('cfg-unidades').value = await f.text();
    contarDetectadas();
    e.target.value = '';
  });

  $('config-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const lista = contarDetectadas();
    if (!lista.length && unidades.length && !confirm('La lista de apartamentos quedará vacía. ¿Continuar?')) return;
    const btn = $('btn-guardar-config');
    btn.disabled = true;
    btn.textContent = 'Guardando…';
    try {
      const res = await apiPost({
        action: 'guardarConfig', pin,
        conjunto: $('cfg-conjunto').value.trim(),
        anio: Number($('cfg-anio').value),
        abierto: $('cfg-abierto').checked,
        cierre: $('cfg-cierre').value,
        unidades: lista
      });
      if (!res.ok) {
        if (res.authError) { borrarPin(); return mostrarLogin(res.error); }
        return cfgMsg(res.error || 'No se pudo guardar.', false);
      }
      config = res.config;
      unidades = res.unidades;
      aplicarTextos(config);
      pintarConfig();
      pintarTodo();
      cfgMsg(`Configuración guardada: ${unidades.length} apartamentos.`, true);
    } catch (err) {
      cfgMsg('Error de conexión. Intenta de nuevo.', false);
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 Guardar configuración';
    }
  });

  $('btn-nueva-temporada').addEventListener('click', async () => {
    const r = prompt(`Se archivarán los ${registros.length} registros actuales en una hoja aparte ("Registros ${config.anio}") ` +
      'y el listado quedará vacío. Los datos NO se borran.\n\nEscribe ARCHIVAR para confirmar:');
    if (!r || r.trim().toUpperCase() !== 'ARCHIVAR') return;
    try {
      const res = await apiPost({ action: 'nuevaTemporada', pin });
      if (!res.ok) return cfgMsg(res.error || 'No se pudo archivar.', false);
      cfgMsg(`Registros archivados en la hoja "${res.archivada}". Recuerda actualizar el año.`, true);
      cargar(pin);
    } catch (err) {
      cfgMsg('Error de conexión. Intenta de nuevo.', false);
    }
  });
})();
