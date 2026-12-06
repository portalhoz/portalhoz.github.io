// Única configuración fija: la URL de la Aplicación web de Google Apps Script (termina en /exec).
// El nombre del conjunto, el año y la lista de apartamentos se cambian desde el panel de Administración.
window.APP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbwYMgMzabqtzns2loURdrW5Zwr9sf1l_YBMOCGMlkFNFIsZOKDpaWkrq3lcmuHFbdNs/exec'
};

window.apiPost = async function (payload, opciones = {}) {
  // text/plain evita la petición CORS "preflight" que Apps Script no soporta
  const ctrl = new AbortController();
  const limite = setTimeout(() => ctrl.abort(), opciones.timeout || 30000); // sin respuesta a tiempo → error de conexión
  try {
    const res = await fetch(window.APP_CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(limite);
  }
};

// Utilidades compartidas
window.util = {
  escapeHtml(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },
  // Detecta unidades tipo "T1-101" en cualquier texto (comillas, comas, saltos de línea, CSV…)
  parsearUnidades(texto) {
    const set = new Set();
    (String(texto).match(/T\s*\d{1,3}\s*-\s*\d{1,5}/gi) || [])
      .forEach(u => set.add(u.toUpperCase().replace(/\s+/g, '')));
    return util.ordenarUnidades([...set]);
  },
  ordenarUnidades(lista) {
    const k = u => u.match(/^T(\d+)-(\d+)$/).slice(1).map(Number);
    return lista.slice().sort((a, b) => { const [ta, aa] = k(a), [tb, ab] = k(b); return (ta - tb) || (aa - ab); });
  },
  // "2026-12-20T18:00" (hora de Bogotá) o ISO → Date
  fecha(v) {
    if (!v) return null;
    const d = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? new Date(v + ':00-05:00') : new Date(v);
    return isNaN(d) ? null : d;
  },
  // → "sábado 20 de diciembre, 6:00 p. m."
  fmtFecha(d) {
    return d.toLocaleString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' });
  },
  // milisegundos → "2 días 5 h" / "5 h 20 min" / "12 min"
  faltan(ms) {
    const min = Math.max(0, Math.ceil(ms / 60000)), d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
    if (d) return `${d} ${d === 1 ? 'día' : 'días'}${h ? ' ' + h + ' h' : ''}`;
    if (h) return `${h} h${m ? ' ' + m + ' min' : ''}`;
    return `${m} min`;
  },
  torreDe(u) { return u.match(/^T(\d+)-/)[1]; },
  aptoDe(u) { return u.match(/-(\d+)$/)[1]; }
};
