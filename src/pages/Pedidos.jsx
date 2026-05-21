import { useState, useMemo } from 'react';
import {
  Search, Package, X, Truck, Calendar, MapPin, User, Send,
  CheckCircle2, Clock, Sparkles, ArrowRight
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCotizacion } from '../context/CotizacionContext';
import { fmtMoney } from '../utils/calc';

const estadoLabel = {
  recibido: 'Recibido',
  en_proveedor: 'En proveedor',
  en_transito: 'En tránsito',
  instalacion: 'Instalación',
  entregado: 'Entregado',
};

const estadoStyles = {
  recibido: 'bg-warmgray-100 text-warmgray-700',
  en_proveedor: 'bg-amber-50 text-amber-700',
  en_transito: 'bg-navy-100 text-navy-700',
  instalacion: 'bg-amber-100 text-amber-700',
  entregado: 'bg-olive-100 text-olive-700',
};

const subEstadoStyles = {
  pendiente: 'bg-warmgray-100 text-warmgray-700',
  enviado: 'bg-amber-50 text-amber-700',
  aceptado: 'bg-navy-50 text-navy-700',
  en_produccion: 'bg-amber-100 text-amber-700',
  listo: 'bg-olive-50 text-olive-700',
  entregado: 'bg-olive-100 text-olive-700',
};

const ETAPAS = ['recibido', 'en_proveedor', 'en_transito', 'instalacion', 'entregado'];

export default function Pedidos() {
  const { pedidos } = useCotizacion();
  const [search, setSearch] = useState('');
  const [filtro, setFiltro] = useState('activos');
  const [activo, setActivo] = useState(null);

  const filtered = useMemo(() => {
    return pedidos.filter(p => {
      const matchSearch =
        p.cliente.toLowerCase().includes(search.toLowerCase()) ||
        p.proyecto.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase());
      if (!matchSearch) return false;
      if (filtro === 'todos') return true;
      if (filtro === 'activos') return p.estado !== 'entregado';
      return p.estado === filtro;
    });
  }, [pedidos, search, filtro]);

  const stats = useMemo(() => {
    const activos = pedidos.filter(p => p.estado !== 'entregado');
    const monto = activos.reduce((s, p) => s + p.monto, 0);
    return {
      total: pedidos.length,
      activos: activos.length,
      monto,
      entregados: pedidos.filter(p => p.estado === 'entregado').length,
    };
  }, [pedidos]);

  return (
    <div className="px-10 py-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-2">
            Operaciones
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-700 mb-1">
            Pedidos activos
          </h1>
          <p className="text-warmgray-600">
            {stats.activos} pedidos en proceso · {fmtMoney(stats.monto).replace('MX$', '$')} en valor
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        <KPI icon={Package} label="Pedidos activos" value={stats.activos} />
        <KPI icon={Truck} label="En tránsito" value={pedidos.filter(p => p.estado === 'en_transito').length} accent="olive" />
        <KPI icon={CheckCircle2} label="Entregados YTD" value={stats.entregados} />
        <KPI icon={Sparkles} label="Valor en proceso" value={fmtMoney(stats.monto).replace('MX$', '$')} />
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-1 bg-warmgray-100/60 p-1 rounded-xl">
          {[
            { id: 'activos', label: 'Activos' },
            { id: 'todos', label: 'Todos' },
            { id: 'en_transito', label: 'En tránsito' },
            { id: 'instalacion', label: 'Instalación' },
            { id: 'entregado', label: 'Entregados' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                filtro === f.id ? 'bg-white text-navy-700 shadow-soft' : 'text-warmgray-600 hover:text-warmgray-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warmgray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por cliente, proyecto o ID..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-warmgray-200 rounded-lg text-sm focus:outline-none focus:border-olive-500 transition-all"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card p-16 text-center">
            <Package size={32} className="mx-auto text-warmgray-300 mb-3" />
            <p className="text-sm text-warmgray-500">No hay pedidos que coincidan con el filtro.</p>
          </div>
        ) : (
          filtered.map((p, i) => (
            <PedidoCard
              key={p.id}
              pedido={p}
              onClick={() => setActivo(p)}
              delay={i * 30}
            />
          ))
        )}
      </div>

      <PedidoDetalle
        pedido={activo ? pedidos.find(p => p.id === activo.id) : null}
        onClose={() => setActivo(null)}
      />
    </div>
  );
}

