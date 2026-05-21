import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Search, Plus, FileText, Eye, Edit2, Trash2, ChevronDown } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCotizacion } from '../context/CotizacionContext';
import { fmtMoney, calcularTotales } from '../utils/calc';
import AprobarCotizacionModal from '../components/AprobarCotizacionModal';

const estadoStyles = {
  borrador: 'bg-warmgray-100 text-warmgray-700',
  enviada: 'bg-navy-100 text-navy-700',
  aprobada: 'bg-olive-100 text-olive-700',
  rechazada: 'bg-red-100 text-red-700',
};

const ESTADOS = [
  { id: 'borrador', label: 'Borrador' },
  { id: 'enviada', label: 'Enviada' },
  { id: 'aprobada', label: 'Aprobada' },
  { id: 'rechazada', label: 'Rechazada' },
];

export default function CotizacionesList() {
  const {
    historial, eliminarCotizacion, actualizarEstadoCotizacion,
    aceptarCotizacion, desglosarPorProveedor, pedidos,
  } = useCotizacion();
  const { cotizacionesHistorial, clientes, macetas, plantas, sustratos, acabados, updateCotizacionEstado } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todas');
  const [aprobarTarget, setAprobarTarget] = useState(null); // {cotizacion, cliente, total, desglose}

  const clienteNombre = (id) => clientes.find(c => c.id === id)?.nombre_comercial || id;

  const todas = [
    ...historial.map(h => ({
      id: h.id,
      numero: h.numero,
      cliente: clienteNombre(h.cliente),
      vendedor: h.vendedor === 'v1' ? 'Shelly' : (h.vendedor || 'Shelly'),
      creacion: h.fechaGuardado?.split('T')[0] || '2026-04-27',
      vencimiento: h.vencimiento || '2026-05-27',
      monto: h._totalCalculado || h.monto || 0,
      estado: h.estado || 'borrador',
      esLocal: true,
    })),
    ...cotizacionesHistorial.map(s => ({
      ...s,
      cliente: clienteNombre(s.cliente),
    })),
  ];

  const filtered = todas.filter(c => {
    const matchSearch = c.cliente.toLowerCase().includes(search.toLowerCase()) ||
                        (c.numero || c.id).toString().includes(search);
    const matchFilter = filter === 'todas' || c.estado === filter;
    return matchSearch && matchFilter;
  });

  const totalMonto = filtered.reduce((s, c) => s + c.monto, 0);

  // Cambia el estado. Si pasa a "aprobada", abre el modal con preview de emails
  // y crea el pedido al confirmar.
  const handleCambiarEstado = (cot, nuevoEstado) => {
    if (cot.estado === nuevoEstado) return;

    const aplicarEstado = () => {
      if (cot.esLocal) actualizarEstadoCotizacion(cot.id, nuevoEstado);
      else updateCotizacionEstado(cot.id, nuevoEstado);
    };

    if (nuevoEstado !== 'aprobada') {
      aplicarEstado();
      return;
    }

    // Si ya existe un pedido para esta cotización, no duplicamos: solo
    // confirmamos que quede en aprobada y mandamos a la pantalla de pedidos.
    const yaTienePedido = pedidos.some(p => p.cotizacionId === cot.id);
    if (yaTienePedido) {
      aplicarEstado();
      navigate('/pedidos');
      return;
    }

    // Aprobar → preparar datos para el modal.
    // Las cotizaciones del seed tienen la misma forma que las locales (con espacios).
    const local = historial.find(h => h.id === cot.id);
    const seed = !local ? cotizacionesHistorial.find(c => c.id === cot.id) : null;
    const cotFull = local || seed;
    if (!cotFull) return;

    const totales = calcularTotales(cotFull, { macetas, plantas, sustratos, acabados });
    const total = totales.total || cotFull._totalCalculado || cotFull.monto || cot.monto;
    const desglose = desglosarPorProveedor(cotFull);
    const clienteObj = clientes.find(c => c.id === cotFull.cliente) || { nombre_comercial: cot.cliente };

    setAprobarTarget({
      cotizacion: cotFull,
      cliente: clienteObj,
      total,
      desglose,
      onConfirm: () => {
        aplicarEstado();
        return aceptarCotizacion(cotFull, {
          clienteNombre: clienteObj?.nombre_comercial,
          monto: total,
        });
      },
    });
  };

  return (
    <div className="px-10 py-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-2">
            Ventas
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-700 mb-1">
            Cotizaciones
          </h1>
          <p className="text-warmgray-600">
            {filtered.length} cotizaciones · {fmtMoney(totalMonto).replace('MX$', '$')} en pipeline
          </p>
        </div>
        <Link to="/cotizaciones/nueva" className="btn-primary">
          <Plus size={18} />
          Nueva cotización
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-1 bg-warmgray-100/60 p-1 rounded-xl">
          {['todas', 'borrador', 'enviada', 'aprobada'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                filter === f
                  ? 'bg-white text-navy-700 shadow-soft'
                  : 'text-warmgray-600 hover:text-warmgray-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warmgray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente o número..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-warmgray-200 rounded-lg text-sm focus:outline-none focus:border-olive-500 transition-all"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-warmgray-50/60 border-b border-warmgray-200">
            <tr>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">N°</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Cliente</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Vendedor</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Creación</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Vencimiento</th>
              <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Monto</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warmgray-100">
            {filtered.map((cot, i) => (
              <tr
                key={cot.id}
                onClick={() => navigate(`/cotizaciones/${cot.id}/editar`)}
                className="hover:bg-olive-50/40 transition-colors group animate-slideIn cursor-pointer"
                style={{animationDelay: `${i * 15}ms`}}
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-warmgray-700">
                      #{cot.numero || cot.id.toString().slice(-4)}
                    </span>
                    {cot.esLocal && (
                      <span className="text-[9px] font-bold text-olive-700 bg-olive-100 px-1.5 py-0.5 rounded uppercase tracking-wider">Nuevo</span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm font-semibold text-warmgray-900">{cot.cliente}</td>
                <td className="px-5 py-3.5 text-sm text-warmgray-600">{cot.vendedor}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{cot.creacion}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{cot.vencimiento}</td>
                <td className="px-5 py-3.5 text-right font-mono text-sm font-semibold text-navy-700">
                  {fmtMoney(cot.monto).replace('MX$', '$')}
                </td>
                <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                  <EstadoDropdown
                    cot={cot}
                    onChange={(nuevo) => handleCambiarEstado(cot, nuevo)}
                  />
                </td>
                <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      to={`/cotizaciones/${cot.id}/editar`}
                      className="p-1.5 rounded hover:bg-warmgray-100"
                      title="Editar"
                    >
                      <Edit2 size={14} className="text-warmgray-600" />
                    </Link>
                    <Link
                      to={`/cotizaciones/${cot.id}/pdf`}
                      className="p-1.5 rounded hover:bg-warmgray-100"
                      title="Ver PDF"
                    >
                      <Eye size={14} className="text-warmgray-600" />
                    </Link>
                    {cot.esLocal && (
                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar cotización #${cot.numero || cot.id}?`)) {
                            eliminarCotizacion(cot.id);
                          }
                        }}
                        className="p-1.5 rounded hover:bg-red-50"
                        title="Eliminar"
                      >
                        <Trash2 size={14} className="text-red-500" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <FileText size={32} className="mx-auto text-warmgray-300 mb-3"/>
            <p className="text-sm text-warmgray-500">No hay cotizaciones que coincidan con tu búsqueda.</p>
          </div>
        )}
      </div>

      {aprobarTarget && (
        <AprobarCotizacionModal
          cotizacion={aprobarTarget.cotizacion}
          cliente={aprobarTarget.cliente}
          total={aprobarTarget.total}
          desglose={aprobarTarget.desglose}
          onConfirm={aprobarTarget.onConfirm}
          onClose={() => {
            const created = aprobarTarget;
            setAprobarTarget(null);
            // Si el usuario llegó al estado "done" del modal, lo llevamos a pedidos.
            if (created?.cotizacion && historial.find(h => h.id === created.cotizacion.id)?.estado === 'aprobada') {
              navigate('/pedidos');
            }
          }}
        />
      )}
    </div>
  );
}

function EstadoDropdown({ cot, onChange }) {
  const [open, setOpen] = useState(false);
  const estadoActual = cot.estado || 'borrador';

  return (
    <div className="relative inline-block">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        className={`badge ${estadoStyles[estadoActual] || estadoStyles.borrador} inline-flex items-center gap-1 hover:brightness-95 transition-all cursor-pointer`}
      >
        {estadoActual}
        <ChevronDown size={11} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-warmgray-200 rounded-lg shadow-medium py-1 min-w-[140px]">
            {ESTADOS.map(e => (
              <button
                key={e.id}
                onClick={(ev) => {
                  ev.stopPropagation();
                  setOpen(false);
                  onChange(e.id);
                }}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-warmgray-50 flex items-center justify-between ${
                  estadoActual === e.id ? 'text-olive-700 font-semibold' : 'text-warmgray-700'
                }`}
              >
                <span className="capitalize">{e.label}</span>
                {estadoActual === e.id && <span className="text-olive-600">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
