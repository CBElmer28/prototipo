import { NavLink } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { useA11y } from '../a11y.jsx';
import { hasItems } from '../data.js';
import Icon from './Icon.jsx';

// Navegación inferior para celular (patrón Material): al alcance del pulgar.
export default function BottomNav() {
  const { state } = useStore();
  const { setPanel } = useA11y();
  const live = state.placed && state.placed.status !== 'cancelado';
  const n = !live && hasItems(state.order) ? state.order.units.length : 0;
  return (
    <nav className="bnav" aria-label="Navegación inferior">
      <NavLink to="/" end><Icon name="home" /><span>Inicio</span></NavLink>
      <NavLink to="/carta"><Icon name="list" /><span>Carta</span></NavLink>
      <NavLink to={live ? '/estado' : '/personalizar'}><Icon name="utensils" /><span>Mi pedido{n ? ` (${n})` : ''}</span></NavLink>
      <button type="button" onClick={() => setPanel(true)}><Icon name="access" /><span>Accesibilidad</span></button>
    </nav>
  );
}