function KPI({ icon: Icon, label, value, accent }) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between mb-2">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
          accent === 'olive' ? 'bg-olive-100 text-olive-700' : 'bg-warmgray-100 text-warmgray-600'
        }`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500 mb-0.5">{label}</p>
      <p className="font-display text-xl font-semibold text-navy-700">{value}</p>
    </div>
  );
}

function PedidoCard({ pedido, onClick, delay }) {
  const { getProveedor } = useData();
  return (
    <button
      onClick={onClick}
      className="card p-5 w-full text-left hover:shadow-medium transition-all animate-slideIn group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-navy-100 to-navy-50 flex items-center justify-center">
            <Package size={18} className="text-navy-700" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <p className="font-semibold text-warmgray-900 text-sm">{pedido.proyecto}</p>
              <span className="font-mono text-[10px] text-warmgray-400">#{pedido.id.replace('ped_', '')}</span>
            </div>
            <p className="text-xs text-warmgray-500">
              {pedido.cliente} · entrega {pedido.fechaEntregaCompromiso || '—'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className={`badge ${estadoStyles[pedido.estado]}`}>
            {estadoLabel[pedido.estado]}
          </span>
          <p className="font-mono text-sm font-bold text-navy-700 mt-1">
            {fmtMoney(pedido.monto).replace('MX$', '$')}
          </p>
        </div>
      </div>

      <Stepper estadoActual={pedido.estado} />

      <div className="mt-4 pt-4 border-t border-warmgray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {pedido.subpedidos.map((sp, i) => {
            const prov = getProveedor(sp.proveedorId);
            return (
              <span
                key={i}
                title={`${prov?.nombre} · ${sp.estado}`}
                className={`badge text-[10px] ${subEstadoStyles[sp.estado]}`}
              >
                {prov?.nombre}
              </span>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-olive-700 inline-flex items-center gap-1 group-hover:gap-1.5 transition-all">
          Ver detalle <ArrowRight size={12} />
        </span>
      </div>
    </button>
  );
}

function Stepper({ estadoActual }) {
  const idx = ETAPAS.indexOf(estadoActual);
  return (
    <div className="flex items-center">
      {ETAPAS.map((e, i) => (
        <div key={e} className="flex items-center flex-1 last:flex-initial">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
              i <= idx
                ? 'bg-olive-600 text-white'
                : 'bg-warmgray-100 text-warmgray-400'
            }`}>
              {i < idx ? '✓' : i + 1}
            </div>
            <span className={`text-[9px] font-semibold uppercase tracking-wider ${
              i <= idx ? 'text-navy-700' : 'text-warmgray-400'
            }`}>
              {estadoLabel[e]}
            </span>
          </div>
          {i < ETAPAS.length - 1 && (
            <div className={`flex-1 h-0.5 mx-2 mb-4 transition-all ${
              i < idx ? 'bg-olive-300' : 'bg-warmgray-200'
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}

function PedidoDetalle({ pedido, onClose }) {
  const { updateSubpedidoEstado, updatePedidoEstado } = useCotizacion();
  const { getProveedor } = useData();

  if (!pedido) return null;

  const siguienteEstado = (e) => {
    const orden = ['pendiente', 'enviado', 'aceptado', 'en_produccion', 'listo', 'entregado'];
    const i = orden.indexOf(e);
    return i >= 0 && i < orden.length - 1 ? orden[i + 1] : null;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-900/30 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />
      <aside className="relative w-full max-w-2xl bg-cream h-full overflow-y-auto shadow-2xl animate-slideIn">
        <div className="sticky top-0 z-10 bg-white border-b border-warmgray-200 px-6 py-5 flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-navy-100 to-navy-50 flex items-center justify-center">
              <Package size={22} className="text-navy-700" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-olive-600 mb-0.5">
                Pedido #{pedido.id.replace('ped_', '')}
              </p>
              <h2 className="font-display text-2xl font-semibold text-navy-700">
                {pedido.proyecto}
              </h2>
              <p className="text-sm text-warmgray-600">{pedido.cliente}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-warmgray-100 rounded-lg transition-colors">
            <X size={20} className="text-warmgray-600" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="card p-5">
            <h3 className="font-display text-lg font-semibold text-navy-700 mb-3">
              Estado del pedido
            </h3>
            <Stepper estadoActual={pedido.estado} />
            <div className="mt-5 pt-4 border-t border-warmgray-100 flex flex-wrap gap-2">
              {ETAPAS.map(e => (
                <button
                  key={e}
                  onClick={() => updatePedidoEstado(pedido.id, e)}
                  className={`text-[11px] font-semibold px-3 py-1.5 rounded-md transition-colors ${
                    pedido.estado === e
                      ? 'bg-olive-600 text-white'
                      : 'bg-warmgray-100 text-warmgray-600 hover:bg-warmgray-200'
                  }`}
                >
                  {estadoLabel[e]}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="font-display text-lg font-semibold text-navy-700 mb-4">
              Información general
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <Row icon={User} label="Responsable" value={pedido.responsable} />
              <Row icon={Calendar} label="Aceptado" value={pedido.fechaAceptacion} mono />
              <Row icon={Clock} label="Compromiso" value={pedido.fechaEntregaCompromiso} mono />
              <Row icon={Package} label="Cotización" value={`#${pedido.cotizacionId}`} mono />
              <Row icon={MapPin} label="Dirección" value={pedido.direccion} full />
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold text-navy-700">
                Subpedidos por proveedor
              </h3>
              <span className="text-xs text-warmgray-500">{pedido.subpedidos.length}</span>
            </div>
            <div className="space-y-2">
              {pedido.subpedidos.map((sp, i) => {
                const prov = getProveedor(sp.proveedorId);
                const sig = siguienteEstado(sp.estado);
                return (
                  <div key={i} className="p-4 rounded-lg bg-warmgray-50/60 border border-warmgray-200/60">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-md bg-white shadow-soft flex items-center justify-center">
                          <Truck size={14} className="text-olive-700" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-warmgray-900">{prov?.nombre}</p>
                          <p className="text-[11px] text-warmgray-500">{prov?.email}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-navy-700">
                        {fmtMoney(sp.monto).replace('MX$', '$')}
                      </span>
                    </div>
                    <p className="text-xs text-warmgray-700 mb-3">{sp.items}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`badge ${subEstadoStyles[sp.estado]}`}>
                          {sp.estado.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-warmgray-500">
                          act. {sp.actualizado}
                        </span>
                      </div>
                      {sig && (
                        <button
                          onClick={() => updateSubpedidoEstado(pedido.id, sp.proveedorId, sig)}
                          className="text-[11px] font-semibold text-olive-700 hover:text-olive-800 inline-flex items-center gap-1"
                        >
                          Avanzar a "{sig.replace('_', ' ')}"
                          <ArrowRight size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-navy-700 via-navy-600 to-olive-700 p-5 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Axon insights</span>
            </div>
            <p className="text-sm text-white/90 leading-relaxed">
              {pedido.estado === 'entregado'
                ? 'Pedido entregado. Recuerda registrar la nota de venta y el feedback del cliente.'
                : `Progreso ${pedido.progreso}%. Etapa actual: ${estadoLabel[pedido.estado]}. Próxima etapa pendiente con ${pedido.subpedidos.filter(s => s.estado !== 'entregado').length} proveedor(es).`}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Row({ icon: Icon, label, value, mono, full }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon size={12} className="text-warmgray-400" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500">{label}</span>
      </div>
      <p className={`text-sm text-warmgray-900 ${mono ? 'font-mono' : ''}`}>{value || '—'}</p>
    </div>
  );
}
