import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { GROUPS, MAXQ, money, missing, optOf, unitItems } from '../data.js';
import { useSwipe } from '../gestures.js';
import { track } from '../metrics.js';
import Icon from '../components/Icon.jsx';

// v4.0 · Personalización paso a paso para celular: una pregunta por pantalla.
// Reduce la carga cognitiva del APF1 (antes: 4 grupos y extras a la vez en la misma vista).
const QUESTION = {
  pollo: '¿Qué porción de pollo quieres?',
  comp: '¿Qué papas prefieres?',
  ens: '¿Qué ensalada quieres?',
  beb: '¿Qué bebida quieres?',
};
const STEPS = [...GROUPS.map((g) => ({ type: 'group', g })), { type: 'extras' }, { type: 'summary' }];

export default function StepWizard({ o, u, dispatch, notify, review, removeItem, extras }) {
  const firstMissing = () => { const i = GROUPS.findIndex((g) => !u[g.id]); return i < 0 ? STEPS.length - 1 : i; };
  const [step, setStep] = useState(firstMissing);
  const [warn, setWarn] = useState(false);
  const titleRef = useRef(null);
  const boxRef = useRef(null);
  const mounted = useRef(false);

  // al cambiar de unidad, ir a su primera pregunta pendiente
  useEffect(() => { setStep(firstMissing()); setWarn(false); }, [o.active]); // eslint-disable-line react-hooks/exhaustive-deps
  // 2.4.3: el foco pasa al título de cada paso para que el lector lo anuncie
  useEffect(() => { if (mounted.current) titleRef.current?.focus(); mounted.current = true; }, [step, o.active]);

  const cur = STEPS[step];
  const go = (n) => { setWarn(false); setStep(Math.max(0, Math.min(STEPS.length - 1, n))); };
  const next = (via = 'boton') => {
    if (cur.type === 'group' && !u[cur.g.id]) { setWarn(true); track('error', 'paso sin elegir: ' + cur.g.name); return; }
    if (via === 'boton') track('boton', 'Siguiente');
    go(step + 1);
  };
  const prev = (via = 'boton') => { if (via === 'boton') track('boton', 'Anterior'); go(step - 1); };
  useSwipe(boxRef, { onLeft: () => { if (cur.type !== 'summary') next('gesto'); }, onRight: () => { if (step > 0) prev('gesto'); }, name: 'paso de personalización' });

  const title = cur.type === 'group' ? QUESTION[cur.g.id] : cur.type === 'extras' ? '¿Quieres agregar algo más?' : `Así quedó tu Unidad ${o.active + 1}`;
  const items = unitItems(u);
  const unitDone = !missing(u).length;
  const nextUnit = o.units.findIndex((x, i) => i !== o.active && missing(x).length);

  return (
    <div className="wizard">
      <div className="prog">
        <div className="prog-t">Unidad {o.active + 1} · Paso {step + 1} de {STEPS.length}</div>
        <div className="bar-t" role="progressbar" aria-label={`Paso ${step + 1} de ${STEPS.length}`} aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
          <motion.i animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>

      <div ref={boxRef} className="wiz-card swipeable">
        <motion.div key={`${o.active}-${step}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }}>
          <h2 className="wiz-title" ref={titleRef} tabIndex={-1}>{title}</h2>

          {cur.type === 'group' && (
            <div role="radiogroup" aria-label={cur.g.name} aria-describedby={warn ? 'wiz-err' : undefined}>
              {cur.g.opts.map(([v, name, price]) => (
                <label key={v} className="opt big">
                  <input type="radio" name={`wiz-${cur.g.id}`} checked={u[cur.g.id] === v}
                    onChange={() => { setWarn(false); dispatch({ type: 'pick', g: cur.g.id, v }); }} />
                  <span className="n">{name}</span>
                  {price === 0 ? <span className="tagp inc">Incluido</span> : <span className="tagp pay">+ {money(price)}</span>}
                </label>
              ))}
              <p className="err" id="wiz-err" role="alert">{warn ? 'Elige una opción para continuar.' : ''}</p>
            </div>
          )}

          {cur.type === 'extras' && (<><p className="hint">Es opcional. Si no quieres nada más, toca “Siguiente”.</p>{extras}</>)}

          {cur.type === 'summary' && (
            <>
              <ul className="wiz-sum">
                {GROUPS.map((g, i) => {
                  const sel = u[g.id] ? optOf(g, u[g.id]) : null;
                  return (
                    <li key={g.id}>
                      <span><strong>{g.name}:</strong> {sel ? sel[1] : <em className="miss-t">falta elegir</em>}</span>
                      <button type="button" className="link" onClick={() => { track('boton', 'Cambiar ' + g.name); go(i); }}>Cambiar<span className="sr-only"> {g.name}</span></button>
                    </li>
                  );
                })}
                {items.filter((t) => t.g === 'extras').map((t) => (
                  <li key={t.v}><span><strong>Extra:</strong> {t.name}</span><button type="button" className="link" aria-label={`Quitar ${t.name}`} onClick={() => removeItem(t)}>Quitar</button></li>
                ))}
              </ul>
              <div className="wiz-actions">
                {unitDone && nextUnit >= 0 && (
                  <button type="button" className="btn" onClick={() => { track('boton', 'Seguir con otra unidad'); dispatch({ type: 'tab', i: nextUnit }); }}>Seguir con la Unidad {nextUnit + 1}</button>
                )}
                {unitDone && o.units.length > 1 && (
                  <button type="button" className="btn ghost" onClick={() => {
                    const before = o; track('boton', 'Copiar a todas las unidades');
                    dispatch({ type: 'copyAll' });
                    notify(`Copiaste la Unidad ${o.active + 1} en todas las unidades.`, { label: 'Deshacer', fn: () => dispatch({ type: 'restore', order: before }) });
                  }}><Icon name="copy" /> Usar lo mismo en todas las unidades</button>
                )}
                {unitDone && o.qty < MAXQ && nextUnit < 0 && (
                  <button type="button" className="btn ghost" onClick={() => { track('boton', 'Agregar otro combo'); dispatch({ type: 'qty+' }); notify(`Agregaste la Unidad ${o.qty + 1}.`); }}>Agregar otro combo</button>
                )}
                {(!unitDone || nextUnit < 0) && <button type="button" className="btn" onClick={review}>Revisar y confirmar pedido</button>}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {cur.type !== 'summary' ? (
        <div className="wiz-nav">
          <button type="button" className="btn ghost" disabled={step === 0} onClick={() => prev()}>← Anterior</button>
          <button type="button" className="btn" onClick={() => next()}>Siguiente →</button>
        </div>
      ) : (
        <div className="wiz-nav"><button type="button" className="btn ghost" onClick={() => prev()}>← Anterior</button></div>
      )}
      <p className="hint wiz-hint">Puedes deslizar a la izquierda o a la derecha para cambiar de paso.</p>
    </div>
  );
}
