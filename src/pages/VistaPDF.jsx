import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Printer, Download, Send, Phone, Mail, Globe, CheckCircle2, Edit2 } from 'lucide-react';
import { useCotizacion } from '../context/CotizacionContext';
import { useData } from '../context/DataContext';
import { VENDEDORES } from '../data/catalog';
import {
  calcularCostoArreglo, calcularPrecioUnitario, calcularTotales,
  fmtMoney, UTILIDAD_DEFAULT
} from '../utils/calc';
import Logo from '../components/Logo';
import AprobarCotizacionModal from '../components/AprobarCotizacionModal';

export default function VistaPDF() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    cotizacion: cotizacionActual, historial,
    aceptarCotizacion, desglosarPorProveedor, actualizarEstadoCotizacion,
  } = useCotizacion();
  const { clientes, macetas, plantas, sustratos, acabados, cotizacionesHistorial } = useData();
  const catalogos = { macetas, plantas, sustratos, acabados };
  const [aceptarOpen, setAceptarOpen] = useState(false);

  // Si el id coincide con la cotización actual o una guardada, usarla
  let cotizacion = cotizacionActual;
  if (id && id !== cotizacionActual.id?.toString()) {
    const fromHistory = historial.find(h => h.id?.toString() === id);
    if (fromHistory) cotizacion = fromHistory;
  }

  // Si es una histórica del mock, mostrar fallback
  const esHistoricaMock = cotizacionesHistorial.some(c => c.id?.toString() === id);

  if (!cotizacion.cliente && !esHistoricaMock) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="text-center">
          <p className="text-warmgray-600 mb-4">No hay cotización para mostrar.</p>
          <Link to="/cotizaciones/nueva" className="btn-primary">Crear nueva</Link>
        </div>
      </div>
    );
  }

  if (esHistoricaMock && !cotizacion.cliente) {
    const mock = cotizacionesHistorial.find(c => c.id?.toString() === id);
    return <VistaHistoricaMock cotizacion={mock} navigate={navigate} />;
  }

  const cliente = clientes.find(c => c.id === cotizacion.cliente);
  const vendedor = VENDEDORES.find(v => v.id === cotizacion.vendedor);
  const totales = calcularTotales(cotizacion, catalogos);
  const fecha = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-warmgray-100">
      {/* Toolbar */}
      <div className="no-print sticky top-0 z-50 bg-white border-b border-warmgray-200 shadow-soft">
        <div className="px-6 py-3 max-w-5xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="btn-ghost">
            <ArrowLeft size={16}/>
            Volver
          </button>
          <p className="text-xs font-semibold text-warmgray-600 uppercase tracking-wider">
            Vista previa de cotización
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(`/cotizaciones/${id}/editar`)}
              className="btn-secondary text-xs"
            >
              <Edit2 size={14}/>
              Editar
            </button>
            <button onClick={handlePrint} className="btn-secondary text-xs">
              <Printer size={14}/>
              Imprimir
            </button>
            <button onClick={handlePrint} className="btn-secondary text-xs">
              <Download size={14}/>
              PDF
            </button>
            <button className="btn-secondary text-xs">
              <Send size={14}/>
              Enviar al cliente
            </button>
            <button
              onClick={() => setAceptarOpen(true)}
              className="btn-primary text-xs"
            >
              <CheckCircle2 size={14}/>
              Aprobar y enviar a proveedores
            </button>
          </div>
        </div>
      </div>

      {/* Document */}
      <div className="py-8 px-4 print-area">
        <div className="max-w-5xl mx-auto bg-white shadow-medium" style={{minHeight: '297mm'}}>
          {/* Header decoration */}
          <div className="relative">
            <div className="absolute top-0 right-0 w-72 h-32 opacity-[0.08] overflow-hidden pointer-events-none">
              <DecoFlowers />
            </div>
            
            <div className="px-12 pt-10 pb-8 relative">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <Logo size={48} />
                  <p className="text-[10px] tracking-[0.2em] text-warmgray-500 mt-1.5 ml-[60px] -mt-1">
                    SUSTAINABLE ONE-STOP SHOP
                  </p>
                </div>
                <div className="text-right text-xs text-warmgray-700 space-y-0.5">
                  <p className="font-semibold text-navy-700 mb-1">Fecha: {fecha}, CDMX.</p>
                  <p className="flex items-center gap-1.5 justify-end"><Phone size={11}/> 55 8616 0923</p>
                  <p className="flex items-center gap-1.5 justify-end"><Mail size={11}/> contacto@solutionculture.mx</p>
                  <p className="flex items-center gap-1.5 justify-end"><Globe size={11}/> www.solutionculture.mx</p>
                </div>
              </div>
            </div>
          </div>

          {/* Client info */}
          <div className="px-12 pb-6">
            <div className="bg-warmgray-50/60 rounded-lg p-5 border-l-4 border-olive-600">
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                <div className="flex">
                  <span className="font-bold text-navy-700 w-32 flex-shrink-0">Cliente:</span>
                  <span className="text-warmgray-800 font-semibold">{cliente?.nombre_comercial || '—'}</span>
                </div>
                <div className="flex">
                  <span className="font-bold text-navy-700 w-32 flex-shrink-0">Cotización:</span>
                  <span className="font-mono text-warmgray-800">#{cotizacion.numero || 'BORRADOR'}</span>
                </div>
                <div className="flex">
                  <span className="font-bold text-navy-700 w-32 flex-shrink-0">Proyecto:</span>
                  <span className="text-warmgray-800">{cotizacion.proyecto || '—'}</span>
                </div>
                <div className="flex">
                  <span className="font-bold text-navy-700 w-32 flex-shrink-0">Vendedor:</span>
                  <span className="text-warmgray-800">{vendedor?.nombre || '—'}</span>
                </div>
                <div className="flex col-span-2">
                  <span className="font-bold text-navy-700 w-32 flex-shrink-0">Dirección:</span>
                  <span className="text-warmgray-800">{cotizacion.direccion || '—'}</span>
                </div>
                {cotizacion.vencimiento && (
                  <div className="flex">
                    <span className="font-bold text-navy-700 w-32 flex-shrink-0">Vigencia:</span>
                    <span className="text-warmgray-800">{cotizacion.vencimiento}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Items table */}
          <div className="px-12 pb-8">
            <div className="bg-olive-700 text-white px-4 py-2.5 rounded-t-md">
              <div className="grid grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider">
                <div className="col-span-2">ZONA</div>
                <div className="col-span-1">TIPO</div>
                <div className="col-span-2">FORMA</div>
                <div className="col-span-2">MATERIAL</div>
                <div className="col-span-1">MEDIDA</div>
                <div className="col-span-2">VEGETACIÓN</div>
                <div className="col-span-1 text-right">P.U.</div>
                <div className="col-span-1 text-right">TOTAL</div>
              </div>
            </div>

            <div className="border border-warmgray-200 border-t-0 rounded-b-md">
              {cotizacion.espacios.map((espacio, espIdx) => (
                <div key={espacio.id}>
                  {espacio.arreglos.map((arreglo, arrIdx) => {
                    const maceta = arreglo.macetaId ? macetas.find(m => m.id === arreglo.macetaId) : null;
                    const planta = arreglo.plantaId ? plantas.find(p => p.id === arreglo.plantaId) : null;
                    const acabado = arreglo.acabadoId ? acabados.find(a => a.id === arreglo.acabadoId) : null;
                    const costo = calcularCostoArreglo(arreglo, catalogos);
                    const precio = calcularPrecioUnitario(costo, arreglo.utilidad ?? UTILIDAD_DEFAULT);
                    const total = precio * (arreglo.cantidad || 1);
                    
                    const tipoLabel = arreglo.tipo === 'maceta_existente' 
                      ? `${arrIdx + 1} Maceta existente`
                      : maceta ? `${arrIdx + 1} ${maceta.volumen.split(' ')[0]}` : `${arrIdx + 1}`;
                    const forma = maceta ? maceta.nombre.split(' ')[0] : 'Vegetación';
                    const material = maceta ? maceta.material : 'Vegetación';
                    const medida = maceta ? maceta.medida : (planta?.tamano || '—');

                    return (
                      <div 
                        key={arreglo.id} 
                        className="grid grid-cols-12 gap-2 px-4 py-3 text-xs border-b border-warmgray-100 last:border-0 hover:bg-warmgray-50/40"
                      >
                        <div className="col-span-2">
                          {arrIdx === 0 && (
                            <p className="font-bold text-navy-700 uppercase">{espacio.nombre}</p>
                          )}
                        </div>
                        <div className="col-span-1 text-warmgray-700">{tipoLabel}</div>
                        <div className="col-span-2 text-warmgray-700">{forma}</div>
                        <div className="col-span-2 text-warmgray-700">{material}</div>
                        <div className="col-span-1 font-mono text-warmgray-600">{medida}</div>
                        <div className="col-span-2 text-warmgray-700">{planta?.nombre || '—'}</div>
                        <div className="col-span-1 text-right font-mono text-warmgray-800">{fmtMoney(precio)}</div>
                        <div className="col-span-1 text-right font-mono font-semibold text-navy-700">{fmtMoney(total)}</div>
                      </div>
                    );
                  })}
                </div>
              ))}

              {cotizacion.espacios.length === 0 && (
                <div className="px-4 py-12 text-center text-sm text-warmgray-400">
                  No hay arreglos en esta cotización
                </div>
              )}
            </div>

            {/* Totales */}
            <div className="mt-6 flex justify-end">
              <div className="w-80">
                <div className="bg-olive-700 text-white px-4 py-2 flex justify-between items-center rounded-t-md">
                  <span className="text-xs font-bold uppercase tracking-wider">PIEZAS</span>
                  <span className="font-mono text-sm font-bold">{fmtMoney(totales.subtotalPiezas)}</span>
                </div>
                <div className="bg-white border border-t-0 border-warmgray-200 px-4 py-2 space-y-1.5 rounded-b-md">
                  <div className="flex justify-between text-xs">
                    <span className="text-warmgray-700">LOGÍSTICA</span>
                    <span className="font-mono text-warmgray-800">{fmtMoney(totales.totalExtrasConUtilidad)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold pt-1.5 border-t border-warmgray-100">
                    <span className="text-warmgray-700">SUBTOTAL:</span>
                    <span className="font-mono text-warmgray-900">{fmtMoney(totales.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-warmgray-700">DESCUENTO:</span>
                    <span className="font-mono text-warmgray-800">{fmtMoney(totales.descuento)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-warmgray-700">I.V.A.:</span>
                    <span className="font-mono text-warmgray-800">{fmtMoney(totales.iva)}</span>
                  </div>
                  <div className="flex justify-between font-bold pt-2 border-t-2 border-olive-700">
                    <span className="text-navy-700">TOTAL:</span>
                    <span className="font-mono text-base text-navy-700">{fmtMoney(totales.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer notes */}
          <div className="px-12 pb-8">
            <div className="border-t border-warmgray-200 pt-4 text-[10px] text-warmgray-600 leading-relaxed space-y-2">
              <p><span className="font-bold">*LOGÍSTICA:</span> Suministro y colocación en el sitio.</p>
              <p>
                <span className="font-bold">COTIZACIÓN:</span> Esta cotización tiene una validez de 15 (quince) días hábiles a partir de su emisión. 
                Esta cotización no contempla obra civil, permisos ni gestorías.
              </p>
              {cotizacion.observaciones && (
                <p><span className="font-bold">OBSERVACIONES:</span> {cotizacion.observaciones}</p>
              )}
            </div>
          </div>

          {/* Bottom strip */}
          <div className="bg-navy-700 text-white text-[10px] px-12 py-3 flex items-center justify-between">
            <span>contacto@solutionculture.mx</span>
            <span>📱 55 8616 0923</span>
            <span>www.solutionculture.mx</span>
            <span className="flex items-center gap-2">
              <span className="opacity-80">f</span>
              <span className="opacity-80">@</span>
              <span className="opacity-80">P</span>
              <span className="opacity-80">in</span>
            </span>
          </div>
        </div>
      </div>

      {aceptarOpen && (
        <AprobarCotizacionModal
          cotizacion={cotizacion}
          cliente={cliente}
          total={totales.total}
          desglose={desglosarPorProveedor(cotizacion)}
          onConfirm={() => {
            const pedido = aceptarCotizacion(cotizacion, {
              clienteNombre: cliente?.nombre_comercial,
              monto: totales.total,
            });
            // Marcamos la cotización como aprobada para que se refleje en el listado.
            if (cotizacion.id) actualizarEstadoCotizacion(cotizacion.id, 'aprobada');
            return pedido;
          }}
          onClose={() => {
            const yaAprobada = historial.find(h => h.id === cotizacion.id)?.estado === 'aprobada';
            setAceptarOpen(false);
            if (yaAprobada) navigate('/pedidos');
          }}
        />
      )}
    </div>
  );
}

function DecoFlowers() {
  return (
    <svg viewBox="0 0 300 130" className="w-full h-full">
      {[...Array(12)].map((_, i) => (
        <g key={i} transform={`translate(${(i % 6) * 50 + 10} ${Math.floor(i / 6) * 65 + 10}) scale(0.4)`}>
          <g fill="#637735">
            <circle cx="50" cy="50" r="8"/>
            <ellipse cx="50" cy="22" rx="6" ry="14"/>
            <ellipse cx="50" cy="78" rx="6" ry="14"/>
            <ellipse cx="22" cy="50" rx="14" ry="6"/>
            <ellipse cx="78" cy="50" rx="14" ry="6"/>
            <ellipse cx="30" cy="30" rx="6" ry="14" transform="rotate(-45 30 30)"/>
            <ellipse cx="70" cy="30" rx="6" ry="14" transform="rotate(45 70 30)"/>
            <ellipse cx="30" cy="70" rx="6" ry="14" transform="rotate(45 30 70)"/>
            <ellipse cx="70" cy="70" rx="6" ry="14" transform="rotate(-45 70 70)"/>
          </g>
        </g>
      ))}
    </svg>
  );
}

// Vista de cotización histórica del mock
function VistaHistoricaMock({ cotizacion, navigate }) {
  return (
    <div className="min-h-screen bg-warmgray-100">
      <div className="no-print sticky top-0 z-50 bg-white border-b border-warmgray-200 shadow-soft">
        <div className="px-6 py-3 max-w-5xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="btn-ghost">
            <ArrowLeft size={16}/>
            Volver
          </button>
          <p className="text-xs font-semibold text-warmgray-600 uppercase tracking-wider">
            Cotización archivada · #{cotizacion.id}
          </p>
          <button
            onClick={() => navigate(`/cotizaciones/${cotizacion.id}/editar`)}
            className="btn-secondary text-xs"
          >
            <Edit2 size={14}/>
            Editar / duplicar
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto py-12 px-6">
        <div className="card p-12 text-center">
          <Logo size={56} className="mx-auto mb-6" />
          <h2 className="font-display text-2xl text-navy-700 mb-2">Cotización archivada</h2>
          <p className="text-warmgray-600 mb-6">
            Esta es una cotización histórica del cliente {cotizacion.cliente}, emitida el {cotizacion.creacion}.
          </p>
          <div className="bg-warmgray-50 rounded-lg p-6 max-w-md mx-auto space-y-3 text-left">
            <div className="flex justify-between">
              <span className="text-warmgray-600 text-sm">Cliente</span>
              <span className="font-semibold text-navy-700">{cotizacion.cliente}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-warmgray-600 text-sm">Vendedor</span>
              <span className="font-semibold text-navy-700">{cotizacion.vendedor}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-warmgray-600 text-sm">Vencimiento</span>
              <span className="font-mono text-navy-700">{cotizacion.vencimiento}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-warmgray-200">
              <span className="text-warmgray-600 text-sm">Monto total</span>
              <span className="font-mono text-lg font-bold text-olive-700">{fmtMoney(cotizacion.monto)}</span>
            </div>
          </div>
          <p className="text-xs text-warmgray-500 mt-6">
            Para ver el detalle completo de los productos, contacta con tu administrador.
          </p>
        </div>
      </div>
    </div>
  );
}
