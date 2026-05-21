import { useState, useMemo, useEffect } from 'react';
import { X, Plus, Sparkles, Truck } from 'lucide-react';
import { useData } from '../context/DataContext';
import {
  calcularCostoArreglo, calcularPrecioUnitario, fmtMoney, UTILIDAD_DEFAULT,
  getPreciosProducto, tieneVariacionPrecios,
} from '../utils/calc';

export default function ArregloModal({ open, onClose, onSave, espacioNombre }) {
  const { macetas: MACETAS, plantas: PLANTAS, sustratos: SUSTRATOS, acabados: ACABADOS, getProveedor } = useData();
  const catalogos = { macetas: MACETAS, plantas: PLANTAS, sustratos: SUSTRATOS, acabados: ACABADOS };
  const [step, setStep] = useState(1);
  const [tipo, setTipo] = useState('maceta_planta'); // maceta_planta, solo_planta, maceta_existente
  const [macetaId, setMacetaId] = useState('');
  const [plantaId, setPlantaId] = useState('');
  const [acabadoId, setAcabadoId] = useState('');
  const [proveedorMacetaId, setProveedorMacetaId] = useState('');
  const [proveedorPlantaId, setProveedorPlantaId] = useState('');
  const [proveedorAcabadoId, setProveedorAcabadoId] = useState('');
  const [sustratos, setSustratos] = useState([]); // [{id, porcentaje}]
  const [cantidad, setCantidad] = useState(1);
  const [utilidad, setUtilidad] = useState(UTILIDAD_DEFAULT);
  const [searchMaceta, setSearchMaceta] = useState('');
  const [searchPlanta, setSearchPlanta] = useState('');

  // Al elegir un producto, defaultear al proveedor más barato.
  useEffect(() => {
    if (!macetaId) { setProveedorMacetaId(''); return; }
    const m = MACETAS.find(x => x.id === macetaId);
    const precios = getPreciosProducto(m);
    if (precios.length > 0) {
      const min = precios.reduce((a, b) => (a.costo <= b.costo ? a : b));
      setProveedorMacetaId(min.proveedorId);
    }
  }, [macetaId, MACETAS]);

  useEffect(() => {
    if (!plantaId) { setProveedorPlantaId(''); return; }
    const p = PLANTAS.find(x => x.id === plantaId);
    const precios = getPreciosProducto(p);
    if (precios.length > 0) {
      const min = precios.reduce((a, b) => (a.costo <= b.costo ? a : b));
      setProveedorPlantaId(min.proveedorId);
    }
  }, [plantaId, PLANTAS]);

  useEffect(() => {
    if (!acabadoId) { setProveedorAcabadoId(''); return; }
    const a = ACABADOS.find(x => x.id === acabadoId);
    const precios = getPreciosProducto(a);
    if (precios.length > 0) {
      const min = precios.reduce((x, y) => (x.costo <= y.costo ? x : y));
      setProveedorAcabadoId(min.proveedorId);
    }
  }, [acabadoId, ACABADOS]);

  const arregloActual = useMemo(() => ({
    tipo,
    macetaId: tipo === 'solo_planta' ? null : macetaId,
    plantaId,
    acabadoId,
    proveedorMacetaId: tipo === 'solo_planta' ? null : proveedorMacetaId,
    proveedorPlantaId,
    proveedorAcabadoId,
    sustratos,
    cantidad,
    utilidad,
  }), [tipo, macetaId, plantaId, acabadoId, proveedorMacetaId, proveedorPlantaId, proveedorAcabadoId, sustratos, cantidad, utilidad]);

  const costo = calcularCostoArreglo(arregloActual, catalogos);
  const precio = calcularPrecioUnitario(costo, utilidad);
  const total = precio * cantidad;
  const porcentajeTotal = sustratos.reduce((s, x) => s + x.porcentaje, 0);

  const reset = () => {
    setStep(1);
    setTipo('maceta_planta');
    setMacetaId('');
    setPlantaId('');
    setAcabadoId('');
    setProveedorMacetaId('');
    setProveedorPlantaId('');
    setProveedorAcabadoId('');
    setSustratos([]);
    setCantidad(1);
    setUtilidad(UTILIDAD_DEFAULT);
    setSearchMaceta('');
    setSearchPlanta('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSave = () => {
    if (tipo === 'maceta_planta' && (!macetaId || !plantaId)) return;
    if (tipo === 'solo_planta' && !plantaId) return;
    if (tipo === 'maceta_existente' && !plantaId) return;

    onSave({
      ...arregloActual,
      _meta: {
        macetaNombre: MACETAS.find(m => m.id === macetaId)?.nombre,
        plantaNombre: PLANTAS.find(p => p.id === plantaId)?.nombre,
        acabadoNombre: ACABADOS.find(a => a.id === acabadoId)?.nombre,
      }
    });
    reset();
    onClose();
  };

  const toggleSustrato = (id) => {
    if (sustratos.find(s => s.id === id)) {
      setSustratos(sustratos.filter(s => s.id !== id));
    } else {
      const remaining = 100 - porcentajeTotal;
      setSustratos([...sustratos, { id, porcentaje: Math.min(remaining, 50) }]);
    }
  };

  const updateSustratoPorcentaje = (id, porcentaje) => {
    setSustratos(sustratos.map(s => s.id === id ? { ...s, porcentaje: Math.max(0, Math.min(100, porcentaje)) } : s));
  };

  if (!open) return null;

  const macetasFiltered = MACETAS.filter(m => 
    m.nombre.toLowerCase().includes(searchMaceta.toLowerCase()) ||
    m.material.toLowerCase().includes(searchMaceta.toLowerCase())
  );

  const plantasFiltered = PLANTAS.filter(p => 
    p.nombre.toLowerCase().includes(searchPlanta.toLowerCase())
  );

  const canAdvance = () => {
    if (step === 1) return true;
    if (step === 2) {
      if (tipo === 'solo_planta') return !!plantaId;
      return !!macetaId;
    }
    if (step === 3) return tipo === 'solo_planta' || true; // sustratos son opcionales
    if (step === 4) return !!plantaId;
    return true;
  };

  // Pasos según tipo. Solo planta y maceta_existente saltan directo al paso 4 (Planta)
  // para evitar quedar atrapados en el step 2 (Maceta) que no se renderiza para esos tipos.
  const steps = tipo === 'solo_planta'
    ? [{ n: 1, label: 'Tipo' }, { n: 4, label: 'Planta' }, { n: 5, label: 'Resumen' }]
    : tipo === 'maceta_existente'
    ? [{ n: 1, label: 'Tipo' }, { n: 4, label: 'Planta' }, { n: 5, label: 'Resumen' }]
    : [
        { n: 1, label: 'Tipo' },
        { n: 2, label: 'Maceta' },
        { n: 3, label: 'Sustratos' },
        { n: 4, label: 'Planta' },
        { n: 5, label: 'Resumen' }
      ];

  const currentStepIdx = steps.findIndex(s => s.n === step);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 backdrop-blur-sm animate-fadeIn p-4">
      <div className="bg-cream rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-warmgray-200 flex items-center justify-between bg-white">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-olive-600 mb-0.5">
              Espacio: {espacioNombre}
            </p>
            <h2 className="font-display text-2xl font-semibold text-navy-700">Nuevo arreglo</h2>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-warmgray-100 rounded-lg transition-colors">
            <X size={20} className="text-warmgray-600"/>
          </button>
        </div>

        {/* Stepper */}
        <div className="px-6 py-4 bg-white border-b border-warmgray-200">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {steps.map((s, i) => (
              <div key={s.n} className="flex items-center flex-1 last:flex-initial">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step === s.n
                      ? 'bg-olive-600 text-white scale-110 shadow-glow'
                      : i < currentStepIdx
                      ? 'bg-olive-100 text-olive-700'
                      : 'bg-warmgray-100 text-warmgray-400'
                  }`}>
                    {i < currentStepIdx ? '✓' : i + 1}
                  </div>
                  <span className={`text-xs font-semibold whitespace-nowrap ${
                    step === s.n ? 'text-navy-700' : 'text-warmgray-500'
                  }`}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-3 transition-all ${
                    i < currentStepIdx ? 'bg-olive-300' : 'bg-warmgray-200'
                  }`}/>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <div className="max-w-2xl mx-auto animate-fadeIn">
              <h3 className="font-display text-xl text-navy-700 mb-1">¿Qué tipo de arreglo?</h3>
              <p className="text-sm text-warmgray-600 mb-6">Selecciona el formato del arreglo a cotizar.</p>
              
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'maceta_planta', label: 'Maceta + Planta', desc: 'Combinación completa con sustratos', icon: '🪴' },
                  { id: 'solo_planta', label: 'Solo Planta', desc: 'Sin maceta (cliente la tiene)', icon: '🌿' },
                  { id: 'maceta_existente', label: 'Existente', desc: 'Solo planta + acabado nuevo', icon: '🌾' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setTipo(opt.id)}
                    className={`p-5 rounded-xl border-2 transition-all text-left ${
                      tipo === opt.id
                        ? 'border-olive-500 bg-olive-50 shadow-glow'
                        : 'border-warmgray-200 bg-white hover:border-warmgray-300'
                    }`}
                  >
                    <div className="text-3xl mb-3">{opt.icon}</div>
                    <p className="font-semibold text-warmgray-900 text-sm mb-1">{opt.label}</p>
                    <p className="text-xs text-warmgray-500 leading-relaxed">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && tipo !== 'solo_planta' && (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-display text-xl text-navy-700">Selecciona la maceta</h3>
                  <p className="text-sm text-warmgray-600">Elige del catálogo o busca por nombre.</p>
                </div>
                <input
                  type="text"
                  value={searchMaceta}
                  onChange={(e) => setSearchMaceta(e.target.value)}
                  placeholder="Buscar maceta..."
                  className="input-field w-64"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 max-h-[50vh] overflow-y-auto pr-2">
                {macetasFiltered.map(m => {
                  const precios = getPreciosProducto(m);
                  const minCosto = precios.length > 0 ? Math.min(...precios.map(x => x.costo)) : (m.costo || 0);
                  const variacion = tieneVariacionPrecios(m);
                  return (
                    <button
                      key={m.id}
                      onClick={() => setMacetaId(m.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        macetaId === m.id
                          ? 'border-olive-500 bg-olive-50 shadow-glow'
                          : 'border-warmgray-200 bg-white hover:border-warmgray-300'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-3xl">🪴</div>
                        <span className="font-mono text-[10px] text-warmgray-400">#{m.sku}</span>
                      </div>
                      <p className="font-semibold text-sm text-warmgray-900 mb-1 line-clamp-2">{m.nombre}</p>
                      <p className="text-xs text-warmgray-500 mb-2">{m.material} · {m.medida}</p>
                      <p className="font-mono text-sm font-bold text-navy-700">
                        {variacion && <span className="text-[10px] font-normal text-warmgray-500 mr-1">desde</span>}
                        {fmtMoney(minCosto)}
                      </p>
                    </button>
                  );
                })}
              </div>

              {macetaId && (
                <ProveedorSelector
                  producto={MACETAS.find(m => m.id === macetaId)}
                  proveedorId={proveedorMacetaId}
                  onChange={setProveedorMacetaId}
                  getProveedor={getProveedor}
                  label="Proveedor de la maceta"
                />
              )}
            </div>
          )}

          {step === 3 && tipo !== 'solo_planta' && (
            <div className="animate-fadeIn max-w-3xl mx-auto">
              <h3 className="font-display text-xl text-navy-700 mb-1">Sustratos del arreglo</h3>
              <p className="text-sm text-warmgray-600 mb-1">Selecciona y define el porcentaje de cada sustrato.</p>
              <p className={`text-sm font-mono font-semibold mb-5 ${
                porcentajeTotal === 100 ? 'text-olive-600' : porcentajeTotal > 100 ? 'text-red-600' : 'text-warmgray-500'
              }`}>
                Total: {porcentajeTotal}% {porcentajeTotal === 100 && '✓'}
              </p>

              <div className="space-y-2">
                {SUSTRATOS.map(s => {
                  const selected = sustratos.find(sus => sus.id === s.id);
                  return (
                    <div key={s.id} className={`p-4 rounded-xl border transition-all ${
                      selected ? 'border-olive-400 bg-olive-50/40' : 'border-warmgray-200 bg-white'
                    }`}>
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => toggleSustrato(s.id)}
                          className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                            selected ? 'border-olive-600 bg-olive-600' : 'border-warmgray-300'
                          }`}
                        >
                          {selected && <span className="text-white text-xs leading-none">✓</span>}
                        </button>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-warmgray-900">{s.nombre}</p>
                          <p className="text-xs text-warmgray-500 mt-0.5">{s.unidad} · {s.unidades_m3} unidades/m³ · {fmtMoney(s.costo)}</p>
                        </div>
                        {selected && (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={selected.porcentaje}
                              onChange={(e) => updateSustratoPorcentaje(s.id, parseFloat(e.target.value) || 0)}
                              className="w-20 px-3 py-1.5 bg-white border border-warmgray-300 rounded-md text-sm font-mono text-right focus:outline-none focus:border-olive-500"
                              min="0"
                              max="100"
                            />
                            <span className="text-warmgray-500 text-sm font-mono">%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-display text-xl text-navy-700">Selecciona la planta</h3>
                  <p className="text-sm text-warmgray-600">Elige el ejemplar para este arreglo.</p>
                </div>
                <input
                  type="text"
                  value={searchPlanta}
                  onChange={(e) => setSearchPlanta(e.target.value)}
                  placeholder="Buscar planta..."
                  className="input-field w-64"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 max-h-[50vh] overflow-y-auto pr-2">
                {plantasFiltered.map(p => {
                  const precios = getPreciosProducto(p);
                  const minCosto = precios.length > 0 ? Math.min(...precios.map(x => x.costo)) : (p.costo || 0);
                  const variacion = tieneVariacionPrecios(p);
                  return (
                    <button
                      key={p.id}
                      onClick={() => setPlantaId(p.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        plantaId === p.id
                          ? 'border-olive-500 bg-olive-50 shadow-glow'
                          : 'border-warmgray-200 bg-white hover:border-warmgray-300'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-3xl">🌿</div>
                        <span className={`badge text-[9px] ${
                          p.tipo === 'ORNAMENTAL' ? 'bg-olive-100 text-olive-700' :
                          p.tipo === 'COMESTIBLE' ? 'bg-amber-100 text-amber-700' :
                          'bg-navy-100 text-navy-700'
                        }`}>
                          {p.tipo}
                        </span>
                      </div>
                      <p className="font-semibold text-sm text-warmgray-900 mb-1">{p.nombre}</p>
                      <p className="text-xs text-warmgray-500 mb-2">Tamaño: {p.tamano} cm · Alto: {p.alto}m</p>
                      <p className="font-mono text-sm font-bold text-navy-700">
                        {variacion && <span className="text-[10px] font-normal text-warmgray-500 mr-1">desde</span>}
                        {fmtMoney(minCosto)}
                      </p>
                    </button>
                  );
                })}
              </div>

              {plantaId && (
                <ProveedorSelector
                  producto={PLANTAS.find(p => p.id === plantaId)}
                  proveedorId={proveedorPlantaId}
                  onChange={setProveedorPlantaId}
                  getProveedor={getProveedor}
                  label="Proveedor de la planta"
                />
              )}

              <div className="mt-5 pt-5 border-t border-warmgray-200">
                <p className="label-text mb-3">Acabado opcional</p>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => setAcabadoId('')}
                    className={`p-3 rounded-lg border-2 text-center transition-all ${
                      !acabadoId ? 'border-warmgray-400 bg-warmgray-50' : 'border-warmgray-200 bg-white'
                    }`}
                  >
                    <p className="text-xs font-semibold text-warmgray-700">Sin acabado</p>
                  </button>
                  {ACABADOS.map(a => {
                    const precios = getPreciosProducto(a);
                    const minCosto = precios.length > 0 ? Math.min(...precios.map(x => x.costo)) : (a.costo || 0);
                    return (
                      <button
                        key={a.id}
                        onClick={() => setAcabadoId(a.id)}
                        className={`p-3 rounded-lg border-2 text-center transition-all ${
                          acabadoId === a.id ? 'border-olive-500 bg-olive-50' : 'border-warmgray-200 bg-white hover:border-warmgray-300'
                        }`}
                      >
                        <p className="text-xs font-semibold text-warmgray-900 mb-0.5">{a.nombre}</p>
                        <p className="text-[10px] text-warmgray-500">{a.material} · {fmtMoney(minCosto)}</p>
                      </button>
                    );
                  })}
                </div>

                {acabadoId && (
                  <ProveedorSelector
                    producto={ACABADOS.find(a => a.id === acabadoId)}
                    proveedorId={proveedorAcabadoId}
                    onChange={setProveedorAcabadoId}
                    getProveedor={getProveedor}
                    label="Proveedor del acabado"
                    compact
                  />
                )}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="animate-fadeIn max-w-3xl mx-auto">
              <h3 className="font-display text-xl text-navy-700 mb-1">Resumen del arreglo</h3>
              <p className="text-sm text-warmgray-600 mb-6">Verifica los detalles y ajusta cantidad y utilidad.</p>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  {macetaId && tipo !== 'solo_planta' && (
                    <div className="p-3 rounded-lg bg-white border border-warmgray-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500 mb-1">Maceta</p>
                      <p className="text-sm font-semibold text-warmgray-900">
                        {MACETAS.find(m => m.id === macetaId)?.nombre}
                      </p>
                      {proveedorMacetaId && (
                        <p className="text-[11px] text-warmgray-600 mt-0.5">
                          Proveedor: <span className="font-semibold">{getProveedor(proveedorMacetaId)?.nombre}</span>
                        </p>
                      )}
                    </div>
                  )}

                  {plantaId && (
                    <div className="p-3 rounded-lg bg-white border border-warmgray-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500 mb-1">Planta</p>
                      <p className="text-sm font-semibold text-warmgray-900">
                        {PLANTAS.find(p => p.id === plantaId)?.nombre}
                      </p>
                      {proveedorPlantaId && (
                        <p className="text-[11px] text-warmgray-600 mt-0.5">
                          Proveedor: <span className="font-semibold">{getProveedor(proveedorPlantaId)?.nombre}</span>
                        </p>
                      )}
                    </div>
                  )}

                  {acabadoId && (
                    <div className="p-3 rounded-lg bg-white border border-warmgray-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500 mb-1">Acabado</p>
                      <p className="text-sm font-semibold text-warmgray-900">
                        {ACABADOS.find(a => a.id === acabadoId)?.nombre}
                      </p>
                      {proveedorAcabadoId && (
                        <p className="text-[11px] text-warmgray-600 mt-0.5">
                          Proveedor: <span className="font-semibold">{getProveedor(proveedorAcabadoId)?.nombre}</span>
                        </p>
                      )}
                    </div>
                  )}

                  {sustratos.length > 0 && (
                    <div className="p-3 rounded-lg bg-white border border-warmgray-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500 mb-2">Sustratos</p>
                      <div className="space-y-1">
                        {sustratos.map(s => {
                          const sus = SUSTRATOS.find(x => x.id === s.id);
                          return (
                            <div key={s.id} className="flex justify-between text-xs">
                              <span className="text-warmgray-700">{sus?.nombre}</span>
                              <span className="font-mono font-semibold text-navy-700">{s.porcentaje}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-navy-700 to-navy-800 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/60 mb-2">Costos</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/80">Costo unitario</span>
                        <span className="font-mono font-semibold">{fmtMoney(costo)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-white/80">Precio unitario</span>
                        <span className="font-mono font-semibold text-olive-300">{fmtMoney(precio)}</span>
                      </div>
                      <div className="pt-2 mt-2 border-t border-white/10 flex justify-between">
                        <span className="text-white/80 text-sm">Total ({cantidad}×)</span>
                        <span className="font-mono font-bold text-lg">{fmtMoney(total)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-warmgray-200">
                    <label className="label-text">Cantidad</label>
                    <input
                      type="number"
                      value={cantidad}
                      onChange={(e) => setCantidad(parseInt(e.target.value) || 1)}
                      min="1"
                      className="input-field font-mono"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-warmgray-200">
                    <label className="label-text">Utilidad / Margen <span className="text-olive-600">{(utilidad * 100).toFixed(0)}%</span></label>
                    <input
                      type="range"
                      value={utilidad * 100}
                      onChange={(e) => setUtilidad(parseFloat(e.target.value) / 100)}
                      min="20"
                      max="200"
                      step="5"
                      className="w-full accent-olive-600"
                    />
                    <div className="flex justify-between text-[10px] text-warmgray-400 mt-1 font-mono">
                      <span>20%</span><span>95% (estándar)</span><span>200%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-warmgray-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-warmgray-500">
            <Sparkles size={14} className="text-olive-600"/>
            <span>Costo en tiempo real: <span className="font-mono font-bold text-navy-700">{fmtMoney(total)}</span></span>
          </div>
          <div className="flex items-center gap-2">
            {currentStepIdx > 0 && (
              <button
                onClick={() => setStep(steps[currentStepIdx - 1].n)}
                className="btn-secondary"
              >
                Atrás
              </button>
            )}
            {currentStepIdx < steps.length - 1 ? (
              <button
                onClick={() => setStep(steps[currentStepIdx + 1].n)}
                disabled={!canAdvance()}
                className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="btn-primary"
              >
                <Plus size={16}/>
                Agregar al espacio
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Selector de proveedor para un producto. Solo se renderiza si hay >=2 precios
// disponibles (hay con quién comparar). Cuando hay un solo proveedor, se muestra
// como información pero no como selección.
function ProveedorSelector({ producto, proveedorId, onChange, getProveedor, label, compact = false }) {
  const precios = getPreciosProducto(producto);
  if (!producto || precios.length === 0) return null;

  const min = Math.min(...precios.map(p => p.costo));
  const ordenados = [...precios].sort((a, b) => a.costo - b.costo);

  return (
    <div className={`${compact ? 'mt-3' : 'mt-5'} p-4 rounded-xl bg-warmgray-50/60 border border-warmgray-200`}>
      <div className="flex items-center justify-between mb-3">
        <p className="label-text mb-0">{label}</p>
        {precios.length > 1 && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-olive-700 bg-olive-50 px-2 py-0.5 rounded">
            {precios.length} ofertas · ahorro hasta {fmtMoney(Math.max(...precios.map(p => p.costo)) - min)}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {ordenados.map(pr => {
          const prov = getProveedor(pr.proveedorId);
          const sel = proveedorId === pr.proveedorId;
          const esMin = pr.costo === min;
          return (
            <button
              key={pr.proveedorId}
              type="button"
              onClick={() => onChange(pr.proveedorId)}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                sel
                  ? 'border-olive-500 bg-white shadow-glow'
                  : 'border-warmgray-200 bg-white hover:border-warmgray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <Truck size={12} className="text-warmgray-500" />
                  <p className="text-sm font-semibold text-warmgray-900">{prov?.nombre || pr.proveedorId}</p>
                </div>
                {esMin && precios.length > 1 && (
                  <span className="text-[9px] font-bold uppercase tracking-wider text-olive-700 bg-olive-100 px-1.5 py-0.5 rounded">
                    Mejor
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-warmgray-500">Lead {prov?.leadDias || 0}d</p>
                <p className="font-mono text-sm font-bold text-navy-700">{fmtMoney(pr.costo)}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
