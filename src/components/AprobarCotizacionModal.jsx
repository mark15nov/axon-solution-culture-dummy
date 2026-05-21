import { useState, useMemo, useEffect } from 'react';
import {
  X, Mail, Send, CheckCircle2, ChevronRight, ChevronDown,
  Loader2, Sparkles, Edit2, MessageCircle, Phone
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { fmtMoney } from '../utils/calc';

// Email formal con todos los detalles.
const generarEmail = (cotizacion, cliente, subpedido, proveedor) => {
  const fmt = (n) => fmtMoney(n).replace('MX$', '$');
  const subject = `Pedido nuevo · ${cotizacion.proyecto || `Cotización ${cotizacion.numero || cotizacion.id}`} — Solution Culture`;
  const body = `Hola ${proveedor?.contacto || proveedor?.nombre || 'equipo'},

Tenemos un pedido confirmado por parte de Solution Culture para el cliente ${cliente?.nombre_comercial || cliente?.razon_social || cotizacion.cliente}.

PROYECTO: ${cotizacion.proyecto || 'Por definir'}
DIRECCIÓN DE ENTREGA: ${cotizacion.direccion || 'Por definir'}
FECHA COMPROMISO: ${cotizacion.vencimiento || 'A coordinar'}

PRODUCTOS A SUMINISTRAR:
${subpedido.items.split(' · ').map(it => `  • ${it}`).join('\n')}

MONTO: ${fmt(subpedido.monto)}

Por favor confirmar disponibilidad y fecha estimada de entrega.
Cualquier duda estoy a tu disposición.

Saludos,
Shelly
Solution Culture
contacto@solutionculture.mx · 55 8616 0923`;
  return { subject, body };
};

// WhatsApp más conversacional, con emojis y formato negrita (asteriscos).
const generarWhatsApp = (cotizacion, cliente, subpedido, proveedor) => {
  const fmt = (n) => fmtMoney(n).replace('MX$', '$');
  const items = subpedido.items.split(' · ').map(it => `• ${it}`).join('\n');
  const text = `*🌿 Solution Culture*
*Pedido nuevo · #${cotizacion.numero || cotizacion.id}*

Hola ${proveedor?.contacto?.split(' ')[0] || proveedor?.nombre || ''} 👋

Tenemos un pedido confirmado:

*Cliente:* ${cliente?.nombre_comercial || cotizacion.cliente}
*Proyecto:* ${cotizacion.proyecto || 'Por definir'}
📍 ${cotizacion.direccion || 'Por definir'}
📅 Entrega: ${cotizacion.vencimiento || 'A coordinar'}

*Productos para ti:*
${items}

💰 *Monto:* ${fmt(subpedido.monto)}

¿Confirmamos disponibilidad? 🙏

— Shelly`;
  return { text };
};

export default function AprobarCotizacionModal({
  cotizacion, cliente, total, desglose, onConfirm, onClose,
}) {
  const { proveedores } = useData();
  const [phase, setPhase] = useState('preview'); // preview | sending | done
  const [pedidoCreado, setPedidoCreado] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [editingIdx, setEditingIdx] = useState(null);
  const [enviadosIdx, setEnviadosIdx] = useState([]); // índices ya "enviados"

  // Estado de cada email + mensaje de WhatsApp (editables).
  const [emails, setEmails] = useState(() =>
    desglose.map(sp => {
      const prov = proveedores.find(p => p.id === sp.proveedorId);
      return generarEmail(cotizacion, cliente, sp, prov);
    })
  );
  const [whatsapps, setWhatsapps] = useState(() =>
    desglose.map(sp => {
      const prov = proveedores.find(p => p.id === sp.proveedorId);
      return generarWhatsApp(cotizacion, cliente, sp, prov);
    })
  );
  // Tab activo por proveedor: 'email' | 'whatsapp'
  const [tabPorProv, setTabPorProv] = useState({});

  useEffect(() => {
    setEmails(desglose.map(sp => {
      const prov = proveedores.find(p => p.id === sp.proveedorId);
      return generarEmail(cotizacion, cliente, sp, prov);
    }));
    setWhatsapps(desglose.map(sp => {
      const prov = proveedores.find(p => p.id === sp.proveedorId);
      return generarWhatsApp(cotizacion, cliente, sp, prov);
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cotizacion?.id]);

  const togglePanel = (i) => setExpanded(prev => ({ ...prev, [i]: !prev[i] }));
  const setTab = (i, t) => setTabPorProv(prev => ({ ...prev, [i]: t }));
  const updateEmail = (i, partial) => setEmails(prev => prev.map((e, j) => j === i ? { ...e, ...partial } : e));
  const updateWhats = (i, partial) => setWhatsapps(prev => prev.map((e, j) => j === i ? { ...e, ...partial } : e));

  const handleEnviar = () => {
    if (desglose.length === 0) return;
    setPhase('sending');
    // Simulamos envío secuencial con animación
    desglose.forEach((_, i) => {
      setTimeout(() => {
        setEnviadosIdx(prev => [...prev, i]);
        if (i === desglose.length - 1) {
          setTimeout(() => {
            const pedido = onConfirm();
            setPedidoCreado(pedido);
            setPhase('done');
          }, 500);
        }
      }, (i + 1) * 700);
    });
  };

  const totalSubpedidos = useMemo(() => desglose.reduce((s, x) => s + x.monto, 0), [desglose]);

  return (
    <div className="no-print fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/55 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-warmgray-200 flex items-start justify-between flex-shrink-0">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-olive-600 mb-0.5">
              {phase === 'done' ? 'Pedido enviado' : phase === 'sending' ? 'Enviando…' : `Aprobar cotización · #${cotizacion?.numero || cotizacion?.id || '—'}`}
            </p>
            <h2 className="font-display text-xl font-semibold text-navy-700">
              {phase === 'done'
                ? `Listo. Notificamos a ${desglose.length} proveedor${desglose.length === 1 ? '' : 'es'}.`
                : phase === 'sending'
                ? 'Enviando notificaciones a proveedores…'
                : 'Revisar y enviar emails a proveedores'}
            </h2>
            <p className="text-sm text-warmgray-600 mt-0.5">
              {cliente?.nombre_comercial || cotizacion?.cliente || '—'} · {fmtMoney(total).replace('MX$', '$')}
            </p>
          </div>
          {phase !== 'sending' && (
            <button onClick={onClose} className="p-2 hover:bg-warmgray-100 rounded-lg transition-colors flex-shrink-0">
              <X size={18} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {phase === 'preview' && (
            <PhasePreview
              desglose={desglose}
              proveedores={proveedores}
              emails={emails}
              whatsapps={whatsapps}
              tabPorProv={tabPorProv}
              expanded={expanded}
              editingIdx={editingIdx}
              onTogglePanel={togglePanel}
              onSetEditing={setEditingIdx}
              onUpdateEmail={updateEmail}
              onUpdateWhats={updateWhats}
              onSetTab={setTab}
              totalSubpedidos={totalSubpedidos}
            />
          )}

          {phase === 'sending' && (
            <PhaseSending
              desglose={desglose}
              proveedores={proveedores}
              enviadosIdx={enviadosIdx}
            />
          )}

          {phase === 'done' && pedidoCreado && (
            <PhaseDone
              pedidoCreado={pedidoCreado}
              proveedores={proveedores}
            />
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-warmgray-200 bg-warmgray-50/50 flex items-center justify-between flex-shrink-0">
          {phase === 'preview' && (
            <>
              <p className="text-xs text-warmgray-600">
                {desglose.length === 0
                  ? 'No hay items asignables a proveedores.'
                  : `Se enviarán ${desglose.length} emails · ${fmtMoney(totalSubpedidos).replace('MX$', '$')} en compras.`}
              </p>
              <div className="flex gap-2">
                <button onClick={onClose} className="btn-secondary">Cancelar</button>
                <button
                  onClick={handleEnviar}
                  disabled={desglose.length === 0}
                  className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={14} />
                  Aprobar y enviar a {desglose.length} proveedor{desglose.length === 1 ? '' : 'es'}
                </button>
              </div>
            </>
          )}

          {phase === 'sending' && (
            <p className="text-xs text-warmgray-600 mx-auto inline-flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-olive-600" />
              Estamos contactando a cada proveedor con su pedido específico…
            </p>
          )}

          {phase === 'done' && (
            <>
              <div className="flex items-center gap-2 text-xs text-olive-700">
                <Sparkles size={14} />
                <span>Cotización marcada como aprobada · pedido creado en seguimiento.</span>
              </div>
              <button onClick={onClose} className="btn-primary">
                Ver pedidos activos
                <ChevronRight size={14} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function PhasePreview({
  desglose, proveedores, emails, whatsapps, tabPorProv, expanded, editingIdx,
  onTogglePanel, onSetEditing, onUpdateEmail, onUpdateWhats, onSetTab,
}) {
  if (desglose.length === 0) {
    return (
      <div className="p-6 rounded-lg bg-amber-50 border border-amber-200">
        <p className="text-sm text-amber-800 font-semibold mb-1">No hay items para enviar</p>
        <p className="text-xs text-amber-700">
          Esta cotización no tiene productos asignables a proveedores. Agrega items en el editor antes de aprobar.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg bg-olive-50/40 border border-olive-200/60 p-4 mb-4">
        <p className="text-xs text-warmgray-700">
          <span className="font-semibold text-navy-700">Vista previa del flujo automático.</span> Al aprobar, cada proveedor recibe <b>email + WhatsApp</b> con los productos que le tocan, y se crea un pedido con seguimiento por etapas.
        </p>
      </div>

      {desglose.map((sp, i) => {
        const prov = proveedores.find(p => p.id === sp.proveedorId);
        const email = emails[i] || { subject: '', body: '' };
        const wapp = whatsapps[i] || { text: '' };
        const isExpanded = !!expanded[i];
        const isEditing = editingIdx === i;
        const tab = tabPorProv[i] || 'email';

        return (
          <div key={i} className="border border-warmgray-200 rounded-xl overflow-hidden bg-white">
            <button
              onClick={() => onTogglePanel(i)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-warmgray-50/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-olive-100 to-olive-50 flex items-center justify-center font-bold text-olive-700 text-sm">
                  {(prov?.nombre || sp.proveedorId).slice(0, 1)}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-warmgray-900">{prov?.nombre || sp.proveedorId}</p>
                  <div className="flex items-center gap-2 text-[11px] text-warmgray-500">
                    <span className="inline-flex items-center gap-1"><Mail size={10} />{prov?.email || '—'}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1"><MessageCircle size={10} />{prov?.telefono || '—'}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-navy-700">
                  {fmtMoney(sp.monto).replace('MX$', '$')}
                </span>
                {isExpanded
                  ? <ChevronDown size={16} className="text-warmgray-500" />
                  : <ChevronRight size={16} className="text-warmgray-500" />}
              </div>
            </button>

            {isExpanded && (
              <div className="border-t border-warmgray-200 bg-warmgray-50/40">
                <div className="p-4 space-y-3">
                  <div className="text-xs">
                    <p className="font-semibold text-warmgray-700 mb-1">Productos asignados</p>
                    <p className="text-warmgray-600">{sp.items}</p>
                  </div>

                  {/* Tab selector Email / WhatsApp */}
                  <div className="flex items-center gap-1 bg-warmgray-100/70 p-1 rounded-lg w-fit">
                    <button
                      onClick={(e) => { e.stopPropagation(); onSetTab(i, 'email'); }}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                        tab === 'email' ? 'bg-white text-navy-700 shadow-soft' : 'text-warmgray-600'
                      }`}
                    >
                      <Mail size={12} /> Email
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onSetTab(i, 'whatsapp'); }}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                        tab === 'whatsapp' ? 'bg-white text-navy-700 shadow-soft' : 'text-warmgray-600'
                      }`}
                    >
                      <MessageCircle size={12} /> WhatsApp
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onSetEditing(isEditing ? null : i); }}
                      className="ml-2 text-[11px] font-semibold text-olive-700 hover:text-olive-800 inline-flex items-center gap-1"
                    >
                      <Edit2 size={10} />
                      {isEditing ? 'Listo' : 'Editar'}
                    </button>
                  </div>

                  {tab === 'email' ? (
                    <EmailPreview
                      email={email}
                      provEmail={prov?.email}
                      isEditing={isEditing}
                      onUpdate={(p) => onUpdateEmail(i, p)}
                    />
                  ) : (
                    <WhatsAppPreview
                      text={wapp.text}
                      prov={prov}
                      isEditing={isEditing}
                      onUpdate={(p) => onUpdateWhats(i, p)}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function EmailPreview({ email, provEmail, isEditing, onUpdate }) {
  return (
    <div className="rounded-lg bg-white border border-warmgray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-warmgray-100 bg-warmgray-50/50">
        <div className="space-y-1 text-xs">
          <div className="flex">
            <span className="text-warmgray-500 w-16 flex-shrink-0">De:</span>
            <span className="text-warmgray-700">contacto@solutionculture.mx</span>
          </div>
          <div className="flex">
            <span className="text-warmgray-500 w-16 flex-shrink-0">Para:</span>
            <span className="text-warmgray-700">{provEmail || '—'}</span>
          </div>
          <div className="flex">
            <span className="text-warmgray-500 w-16 flex-shrink-0">Asunto:</span>
            {isEditing ? (
              <input
                type="text"
                value={email.subject}
                onChange={(e) => onUpdate({ subject: e.target.value })}
                className="flex-1 px-2 py-0.5 bg-white border border-warmgray-200 rounded text-xs focus:outline-none focus:border-olive-500"
              />
            ) : (
              <span className="text-warmgray-900 font-semibold">{email.subject}</span>
            )}
          </div>
        </div>
      </div>
      <div className="p-4">
        {isEditing ? (
          <textarea
            value={email.body}
            onChange={(e) => onUpdate({ body: e.target.value })}
            rows={12}
            className="w-full px-3 py-2 bg-white border border-warmgray-200 rounded-lg text-xs font-mono leading-relaxed focus:outline-none focus:border-olive-500 resize-none"
          />
        ) : (
          <pre className="text-xs text-warmgray-800 whitespace-pre-wrap font-sans leading-relaxed">
            {email.body}
          </pre>
        )}
      </div>
    </div>
  );
}

// Renderiza WhatsApp markdown muy básico: *negrita* → <strong>.
function renderWhats(text) {
  const parts = text.split(/(\*[^*\n]+\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) {
      return <strong key={i} className="font-semibold">{p.slice(1, -1)}</strong>;
    }
    return <span key={i}>{p}</span>;
  });
}

function WhatsAppPreview({ text, prov, isEditing, onUpdate }) {
  return (
    <div className="flex flex-col items-center">
      {/* Phone-like chat preview */}
      <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-medium border border-warmgray-200" style={{ backgroundColor: '#e5ddd5' }}>
        {/* WhatsApp header */}
        <div className="flex items-center gap-3 px-4 py-3" style={{ backgroundColor: '#075E54' }}>
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
            S
          </div>
          <div className="flex-1 min-w-0 text-white">
            <p className="text-sm font-semibold truncate">Solution Culture</p>
            <p className="text-[10px] text-white/80 truncate">en línea</p>
          </div>
          <Phone size={14} className="text-white/80" />
        </div>

        {/* Chat body con patrón sutil */}
        <div
          className="px-3 py-4 min-h-[200px]"
          style={{
            backgroundImage: 'radial-gradient(rgba(0,0,0,0.04) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        >
          <p className="text-center text-[10px] text-warmgray-600 mb-3">
            <span className="bg-white/80 px-2 py-0.5 rounded-full">HOY</span>
          </p>

          {/* Burbuja saliente (de Solution Culture al proveedor) */}
          <div className="flex justify-end">
            <div className="max-w-[88%] rounded-lg px-3 py-2 shadow-sm" style={{ backgroundColor: '#dcf8c6' }}>
              <div className="text-[12px] text-warmgray-900 whitespace-pre-wrap leading-relaxed">
                {renderWhats(text)}
              </div>
              <div className="flex items-center justify-end gap-1 mt-1">
                <span className="text-[9px] text-warmgray-600">
                  {new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-[9px]" style={{ color: '#34B7F1' }}>✓✓</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-warmgray-500 mt-2">
        Enviar a {prov?.telefono || '—'}
      </p>

      {isEditing && (
        <textarea
          value={text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          rows={10}
          className="mt-3 w-full px-3 py-2 bg-white border border-warmgray-200 rounded-lg text-xs font-mono leading-relaxed focus:outline-none focus:border-olive-500 resize-none"
        />
      )}
    </div>
  );
}

function PhaseSending({ desglose, proveedores, enviadosIdx }) {
  return (
    <div className="space-y-2 max-w-md mx-auto py-4">
      {desglose.map((sp, i) => {
        const prov = proveedores.find(p => p.id === sp.proveedorId);
        const enviado = enviadosIdx.includes(i);
        const enviando = !enviado && (enviadosIdx.length === i || (enviadosIdx.length === 0 && i === 0));

        return (
          <div
            key={i}
            className={`p-3 rounded-lg transition-all ${
              enviado ? 'bg-olive-50 border border-olive-200' :
              enviando ? 'bg-amber-50 border border-amber-200' :
              'bg-warmgray-50 border border-warmgray-200'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                enviado ? 'bg-olive-600' : enviando ? 'bg-amber-500' : 'bg-warmgray-300'
              }`}>
                {enviado ? (
                  <CheckCircle2 size={16} className="text-white" />
                ) : enviando ? (
                  <Loader2 size={14} className="text-white animate-spin" />
                ) : (
                  <Send size={14} className="text-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-warmgray-900 truncate">
                  {prov?.nombre || sp.proveedorId}
                </p>
                <p className="text-[11px] text-warmgray-500 truncate">
                  {enviado ? 'Email + WhatsApp entregados' : enviando ? 'Notificando por email + WhatsApp…' : 'Pendiente'}
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-navy-700 flex-shrink-0">
                {fmtMoney(sp.monto).replace('MX$', '$')}
              </span>
            </div>
            <div className="flex items-center gap-2 ml-11">
              <span className={`text-[10px] inline-flex items-center gap-1 ${enviado ? 'text-olive-700' : 'text-warmgray-500'}`}>
                <Mail size={10} /> {prov?.email || '—'}
              </span>
              <span className="text-warmgray-400">·</span>
              <span className={`text-[10px] inline-flex items-center gap-1 ${enviado ? 'text-olive-700' : 'text-warmgray-500'}`}>
                <MessageCircle size={10} /> {prov?.telefono || '—'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PhaseDone({ pedidoCreado, proveedores }) {
  return (
    <div className="space-y-4">
      <div className="text-center py-4">
        <div className="w-16 h-16 rounded-full bg-olive-100 flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 size={30} className="text-olive-700" />
        </div>
        <p className="font-display text-xl font-semibold text-navy-700 mb-1">
          Pedido #{pedidoCreado.id.replace('ped_', '')} creado
        </p>
        <p className="text-sm text-warmgray-600">
          {pedidoCreado.subpedidos.length} proveedor{pedidoCreado.subpedidos.length === 1 ? '' : 'es'} notificado{pedidoCreado.subpedidos.length === 1 ? '' : 's'} · seguimiento activo.
        </p>
      </div>

      <div className="space-y-2">
        {pedidoCreado.subpedidos.map((sp, i) => {
          const prov = proveedores.find(p => p.id === sp.proveedorId);
          return (
            <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-olive-50/50 border border-olive-200/60">
              <CheckCircle2 size={16} className="text-olive-700 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-warmgray-900">{prov?.nombre || sp.proveedorId}</p>
                <p className="text-[11px] text-warmgray-500">{sp.items}</p>
              </div>
              <span className="font-mono text-xs font-bold text-navy-700">
                {fmtMoney(sp.monto).replace('MX$', '$')}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
