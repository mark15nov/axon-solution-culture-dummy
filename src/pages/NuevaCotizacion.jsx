import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plus, Trash2, ChevronDown, ChevronRight, Save, Send,
  MapPin, Layers, Truck, Wrench
} from 'lucide-react';
import { useCotizacion } from '../context/CotizacionContext';
import { useData } from '../context/DataContext';
import { VENDEDORES } from '../data/catalog';
import {
  calcularCostoArreglo, calcularPrecioUnitario, calcularTotales,
  fmtMoney, UTILIDAD_DEFAULT
} from '../utils/calc';
import ArregloModal from '../components/ArregloModal';

const ESPACIOS_SUGERIDOS = ['SALA', 'COCINA', 'TERRAZA', 'ESPEJO', 'COLUMNA', 'SILLON', 'OFICINA', 'RECIBIDOR'];

export default function NuevaCotizacion() {
  const navigate = useNavigate();
  const { id: editId } = useParams();
  const {
    cotizacion, updateCotizacion, addEspacio, removeEspacio,
    addArreglo, removeArreglo, addExtra, removeExtra, guardarCotizacion, reset,
    cargarCotizacion, historial
  } = useCotizacion();
  const { clientes, macetas, plantas, sustratos, acabados, cotizacionesHistorial } = useData();
  const catalogos = { macetas, plantas, sustratos, acabados };
  const isEdit = !!editId;

  // En "Nueva cotización": empezar limpio.
  // En "Editar": cargar la cotización guardada (local o del seed — ambos tienen
  // la misma estructura completa con cliente como ID y espacios/arreglos).
  useEffect(() => {
    if (isEdit) {
      const cot = historial.find(h => h.id?.toString() === editId)
        || cotizacionesHistorial.find(c => c.id?.toString() === editId);
      if (cot) {
        cargarCotizacion(cot);
      } else {
        reset();
      }
    } else {
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);

  const [modalOpen, setModalOpen] = useState(false);
  const [espacioActivo, setEspacioActivo] = useState(null);
  const [espaciosColapsados, setEspaciosColapsados] = useState({});
  const [showExtraForm, setShowExtraForm] = useState(false);

  const totales = calcularTotales(cotizacion, catalogos);

  const handleAddEspacio = (nombre) => {
    if (!nombre.trim()) return;
    addEspacio(nombre.toUpperCase());
  };

  const handleAbrirArregloModal = (espacioId) => {
    setEspacioActivo(espacioId);
    setModalOpen(true);
  };

  const handleSaveArreglo = (arreglo) => {
    addArreglo(espacioActivo, arreglo);
  };

  const toggleEspacio = (id) => {
    setEspaciosColapsados(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const validar = () => {
    if (!cotizacion.cliente) {
      alert('Selecciona un cliente antes de guardar');
      return false;
    }
    if (cotizacion.espacios.length === 0) {
      alert('Agrega al menos un espacio con productos');
      return false;
    }
    return true;
  };

  const handleGuardarBorrador = () => {
    if (!validar()) return;
    guardarCotizacion('borrador');
    alert('Borrador guardado.');
    navigate('/cotizaciones');
  };

  const handleEnviar = () => {
    if (!validar()) return;
    const final = guardarCotizacion('enviada');
    setTimeout(() => {
      navigate(`/cotizaciones/${final.id}/pdf`);
    }, 100);
  };

  const handleDescartar = () => {
    if (cotizacion.espacios.length === 0 && !cotizacion.cliente) {
      navigate('/cotizaciones');
      return;
    }
    if (confirm('¿Descartar esta cotización? Se perderá lo que hiciste.')) {
      reset();
      navigate('/cotizaciones');
    }
  };

  const espacioActivoData = cotizacion.espacios.find(e => e.id === espacioActivo);

  return (
    <div className="min-h-screen pb-32 animate-fadeIn">
      {/* Header sticky */}
      <div className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-warmgray-200">
        <div className="px-10 py-5 max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-1">
              {isEdit
                ? `Editando cotización #${cotizacion.numero || cotizacion.id || editId}`
                : 'Nueva cotización · Borrador'}
            </p>
            <h1 className="font-display text-2xl font-semibold text-navy-700">
              {cotizacion.cliente ? `Cotización para ${clientes.find(c => c.id === cotizacion.cliente)?.nombre_comercial}` : 'Sin cliente seleccionado'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleDescartar} className="btn-ghost text-xs text-red-600 hover:bg-red-50">
              <Trash2 size={14}/>
              Descartar
            </button>
            <button onClick={handleGuardarBorrador} className="btn-secondary">
              <Save size={16}/>
              Guardar borrador
            </button>
            <button onClick={handleEnviar} className="btn-primary">
              <Send size={16}/>
              Generar y enviar
            </button>
          </div>
        </div>
      </div>

      <div className="px-10 py-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-3 gap-6">
          {/* Columna izquierda - Datos generales */}
          <div className="col-span-1">
            <div className="card p-5 sticky top-32">
              <h3 className="font-display text-lg font-semibold text-navy-700 mb-4">
                Datos generales
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="label-text">Cliente</label>
                  <select
                    value={cotizacion.cliente}
                    onChange={(e) => updateCotizacion({ cliente: e.target.value })}
                    className="input-field text-sm"
                  >
                    <option value="">Selecciona cliente...</option>
                    {clientes.map(c => (
                      <option key={c.id} value={c.id}>{c.nombre_comercial}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text">Vendedor</label>
                  <select
                    value={cotizacion.vendedor}
                    onChange={(e) => updateCotizacion({ vendedor: e.target.value })}
                    className="input-field text-sm"
                  >
                    {VENDEDORES.map(v => (
                      <option key={v.id} value={v.id}>{v.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text">Proyecto</label>
                  <input
                    type="text"
                    value={cotizacion.proyecto}
                    onChange={(e) => updateCotizacion({ proyecto: e.target.value })}
                    placeholder="Ej. Aguiar y Seijas Virreyes 56B"
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="label-text">Dirección</label>
                  <textarea
                    value={cotizacion.direccion}
                    onChange={(e) => updateCotizacion({ direccion: e.target.value })}
                    placeholder="Ubicación de entrega..."
                    rows={2}
                    className="input-field text-sm resize-none"
                  />
                </div>

                <div>
                  <label className="label-text">Vencimiento</label>
                  <input
                    type="date"
                    value={cotizacion.vencimiento}
                    onChange={(e) => updateCotizacion({ vencimiento: e.target.value })}
                    className="input-field text-sm"
                  />
                </div>

                <div>
                  <label className="label-text">Observaciones</label>
                  <textarea
                    value={cotizacion.observaciones}
                    onChange={(e) => updateCotizacion({ observaciones: e.target.value })}
                    placeholder="Notas internas..."
                    rows={3}
                    className="input-field text-sm resize-none"
                  />
                </div>
              </div>

              {/* Resumen rápido */}
              <div className="mt-6 pt-5 border-t border-warmgray-200">
                <p className="label-text mb-3">Resumen</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-warmgray-600">Espacios</span>
                    <span className="font-mono font-semibold text-navy-700">{cotizacion.espacios.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-warmgray-600">Piezas</span>
                    <span className="font-mono font-semibold text-navy-700">{totales.cantidadPiezas}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-warmgray-600">Margen</span>
                    <span className="font-mono font-semibold text-olive-700">
                      {totales.margenPorcentaje.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Columna derecha - Espacios y arreglos */}
          <div className="col-span-2 space-y-4">
            {/* Lista de espacios */}
            {cotizacion.espacios.map((espacio, idx) => {
              const colapsado = espaciosColapsados[espacio.id];
              const subtotalEspacio = espacio.arreglos.reduce((s, a) => {
                const costo = calcularCostoArreglo(a, catalogos);
                const precio = calcularPrecioUnitario(costo, a.utilidad ?? UTILIDAD_DEFAULT);
                return s + (precio * (a.cantidad || 1));
              }, 0);

              return (
                <div key={espacio.id} className="card overflow-hidden animate-slideIn">
                  <div className="px-5 py-4 bg-gradient-to-r from-olive-50 to-transparent border-b border-warmgray-200/70 flex items-center justify-between">
                    <button
                      onClick={() => toggleEspacio(espacio.id)}
                      className="flex items-center gap-3 flex-1 text-left"
                    >
                      {colapsado ? <ChevronRight size={18} className="text-warmgray-500"/> : <ChevronDown size={18} className="text-olive-600"/>}
                      <div className="w-10 h-10 rounded-lg bg-white shadow-soft flex items-center justify-center">
                        <MapPin size={16} className="text-olive-600"/>
                      </div>
                      <div>
                        <p className="font-display text-lg font-semibold text-navy-700">{espacio.nombre}</p>
                        <p className="text-xs text-warmgray-500">
                          {espacio.arreglos.length} {espacio.arreglos.length === 1 ? 'arreglo' : 'arreglos'} · {fmtMoney(subtotalEspacio)}
                        </p>
                      </div>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAbrirArregloModal(espacio.id)}
                        className="btn-ghost text-xs text-olive-700"
                      >
                        <Plus size={14}/>
                        Agregar arreglo
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar el espacio ${espacio.nombre}?`)) {
                            removeEspacio(espacio.id);
                          }
                        }}
                        className="p-1.5 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <Trash2 size={14} className="text-red-500"/>
                      </button>
                    </div>
                  </div>

                  {!colapsado && (
                    <div className="divide-y divide-warmgray-100">
                      {espacio.arreglos.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                          <Layers size={28} className="mx-auto text-warmgray-300 mb-3"/>
                          <p className="text-sm text-warmgray-500 mb-3">Aún no hay arreglos en este espacio.</p>
                          <button
                            onClick={() => handleAbrirArregloModal(espacio.id)}
                            className="btn-primary text-xs"
                          >
                            <Plus size={14}/>
                            Crear primer arreglo
                          </button>
                        </div>
                      ) : (
                        espacio.arreglos.map((arreglo, i) => (
                          <ArregloRow
                            key={arreglo.id}
                            arreglo={arreglo}
                            index={i + 1}
                            onRemove={() => removeArreglo(espacio.id, arreglo.id)}
                          />
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add espacio button */}
            <AddEspacioCard onAdd={handleAddEspacio} />

            {/* Extras / Indirectos */}
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold text-navy-700">
                  Logística e indirectos
                </h3>
                <button
                  onClick={() => setShowExtraForm(true)}
                  className="btn-ghost text-xs text-olive-700"
                >
                  <Plus size={14}/>
                  Agregar concepto
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <ExtraCard 
                  icon={Truck}
                  label="Transporte"
                  value={cotizacion.extras.find(e => e.descripcion === 'Transporte')?.monto || 0}
                  onSet={(v) => {
                    const exists = cotizacion.extras.find(e => e.descripcion === 'Transporte');
                    if (exists) {
                      updateCotizacion({ extras: cotizacion.extras.map(e => e.descripcion === 'Transporte' ? {...e, monto: v} : e) });
                    } else {
                      addExtra({ descripcion: 'Transporte', monto: v, utilidad: 0.30 });
                    }
                  }}
                />
                <ExtraCard 
                  icon={Wrench}
                  label="Instalación"
                  value={cotizacion.extras.find(e => e.descripcion === 'Instalación')?.monto || 0}
                  onSet={(v) => {
                    const exists = cotizacion.extras.find(e => e.descripcion === 'Instalación');
                    if (exists) {
                      updateCotizacion({ extras: cotizacion.extras.map(e => e.descripcion === 'Instalación' ? {...e, monto: v} : e) });
                    } else {
                      addExtra({ descripcion: 'Instalación', monto: v, utilidad: 0.30 });
                    }
                  }}
                />
              </div>

              {cotizacion.extras.filter(e => !['Transporte', 'Instalación'].includes(e.descripcion)).length > 0 && (
                <div className="mt-4 pt-4 border-t border-warmgray-100 space-y-2">
                  {cotizacion.extras
                    .filter(e => !['Transporte', 'Instalación'].includes(e.descripcion))
                    .map(extra => (
                      <div key={extra.id} className="flex items-center justify-between p-3 rounded-lg bg-warmgray-50">
                        <span className="text-sm font-medium text-warmgray-800">{extra.descripcion}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-semibold text-navy-700">{fmtMoney(extra.monto)}</span>
                          <button
                            onClick={() => removeExtra(extra.id)}
                            className="p-1 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 size={12} className="text-red-500"/>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer pegado abajo - totales */}
      <div className="fixed bottom-0 left-64 right-0 bg-white border-t border-warmgray-200 shadow-medium z-30">
        <div className="px-10 py-4 max-w-7xl mx-auto">
          <div className="grid grid-cols-6 gap-4">
            <TotalChip label="Piezas" value={fmtMoney(totales.subtotalPiezas)} />
            <TotalChip label="Logística" value={fmtMoney(totales.totalExtrasConUtilidad)} />
            <TotalChip label="Subtotal" value={fmtMoney(totales.subtotal)} />
            <TotalChip 
              label={`Descuento`}
              value={
                <input
                  type="number"
                  value={cotizacion.descuento}
                  onChange={(e) => updateCotizacion({ descuento: parseFloat(e.target.value) || 0 })}
                  className="bg-transparent w-16 font-mono font-bold text-navy-700 text-base focus:outline-none"
                  min="0"
                  max="100"
                />
              }
              suffix="%"
            />
            <TotalChip label="IVA 16%" value={fmtMoney(totales.iva)} />
            <TotalChip label="Total" value={fmtMoney(totales.total)} highlight />
          </div>
        </div>
      </div>

      {/* Modal */}
      <ArregloModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveArreglo}
        espacioNombre={espacioActivoData?.nombre || ''}
      />

      {/* Modal extra concepto */}
      {showExtraForm && (
        <ExtraConceptoModal 
          onClose={() => setShowExtraForm(false)}
          onAdd={(extra) => {
            addExtra(extra);
            setShowExtraForm(false);
          }}
        />
      )}
    </div>
  );
}

function ArregloRow({ arreglo, index, onRemove }) {
  const { macetas, plantas, acabados, sustratos } = useData();
  const catalogos = { macetas, plantas, sustratos, acabados };
  const costo = calcularCostoArreglo(arreglo, catalogos);
  const precio = calcularPrecioUnitario(costo, arreglo.utilidad ?? UTILIDAD_DEFAULT);
  const total = precio * (arreglo.cantidad || 1);

  const maceta = arreglo.macetaId ? macetas.find(m => m.id === arreglo.macetaId) : null;
  const planta = arreglo.plantaId ? plantas.find(p => p.id === arreglo.plantaId) : null;
  const acabado = arreglo.acabadoId ? acabados.find(a => a.id === arreglo.acabadoId) : null;

  return (
    <div className="px-5 py-4 hover:bg-warmgray-50/50 transition-colors group">
      <div className="flex items-center gap-4">
        <div className="w-9 h-9 rounded-lg bg-olive-100 flex items-center justify-center font-mono text-xs font-bold text-olive-700">
          {index}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {maceta && <span className="text-sm font-semibold text-warmgray-900">{maceta.nombre}</span>}
            {!maceta && planta && <span className="text-sm font-semibold text-warmgray-900">{planta.nombre}</span>}
            {arreglo.tipo === 'maceta_existente' && <span className="badge bg-amber-50 text-amber-700">Existente</span>}
          </div>
          <div className="flex items-center gap-3 text-xs text-warmgray-500">
            {planta && maceta && <span>🌿 {planta.nombre}</span>}
            {acabado && <span>🧺 {acabado.nombre}</span>}
            {arreglo.sustratos?.length > 0 && (
              <span>🌾 {arreglo.sustratos.length} sustratos</span>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-sm font-bold text-navy-700">{fmtMoney(total)}</p>
          <p className="text-xs text-warmgray-500">
            {arreglo.cantidad} × {fmtMoney(precio)}
          </p>
        </div>
        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-red-50 rounded-md"
        >
          <Trash2 size={14} className="text-red-500"/>
        </button>
      </div>
    </div>
  );
}

function AddEspacioCard({ onAdd }) {
  const [show, setShow] = useState(false);
  const [nombre, setNombre] = useState('');

  if (!show) {
    return (
      <button
        onClick={() => setShow(true)}
        className="w-full p-6 rounded-2xl border-2 border-dashed border-warmgray-300 hover:border-olive-500 hover:bg-olive-50/30 transition-all text-warmgray-500 hover:text-olive-700 group"
      >
        <Plus size={24} className="mx-auto mb-2 group-hover:scale-110 transition-transform"/>
        <p className="font-semibold text-sm">Agregar nuevo espacio</p>
        <p className="text-xs mt-0.5">Sala, terraza, recibidor, oficina, etc.</p>
      </button>
    );
  }

  return (
    <div className="card p-5 animate-fadeIn">
      <p className="label-text">Nombre del espacio</p>
      <div className="flex items-center gap-2 mb-3">
        <input
          autoFocus
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && nombre.trim()) {
              onAdd(nombre);
              setNombre('');
              setShow(false);
            }
          }}
          placeholder="Ej. SALA, TERRAZA..."
          className="input-field"
        />
        <button
          onClick={() => {
            if (nombre.trim()) {
              onAdd(nombre);
              setNombre('');
              setShow(false);
            }
          }}
          className="btn-primary"
        >
          Crear
        </button>
        <button
          onClick={() => { setShow(false); setNombre(''); }}
          className="btn-secondary"
        >
          Cancelar
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span className="text-xs text-warmgray-500 mr-1">Sugerencias:</span>
        {ESPACIOS_SUGERIDOS.map(s => (
          <button
            key={s}
            onClick={() => { onAdd(s); setShow(false); }}
            className="text-[10px] font-semibold px-2 py-1 rounded-md bg-warmgray-100 hover:bg-olive-100 text-warmgray-600 hover:text-olive-700 uppercase tracking-wider transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function ExtraCard({ icon: Icon, label, value, onSet }) {
  return (
    <div className="p-4 rounded-xl bg-gradient-to-br from-warmgray-50 to-warmgray-100/50 border border-warmgray-200">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-md bg-white flex items-center justify-center shadow-soft">
          <Icon size={14} className="text-navy-700"/>
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-warmgray-600">{label}</span>
      </div>
      <div className="flex items-center gap-1">
        <span className="font-mono text-sm text-warmgray-500">$</span>
        <input
          type="number"
          value={value || ''}
          onChange={(e) => onSet(parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          className="flex-1 bg-transparent font-mono font-bold text-lg text-navy-700 focus:outline-none placeholder:text-warmgray-300"
        />
      </div>
    </div>
  );
}

function TotalChip({ label, value, highlight, suffix }) {
  return (
    <div className={`flex flex-col ${highlight ? 'border-l-2 border-olive-500 pl-4' : ''}`}>
      <span className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500 mb-0.5">
        {label}
      </span>
      <span className={`font-mono font-bold ${highlight ? 'text-olive-700 text-xl' : 'text-navy-700 text-base'}`}>
        {value}{suffix}
      </span>
    </div>
  );
}

function ExtraConceptoModal({ onClose, onAdd }) {
  const [descripcion, setDescripcion] = useState('');
  const [monto, setMonto] = useState('');
  const [utilidad, setUtilidad] = useState(30);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 backdrop-blur-sm animate-fadeIn p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h3 className="font-display text-xl font-semibold text-navy-700 mb-4">Concepto extra</h3>
        <div className="space-y-3">
          <div>
            <label className="label-text">Descripción</label>
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej. Mantenimiento, supervisión..."
              className="input-field"
              autoFocus
            />
          </div>
          <div>
            <label className="label-text">Monto base (costo)</label>
            <input
              type="number"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              placeholder="0.00"
              className="input-field font-mono"
            />
          </div>
          <div>
            <label className="label-text">Utilidad / Margen ({utilidad}%)</label>
            <input
              type="range"
              value={utilidad}
              onChange={(e) => setUtilidad(parseInt(e.target.value))}
              min="0"
              max="100"
              className="w-full accent-olive-600"
            />
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
          <button
            onClick={() => {
              if (descripcion && monto) {
                onAdd({ descripcion, monto: parseFloat(monto), utilidad: utilidad / 100 });
              }
            }}
            disabled={!descripcion || !monto}
            className="btn-primary flex-1 disabled:opacity-40"
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
