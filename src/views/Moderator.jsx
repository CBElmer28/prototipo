import { useEffect, useState } from 'react';
import { useA11y } from '../a11y.jsx';
import { cancelTask, clearAll, finishTask, getMetrics, startTask, toCSV } from '../metrics.js';

const TASKS = [
  ['T1', 'T1 · Registro con celular incompleto y corrección'],
  ['T2', 'T2 · Personalizar 2 combos y retirar un extra'],
  ['T3', 'T3 · Revisar y confirmar el pedido'],
  ['T4', 'T4 · Recuperarse de un error de ingreso'],
  ['T5', 'T5 · Una mano: armar el combo, provocar un error, corregirlo y confirmar'],
];

// Panel para quien modera las sesiones: cronometra y cuenta gestos, botones y errores reales.
export default function Moderator() {
  const { s, set } = useA11y();
  const [m, setM] = useState(getMetrics());
  const [participant, setParticipant] = useState('P01');
  const [task, setTask] = useState('T1');
  const [result, setResult] = useState('EA');
  const [notes, setNotes] = useState('');
  const [now, setNow] = useState(Date.now());
  const refresh = () => setM(getMetrics());
  useEffect(() => { const t = setInterval(() => { setNow(Date.now()); refresh(); }, 1000); return () => clearInterval(t); }, []);

  const start = () => { startTask({ participant: participant.trim() || 'P??', task, mode: s.input }); refresh(); };
  const finish = () => { finishTask({ result, notes }); setNotes(''); refresh(); };
  const download = () => {
    const blob = new Blob(['﻿' + toCSV(m.rows)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sesiones_v4.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="wrap page moderator">
      <h1>Panel del moderador</h1>
      <p className="hint">Registra en este dispositivo el tiempo, el modo y los gestos, botones y errores de cada tarea. Usa códigos anónimos (P01, P02…). No guarda nombres.</p>

      <div className="panel">
        <div className="mod-grid">
          <div className="field"><label htmlFor="mp">Participante</label><input id="mp" type="text" value={participant} onChange={(e) => setParticipant(e.target.value.toUpperCase())} /></div>
          <div className="field"><label htmlFor="mt">Tarea</label>
            <select id="mt" className="select" value={task} onChange={(e) => setTask(e.target.value)}>{TASKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        </div>
        <p className="lbl" id="mmode">Modo de interacción para esta tarea</p>
        <div className="seg" role="group" aria-labelledby="mmode">
          {[['gestos', 'Gestos y botones'], ['botones', 'Solo botones']].map(([v, l]) => <button key={v} type="button" aria-pressed={s.input === v} onClick={() => set('input', v)}>{l}</button>)}
        </div>
        {!m.active ? (
          <div className="actions"><button className="btn" onClick={start}>Iniciar tarea</button></div>
        ) : (
          <div className="banner info" role="status">
            En curso: {m.active.participant} · {m.active.task} · modo {m.active.mode} · {Math.round((now - m.active.start) / 1000)} s ·
            gestos {m.active.gestos} · botones {m.active.botones} · errores {m.active.errores}
            <div className="mod-grid" style={{ marginTop: '.5rem' }}>
              <div className="field"><label htmlFor="mr">Resultado</label>
                <select id="mr" className="select" value={result} onChange={(e) => setResult(e.target.value)}>
                  <option value="EA">EA · Éxito autónomo</option><option value="EE">EE · Éxito con errores</option><option value="F">Fallo</option>
                </select></div>
              <div className="field"><label htmlFor="mn">Observaciones</label><input id="mn" type="text" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            </div>
            <div className="actions"><button className="btn" onClick={finish}>Terminar tarea</button><button className="btn ghost" onClick={() => { cancelTask(); refresh(); }}>Descartar</button></div>
          </div>
        )}
      </div>

      <h2>Registros ({m.rows.length})</h2>
      {m.rows.length === 0 ? <p className="hint">Aún no hay tareas registradas.</p> : (
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr>{['Part.', 'Tarea', 'Modo', 'Tiempo (s)', 'Resultado', 'Errores', 'Gestos', 'Botones', 'Notas'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{m.rows.map((r, i) => <tr key={i}><td>{r.participant}</td><td>{r.task}</td><td>{r.mode}</td><td>{r.seconds}</td><td>{r.result}</td><td>{r.errores}</td><td>{r.gestos}</td><td>{r.botones}</td><td>{r.notes}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="actions">
        <button className="btn ghost" disabled={!m.rows.length} onClick={download}>Descargar CSV</button>
        <button className="btn ghost" disabled={!m.rows.length} onClick={() => { if (window.confirm('¿Borrar todos los registros de este dispositivo?')) { clearAll(); refresh(); } }}>Borrar registros</button>
      </div>
    </div>
  );
}
