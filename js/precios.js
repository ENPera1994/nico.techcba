// ══════════════════════════════════════════════
//  PRECIOS — compartido entre calculadora.js y admin.js
// ══════════════════════════════════════════════
// Acá NO hay ningún valor de margen. Los multiplicadores se guardan en
// Firestore (documento config/precios) y se editan desde el panel admin.

import { db } from './firebase-config.js';
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

export const TIPOS = {
  modulo:  { label: 'Módulo / Pantalla', icon: '📱' },
  bateria: { label: 'Batería',           icon: '🔋' },
  carga:   { label: 'Puerto de carga',   icon: '🔌' },
};

let config = null;

export function setConfigPrecios(c) { config = c || null; }
export function getConfigPrecios() { return config; }
export function configLista() { return !!config; }

export async function cargarConfigPrecios() {
  try {
    const snap = await getDoc(doc(db, 'config', 'precios'));
    config = snap.exists() ? snap.data() : null;
  } catch (e) {
    console.error('No se pudo cargar la configuración de precios:', e);
    config = null;
  }
  return config;
}

/** Precio final al cliente, o null si todavía no hay configuración cargada. */
export function calcularPrecio(tipo, costoBase) {
  if (!config) return null;
  const costo = Number(costoBase) || 0;
  switch (tipo) {
    case 'modulo':
      return Math.round(costo * Number(config.modulo));
    case 'bateria':
      return Math.round(costo * Number(config.bateria));
    case 'carga':
      return costo < Number(config.cargaUmbral)
        ? Number(config.cargaFijo)
        : Math.round(costo * Number(config.cargaMult));
    default:
      return Math.round(costo);
  }
}

/** Texto corto para mostrar junto al precio en el panel admin. */
export function margenLabel(tipo, costoBase) {
  if (!config) return '';
  const costo = Number(costoBase) || 0;
  if (tipo === 'modulo') return '×' + config.modulo;
  if (tipo === 'bateria') return '×' + config.bateria;
  if (tipo === 'carga') return costo < Number(config.cargaUmbral) ? 'fijo' : '×' + config.cargaMult;
  return '';
}