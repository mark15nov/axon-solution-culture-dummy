import { createContext, useContext, useState, useEffect } from 'react';
import { PEDIDOS_SEED } from '../data/catalog';
import { useData } from './DataContext';
import { getCostoProveedor, getCostoMinimo, getPreciosProducto } from '../utils/calc';

const CotizacionContext = createContext();

const HISTORY_KEY = 'sc_cotizaciones_guardadas';
const PEDIDOS_KEY = 'sc_pedidos_activos';

const initialCotizacion = {
  id: null,
  numero: null,
  cliente: '',
  vendedor: 'v1',
  proyecto: '',
  direccion: '',
  vencimiento: '',
  observaciones: '',
  espacios: [],
  extras: [],
  descuento: 0,
  iva: 16,
};

export function CotizacionProvider({ children }) {
  const { macetas, plantas, sustratos, acabados } = useData();
  // La cotización en curso vive solo en memoria. Si el usuario no pulsa
  // "Guardar borrador" o "Enviar", se descarta al salir.
  const [cotizacion, setCotizacion] = useState(initialCotizacion);

  // Limpieza one-time del key viejo (versiones anteriores autoguardaban aquí).
  useEffect(() => {
    try { localStorage.removeItem('sc_cotizacion_actual'); } catch { /* ignore */ }
  }, []);

  const [historial, setHistorial] = useState(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [pedidos, setPedidos] = useState(() => {
    try {
      const saved = localStorage.getItem(PEDIDOS_KEY);
      return saved ? JSON.parse(saved) : PEDIDOS_SEED;
    } catch {
      return PEDIDOS_SEED;
    }
  });

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(historial));
  }, [historial]);

  useEffect(() => {
    localStorage.setItem(PEDIDOS_KEY, JSON.stringify(pedidos));
  }, [pedidos]);

  const updateCotizacion = (partial) => {
    setCotizacion(prev => ({ ...prev, ...partial }));
  };

  const reset = () => {
    setCotizacion(initialCotizacion);
  };

  // Carga una cotización guardada al editor (modo edición).
  // Garantiza que las propiedades base existan para no romper el render.
  const cargarCotizacion = (cot) => {
    if (!cot) return;
    setCotizacion({
      ...initialCotizacion,
      ...cot,
      espacios: cot.espacios || [],
      extras: cot.extras || [],
      descuento: cot.descuento ?? 0,
      iva: cot.iva ?? 16,
    });
  };

  const eliminarCotizacion = (id) => {
    setHistorial(prev => prev.filter(h => h.id !== id));
  };

  // Actualiza el estado de una cotización local (en historial).
  const actualizarEstadoCotizacion = (id, estado) => {
    setHistorial(prev => prev.map(h => h.id === id ? { ...h, estado } : h));
    // Si la cotización en edición es esta, también reflejarlo.
    setCotizacion(prev => prev.id === id ? { ...prev, estado } : prev);
  };

  const addEspacio = (nombre) => {
    const nuevo = {
      id: `esp_${Date.now()}`,
      nombre,
      arreglos: [],
    };
    setCotizacion(prev => ({ ...prev, espacios: [...prev.espacios, nuevo] }));
    return nuevo.id;
  };

  const removeEspacio = (id) => {
    setCotizacion(prev => ({
      ...prev,
      espacios: prev.espacios.filter(e => e.id !== id)
    }));
  };

  const updateEspacio = (id, partial) => {
    setCotizacion(prev => ({
      ...prev,
      espacios: prev.espacios.map(e => e.id === id ? { ...e, ...partial } : e)
    }));
  };

  const addArreglo = (espacioId, arreglo) => {
    const nuevoArreglo = { id: `arr_${Date.now()}`, ...arreglo };
    setCotizacion(prev => ({
      ...prev,
      espacios: prev.espacios.map(e =>
        e.id === espacioId
          ? { ...e, arreglos: [...e.arreglos, nuevoArreglo] }
          : e
      )
    }));
  };

  const removeArreglo = (espacioId, arregloId) => {
    setCotizacion(prev => ({
      ...prev,
      espacios: prev.espacios.map(e =>
        e.id === espacioId
          ? { ...e, arreglos: e.arreglos.filter(a => a.id !== arregloId) }
          : e
      )
    }));
  };

  const updateArreglo = (espacioId, arregloId, partial) => {
    setCotizacion(prev => ({
      ...prev,
      espacios: prev.espacios.map(e =>
        e.id === espacioId
          ? { 
              ...e, 
              arreglos: e.arreglos.map(a => a.id === arregloId ? { ...a, ...partial } : a) 
            }
          : e
      )
    }));
  };

  const addExtra = (extra) => {
    setCotizacion(prev => ({
      ...prev,
      extras: [...prev.extras, { id: `ex_${Date.now()}`, ...extra }]
    }));
  };

  const removeExtra = (id) => {
    setCotizacion(prev => ({
      ...prev,
      extras: prev.extras.filter(e => e.id !== id)
    }));
  };

  // Reparte una cotización entre proveedores leyendo el origen de cada item.
  // Cada arreglo aporta su maceta a un proveedor, su planta a otro, etc.
  const desglosarPorProveedor = (cot) => {
    const buckets = {};
    const push = (proveedorId, items, monto) => {
      if (!proveedorId) return;
      if (!buckets[proveedorId]) buckets[proveedorId] = { proveedorId, items: [], monto: 0 };
      buckets[proveedorId].items.push(items);
      buckets[proveedorId].monto += monto;
    };

    // Resuelve a qué proveedor mandar cada item: primero el explícito del arreglo,
    // si no, el que tenga el costo mínimo en `precios`, si no, el primero de `proveedores`.
    const resolverProveedor = (producto, proveedorIdElegido) => {
      if (proveedorIdElegido) return proveedorIdElegido;
      const precios = getPreciosProducto(producto);
      if (precios.length > 0) {
        const min = precios.reduce((a, b) => (a.costo <= b.costo ? a : b));
        return min.proveedorId;
      }
      return producto?.proveedores?.[0];
    };

    cot.espacios?.forEach(esp => {
      esp.arreglos?.forEach(a => {
        const cant = a.cantidad || 1;
        if (a.macetaId) {
          const m = macetas.find(x => x.id === a.macetaId);
          if (m) {
            const provId = resolverProveedor(m, a.proveedorMacetaId);
            const costoUnit = a.proveedorMacetaId ? getCostoProveedor(m, provId) : getCostoMinimo(m);
            push(provId, `${cant}× ${m.nombre}`, costoUnit * cant);
          }
        }
        if (a.plantaId) {
          const p = plantas.find(x => x.id === a.plantaId);
          if (p) {
            const provId = resolverProveedor(p, a.proveedorPlantaId);
            const costoUnit = a.proveedorPlantaId ? getCostoProveedor(p, provId) : getCostoMinimo(p);
            push(provId, `${cant}× ${p.nombre}`, costoUnit * cant);
          }
        }
        if (a.acabadoId) {
          const ac = acabados.find(x => x.id === a.acabadoId);
          if (ac) {
            const provId = resolverProveedor(ac, a.proveedorAcabadoId);
            const costoUnit = a.proveedorAcabadoId ? getCostoProveedor(ac, provId) : getCostoMinimo(ac);
            push(provId, `${cant}× ${ac.nombre}`, costoUnit * cant);
          }
        }
        a.sustratos?.forEach(s => {
          const sus = sustratos.find(x => x.id === s.id);
          if (sus) push(sus.proveedor, `${sus.nombre} (${s.porcentaje}%)`, sus.costo * (s.porcentaje / 100) * cant);
        });
      });
    });

    // Logística / instalación → proveedor de instalación por defecto (p10)
    cot.extras?.forEach(ex => {
      push('p10', ex.descripcion, ex.monto || 0);
    });

    return Object.values(buckets).map(b => ({
      proveedorId: b.proveedorId,
      items: b.items.join(' · '),
      monto: Math.round(b.monto * 100) / 100,
      estado: 'enviado',
      enviado: new Date().toISOString().slice(0, 10),
      actualizado: new Date().toISOString().slice(0, 10),
    }));
  };

  // Acepta una cotización: crea pedido activo y dispara envíos a proveedores.
  const aceptarCotizacion = (cot, opciones = {}) => {
    const subpedidos = desglosarPorProveedor(cot);
    const hoy = new Date().toISOString().slice(0, 10);
    const pedido = {
      id: `ped_${cot.id || cot.numero || Date.now()}`,
      cotizacionId: cot.id || cot.numero,
      cliente: opciones.clienteNombre || cot.cliente,
      proyecto: cot.proyecto || opciones.proyecto || `Proyecto ${cot.id || cot.numero}`,
      monto: opciones.monto || cot._totalCalculado || 0,
      fechaAceptacion: hoy,
      fechaEntregaCompromiso: cot.vencimiento || '',
      estado: 'recibido',
      progreso: 5,
      responsable: opciones.responsable || 'Shelly',
      direccion: cot.direccion || '',
      subpedidos,
    };
    setPedidos(prev => [pedido, ...prev]);
    return pedido;
  };

  const updateSubpedidoEstado = (pedidoId, proveedorId, estado) => {
    setPedidos(prev => prev.map(p => {
      if (p.id !== pedidoId) return p;
      const subpedidos = p.subpedidos.map(s =>
        s.proveedorId === proveedorId
          ? { ...s, estado, actualizado: new Date().toISOString().slice(0, 10) }
          : s
      );
      const orden = ['pendiente', 'enviado', 'aceptado', 'en_produccion', 'listo', 'entregado'];
      const minIdx = Math.min(...subpedidos.map(s => orden.indexOf(s.estado)));
      const progreso = Math.round((minIdx / (orden.length - 1)) * 100);
      const todosEntregados = subpedidos.every(s => s.estado === 'entregado');
      return {
        ...p,
        subpedidos,
        progreso: todosEntregados ? 100 : Math.max(p.progreso, progreso),
        estado: todosEntregados ? 'entregado' : p.estado,
      };
    }));
  };

  const updatePedidoEstado = (pedidoId, estado) => {
    setPedidos(prev => prev.map(p => p.id === pedidoId ? { ...p, estado } : p));
  };

  // estado: 'borrador' | 'enviada' | 'aprobada'
  const guardarCotizacion = (estado = 'borrador') => {
    const numero = cotizacion.numero || (3575 + historial.length);
    // Calcular total con catálogos vivos para que la lista de cotizaciones lo muestre.
    let total = 0;
    cotizacion.espacios?.forEach(esp => {
      esp.arreglos?.forEach(a => {
        let costo = 0;
        if (a.macetaId) {
          const m = macetas.find(x => x.id === a.macetaId);
          if (m) costo += a.proveedorMacetaId ? getCostoProveedor(m, a.proveedorMacetaId) : getCostoMinimo(m);
        }
        if (a.plantaId) {
          const p = plantas.find(x => x.id === a.plantaId);
          if (p) costo += a.proveedorPlantaId ? getCostoProveedor(p, a.proveedorPlantaId) : getCostoMinimo(p);
        }
        if (a.acabadoId) {
          const ac = acabados.find(x => x.id === a.acabadoId);
          if (ac) costo += a.proveedorAcabadoId ? getCostoProveedor(ac, a.proveedorAcabadoId) : getCostoMinimo(ac);
        }
        a.sustratos?.forEach(s => {
          const sus = sustratos.find(x => x.id === s.id);
          if (sus) costo += sus.costo * (s.porcentaje / 100);
        });
        const utilidad = a.utilidad ?? 0.95;
        const precio = costo * (1 + utilidad);
        total += precio * (a.cantidad || 1);
      });
    });
    cotizacion.extras?.forEach(ex => {
      const ut = ex.utilidad ?? 0.30;
      total += (ex.monto || 0) * (1 + ut);
    });
    const descuento = (cotizacion.descuento || 0) / 100 * total;
    total = (total - descuento) * (1 + (cotizacion.iva || 16) / 100);

    const final = {
      ...cotizacion,
      numero,
      id: cotizacion.id || `cot_${Date.now()}`,
      fechaGuardado: new Date().toISOString(),
      _totalCalculado: total,
      estado,
    };
    setHistorial(prev => {
      const exists = prev.findIndex(h => h.id === final.id);
      if (exists >= 0) {
        const nuevo = [...prev];
        nuevo[exists] = final;
        return nuevo;
      }
      return [final, ...prev];
    });
    setCotizacion(final);
    return final;
  };

  return (
    <CotizacionContext.Provider value={{
      cotizacion,
      updateCotizacion,
      reset,
      cargarCotizacion,
      eliminarCotizacion,
      actualizarEstadoCotizacion,
      addEspacio,
      removeEspacio,
      updateEspacio,
      addArreglo,
      removeArreglo,
      updateArreglo,
      addExtra,
      removeExtra,
      guardarCotizacion,
      historial,
      pedidos,
      aceptarCotizacion,
      updateSubpedidoEstado,
      updatePedidoEstado,
      desglosarPorProveedor,
    }}>
      {children}
    </CotizacionContext.Provider>
  );
}

export const useCotizacion = () => {
  const ctx = useContext(CotizacionContext);
  if (!ctx) throw new Error('useCotizacion must be used within CotizacionProvider');
  return ctx;
};
