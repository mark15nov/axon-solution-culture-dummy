import { useState, useMemo } from 'react';
import {
  Search, Plus, Building2, User, X, Mail, Phone, MapPin, FileText,
  CreditCard, Calendar, Package, ChevronRight, Sparkles, Edit2, Trash2
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCotizacion } from '../context/CotizacionContext';
import { fmtMoney } from '../utils/calc';

const estadoStyles = {
  borrador: 'bg-warmgray-100 text-warmgray-700',
  enviada: 'bg-navy-100 text-navy-700',
  aprobada: 'bg-olive-100 text-olive-700',
  rechazada: 'bg-red-100 text-red-700',
};

export default function Clientes() {
  const { clientes, cotizacionesHistorial, removeCliente } = useData();
  const { pedidos } = useCotizacion();
  const [search, setSearch] = useState('');
  const [activo, setActivo] = useState(null);
  const [editing, setEditing] = useState(null); // null | {} (nuevo) | item (edición)

  const filtered = clientes.filter(c =>
    c.nombre_comercial.toLowerCase().includes(search.toLowerCase()) ||
    c.razon_social.toLowerCase().includes(search.toLowerCase())
  );

  const cotizacionesDe = (nombre) =>
    cotizacionesHistorial.filter(c => c.cliente === nombre);

  const pedidosDe = (nombre) =>
    pedidos.filter(p => p.cliente === nombre);

  const getMonto = (nombre) =>
    cotizacionesDe(nombre).reduce((s, c) => s + c.monto, 0);

  const handleDelete = (c) => {
    if (confirm(`¿Eliminar cliente ${c.nombre_comercial}?`)) {
      removeCliente(c.id);
      if (activo?.id === c.id) setActivo(null);
    }
  };

  return (
    <div className="px-10 py-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-2">
            Cartera
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-700 mb-1">
            Clientes
          </h1>
          <p className="text-warmgray-600">
            {clientes.length} clientes activos en tu cartera.
          </p>
        </div>
        <button onClick={() => setEditing({})} className="btn-primary">
          <Plus size={18} />
          Nuevo cliente
        </button>
      </div>

      <div className="card p-4 mb-4">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warmgray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente por nombre o razón social..."
            className="w-full pl-10 pr-4 py-2.5 bg-warmgray-50 border border-transparent rounded-lg text-sm focus:outline-none focus:bg-white focus:border-olive-500 transition-all"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-warmgray-50/60 border-b border-warmgray-200">
            <tr>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Cliente</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Razón social</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Tipo</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">RFC</th>
              <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Cotizaciones</th>
              <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Monto total</th>
              <th className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">Alta</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-warmgray-100">
            {filtered.map((c, i) => {
              const monto = getMonto(c.nombre_comercial);
              const cotCount = cotizacionesDe(c.nombre_comercial).length;
              return (
                <tr
                  key={c.id}
                  onClick={() => setActivo(c)}
                  className="hover:bg-olive-50/40 transition-colors group animate-slideIn cursor-pointer"
                  style={{ animationDelay: `${i * 20}ms` }}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        c.tipo === 'MORAL' ? 'bg-navy-100 text-navy-700' : 'bg-olive-100 text-olive-700'
                      }`}>
                        {c.tipo === 'MORAL' ? <Building2 size={16} /> : <User size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-warmgray-900">{c.nombre_comercial}</p>
                        <p className="text-[10px] text-warmgray-500">{c.segmento}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-warmgray-600">{c.razon_social}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${
                      c.tipo === 'MORAL' ? 'bg-navy-50 text-navy-700' : 'bg-olive-50 text-olive-700'
                    }`}>
                      {c.tipo}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-warmgray-600">{c.rfc}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm text-warmgray-700">{cotCount}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-sm font-semibold text-navy-700">
                    {monto > 0 ? fmtMoney(monto).replace('MX$', '$') : <span className="text-warmgray-400">—</span>}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{c.creacion}</td>
                  <td className="px-5 py-3.5">
                    <ChevronRight size={16} className="text-warmgray-400 group-hover:text-olive-600 transition-colors" />
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-warmgray-500">Sin clientes que coincidan.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <ClienteDetalle
        cliente={activo ? clientes.find(c => c.id === activo.id) : null}
        onClose={() => setActivo(null)}
        onEdit={() => { setEditing(activo); }}
        onDelete={() => activo && handleDelete(activo)}
        cotizaciones={activo ? cotizacionesDe(activo.nombre_comercial) : []}
        pedidos={activo ? pedidosDe(activo.nombre_comercial) : []}
      />

      {editing && (
        <ClienteFormModal
          cliente={editing.id ? editing : null}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function ClienteDetalle({ cliente, onClose, onEdit, onDelete, cotizaciones, pedidos }) {
  const stats = useMemo(() => {
    const aprobadas = cotizaciones.filter(c => c.estado === 'aprobada');
    const monto = cotizaciones.reduce((s, c) => s + c.monto, 0);
    const cierre = cotizaciones.length > 0 ? Math.round((aprobadas.length / cotizaciones.length) * 100) : 0;
    const ticketProm = aprobadas.length > 0 ? aprobadas.reduce((s, c) => s + c.monto, 0) / aprobadas.length : 0;
    return { aprobadas: aprobadas.length, monto, cierre, ticketProm };
  }, [cotizaciones]);

  if (!cliente) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-navy-900/30 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />
      <aside className="relative w-full max-w-2xl bg-cream h-full overflow-y-auto shadow-2xl animate-slideIn">
        <div className="sticky top-0 z-10 bg-white border-b border-warmgray-200 px-6 py-5 flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              cliente.tipo === 'MORAL' ? 'bg-navy-100 text-navy-700' : 'bg-olive-100 text-olive-700'
            }`}>
              {cliente.tipo === 'MORAL' ? <Building2 size={22} /> : <User size={22} />}
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-olive-600 mb-0.5">
                Ficha de cliente
              </p>
              <h2 className="font-display text-2xl font-semibold text-navy-700">
                {cliente.nombre_comercial}
              </h2>
              <p className="text-sm text-warmgray-600">{cliente.razon_social}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={onEdit} className="p-2 hover:bg-warmgray-100 rounded-lg transition-colors" title="Editar">
              <Edit2 size={16} className="text-warmgray-600" />
            </button>
            <button onClick={onDelete} className="p-2 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
              <Trash2 size={16} className="text-red-500" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-warmgray-100 rounded-lg transition-colors">
              <X size={20} className="text-warmgray-600" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-4 gap-3">
            <MiniStat label="Cotizaciones" value={cotizaciones.length} />
            <MiniStat label="Aprobadas" value={stats.aprobadas} accent="olive" />
            <MiniStat label="Cierre" value={`${stats.cierre}%`} />
            <MiniStat label="Ticket prom." value={fmtMoney(stats.ticketProm).replace('MX$', '$')} />
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-navy-700">Datos del cliente</h3>
              <span className={`badge ${
                cliente.tipo === 'MORAL' ? 'bg-navy-50 text-navy-700' : 'bg-olive-50 text-olive-700'
              }`}>
                {cliente.tipo}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <DataRow icon={FileText} label="RFC" value={cliente.rfc} mono />
              <DataRow icon={Calendar} label="Alta" value={cliente.creacion} mono />
              <DataRow icon={User} label="Contacto" value={cliente.contacto} />
              <DataRow icon={Sparkles} label="Segmento" value={cliente.segmento} />
              <DataRow icon={Mail} label="Email" value={cliente.email} />
              <DataRow icon={Phone} label="Teléfono" value={cliente.telefono} />
              <DataRow icon={MapPin} label="Dirección" value={cliente.direccion} full />
              <DataRow
                icon={CreditCard}
                label="Crédito"
                value={cliente.credito_dias > 0 ? `${cliente.credito_dias} días` : 'Contado'}
              />
            </div>
          </div>

          {pedidos.length > 0 && (
            <div className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-semibold text-navy-700">Pedidos activos</h3>
                <span className="text-xs text-warmgray-500">{pedidos.length}</span>
              </div>
              <div className="space-y-2">
                {pedidos.map(p => (
                  <div key={p.id} className="p-3 rounded-lg bg-warmgray-50/60 border border-warmgray-200/60">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Package size={14} className="text-olive-600" />
                        <p className="text-sm font-semibold text-warmgray-900">{p.proyecto}</p>
                      </div>
                      <span className="font-mono text-xs font-bold text-navy-700">
                        {fmtMoney(p.monto).replace('MX$', '$')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-warmgray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-olive-500 transition-all" style={{ width: `${p.progreso}%` }} />
                      </div>
                      <span className="text-[10px] font-mono font-semibold text-warmgray-600">
                        {p.progreso}% · {p.estado}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold text-navy-700">Historial de cotizaciones</h3>
              <span className="text-xs text-warmgray-500">{cotizaciones.length}</span>
            </div>
            {cotizaciones.length === 0 ? (
              <p className="text-sm text-warmgray-500 py-4 text-center">Sin cotizaciones registradas.</p>
            ) : (
              <div className="space-y-1">
                {cotizaciones.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-warmgray-50">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] font-bold text-warmgray-500 w-12">#{c.id}</span>
                      <div>
                        <p className="text-xs text-warmgray-700">{c.creacion}</p>
                        <p className="text-[10px] text-warmgray-500">{c.vendedor}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`badge ${estadoStyles[c.estado]}`}>{c.estado}</span>
                      <span className="font-mono text-sm font-semibold text-navy-700 w-24 text-right">
                        {fmtMoney(c.monto).replace('MX$', '$')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-navy-700 via-navy-600 to-olive-700 p-5 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Axon insights</span>
            </div>
            <p className="text-sm text-white/90 leading-relaxed">
              {stats.cierre >= 50
                ? `Cliente con tasa de cierre alta (${stats.cierre}%). Ticket promedio de ${fmtMoney(stats.ticketProm).replace('MX$', '$')}.`
                : `Tasa de cierre de ${stats.cierre}%. Considera dar seguimiento a propuestas pendientes.`}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function MiniStat({ label, value, accent }) {
  return (
    <div className="card p-3">
      <p className="text-[9px] font-bold uppercase tracking-wider text-warmgray-500 mb-1">{label}</p>
      <p className={`font-mono font-bold text-base ${accent === 'olive' ? 'text-olive-700' : 'text-navy-700'}`}>
        {value}
      </p>
    </div>
  );
}

function DataRow({ icon: Icon, label, value, mono, full }) {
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

// ============================================================================
// Form modal
// ============================================================================

function ClienteFormModal({ cliente, onClose }) {
  const { addCliente, updateCliente } = useData();
  const isEdit = !!cliente;

  const [form, setForm] = useState(cliente || {
    nombre_comercial: '',
    razon_social: '',
    tipo: 'MORAL',
    rfc: '',
    contacto: '',
    email: '',
    telefono: '',
    direccion: '',
    credito_dias: 0,
    segmento: '',
  });

  const setField = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = () => {
    if (!form.nombre_comercial?.trim()) {
      alert('El nombre comercial es obligatorio');
      return;
    }
    const payload = {
      ...form,
      razon_social: form.razon_social || form.nombre_comercial,
      credito_dias: parseInt(form.credito_dias) || 0,
    };
    if (isEdit) updateCliente(cliente.id, payload);
    else addCliente(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-warmgray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="font-display text-xl font-semibold text-navy-700">
            {isEdit ? 'Editar cliente' : 'Nuevo cliente'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-warmgray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="label-text">Nombre comercial *</label>
            <input
              autoFocus
              type="text"
              value={form.nombre_comercial}
              onChange={(e) => setField('nombre_comercial', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Razón social</label>
            <input
              type="text"
              value={form.razon_social}
              onChange={(e) => setField('razon_social', e.target.value)}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Tipo</label>
              <select value={form.tipo} onChange={(e) => setField('tipo', e.target.value)} className="input-field">
                <option value="MORAL">MORAL</option>
                <option value="FISICA">FÍSICA</option>
              </select>
            </div>
            <div>
              <label className="label-text">RFC</label>
              <input type="text" value={form.rfc} onChange={(e) => setField('rfc', e.target.value.toUpperCase())} className="input-field font-mono" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Contacto</label>
              <input type="text" value={form.contacto} onChange={(e) => setField('contacto', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Segmento</label>
              <input type="text" value={form.segmento} onChange={(e) => setField('segmento', e.target.value)} className="input-field" placeholder="Restaurantes, Coworking..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Email</label>
              <input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Teléfono</label>
              <input type="text" value={form.telefono} onChange={(e) => setField('telefono', e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text">Dirección</label>
            <input type="text" value={form.direccion} onChange={(e) => setField('direccion', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-text">Días de crédito</label>
            <input type="number" value={form.credito_dias} onChange={(e) => setField('credito_dias', e.target.value)} className="input-field font-mono" />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-warmgray-200 bg-white flex gap-2 sticky bottom-0">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
          <button onClick={handleSave} className="btn-primary flex-1 justify-center">
            {isEdit ? 'Guardar cambios' : 'Crear cliente'}
          </button>
        </div>
      </div>
    </div>
  );
}
