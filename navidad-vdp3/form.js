// Formulario público de inscripción (sin contraseña)
(() => {
  const MAX = 10;
  const $ = id => document.getElementById(id);
  const form = $('form'), lista = $('lista-ninos'), tpl = $('tpl-nino');
  const btnAgregar = $('btn-agregar'), btnEnviar = $('btn-enviar'), errorEl = $('error');
  const selTorre = $('torre'), selApto = $('apto'), txtTorre = $('torre-txt'), txtApto = $('apto-txt');
  let unidades = [];   // ['T1-101', ...]; vacío = torre/apto libres
  let seq = 0;

  // Textos de conjunto/año compartidos con el panel
  window.aplicarTextos = function (cfg) {
    document.querySelectorAll('.txt-conjunto').forEach(e => e.textContent = cfg.conjunto);
    document.querySelectorAll('.txt-anio').forEach(e => e.textContent = cfg.anio);
    document.title = `Regalos de Navidad ${cfg.anio} — ${cfg.conjunto}`;
  };

  function estado(id) {
    ['form-cargando', 'form-cerrado', 'form-error-carga', 'form', 'exito'].forEach(v => $(v).hidden = v !== id);
  }

  // La configuración se guarda en el celular: la próxima vez el formulario abre al instante
  // y se actualiza por detrás (útil con datos móviles lentos).
  const CACHE_KEY = 'navidad_config_v1';
  const CACHE_MAX = 3 * 24 * 3600 * 1000;

  function leerCache() {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return c && Date.now() - c.t < CACHE_MAX ? c.d : null;
    } catch (e) { return null; }
  }
  function guardarCache(d) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), d })); } catch (e) { /* sin espacio */ }
  }

  async function conReintentos(fn, intentos) {
    for (let i = 0; ; i++) {
      try { return await fn(); } catch (e) {
        if (i >= intentos - 1) throw e;
        await new Promise(r => setTimeout(r, 1500 * (i + 1)));
      }
    }
  }

  function aplicarConfig(res) {
    aplicarTextos(res);
    if (!$('exito').hidden) return; // no interrumpir la confirmación
    if (!res.abierto) return mostrarCerrado(res.cerradoEn);
    configurarAviso(res.cierre);
    configurarUnidades(res.unidades || []);
    estado('form');
  }

  async function cargar() {
    const cache = leerCache();
    if (cache) aplicarConfig(cache); else estado('form-cargando');
    const lento = setTimeout(() => { $('cargando-lento').hidden = false; }, 6000);
    try {
      const res = await conReintentos(async () => {
        const r = await apiPost({ action: 'config' }, { timeout: 15000 });
        if (!r.ok) throw new Error(r.error);
        return r;
      }, 3);
      guardarCache(res);
      if (!cache || JSON.stringify(cache) !== JSON.stringify(res)) aplicarConfig(res);
    } catch (e) {
      if (!cache) estado('form-error-carga');
    } finally {
      clearTimeout(lento);
      $('cargando-lento').hidden = true;
    }
  }

  /* ---------- Cierre de inscripciones ---------- */
  let relojCierre = null;

  function mostrarCerrado(cuando) {
    clearInterval(relojCierre);
    const d = util.fecha(cuando);
    $('form-cerrado-detalle').textContent = d
      ? `Se cerraron el ${util.fmtFecha(d)}, cuando la administración hizo el conteo final de regalos.`
      : 'Ya no se reciben inscripciones porque la administración hizo el conteo final de regalos.';
    estado('form-cerrado');
  }

  // Fecha límite visible + cuenta regresiva (últimas 48 h); al vencer, cierra el formulario
  function configurarAviso(cierre) {
    clearInterval(relojCierre);
    const d = util.fecha(cierre);
    $('aviso-cierre').hidden = !d;
    if (!d) return;
    $('aviso-cierre-fecha').textContent = `Inscripciones abiertas hasta el ${util.fmtFecha(d)}`;
    const tick = () => {
      const resta = d - Date.now();
      if (resta <= 0) {
        // No interrumpir si ya está viendo la confirmación de su inscripción
        if ($('exito').hidden) mostrarCerrado(d.toISOString()); else clearInterval(relojCierre);
        return;
      }
      $('aviso-cierre-faltan').textContent = resta < 48 * 3600 * 1000 ? `Quedan ${util.faltan(resta)} ⏳` : '';
    };
    tick();
    relojCierre = setInterval(tick, 20000);
  }

  function configurarUnidades(lista) {
    const previoTorre = selTorre.value, previoApto = selApto.value; // conservar lo que ya eligió
    unidades = util.ordenarUnidades(lista);
    const usarListas = unidades.length > 0;
    selTorre.hidden = selApto.hidden = !usarListas;
    txtTorre.hidden = txtApto.hidden = usarListas;
    if (!usarListas) return;
    const torres = [...new Set(unidades.map(util.torreDe))];
    selTorre.innerHTML = '<option value="">Torre…</option>' + torres.map(t => `<option value="${t}">Torre ${t}</option>`).join('');
    selApto.innerHTML = '<option value="">Primero la torre</option>';
    selApto.disabled = true;
    if (previoTorre && torres.includes(previoTorre)) {
      selTorre.value = previoTorre;
      selTorre.dispatchEvent(new Event('change'));
      if (unidades.includes(`T${previoTorre}-${previoApto}`)) selApto.value = previoApto;
    }
  }

  selTorre.addEventListener('change', () => {
    const t = selTorre.value;
    const aptos = unidades.filter(u => util.torreDe(u) === t).map(util.aptoDe);
    selApto.innerHTML = '<option value="">Apto…</option>' + aptos.map(a => `<option value="${a}">${a}</option>`).join('');
    selApto.disabled = !t;
  });

  function agregarNino() {
    if (lista.children.length >= MAX) return;
    const node = tpl.content.firstElementChild.cloneNode(true);
    const id = ++seq;
    node.querySelector('[name=edad]').innerHTML = '<option value="">Selecciona…</option>' +
      Array.from({ length: 13 }, (_, i) => `<option value="${i}">${i === 0 ? 'Menor de 1 año' : i + (i === 1 ? ' año' : ' años')}</option>`).join('');
    node.querySelectorAll('input[type=radio]').forEach(r => {
      r.name = 'sexo-' + id;
      // Sugerir tipo de regalo según el sexo (editable)
      r.addEventListener('change', () => {
        const tipo = node.querySelector('[name=tipoRegalo]');
        if (!tipo.value) tipo.value = r.value === 'Niña' ? 'Para niña' : 'Para niño';
      });
    });
    node.querySelector('.btn-quitar').addEventListener('click', () => { node.remove(); renumerar(); });
    lista.appendChild(node);
    renumerar();
  }

  function renumerar() {
    const items = [...lista.children];
    items.forEach((n, i) => {
      n.querySelector('.titulo').textContent = 'Niño/a #' + (i + 1);
      n.querySelector('.btn-quitar').hidden = items.length === 1;
    });
    $('contador').textContent = items.length + (items.length === 1 ? ' registrado' : ' registrados');
    btnAgregar.hidden = items.length >= MAX;
  }

  function mostrarError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function recolectar() {
    const val = el => el.value.trim();
    const listas = unidades.length > 0;
    const datos = {
      action: 'registrar',
      torre: listas ? selTorre.value : val(txtTorre),
      apto: listas ? selApto.value : val(txtApto),
      acudiente: val($('acudiente')), telefono: val($('telefono')),
      autoriza: $('autoriza').checked,
      ninos: [...lista.children].map(n => ({
        nombre: n.querySelector('[name=nombre]').value.trim(),
        edad: n.querySelector('[name=edad]').value === '' ? null : Number(n.querySelector('[name=edad]').value),
        sexo: (n.querySelector('input[type=radio]:checked') || {}).value || '',
        tipoRegalo: n.querySelector('[name=tipoRegalo]').value,
        deseo: n.querySelector('[name=deseo]').value.trim()
      }))
    };
    if (!datos.torre || !datos.apto) return [null, 'Selecciona la torre y el apartamento.'];
    if (!datos.acudiente) return [null, 'Indica el nombre del acudiente.'];
    if (datos.telefono.replace(/\D/g, '').length < 7) return [null, 'Indica un número de celular válido.'];
    for (const [i, n] of datos.ninos.entries()) {
      const q = `Niño/a #${i + 1}`;
      if (!n.nombre) return [null, `${q}: escribe el nombre.`];
      if (n.edad === null) return [null, `${q}: selecciona la edad.`];
      if (!n.sexo) return [null, `${q}: selecciona el sexo.`];
      if (!n.tipoRegalo) return [null, `${q}: selecciona el tipo de regalo.`];
    }
    if (!datos.autoriza) return [null, 'Debes aceptar la autorización de tratamiento de datos.'];
    return [datos, null];
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.hidden = true;
    const [datos, err] = recolectar();
    if (err) return mostrarError(err);

    btnEnviar.disabled = true;
    btnEnviar.innerHTML = '<span class="regalo-shake">🎁</span> Enviando a Papá Noel…';
    if (window.enviando) window.enviando.iniciar();
    try {
      const res = await apiPost(datos);
      if (!res.ok) throw Object.assign(new Error(res.error || 'No se pudo guardar.'), { cerrado: !!res.cerrado });
      mostrarExito(datos, res);
      estado('exito');
      window.scrollTo({ top: 0 });
      const cielo = window.enviando ? await window.enviando.terminar(true) : null;
      await window.celebrar(cielo);
      // El regalo se abre al revelar la tarjeta
      const g = $('exito-regalo');
      g.classList.remove('abierto'); void g.offsetWidth; g.classList.add('abierto');
    } catch (ex) {
      if (window.enviando) await window.enviando.terminar(false);
      if (ex.cerrado) return mostrarCerrado(new Date().toISOString());
      mostrarError(ex.message.startsWith('HTTP') || ex.name === 'TypeError' || ex.name === 'AbortError'
        ? 'Error de conexión. Revisa tu internet e intenta de nuevo.' : ex.message);
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = '🎁 Enviar inscripción';
    }
  });

  function mostrarExito(datos, res) {
    const dup = new Set((res.duplicados || []).map(n => n.toLowerCase()));
    const nuevos = datos.ninos.filter(n => !dup.has(n.nombre.toLowerCase()));
    const edad = e => e === 0 ? '<1 año' : e + (e === 1 ? ' año' : ' años');
    $('exito-detalle').innerHTML = res.guardados
      ? `Inscribiste <strong>${res.guardados}</strong> ${res.guardados === 1 ? 'niño/a' : 'niños'} del apartamento <strong>${util.escapeHtml(res.unidad)}</strong>:`
      : `No se agregaron niños nuevos al apartamento <strong>${util.escapeHtml(res.unidad)}</strong>.`;
    $('exito-ninos').innerHTML = nuevos.map((n, i) =>
      `<span class="chip-nino" style="animation-delay:${0.15 * i + 0.3}s">${n.sexo === 'Niña' ? '👧' : '👦'} ${util.escapeHtml(n.nombre)} · ${edad(n.edad)}</span>`).join('');
    $('exito-duplicados').hidden = !(res.duplicados && res.duplicados.length);
    $('exito-duplicados').textContent = res.duplicados && res.duplicados.length
      ? `Ya estaban inscritos (no se duplicaron): ${res.duplicados.join(', ')}.` : '';
    const url = location.href.split('#')[0];
    $('btn-compartir').href = 'https://wa.me/?text=' + encodeURIComponent(
      `🎄 ¡Inscribe a tus niños para los regalos de Navidad del conjunto! 🎁
Es rápido y desde el celular: ${url}`);
  }

  $('btn-otro').addEventListener('click', () => {
    form.reset();
    lista.innerHTML = '';
    agregarNino();
    selApto.disabled = true;
    selApto.innerHTML = '<option value="">Primero la torre</option>';
    estado('form');
  });
  $('btn-reintentar').addEventListener('click', cargar);
  btnAgregar.addEventListener('click', agregarNino);

  agregarNino();
  cargar();
})();
