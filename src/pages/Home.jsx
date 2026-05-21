import { Link } from 'react-router-dom';
import { 
  TrendingUp, FileText, Package, Users, ArrowUpRight, 
  Plus, Sparkles, Calendar, DollarSign, Activity
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCotizacion } from '../context/CotizacionContext';
import { fmtMoney } from '../utils/calc';

const StatCard = ({ icon: Icon, label, value, change, color = 'olive' }) => (
  <div className="card p-5 hover:shadow-medium transition-shadow">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl bg-${color}-100 flex items-center justify-center`}>
        <Icon size={18} className={`text-${color}-700`} />
      </div>
      {change && (
        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
          {change}
        </span>
      )}
    </div>
    <p className="text-xs text-warmgray-500 font-medium uppercase tracking-wider mb-1">{label}</p>
    <p className="font-display text-2xl font-semibold text-navy-700">{value}</p>
  </div>
);

const estadoStyles = {
  borrador: 'bg-warmgray-100 text-warmgray-700',
  enviada: 'bg-navy-100 text-navy-700',
  aprobada: 'bg-olive-100 text-olive-700',
  rechazada: 'bg-red-100 text-red-700',
};

export default function Home() {
  const { historial } = useCotizacion();
  const { cotizacionesHistorial, macetas, plantas, sustratos, acabados, clientes } = useData();
  const allCotizaciones = [...historial, ...cotizacionesHistorial];

  const totalMonto = cotizacionesHistorial.reduce((s, c) => s + c.monto, 0);
  const aprobadas = cotizacionesHistorial.filter(c => c.estado === 'aprobada').length;

  const recientes = allCotizaciones.slice(0, 5);

  return (
    <div className="px-10 py-8 max-w-7xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-2">
            Panel principal
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-700 mb-1">
            Buenas tardes, Shelly
          </h1>
          <p className="text-warmgray-600">
            Hoy es lunes, 27 de abril de 2026 — aquí está tu resumen.
          </p>
        </div>
        <Link to="/cotizaciones/nueva" className="btn-primary">
          <Plus size={18} />
          Nueva cotización
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={FileText}
          label="Cotizaciones activas"
          value={cotizacionesHistorial.length}
          change="+12%"
        />
        <StatCard
          icon={DollarSign}
          label="Monto cotizado YTD"
          value={fmtMoney(totalMonto).replace('MX$', '$')}
          change="+34%"
          color="navy"
        />
        <StatCard
          icon={Activity}
          label="Tasa de cierre"
          value={cotizacionesHistorial.length > 0 ? `${Math.round((aprobadas / cotizacionesHistorial.length) * 100)}%` : '0%'}
          change="+8%"
        />
        <StatCard
          icon={Users}
          label="Clientes activos"
          value={clientes.length}
          color="navy"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Cotizaciones recientes */}
        <div className="col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-semibold text-navy-700">
              Cotizaciones recientes
            </h2>
            <Link to="/cotizaciones" className="text-xs font-semibold text-olive-600 hover:text-olive-700 inline-flex items-center gap-1">
              Ver todas <ArrowUpRight size={12} />
            </Link>
          </div>

          <div className="space-y-2">
            {recientes.map((cot, i) => (
              <Link
                key={cot.id}
                to={`/cotizaciones/${cot.id}/pdf`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-warmgray-50 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-olive-50 flex items-center justify-center font-mono text-xs font-bold text-olive-700 group-hover:bg-olive-100 transition-colors">
                    {(cot.numero || cot.id).toString().slice(-3)}
                  </div>
                  <div>
                    <p className="font-medium text-warmgray-900 text-sm">{cot.cliente}</p>
                    <p className="text-xs text-warmgray-500 mt-0.5">
                      {cot.vendedor} · #{cot.numero || cot.id}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`badge ${estadoStyles[cot.estado] || estadoStyles.borrador}`}>
                    {cot.estado}
                  </span>
                  <span className="font-mono text-sm font-semibold text-navy-700 w-28 text-right">
                    {fmtMoney(cot.monto).replace('MX$', '$')}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Catálogo overview */}
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="font-display text-xl font-semibold text-navy-700 mb-4">
              Catálogo
            </h2>
            <div className="space-y-3">
              <Link to="/productos?tab=macetas" className="flex items-center justify-between p-2.5 rounded-lg hover:bg-warmgray-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🪴</div>
                  <span className="text-sm font-medium text-warmgray-800">Macetas</span>
                </div>
                <span className="font-mono text-xs font-bold text-warmgray-500 group-hover:text-olive-600 transition-colors">
                  {macetas.length}
                </span>
              </Link>
              <Link to="/productos?tab=plantas" className="flex items-center justify-between p-2.5 rounded-lg hover:bg-warmgray-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🌿</div>
                  <span className="text-sm font-medium text-warmgray-800">Plantas</span>
                </div>
                <span className="font-mono text-xs font-bold text-warmgray-500 group-hover:text-olive-600 transition-colors">
                  {plantas.length}
                </span>
              </Link>
              <Link to="/productos?tab=sustratos" className="flex items-center justify-between p-2.5 rounded-lg hover:bg-warmgray-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🌾</div>
                  <span className="text-sm font-medium text-warmgray-800">Sustratos</span>
                </div>
                <span className="font-mono text-xs font-bold text-warmgray-500 group-hover:text-olive-600 transition-colors">
                  {sustratos.length}
                </span>
              </Link>
              <Link to="/productos?tab=acabados" className="flex items-center justify-between p-2.5 rounded-lg hover:bg-warmgray-50 transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🧺</div>
                  <span className="text-sm font-medium text-warmgray-800">Acabados</span>
                </div>
                <span className="font-mono text-xs font-bold text-warmgray-500 group-hover:text-olive-600 transition-colors">
                  {acabados.length}
                </span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-navy-700 via-navy-600 to-olive-700 p-6 text-white relative overflow-hidden">
            <div className="absolute -top-8 -right-8 opacity-10">
              <Sparkles size={120} />
            </div>
            <div className="relative">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-xs font-bold uppercase tracking-wider">AXON IA</span>
              </div>
              <h3 className="font-display text-lg font-semibold mb-2 leading-tight">
                Sugerencia inteligente
              </h3>
              <p className="text-sm text-white/80 mb-4 leading-relaxed">
                ITALIANNIS suele cotizar plantas grandes de exterior. Tienes 3 propuestas pendientes con ellos.
              </p>
              <Link to="/cotizaciones" className="text-xs font-semibold inline-flex items-center gap-1 hover:gap-2 transition-all">
                Ver propuestas <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
