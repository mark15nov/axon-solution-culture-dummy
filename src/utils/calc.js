import {
  MACETAS_SEED,
  PLANTAS_SEED,
  SUSTRATOS_SEED,
  ACABADOS_SEED,
} from '../data/catalog';

// Utilidad estándar (95% como en el sistema actual)
export const UTILIDAD_DEFAULT = 0.95;
export const UTILIDAD_DISENO = 0.30; // 30% en logística/instalación

// ============================================================================
// Precios por proveedor
// ============================================================================
// Producto puede traer:
//   - `precios: [{proveedorId, costo}]`  → fuente de verdad cuando hay variación
//   - `proveedores: [...]` + `costo`     → modelo legacy (un costo único)
//
// Para sustratos el modelo siempre fue 1 proveedor por sustrato → `proveedor`+`costo`.

// Devuelve siempre un array [{proveedorId, costo}] (puede estar vacío).
export const getPreciosProducto = (producto) => {
  if (!producto) return [];
  if (Array.isArray(producto.precios) && producto.precios.length > 0) {
    return producto.precios;
  }
  if (Array.isArray(producto.proveedores) && producto.proveedores.length > 0) {
    return producto.proveedores.map(pid => ({
      proveedorId: pid,
      costo: producto.costo || 0,
    }));
  }
  // sustrato style
  if (producto.proveedor) {
    return [{ proveedorId: producto.proveedor, costo: producto.costo || 0 }];
  }
  return [];
};

// Costo mínimo entre proveedores (para mostrar "desde $X").
export const getCostoMinimo = (producto) => {
  const precios = getPreciosProducto(producto);
  if (precios.length === 0) return producto?.costo || 0;
  return Math.min(...precios.map(p => p.costo));
};

// Costo para un proveedor específico; fallback al default del producto.
export const getCostoProveedor = (producto, proveedorId) => {
  const precios = getPreciosProducto(producto);
  const match = precios.find(p => p.proveedorId === proveedorId);
  if (match) return match.costo;
  return producto?.costo || 0;
};

// ¿Tiene variación de precios entre proveedores?
export const tieneVariacionPrecios = (producto) => {
  const precios = getPreciosProducto(producto);
  if (precios.length < 2) return false;
  const min = Math.min(...precios.map(p => p.costo));
  const max = Math.max(...precios.map(p => p.costo));
  return max > min;
};

export const fmtMoney = (n) => {
  if (n === null || n === undefined || isNaN(n)) return 'MX$ 0.00';
  return new Intl.NumberFormat('es-MX', { 
    style: 'currency', 
    currency: 'MXN',
    minimumFractionDigits: 2 
  }).format(n);
};

export const fmtNumber = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '0.00';
  return new Intl.NumberFormat('es-MX', { 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2 
  }).format(n);
};

// Calcular costo total de un arreglo. Recibe catálogos vivos por parámetro;
// si no se pasan, usa los seeds (compatibilidad con código que aún no migra).
// Cuando el arreglo tiene un proveedor explícito (proveedorMacetaId, etc.),
// se usa el costo de ese proveedor; si no, el costo mínimo disponible.
export const calcularCostoArreglo = (arreglo, catalogos = {}) => {
  const macetas = catalogos.macetas || MACETAS_SEED;
  const plantas = catalogos.plantas || PLANTAS_SEED;
  const sustratos = catalogos.sustratos || SUSTRATOS_SEED;
  const acabados = catalogos.acabados || ACABADOS_SEED;

  let costoTotal = 0;

  if (arreglo.macetaId) {
    const maceta = macetas.find(m => m.id === arreglo.macetaId);
    if (maceta) {
      costoTotal += arreglo.proveedorMacetaId
        ? getCostoProveedor(maceta, arreglo.proveedorMacetaId)
        : getCostoMinimo(maceta);
    }
  }

  if (arreglo.plantaId) {
    const planta = plantas.find(p => p.id === arreglo.plantaId);
    if (planta) {
      costoTotal += arreglo.proveedorPlantaId
        ? getCostoProveedor(planta, arreglo.proveedorPlantaId)
        : getCostoMinimo(planta);
    }
  }

  if (arreglo.sustratos && arreglo.sustratos.length > 0) {
    arreglo.sustratos.forEach(s => {
      const sustrato = sustratos.find(su => su.id === s.id);
      if (sustrato) {
        costoTotal += (sustrato.costo * (s.porcentaje / 100));
      }
    });
  }

  if (arreglo.acabadoId) {
    const acabado = acabados.find(a => a.id === arreglo.acabadoId);
    if (acabado) {
      costoTotal += arreglo.proveedorAcabadoId
        ? getCostoProveedor(acabado, arreglo.proveedorAcabadoId)
        : getCostoMinimo(acabado);
    }
  }

  return costoTotal;
};

// Calcular precio unitario aplicando utilidad
export const calcularPrecioUnitario = (costo, utilidad = UTILIDAD_DEFAULT) => {
  // Fórmula del sistema: costo + (costo * utilidad) = precio
  return costo * (1 + utilidad);
};

// Calcular utilidad efectiva de un precio
export const calcularUtilidadEfectiva = (costo, precio) => {
  if (!precio || precio === 0) return 0;
  return ((precio - costo) / precio) * 100;
};

// Calcular total de cotización completa
export const calcularTotales = (cotizacion, catalogos = {}) => {
  let subtotalPiezas = 0;
  let costoPiezas = 0;
  let cantidadPiezas = 0;

  cotizacion.espacios.forEach(espacio => {
    espacio.arreglos.forEach(arreglo => {
      const costoUnitario = calcularCostoArreglo(arreglo, catalogos);
      const utilidad = arreglo.utilidad ?? UTILIDAD_DEFAULT;
      const precioUnitario = calcularPrecioUnitario(costoUnitario, utilidad);
      const cantidad = arreglo.cantidad || 1;
      
      subtotalPiezas += precioUnitario * cantidad;
      costoPiezas += costoUnitario * cantidad;
      cantidadPiezas += cantidad;
    });
  });

  const totalExtras = cotizacion.extras.reduce((sum, ex) => sum + (ex.monto || 0), 0);
  const totalExtrasConUtilidad = cotizacion.extras.reduce((sum, ex) => {
    const ut = ex.utilidad ?? UTILIDAD_DISENO;
    return sum + (ex.monto * (1 + ut));
  }, 0);

  const subtotal = subtotalPiezas + totalExtrasConUtilidad;
  const descuento = (cotizacion.descuento || 0) / 100 * subtotal;
  const subtotalConDescuento = subtotal - descuento;
  const iva = subtotalConDescuento * ((cotizacion.iva || 16) / 100);
  const total = subtotalConDescuento + iva;

  return {
    subtotalPiezas,
    costoPiezas,
    cantidadPiezas,
    totalExtras,
    totalExtrasConUtilidad,
    subtotal,
    descuento,
    subtotalConDescuento,
    iva,
    total,
    margenBruto: subtotal - costoPiezas - totalExtras,
    margenPorcentaje: subtotal > 0 ? ((subtotal - costoPiezas - totalExtras) / subtotal) * 100 : 0,
  };
};

export const tipoArregloLabel = (tipo) => {
  const labels = {
    macetas: 'Maceta + Planta',
    acabados: 'Acabado',
    plantas: 'Planta sola',
    existente: 'Maceta existente',
  };
  return labels[tipo] || tipo;
};
