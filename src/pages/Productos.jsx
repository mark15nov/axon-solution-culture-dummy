import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Plus, Filter, MoreVertical, ArrowUpDown, X, Edit2, Trash2 } from 'lucide-react';
import {
  MATERIALES_MACETA, VOLUMENES_MACETA, TIPOS_PLANTA, MATERIALES_ACABADO,
} from '../data/catalog';
import { useData } from '../context/DataContext';
import { fmtMoney, getCostoMinimo, tieneVariacionPrecios } from '../utils/calc';

export default function Productos() {
  const data = useData();
  const [params, setParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(params.get('tab') || 'macetas');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // {tipo, item|null}

  useEffect(() => {
    setParams({ tab: activeTab });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const tabs = [
    { id: 'macetas', label: 'Macetas', icon: '🪴', count: data.macetas.length },
    { id: 'plantas', label: 'Plantas', icon: '🌿', count: data.plantas.length },
    { id: 'sustratos', label: 'Sustratos', icon: '🌾', count: data.sustratos.length },
    { id: 'acabados', label: 'Acabados', icon: '🧺', count: data.acabados.length },
  ];

  return (
    <div className="px-10 py-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-2">
            Catálogo
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-700 mb-1">
            Productos
          </h1>
          <p className="text-warmgray-600">
            Administra macetas, plantas, sustratos y acabados.
          </p>
        </div>
        <button
          onClick={() => setEditing({ tipo: activeTab, item: null })}
          className="btn-primary"
        >
          <Plus size={18} />
          Nuevo {tabs.find(t => t.id === activeTab)?.label.slice(0, -1).toLowerCase()}
        </button>
      </div>

      <div className="flex items-center gap-1 mb-6 bg-warmgray-100/60 p-1 rounded-xl w-fit">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-white text-navy-700 shadow-soft'
                : 'text-warmgray-600 hover:text-warmgray-900'
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            <span>{tab.label}</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              activeTab === tab.id ? 'bg-olive-100 text-olive-700' : 'bg-warmgray-200 text-warmgray-600'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <div className="card p-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warmgray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Buscar en ${tabs.find(t => t.id === activeTab)?.label.toLowerCase()}...`}
              className="w-full pl-10 pr-4 py-2.5 bg-warmgray-50 border border-transparent rounded-lg text-sm focus:outline-none focus:bg-white focus:border-olive-500 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        {activeTab === 'macetas' && (
          <MacetasTable search={search} onEdit={(item) => setEditing({ tipo: 'macetas', item })} />
        )}
        {activeTab === 'plantas' && (
          <PlantasTable search={search} onEdit={(item) => setEditing({ tipo: 'plantas', item })} />
        )}
        {activeTab === 'sustratos' && (
          <SustratosTable search={search} onEdit={(item) => setEditing({ tipo: 'sustratos', item })} />
        )}
        {activeTab === 'acabados' && (
          <AcabadosTable search={search} onEdit={(item) => setEditing({ tipo: 'acabados', item })} />
        )}
      </div>

      {editing && (
        <ProductoFormModal
          tipo={editing.tipo}
          item={editing.item}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

const TableHeader = ({ columns }) => (
  <thead className="bg-warmgray-50/60 border-b border-warmgray-200">
    <tr>
      {columns.map((col, i) => (
        <th key={i} className="px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-warmgray-500">
          {col}
        </th>
      ))}
    </tr>
  </thead>
);

function RowMenu({ onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        className="p-1.5 rounded hover:bg-warmgray-100"
      >
        <MoreVertical size={14} className="text-warmgray-500" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-warmgray-200 rounded-lg shadow-medium py-1 min-w-[140px]">
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onEdit(); }}
              className="w-full text-left px-3 py-2 text-xs hover:bg-warmgray-50 flex items-center gap-2"
            >
              <Edit2 size={12} /> Editar
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setOpen(false); onDelete(); }}
              className="w-full text-left px-3 py-2 text-xs hover:bg-red-50 text-red-600 flex items-center gap-2"
            >
              <Trash2 size={12} /> Eliminar
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function MacetasTable({ search, onEdit }) {
  const { macetas, removeMaceta, getProveedor } = useData();
  const filtered = macetas.filter(m =>
    m.nombre.toLowerCase().includes(search.toLowerCase()) ||
    m.material.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <table className="w-full">
      <TableHeader columns={['SKU', 'Nombre', 'Material', 'Volumen', 'Medida', 'Costo', 'Proveedores', '']} />
      <tbody className="divide-y divide-warmgray-100">
        {filtered.map((m, i) => (
          <tr key={m.id} className="hover:bg-warmgray-50/50 transition-colors group animate-slideIn cursor-pointer" style={{ animationDelay: `${i * 20}ms` }} onClick={() => onEdit(m)}>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{m.sku}</td>
            <td className="px-5 py-3.5 text-sm font-medium text-warmgray-900">{m.nombre}</td>
            <td className="px-5 py-3.5"><span className="badge bg-navy-50 text-navy-700">{m.material}</span></td>
            <td className="px-5 py-3.5 text-sm text-warmgray-600">{m.volumen}</td>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{m.medida}</td>
            <td className="px-5 py-3.5 font-mono text-sm font-semibold text-navy-700">
              {tieneVariacionPrecios(m) && <span className="text-[10px] font-normal text-warmgray-500 mr-1">desde</span>}
              {fmtMoney(getCostoMinimo(m))}
            </td>
            <td className="px-5 py-3.5">
              <div className="flex -space-x-1.5">
                {(m.proveedores || []).slice(0, 3).map(pid => {
                  const p = getProveedor(pid);
                  if (!p) return null;
                  return (
                    <div key={pid} title={p.nombre} className="w-6 h-6 rounded-full bg-olive-600 border-2 border-white text-white text-[10px] font-bold flex items-center justify-center">
                      {p.nombre.slice(0, 1)}
                    </div>
                  );
                })}
              </div>
            </td>
            <td className="px-5 py-3.5">
              <RowMenu
                onEdit={() => onEdit(m)}
                onDelete={() => { if (confirm(`Eliminar ${m.nombre}?`)) removeMaceta(m.id); }}
              />
            </td>
          </tr>
        ))}
        {filtered.length === 0 && (
          <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-warmgray-500">Sin resultados.</td></tr>
        )}
      </tbody>
    </table>
  );
}

function PlantasTable({ search, onEdit }) {
  const { plantas, removePlanta, getProveedor } = useData();
  const filtered = plantas.filter(p => p.nombre.toLowerCase().includes(search.toLowerCase()));

  return (
    <table className="w-full">
      <TableHeader columns={['Nombre', 'Tipo', 'Tamaño', 'Alto', 'Ancho', 'Costo', 'Proveedores', '']} />
      <tbody className="divide-y divide-warmgray-100">
        {filtered.map((p, i) => (
          <tr key={p.id} className="hover:bg-warmgray-50/50 transition-colors group animate-slideIn cursor-pointer" style={{ animationDelay: `${i * 20}ms` }} onClick={() => onEdit(p)}>
            <td className="px-5 py-3.5 text-sm font-medium text-warmgray-900">{p.nombre}</td>
            <td className="px-5 py-3.5">
              <span className={`badge ${p.tipo === 'ORNAMENTAL' ? 'bg-olive-50 text-olive-700' : p.tipo === 'COMESTIBLE' ? 'bg-amber-50 text-amber-700' : 'bg-navy-50 text-navy-700'}`}>
                {p.tipo}
              </span>
            </td>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-600">{p.tamano} cm</td>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{Number(p.alto).toFixed(2)}m</td>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{Number(p.ancho).toFixed(2)}m</td>
            <td className="px-5 py-3.5 font-mono text-sm font-semibold text-navy-700">
              {tieneVariacionPrecios(p) && <span className="text-[10px] font-normal text-warmgray-500 mr-1">desde</span>}
              {fmtMoney(getCostoMinimo(p))}
            </td>
            <td className="px-5 py-3.5">
              <div className="flex -space-x-1.5">
                {(p.proveedores || []).map(pid => {
                  const pr = getProveedor(pid);
                  if (!pr) return null;
                  return (
                    <div key={pid} title={pr.nombre} className="w-6 h-6 rounded-full bg-olive-600 border-2 border-white text-white text-[10px] font-bold flex items-center justify-center">
                      {pr.nombre.slice(0, 1)}
                    </div>
                  );
                })}
              </div>
            </td>
            <td className="px-5 py-3.5">
              <RowMenu
                onEdit={() => onEdit(p)}
                onDelete={() => { if (confirm(`Eliminar ${p.nombre}?`)) removePlanta(p.id); }}
              />
            </td>
          </tr>
        ))}
        {filtered.length === 0 && (
          <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-warmgray-500">Sin resultados.</td></tr>
        )}
      </tbody>
    </table>
  );
}

function SustratosTable({ search, onEdit }) {
  const { sustratos, removeSustrato, getProveedor } = useData();
  const filtered = sustratos.filter(s => s.nombre.toLowerCase().includes(search.toLowerCase()));

  return (
    <table className="w-full">
      <TableHeader columns={['SKU', 'Nombre', 'Unidad', 'Unidades por m³', 'Costo', 'Proveedor', '']} />
      <tbody className="divide-y divide-warmgray-100">
        {filtered.map((s, i) => (
          <tr key={s.id} className="hover:bg-warmgray-50/50 transition-colors group animate-slideIn cursor-pointer" style={{ animationDelay: `${i * 20}ms` }} onClick={() => onEdit(s)}>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{s.sku}</td>
            <td className="px-5 py-3.5 text-sm font-medium text-warmgray-900">{s.nombre}</td>
            <td className="px-5 py-3.5"><span className="badge bg-amber-50 text-amber-700">{s.unidad}</span></td>
            <td className="px-5 py-3.5 font-mono text-sm text-warmgray-600">{s.unidades_m3}</td>
            <td className="px-5 py-3.5 font-mono text-sm font-semibold text-navy-700">{fmtMoney(s.costo)}</td>
            <td className="px-5 py-3.5 text-sm text-warmgray-600">{getProveedor(s.proveedor)?.nombre || '-'}</td>
            <td className="px-5 py-3.5">
              <RowMenu
                onEdit={() => onEdit(s)}
                onDelete={() => { if (confirm(`Eliminar ${s.nombre}?`)) removeSustrato(s.id); }}
              />
            </td>
          </tr>
        ))}
        {filtered.length === 0 && (
          <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-warmgray-500">Sin resultados.</td></tr>
        )}
      </tbody>
    </table>
  );
}

function AcabadosTable({ search, onEdit }) {
  const { acabados, removeAcabado, getProveedor } = useData();
  const filtered = acabados.filter(a =>
    a.nombre.toLowerCase().includes(search.toLowerCase()) ||
    a.material.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <table className="w-full">
      <TableHeader columns={['SKU', 'Nombre', 'Material', 'Alto', 'Ancho', 'Costo', 'Proveedores', '']} />
      <tbody className="divide-y divide-warmgray-100">
        {filtered.map((a, i) => (
          <tr key={a.id} className="hover:bg-warmgray-50/50 transition-colors group animate-slideIn cursor-pointer" style={{ animationDelay: `${i * 20}ms` }} onClick={() => onEdit(a)}>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{a.sku}</td>
            <td className="px-5 py-3.5 text-sm font-medium text-warmgray-900">{a.nombre}</td>
            <td className="px-5 py-3.5"><span className="badge bg-warmgray-100 text-warmgray-700">{a.material}</span></td>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{Number(a.alto).toFixed(2)}m</td>
            <td className="px-5 py-3.5 font-mono text-xs text-warmgray-500">{Number(a.ancho).toFixed(2)}m</td>
            <td className="px-5 py-3.5 font-mono text-sm font-semibold text-navy-700">
              {tieneVariacionPrecios(a) && <span className="text-[10px] font-normal text-warmgray-500 mr-1">desde</span>}
              {fmtMoney(getCostoMinimo(a))}
            </td>
            <td className="px-5 py-3.5">
              <div className="flex -space-x-1.5">
                {(a.proveedores || []).map(pid => {
                  const p = getProveedor(pid);
                  if (!p) return null;
                  return (
                    <div key={pid} title={p.nombre} className="w-6 h-6 rounded-full bg-olive-600 border-2 border-white text-white text-[10px] font-bold flex items-center justify-center">
                      {p.nombre.slice(0, 1)}
                    </div>
                  );
                })}
              </div>
            </td>
            <td className="px-5 py-3.5">
              <RowMenu
                onEdit={() => onEdit(a)}
                onDelete={() => { if (confirm(`Eliminar ${a.nombre}?`)) removeAcabado(a.id); }}
              />
            </td>
          </tr>
        ))}
        {filtered.length === 0 && (
          <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-warmgray-500">Sin resultados.</td></tr>
        )}
      </tbody>
    </table>
  );
}

// ============================================================================
// Form modal
// ============================================================================

function ProductoFormModal({ tipo, item, onClose }) {
  const data = useData();
  const isEdit = !!item;

  // Inicializa precios[] desde el item (si trae precios o trae proveedores+costo).
  const initialPrecios = (it) => {
    if (!it) return [];
    if (Array.isArray(it.precios) && it.precios.length > 0) return it.precios;
    if (Array.isArray(it.proveedores) && it.proveedores.length > 0) {
      return it.proveedores.map(pid => ({ proveedorId: pid, costo: it.costo || 0 }));
    }
    return [];
  };

  const defaults = {
    macetas: { nombre: '', material: MATERIALES_MACETA[0], volumen: VOLUMENES_MACETA[0], medida: '' },
    plantas: { nombre: '', tipo: TIPOS_PLANTA[0], tamano: '', alto: 0, ancho: 0 },
    sustratos: { nombre: '', unidad: 'COSTAL', unidades_m3: 1, costo: 0, proveedor: '' },
    acabados: { nombre: '', material: MATERIALES_ACABADO[0], alto: 0, ancho: 0 },
  };

  const [form, setForm] = useState(item ? { ...item } : defaults[tipo]);
  const [precios, setPrecios] = useState(initialPrecios(item));

  const setField = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const addPrecio = () => {
    const usados = new Set(precios.map(p => p.proveedorId));
    const disponible = data.proveedores.find(p => !usados.has(p.id));
    if (!disponible) return;
    setPrecios([...precios, { proveedorId: disponible.id, costo: 0 }]);
  };

  const updatePrecio = (idx, partial) => {
    setPrecios(precios.map((p, i) => i === idx ? { ...p, ...partial } : p));
  };

  const removePrecio = (idx) => {
    setPrecios(precios.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!form.nombre?.trim()) {
      alert('El nombre es obligatorio');
      return;
    }

    let payload;
    if (tipo === 'sustratos') {
      payload = {
        ...form,
        costo: parseFloat(form.costo) || 0,
        unidades_m3: parseFloat(form.unidades_m3) || 1,
      };
    } else {
      const preciosLimpios = precios
        .filter(p => p.proveedorId)
        .map(p => ({ proveedorId: p.proveedorId, costo: parseFloat(p.costo) || 0 }));
      const proveedoresList = preciosLimpios.map(p => p.proveedorId);
      const minCosto = preciosLimpios.length > 0
        ? Math.min(...preciosLimpios.map(p => p.costo))
        : 0;

      payload = {
        ...form,
        precios: preciosLimpios,
        proveedores: proveedoresList,
        // Mantenemos `costo` con el mínimo para retrocompatibilidad y orden.
        costo: minCosto,
        alto: form.alto !== undefined ? parseFloat(form.alto) || 0 : undefined,
        ancho: form.ancho !== undefined ? parseFloat(form.ancho) || 0 : undefined,
      };
    }

    if (tipo === 'macetas') {
      isEdit ? data.updateMaceta(item.id, payload) : data.addMaceta(payload);
    } else if (tipo === 'plantas') {
      isEdit ? data.updatePlanta(item.id, payload) : data.addPlanta(payload);
    } else if (tipo === 'sustratos') {
      isEdit ? data.updateSustrato(item.id, payload) : data.addSustrato(payload);
    } else if (tipo === 'acabados') {
      isEdit ? data.updateAcabado(item.id, payload) : data.addAcabado(payload);
    }
    onClose();
  };

  const titulos = {
    macetas: isEdit ? 'Editar maceta' : 'Nueva maceta',
    plantas: isEdit ? 'Editar planta' : 'Nueva planta',
    sustratos: isEdit ? 'Editar sustrato' : 'Nuevo sustrato',
    acabados: isEdit ? 'Editar acabado' : 'Nuevo acabado',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-warmgray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="font-display text-xl font-semibold text-navy-700">{titulos[tipo]}</h2>
          <button onClick={onClose} className="p-2 hover:bg-warmgray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <Field label="Nombre">
            <input
              autoFocus
              type="text"
              value={form.nombre}
              onChange={(e) => setField('nombre', e.target.value)}
              className="input-field"
            />
          </Field>

          {tipo === 'macetas' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Material">
                  <select value={form.material} onChange={(e) => setField('material', e.target.value)} className="input-field">
                    {MATERIALES_MACETA.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </Field>
                <Field label="Volumen">
                  <select value={form.volumen} onChange={(e) => setField('volumen', e.target.value)} className="input-field">
                    {VOLUMENES_MACETA.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Medida (e.g. 40x40)">
                <input type="text" value={form.medida} onChange={(e) => setField('medida', e.target.value)} className="input-field" />
              </Field>
              <PreciosEditor precios={precios} onAdd={addPrecio} onUpdate={updatePrecio} onRemove={removePrecio} />
            </>
          )}

          {tipo === 'plantas' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Tipo">
                  <select value={form.tipo} onChange={(e) => setField('tipo', e.target.value)} className="input-field">
                    {TIPOS_PLANTA.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="Tamaño (cm)">
                  <input type="text" value={form.tamano} onChange={(e) => setField('tamano', e.target.value)} className="input-field" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Alto (m)">
                  <input type="number" step="0.01" value={form.alto} onChange={(e) => setField('alto', e.target.value)} className="input-field font-mono" />
                </Field>
                <Field label="Ancho (m)">
                  <input type="number" step="0.01" value={form.ancho} onChange={(e) => setField('ancho', e.target.value)} className="input-field font-mono" />
                </Field>
              </div>
              <PreciosEditor precios={precios} onAdd={addPrecio} onUpdate={updatePrecio} onRemove={removePrecio} />
            </>
          )}

          {tipo === 'sustratos' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Unidad">
                  <input type="text" value={form.unidad} onChange={(e) => setField('unidad', e.target.value)} className="input-field" placeholder="COSTAL, BOLSA 2KG..." />
                </Field>
                <Field label="Unidades por m³">
                  <input type="number" value={form.unidades_m3} onChange={(e) => setField('unidades_m3', e.target.value)} className="input-field font-mono" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Costo (MXN)">
                  <input type="number" value={form.costo} onChange={(e) => setField('costo', e.target.value)} className="input-field font-mono" />
                </Field>
                <Field label="Proveedor">
                  <select value={form.proveedor || ''} onChange={(e) => setField('proveedor', e.target.value)} className="input-field">
                    <option value="">— Sin proveedor —</option>
                    {data.proveedores.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                  </select>
                </Field>
              </div>
            </>
          )}

          {tipo === 'acabados' && (
            <>
              <Field label="Material">
                <select value={form.material} onChange={(e) => setField('material', e.target.value)} className="input-field">
                  {MATERIALES_ACABADO.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Alto (m)">
                  <input type="number" step="0.01" value={form.alto} onChange={(e) => setField('alto', e.target.value)} className="input-field font-mono" />
                </Field>
                <Field label="Ancho (m)">
                  <input type="number" step="0.01" value={form.ancho} onChange={(e) => setField('ancho', e.target.value)} className="input-field font-mono" />
                </Field>
              </div>
              <PreciosEditor precios={precios} onAdd={addPrecio} onUpdate={updatePrecio} onRemove={removePrecio} />
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-warmgray-200 bg-white flex gap-2 sticky bottom-0">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancelar</button>
          <button onClick={handleSave} className="btn-primary flex-1 justify-center">
            {isEdit ? 'Guardar cambios' : 'Crear'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="label-text">{label}</label>
      {children}
    </div>
  );
}

function PreciosEditor({ precios, onAdd, onUpdate, onRemove }) {
  const { proveedores } = useData();
  const usados = new Set(precios.map(p => p.proveedorId));
  const disponibles = proveedores.filter(p => !usados.has(p.id));

  const min = precios.length > 0 ? Math.min(...precios.map(p => parseFloat(p.costo) || 0)) : 0;
  const max = precios.length > 0 ? Math.max(...precios.map(p => parseFloat(p.costo) || 0)) : 0;
  const ahorro = max - min;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="label-text mb-0">Precios por proveedor</label>
        {precios.length >= 2 && ahorro > 0 && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-olive-700 bg-olive-50 px-2 py-0.5 rounded">
            Ahorro hasta {fmtMoney(ahorro)}
          </span>
        )}
      </div>

      <div className="space-y-2">
        {precios.length === 0 && (
          <p className="text-xs text-warmgray-500 py-3 px-3 rounded-lg bg-warmgray-50 border border-dashed border-warmgray-300 text-center">
            Sin precios. Agrega al menos un proveedor con su costo.
          </p>
        )}
        {precios.map((pr, i) => {
          const otrosUsados = new Set(precios.map((p, j) => j !== i ? p.proveedorId : null).filter(Boolean));
          const opciones = proveedores.filter(p => !otrosUsados.has(p.id));
          const esMin = precios.length > 1 && parseFloat(pr.costo) === min;
          return (
            <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-warmgray-50 border border-warmgray-200/70">
              <select
                value={pr.proveedorId}
                onChange={(e) => onUpdate(i, { proveedorId: e.target.value })}
                className="flex-1 px-2.5 py-1.5 bg-white border border-warmgray-200 rounded-md text-sm focus:outline-none focus:border-olive-500"
              >
                {opciones.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
              <div className="flex items-center gap-1">
                <span className="text-warmgray-400 text-sm font-mono">$</span>
                <input
                  type="number"
                  value={pr.costo}
                  onChange={(e) => onUpdate(i, { costo: e.target.value })}
                  placeholder="0.00"
                  className="w-28 px-2.5 py-1.5 bg-white border border-warmgray-200 rounded-md text-sm font-mono text-right focus:outline-none focus:border-olive-500"
                />
              </div>
              {esMin && (
                <span className="text-[9px] font-bold uppercase tracking-wider text-olive-700 bg-olive-100 px-1.5 py-0.5 rounded">
                  Mejor
                </span>
              )}
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="p-1 hover:bg-red-50 rounded-md transition-colors"
              >
                <Trash2 size={12} className="text-red-500" />
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onAdd}
        disabled={disponibles.length === 0}
        className="mt-2 text-xs font-semibold text-olive-700 hover:text-olive-800 inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Plus size={12} />
        Agregar proveedor
      </button>
    </div>
  );
}
