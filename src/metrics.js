// Registro de sesiones de validación (panel del moderador).
// Solo registra lo que ocurre de verdad en el navegador: tiempos, modo, gestos, botones y errores mostrados.
// No genera ni estima datos. Se guarda en este dispositivo y se exporta a CSV.
const KEY = 'pardos_v4_metrics';

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { active: null, rows: [] }; } catch { return { active: null, rows: [] }; }
}
function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* sin storage */ } }

export const getMetrics = read;

export function startTask({ participant, task, mode }) {
  const d = read();
  d.active = { participant, task, mode, start: Date.now(), gestos: 0, botones: 0, errores: 0, eventos: [] };
  write(d);
}

/** type: 'gesto' | 'boton' | 'error' */
export function track(type, detail = '') {
  const d = read(); if (!d.active) return;
  if (type === 'gesto') d.active.gestos++;
  else if (type === 'boton') d.active.botones++;
  else if (type === 'error') d.active.errores++;
  d.active.eventos.push(`${Math.round((Date.now() - d.active.start) / 1000)}s ${type}: ${detail}`);
  write(d);
}

export function finishTask({ result, notes }) {
  const d = read(); if (!d.active) return null;
  const a = d.active;
  const row = { participant: a.participant, task: a.task, mode: a.mode, seconds: Math.round((Date.now() - a.start) / 100) / 10,
    result, errores: a.errores, gestos: a.gestos, botones: a.botones, notes: notes || '', eventos: a.eventos.join(' | '), fecha: new Date().toISOString() };
  d.rows.push(row); d.active = null; write(d);
  return row;
}

export function cancelTask() { const d = read(); d.active = null; write(d); }
export function clearAll() { write({ active: null, rows: [] }); }

export function toCSV(rows) {
  const cols = ['participant', 'task', 'mode', 'seconds', 'result', 'errores', 'gestos', 'botones', 'notes', 'eventos', 'fecha'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}
