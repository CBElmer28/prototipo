import { Link } from 'react-router-dom';

// Declaración de accesibilidad y privacidad + estado de cada funcionalidad (consigna PROY, secciones 4.2 y bonificación B3).
const FEATURES = [
  ['Flujo de pedido: carta, personalización, revisión, registro y estado', 'Implementado y operativo', 'Corre en el navegador con datos de prueba.'],
  ['Gestos táctiles (deslizar entre unidades, deslizar extras, mantener pulsado, deslizar para actualizar)', 'Implementado y operativo', 'Cada gesto tiene un botón visible equivalente.'],
  ['Modo botones y modo una mano', 'Implementado y operativo', 'Se cambian en el panel de Accesibilidad.'],
  ['Opciones de accesibilidad (lupa, contraste, tema oscuro, daltonismo, lectura fácil, voz)', 'Implementado y operativo', 'La lectura en voz alta depende de las voces del navegador.'],
  ['Notificaciones del estado del pedido', 'Integración parcial', 'El aviso dentro de la app y la notificación del navegador funcionan; el envío desde un servidor no existe.'],
  ['Avance del pedido (cocina, en camino, entregado)', 'Simulado (Mago de Oz)', 'Las etapas cambian solas con un temporizador; no hay cocina ni repartidor reales.'],
  ['Envío del código por SMS y correo', 'Simulado (Mago de Oz)', 'El código es fijo para la demo (482913).'],
  ['Pago', 'Conceptual o pendiente', 'Solo se elige el método; no hay cobro.'],
  ['Cuenta de usuario y datos personales', 'Integración parcial', 'Se validan en el navegador y se guardan solo en este dispositivo; no se envían a ningún servidor.'],
];

export default function About() {
  return (
    <div className="wrap page about">
      <h1>Acerca de esta versión (v4.0)</h1>
      <p>Prototipo académico del curso Interacción Hombre-Máquina (UTP, Grupo 7). No es el sitio oficial de Pardos Chicken.</p>

      <h2>Declaración de accesibilidad</h2>
      <p><strong>Estado: parcialmente conforme con WCAG 2.1 nivel AA.</strong> Se revisaron las pantallas del flujo de pedido (Inicio, Carta, Detalle de producto, Personalización, Revisión, Registro y Estado del pedido) con teclado, zoom al 200 %, lector de pantalla NVDA y medición de contraste.</p>
      <p>Limitaciones conocidas:</p>
      <ul>
        <li>La compatibilidad con Safari y VoiceOver no se ha verificado por completo.</li>
        <li>Los gestos táctiles no se probaron todavía con todas las tecnologías de apoyo; siempre hay un botón equivalente.</li>
        <li>Las fotos de productos son ilustrativas y no tienen descripción detallada de ingredientes.</li>
      </ul>

      <h2>Privacidad (Ley N° 29733)</h2>
      <ul>
        <li>Datos que pide el registro: DNI, nombres, celular y correo. Se usan solo para simular la cuenta y el pedido.</li>
        <li>No se envían a ningún servidor: se guardan en este navegador y se borran al cerrar sesión.</li>
        <li>La casilla de publicidad es opcional y está separada del consentimiento obligatorio.</li>
        <li>Si activas las notificaciones del navegador, solo se usan para avisar el estado del pedido.</li>
      </ul>

      <h2>Estado de cada funcionalidad</h2>
      <div className="table-wrap">
        <table className="tbl">
          <caption className="sr-only">Estado de implementación de cada funcionalidad</caption>
          <thead><tr><th scope="col">Funcionalidad</th><th scope="col">Estado</th><th scope="col">Detalle</th></tr></thead>
          <tbody>{FEATURES.map(([f, e, d]) => <tr key={f}><td>{f}</td><td><span className="tagstate">{e}</span></td><td>{d}</td></tr>)}</tbody>
        </table>
      </div>

      <h2>Contacto para reportar barreras</h2>
      <p>Si encuentras una barrera de accesibilidad, escríbenos a <strong>[CORREO DE CONTACTO DEL GRUPO]</strong> indicando la pantalla y lo que intentabas hacer.</p>
      <p><Link to="/moderador">Panel del moderador (solo para las sesiones de validación)</Link></p>
    </div>
  );
}
