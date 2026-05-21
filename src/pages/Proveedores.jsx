import { useState, useMemo } from 'react';
import {
  Search, Plus, X, Mail, Phone, MapPin, Star, Truck, Package,
  Send, ChevronRight, Sparkles, TrendingUp, Clock, Edit2, Trash2
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCotizacion } from '../context/CotizacionContext';
import { fmtMoney } from '../utils/calc';

const subEstadoStyles = {
  pendiente: 'bg-warmgray-100 text-warmgray-700',
  enviado: 'bg-amber-50 text-amber-700',
  aceptado: 'bg-navy-50 text-navy-700',
  en_produccion: 'bg-amber-100 text-amber-700',
  listo: 'bg-olive-50 text-olive-700',
  entregado: 'bg-olive-100 text-olive-700',
};

export default function Proveedores() {
  const { proveedores, macetas, plantas, sustratos, acabados, removeProveedor } = useData();
  const { pedidos } = useCotizacion();
  const [search, setSearch] = useState('');
  const [activo, setActivo] = useState(null);
  const [editing, setEditing] = useState(null);

  const filtered = proveedores.filter(p =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    (p.categoria || '').toLowerCase().includes(search.toLowerCase())
  );

  const subpedidosDe = (id) =>
    pedidos.flatMap(p =>
      p.subpedidos
        .filter(sp => sp.proveedorId === id)
        .map(sp => ({ ...sp, pedidoId: p.id, cliente: p.cliente, proyecto: p.proyecto }))
    );

  const conteoSKU = (id) => ({
    macetas: macetas.filter(m => m.proveedores?.includes(id)).length,
    plantas: plantas.filter(p => p.proveedores?.includes(id)).length,
    acabados: acabados.filter(a => a.proveedores?.includes(id)).length,
    sustratos: sustratos.filter(s => s.proveedor === id).length,
  });

  const montoActivo = (id) =>
    subpedidosDe(id).filter(s => s.estado !== 'entregado').reduce((s, x) => s + x.monto, 0);

  const handleDelete = (p) => {
    if (confirm(`¿Eliminar proveedor ${p.nombre}?`)) {
      removeProveedor(p.id);
      if (activo?.id === p.id) setActivo(null);
    }
  };

  return (
    <div className="px-10 py-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-2">
            Cadena de suministro
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-700 mb-1">
            Proveedores
          </h1>
          <p className="text-warmgray-600">
            {proveedores.length} proveedores activos. Al aceptar una cotización, los pedidos se envían automáticamente a quien corresponde.
          </p>
        </div>
        <button onClick={() => setEditing({})} className="btn-primary">
          <Plus size={18} />
          Nuevo proveedor
        </button>
      </div>

      <div className="card p-4 mb-4">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warmgray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar proveedor por nombre o categoría..."
            className="w-full pl-10 pr-4 py-2.5 bg-warmgray-50 border border-transparent rounded-lg text-sm focus:outline-none focus:bg-white focus:border-olive-500 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {filtered.map((p, i) => {
          const skus = conteoSKU(p.id);
          const totalSku = skus.macetas + skus.plantas + skus.acabados + skus.sustratos;
          const activos = subpedidosDe(p.id).filter(s => s.estado !== 'entregado').length;
          const monto = montoActivo(p.id);
          return (
            <button
              key={p.id}
              onClick={() => setActivo(p)}
              className="card p-5 text-left hover:shadow-medium transition-all group animate-slideIn"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-olive-100 to-olive-50 flex items-center justify-center">
                    <Truck size={18} className="text-olive-700" />
                  </div>
                  <div>
                    <p className="font-semibold text-warmgray-900 text-sm">{p.nombre}</p>
                    <p className="text-[11px] text-warmgray-500">{p.categoria}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star size={12} fill="currentColor" />
                  <span className="text-xs font-mono font-bold text-warmgray-700">{p.rating || '—'}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3 pb-3 border-b border-warmgray-100">
                <Mini label="SKUs" value={totalSku} />
                <Mini label="Activos" value={activos} accent={activos > 0 ? 'olive' : ''} />
                <Mini label="Lead" value={`${p.leadDias || 0}d`} />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-warmgray-500">
                  {monto > 0 ? `${fmtMoney(monto).replace('MX$', '$')} en proceso` : 'Sin pedidos activos'}
                </span>
                <ChevronRight size={14} className="text-warmgray-400 group-hover:text-olive-600 transition-colors" />
              </div>
            </button>
          );
        })}
      </div>

      <ProveedorDetalle
        proveedor={activo ? proveedores.find(p => p.id === activo.id) : null}
        onClose={() => setActivo(null)}
        onEdit={() => setEditing(activo)}
        onDelete={() => activo && handleDelete(activo)}
        subpedidos={activo ? subpedidosDe(activo.id) : []}
        skus={activo ? conteoSKU(activo.id) : null}
      />

      {editing && (
        <ProveedorFormModal
          proveedor={editing.id ? editing : null}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function Mini({ label, value, accent }) {
  return (
    <div>
      <p className="text-[9px] font-bold uppercase tracking-wider text-warmgray-500">{label}</p>
      <p className={`font-mono text-sm font-bold ${accent === 'olive' ? 'text-olive-700' : 'text-navy-700'}`}>
        {value}
      </p>
    </div>
  );
}

function ProveedorDetalle({ proveedor, onClose, onEdit, onDelete, subpedidos, skus }) {
  const { updateSubpedidoEstado } = useCotizacion();
  const [composeOpen, setComposeOpen] = useState(false);

  const stats = useMemo(() => {
    const activos = subpedidos.filter(s => s.estado !== 'entregado');
    const monto = activos.reduce((s, x) => s + x.monto, 0);
    const entregados = subpedidos.filter(s => s.estado === 'entregado').length;
    return { activos: activos.length, monto, entregados };
  }, [subpedidos]);

  if (!proveedor) return null;

  const siguienteEstado = (e) => {
    const orden = ['pendiente', 'enviado', 'aceptado', 'en_produccion', 'listo', 'entregado'];
    const i = orden.indexOf(e);
    return i >= 0 && i < orden.length - 1 ? orden[i + 1] : null;
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-navy-900/30 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-0" onClick={onClose} />
      <aside className="relative w-full max-w-2xl bg-cream h-full overflow-y-auto shadow-2xl animate-slideIn">
        <div className="sticky top-0 z-10 bg-white border-b border-warmgray-200 px-6 py-5 flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-olive-100 to-olive-50 flex items-center justify-center">
              <Truck size={22} className="text-olive-700" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-olive-600 mb-0.5">
                Ficha de proveedor
              </p>
              <h2 className="font-display text-2xl font-semibold text-navy-700">
                {proveedor.nombre}
              </h2>
              <p className="text-sm text-warmgray-600">{proveedor.categoria}</p>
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
            <Stat icon={Package} label="SKUs" value={skus.macetas + skus.plantas + skus.acabados + skus.sustratos} />
            <Stat icon={TrendingUp} label="Activos" value={stats.activos} accent="olive" />
            <Stat icon={Clock} label="Lead" value={`${proveedor.leadDias || 0}d`} />
            <Stat icon={Star} label="Rating" value={proveedor.rating || '—'} />
          </div>

          <div className="card p-5">
            <h3 className="font-display text-lg font-semibold text-navy-700 mb-4">Contacto</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <Row icon={Mail} label="Email" value={proveedor.email} />
              <Row icon={Phone} label="Teléfono" value={proveedor.telefono} />
              <Row icon={MapPin} label="Dirección" value={proveedor.direccion} full />
              <Row icon={Sparkles} label="Contacto" value={proveedor.contacto} />
            </div>

            <div className="mt-4 pt-4 border-t border-warmgray-100 flex gap-2">
              <button onClick={() => setComposeOpen(true)} className="btn-primary flex-1 text-xs justify-center">
                <Send size={14} />
                Enviar pedido manual
              </button>
              {proveedor.email && (
                <a href={`mailto:${proveedor.email}`} className="btn-secondary text-xs justify-center">
                  <Mail size={14} />
                  Email
                </a>
              )}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold text-navy-700">Catálogo asignado</h3>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <CatPill label="Macetas" count={skus.macetas} />
              <CatPill label="Plantas" count={skus.plantas} />
              <CatPill label="Acabados" count={skus.acabados} />
              <CatPill label="Sustratos" count={skus.sustratos} />
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold text-navy-700">Pedidos a este proveedor</h3>
              <span className="text-xs text-warmgray-500">{subpedidos.length}</span>
            </div>
            {subpedidos.length === 0 ? (
              <p className="text-sm text-warmgray-500 py-6 text-center">Aún no se le ha enviado ningún pedido.</p>
            ) : (
              <div className="space-y-2">
                {subpedidos.map((sp, i) => {
                  const sig = siguienteEstado(sp.estado);
                  return (
                    <div key={i} className="p-3 rounded-lg bg-warmgray-50/60 border border-warmgray-200/60">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm font-semibold text-warmgray-900">{sp.proyecto}</p>
                          <p className="text-[11px] text-warmgray-500">{sp.cliente} · enviado {sp.enviado}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-navy-700">
                          {fmtMoney(sp.monto).replace('MX$', '$')}
                        </span>
                      </div>
                      <p className="text-xs text-warmgray-600 mb-2">{sp.items}</p>
                      <div className="flex items-center justify-between">
                        <span className={`badge ${subEstadoStyles[sp.estado]}`}>{sp.estado.replace('_', ' ')}</span>
                        {sig && (
                          <button
                            onClick={() => updateSubpedidoEstado(sp.pedidoId, proveedor.id, sig)}
                            className="text-[11px] font-semibold text-olive-700 hover:text-olive-800 inline-flex items-center gap-1"
                          >
                            Avanzar a "{sig.replace('_', ' ')}"
                            <ChevronRight size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {composeOpen && (
          <ComposeModal
            proveedor={proveedor}
            onClose={() => setComposeOpen(false)}
          />
        )}
      </aside>
    </div>
  );
}

function Stat({ icon: Icon, label, value, accent }) {
  return (
    <div className="card p-3">
      <Icon size={14} className={`mb-1 ${accent === 'olive' ? 'text-olive-600' : 'text-warmgray-400'}`} />
      <p className="text-[9px] font-bold uppercase tracking-wider text-warmgray-500">{label}</p>
      <p className={`font-mono font-bold text-base ${accent === 'olive' ? 'text-olive-700' : 'text-navy-700'}`}>
        {value}
      </p>
    </div>
  );
}

function Row({ icon: Icon, label, value, full }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon size={12} className="text-warmgray-400" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500">{label}</span>
      </div>
      <p className="text-sm text-warmgray-900">{value || '—'}</p>
    </div>
  );
}

function CatPill({ label, count }) {
  return (
    <div className="text-center p-3 rounded-lg bg-warmgray-50">
      <p className="font-mono font-bold text-lg text-navy-700">{count}</p>
      <p className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500">{label}</p>
    </div>
  );
}

function ComposeModal({ proveedor, onClose }) {
  const [asunto, setAsunto] = useState(`Pedido — Solution Culture`);
  const [cuerpo, setCuerpo] = useState('Hola,\n\nNecesitamos los siguientes productos para entrega próxima...');
  const [enviado, setEnviado] = useState(false);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
        <h3 className="font-display text-xl font-semibold text-navy-700 mb-1">
          Enviar pedido a {proveedor.nombre}
        </h3>
        <p className="text-xs text-warmgray-500 mb-4">{proveedor.email}</p>

        {enviado ? (
          <div className="py-8 text-center">
            <div className="w-14 h-14 rounded-full bg-olive-100 flex items-center justify-center mx-auto mb-3">
              <Send size={22} className="text-olive-700" />
            </div>
            <p className="font-semibold text-navy-700 mb-1">Pedido enviado</p>
            <p className="text-xs text-warmgray-500 mb-4">
              {proveedor.nombre} recibió la solicitud por email.
            </p>
            <button onClick={onClose} className="btn-primary">Cerrar</button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <div>
                <label className="label-text">Asunto</label>
                <input type="text" value={asunto} onChange={(e) => setAsunto(e.target.value)} className="input-field text-sm" />
              </div>
              <div>
                <label className="label-text">Mensaje</label>
                <textarea value={cuerpo} onChange={(e) => setCuerpo(e.target.value)} rows={6} className="input-field text-sm resize-none" />
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
              <button onClick={() => setEnviado(true)} className="btn-primary flex-1 justify-center">
                <Send size={14} />
                Enviar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Form modal proveedor
// ============================================================================

function ProveedorFormModal({ proveedor, onClose }) {
  const { addProveedor, updateProveedor } = useData();
  const isEdit = !!proveedor;

  const [form, setForm] = useState(proveedor || {
    nombre: '',
    categoria: '',
    contacto: '',
    email: '',
    telefono: '',
    direccion: '',
    leadDias: 7,
    rating: 4.5,
  });

  const setField = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = () => {
    if (!form.nombre?.trim()) {
      alert('El nombre es obligatorio');
      return;
    }
    const payload = {
      ...form,
      leadDias: parseInt(form.leadDias) || 0,
      rating: parseFloat(form.rating) || 0,
    };
    if (isEdit) updateProveedor(proveedor.id, payload);
    else addProveedor(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-warmgray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="font-display text-xl font-semibold text-navy-700">
            {isEdit ? 'Editar proveedor' : 'Nuevo proveedor'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-warmgray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="label-text">Nombre *</label>
            <input autoFocus type="text" value={form.nombre} onChange={(e) => setField('nombre', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-text">Categoría</label>
            <input type="text" value={form.categoria} onChange={(e) => setField('categoria', e.target.value)} className="input-field" placeholder="Macetas, Plantas, Riego..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Contacto</label>
              <input type="text" value={form.contacto} onChange={(e) => setField('contacto', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Email</label>
              <input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Teléfono</label>
              <input type="text" value={form.telefono} onChange={(e) => setField('telefono', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Dirección</label>
              <input type="text" value={form.direccion} onChange={(e) => setField('direccion', e.target.value)} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Lead time (días)</label>
              <input type="number" value={form.leadDias} onChange={(e) => setField('leadDias', e.target.value)} className="input-field font-mono" />
            </div>
            <div>
              <label className="label-text">Rating (0-5)</label>
              <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => setField('rating', e.target.value)} className="input-field font-mono" />
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-warmgray-200 bg-white flex gap-2 sticky bottom-0">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
          <button onClick={handleSave} className="btn-primary flex-1 justify-center">
            {isEdit ? 'Guardar cambios' : 'Crear proveedor'}
          </button>
        </div>
      </div>
    </div>
  );
}
