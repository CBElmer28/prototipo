import { Link, useParams } from 'react-router-dom';
import { CARDS, money } from '../data.js';
import { useStartOrder } from './Home.jsx';
import { track } from '../metrics.js';

// Detalle de producto (v4.0): se abre con "Ver detalle" o manteniendo pulsada la tarjeta en la Carta.
export default function Product() {
  const { id } = useParams();
  const start = useStartOrder();
  const p = CARDS.find((c) => c.id === id);
  if (!p) {
    return (
      <div className="wrap page">
        <h1>Producto no encontrado</h1>
        <div className="empty" role="status"><strong>Este producto no existe o ya no está disponible.</strong><p>Vuelve a la carta para elegir otro.</p><Link className="btn" to="/carta">Ir a la carta</Link></div>
      </div>
    );
  }
  return (
    <div className="wrap page">
      <Link to="/carta">← Volver a la carta</Link>
      <div className="product">
        <img src={`img/${p.img}.jpg`} alt={p.name} />
        <div>
          <h1>{p.name}</h1>
          <p>{p.desc}</p>
          <p className="price" style={{ fontSize: '1.5rem' }}>{money(p.price)}</p>
          {p.on ? (
            <>
              <p className="hint">Incluye 1/4 de pollo a la brasa, papas, ensalada y bebida. Cada unidad se personaliza por separado.</p>
              <button className="btn" onClick={() => { track('boton', 'Personalizar desde detalle'); start(); }}>Personalizar y agregar</button>
            </>
          ) : (
            <div className="banner info" role="note">Este producto no está disponible en esta demo. Puedes pedir la “Promoción Brasa Para Mí”.</div>
          )}
        </div>
      </div>
    </div>
  );
}
