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

  async function cargar() {
    estado('form-cargando');
    try {
      const res = await apiPost({ action: 'config' });
      if (!res.ok) throw new Error(res.error);
      aplicarTextos(res);
      if (!res.abierto) return estado('form-cerrado');
      configurarUnidades(res.unidades || []);
      estado('form');
    } catch (e) {
      estado('form-error-carga');
    }
  }

  function configurarUnidades(lista) {
    unidades = util.ordenarUnidades(lista);
    const usarListas = unidades.length > 0;
    selTorre.hidden = selApto.hidden = !usarListas;
    txtTorre.hidden = txtApto.hidden = usarListas;
    if (!usarListas) return;
    const torres = [...new Set(unidades.map(util.torreDe))];
    selTorre.innerHTML = '<option value="">Torre…</option>' + torres.map(t => `<option value="${t}">Torre ${t}</option>`).join('');
    selApto.innerHTML = '<option value="">Primero la torre</option>';
    selApto.disabled = true;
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
    btnEnviar.textContent = 'Enviando…';
    try {
      const res = await apiPost(datos);
      if (!res.ok) throw new Error(res.error || 'No se pudo guardar.');
      let detalle = `Se inscribieron ${res.guardados} niño(s) de la unidad ${res.unidad}.`;
      if (res.duplicados && res.duplicados.length) detalle += ` Ya estaban registrados: ${res.duplicados.join(', ')}.`;
      $('exito-detalle').textContent = detalle;
      if (window.sonarCelebracion) window.sonarCelebracion();
      estado('exito');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (ex) {
      mostrarError(ex.message.startsWith('HTTP') || ex.name === 'TypeError'
        ? 'Error de conexión. Revisa tu internet e intenta de nuevo.' : ex.message);
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = '🎁 Enviar inscripción';
    }
  });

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
