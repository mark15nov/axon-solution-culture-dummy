import { useState, useMemo } from 'react';
import {
  TrendingUp, DollarSign, Activity, Users, Package, Truck,
  ArrowUpRight, ArrowDownRight, Sparkles, Download, Calendar,
  Target, PieChart as PieIcon, BarChart3
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCotizacion } from '../context/CotizacionContext';
import { fmtMoney } from '../utils/calc';

const RANGES = [
  { id: 'ytd', label: 'YTD' },
  { id: '12m', label: '12 meses' },
  { id: '6m', label: '6 meses' },
  { id: '3m', label: '3 meses' },
  { id: 'all', label: 'Histórico' },
];

const COLORS = ['#637735', '#2C3E50', '#A48A60', '#8B6F47', '#5A7C2C', '#1F2937', '#7A8B5C', '#D4A574'];

export default function Finanzas() {
  const { cotizacionesHistorial, clientes, proveedores, macetas, plantas } = useData();
  const { pedidos } = useCotizacion();
  const [range, setRange] = useState('ytd');

  // Filtrar por rango
  const cotizacionesFiltradas = useMemo(() => {
    const now = new Date();
    return cotizacionesHistorial.filter(c => {
      const d = new Date(c.creacion);
      if (range === 'all') return true;
      if (range === 'ytd') return d.getFullYear() === now.getFullYear();
      const months = range === '12m' ? 12 : range === '6m' ? 6 : 3;
      const cutoff = new Date(now);
      cutoff.setMonth(cutoff.getMonth() - months);
      return d >= cutoff;
    });
  }, [cotizacionesHistorial, range]);

  const aprobadas = cotizacionesFiltradas.filter(c => c.estado === 'aprobada');
  const enviadas = cotizacionesFiltradas.filter(c => c.estado === 'enviada');

  const ingresos = aprobadas.reduce((s, c) => s + c.monto, 0);
  const pipeline = enviadas.reduce((s, c) => s + c.monto, 0);
  const cotizado = cotizacionesFiltradas.reduce((s, c) => s + c.monto, 0);
  const tasaCierre = cotizacionesFiltradas.length > 0
    ? (aprobadas.length / cotizacionesFiltradas.length) * 100
    : 0;
  const ticketProm = aprobadas.length > 0 ? ingresos / aprobadas.length : 0;

  // Estimación margen bruto: usamos ~50% (95% de utilidad sobre costo = ~48.7% de margen sobre precio)
  const margenBruto = ingresos * 0.487;
  const costos = ingresos - margenBruto;

  // Egresos por proveedor (subpedidos no entregados o entregados → todo lo que ya se compró)
  const egresosProveedores = pedidos.reduce((acc, p) => {
    p.subpedidos.forEach(sp => { acc += sp.monto; });
    return acc;
  }, 0);

  // Series por mes para revenue trend
  const seriePorMes = useMemo(() => {
    const buckets = {};
    cotizacionesFiltradas.forEach(c => {
      const d = new Date(c.creacion);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!buckets[key]) buckets[key] = { mes: key, ingresos: 0, cotizado: 0 };
      buckets[key].cotizado += c.monto;
      if (c.estado === 'aprobada') buckets[key].ingresos += c.monto;
    });
    return Object.values(buckets).sort((a, b) => a.mes.localeCompare(b.mes));
  }, [cotizacionesFiltradas]);

  // Top clientes
  const topClientes = useMemo(() => {
    const buckets = {};
    aprobadas.forEach(c => {
      buckets[c.cliente] = (buckets[c.cliente] || 0) + c.monto;
    });
    return Object.entries(buckets)
      .map(([cliente, monto]) => ({ cliente, monto }))
      .sort((a, b) => b.monto - a.monto)
      .slice(0, 6);
  }, [aprobadas]);

  // Distribución por estado
  const porEstado = useMemo(() => {
    const buckets = { aprobada: 0, enviada: 0, borrador: 0, rechazada: 0 };
    cotizacionesFiltradas.forEach(c => {
      buckets[c.estado] = (buckets[c.estado] || 0) + c.monto;
    });
    return Object.entries(buckets)
      .map(([estado, monto]) => ({ estado, monto }))
      .filter(x => x.monto > 0);
  }, [cotizacionesFiltradas]);

  // Egresos por proveedor
  const porProveedor = useMemo(() => {
    const buckets = {};
    pedidos.forEach(p => {
      p.subpedidos.forEach(sp => {
        const prov = proveedores.find(pr => pr.id === sp.proveedorId);
        const nombre = prov?.nombre || 'Sin asignar';
        buckets[nombre] = (buckets[nombre] || 0) + sp.monto;
      });
    });
    return Object.entries(buckets)
      .map(([nombre, monto]) => ({ nombre, monto }))
      .sort((a, b) => b.monto - a.monto)
      .slice(0, 6);
  }, [pedidos, proveedores]);

  // Variación mes a mes
  const variacion = useMemo(() => {
    if (seriePorMes.length < 2) return 0;
    const ult = seriePorMes[seriePorMes.length - 1].ingresos;
    const ant = seriePorMes[seriePorMes.length - 2].ingresos;
    if (ant === 0) return ult > 0 ? 100 : 0;
    return ((ult - ant) / ant) * 100;
  }, [seriePorMes]);

  return (
    <div className="px-10 py-8 max-w-7xl mx-auto animate-fadeIn">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive-600 mb-2">
            Finanzas
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-700 mb-1">
            Salud del negocio
          </h1>
          <p className="text-warmgray-600">
            Vista para socios — ingresos, márgenes, pipeline y desempeño operativo.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-warmgray-100/60 p-1 rounded-xl">
            {RANGES.map(r => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                  range === r.id ? 'bg-white text-navy-700 shadow-soft' : 'text-warmgray-600 hover:text-warmgray-900'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={() => window.print()} className="btn-secondary text-xs">
            <Download size={14} />
            Exportar
          </button>
        </div>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <KPICard
          icon={DollarSign}
          label="Ingresos"
          value={fmtMoney(ingresos).replace('MX$', '$')}
          delta={variacion}
          subtitle={`${aprobadas.length} cotizaciones aprobadas`}
          color="olive"
        />
        <KPICard
          icon={TrendingUp}
          label="Margen bruto"
          value={fmtMoney(margenBruto).replace('MX$', '$')}
          subtitle={`${ingresos > 0 ? ((margenBruto / ingresos) * 100).toFixed(1) : 0}% sobre ventas`}
          color="navy"
        />
        <KPICard
          icon={Target}
          label="Pipeline"
          value={fmtMoney(pipeline).replace('MX$', '$')}
          subtitle={`${enviadas.length} cotizaciones enviadas`}
        />
        <KPICard
          icon={Activity}
          label="Tasa de cierre"
          value={`${tasaCierre.toFixed(1)}%`}
          subtitle={`Ticket prom. ${fmtMoney(ticketProm).replace('MX$', '$')}`}
          color="olive"
        />
      </div>

      {/* P&L resumen */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-navy-700">Estado de resultados</h2>
            <p className="text-xs text-warmgray-500">Vista simplificada del periodo seleccionado</p>
          </div>
          <span className="badge bg-olive-50 text-olive-700">{RANGES.find(r => r.id === range)?.label}</span>
        </div>
        <div className="space-y-3">
          <PLRow label="Ingresos por ventas" value={ingresos} />
          <PLRow label="Costo de ventas (estimado)" value={-costos} negative />
          <div className="border-t border-warmgray-200 my-2"></div>
          <PLRow label="Utilidad bruta" value={margenBruto} bold />
          <PLRow label="Compras a proveedores (operativo)" value={-egresosProveedores} negative />
          <div className="border-t-2 border-navy-700 my-2"></div>
          <PLRow label="Resultado operativo estimado" value={margenBruto - (egresosProveedores - costos)} bold highlight />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        {/* Trend */}
        <div className="col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <BarChart3 size={18} className="text-olive-600" />
              <h3 className="font-display text-lg font-semibold text-navy-700">Ingresos por mes</h3>
            </div>
            <span className="text-xs text-warmgray-500">Aprobadas vs cotizado</span>
          </div>
          <BarChart data={seriePorMes} />
        </div>

        {/* Distribución por estado */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <PieIcon size={18} className="text-olive-600" />
            <h3 className="font-display text-lg font-semibold text-navy-700">Distribución</h3>
          </div>
          <DonutChart data={porEstado} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Top clientes */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users size={18} className="text-olive-600" />
            <h3 className="font-display text-lg font-semibold text-navy-700">Top clientes</h3>
          </div>
          <RankList data={topClientes.map(t => ({ label: t.cliente, value: t.monto }))} />
        </div>

        {/* Top proveedores */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Truck size={18} className="text-olive-600" />
            <h3 className="font-display text-lg font-semibold text-navy-700">Egresos por proveedor</h3>
          </div>
          {porProveedor.length === 0 ? (
            <p className="text-sm text-warmgray-500 py-4 text-center">Sin pedidos en el periodo.</p>
          ) : (
            <RankList data={porProveedor.map(p => ({ label: p.nombre, value: p.monto }))} accent="navy" />
          )}
        </div>
      </div>

      {/* Métricas operativas */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <MiniMetric icon={Package} label="Pedidos activos" value={pedidos.filter(p => p.estado !== 'entregado').length} />
        <MiniMetric icon={Users} label="Clientes activos" value={clientes.length} />
        <MiniMetric icon={Truck} label="Proveedores" value={proveedores.length} />
        <MiniMetric icon={Sparkles} label="SKUs en catálogo" value={macetas.length + plantas.length} />
      </div>

      {/* Insight para socios */}
      <div className="rounded-2xl bg-gradient-to-br from-navy-700 via-navy-600 to-olive-700 p-6 text-white relative overflow-hidden">
        <div className="absolute -top-8 -right-8 opacity-10">
          <Sparkles size={140} />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-xs font-bold uppercase tracking-wider">Resumen para socios</span>
          </div>
          <h3 className="font-display text-2xl font-semibold mb-3 leading-tight">
            {ingresos > 0 ? `Ingresos por ${fmtMoney(ingresos).replace('MX$', '$')} en el periodo` : 'Sin cierres en el periodo seleccionado'}
          </h3>
          <p className="text-sm text-white/85 leading-relaxed max-w-3xl">
            {tasaCierre >= 50
              ? `Excelente tasa de cierre (${tasaCierre.toFixed(0)}%). El margen bruto estimado es ${fmtMoney(margenBruto).replace('MX$', '$')} con un ticket promedio de ${fmtMoney(ticketProm).replace('MX$', '$')}. `
              : `Hay ${enviadas.length} cotizaciones en pipeline (${fmtMoney(pipeline).replace('MX$', '$')}) esperando definición. La tasa de cierre actual es ${tasaCierre.toFixed(0)}%. `}
            {topClientes[0] && `Tu mejor cliente es ${topClientes[0].cliente} con ${fmtMoney(topClientes[0].monto).replace('MX$', '$')} en ventas.`}
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Componentes auxiliares
// ============================================================================

function KPICard({ icon: Icon, label, value, delta, subtitle, color = 'olive' }) {
  const colorClass = color === 'navy' ? 'bg-navy-100 text-navy-700' : 'bg-olive-100 text-olive-700';
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${colorClass} flex items-center justify-center`}>
          <Icon size={18} />
        </div>
        {delta !== undefined && Math.abs(delta) > 0.01 && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-0.5 ${
            delta >= 0 ? 'text-emerald-700 bg-emerald-50' : 'text-red-600 bg-red-50'
          }`}>
            {delta >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
      </div>
      <p className="text-xs text-warmgray-500 font-medium uppercase tracking-wider mb-1">{label}</p>
      <p className="font-display text-2xl font-semibold text-navy-700 mb-1">{value}</p>
      {subtitle && <p className="text-[11px] text-warmgray-500">{subtitle}</p>}
    </div>
  );
}

function MiniMetric({ icon: Icon, label, value }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-warmgray-100 flex items-center justify-center">
        <Icon size={16} className="text-warmgray-600" />
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-warmgray-500">{label}</p>
        <p className="font-display text-lg font-semibold text-navy-700">{value}</p>
      </div>
    </div>
  );
}

function PLRow({ label, value, bold, negative, highlight }) {
  return (
    <div className={`flex justify-between items-center ${bold ? 'font-semibold' : ''}`}>
      <span className={`text-sm ${highlight ? 'text-navy-700' : negative ? 'text-warmgray-600' : 'text-warmgray-700'}`}>
        {label}
      </span>
      <span className={`font-mono ${bold ? 'text-base' : 'text-sm'} ${
        highlight ? 'text-olive-700 text-lg font-bold' : negative ? 'text-red-600' : 'text-navy-700'
      }`}>
        {value < 0 ? '-' : ''}{fmtMoney(Math.abs(value)).replace('MX$', '$')}
      </span>
    </div>
  );
}

// Bar chart con SVG inline
function BarChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-warmgray-500 py-12 text-center">Sin datos en el periodo.</p>;
  }

  const W = 600;
  const H = 240;
  const PAD_L = 50;
  const PAD_R = 10;
  const PAD_T = 20;
  const PAD_B = 30;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;

  const max = Math.max(...data.map(d => Math.max(d.cotizado, d.ingresos)), 1);
  const barGroupW = innerW / data.length;
  const barW = Math.min(18, barGroupW * 0.35);

  // Y axis ticks
  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => (max / ticks) * i);

  const fmtCompact = (n) => {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
    return `$${n.toFixed(0)}`;
  };

  const fmtMonth = (mes) => {
    const [year, m] = mes.split('-');
    const d = new Date(parseInt(year), parseInt(m) - 1, 1);
    return d.toLocaleDateString('es-MX', { month: 'short' });
  };

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 500 }}>
        {/* Grid + Y labels */}
        {yTicks.map((v, i) => {
          const y = PAD_T + innerH - (v / max) * innerH;
          return (
            <g key={i}>
              <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y} stroke="#e5e0d8" strokeDasharray="2,3" />
              <text x={PAD_L - 6} y={y + 3} fontSize="10" textAnchor="end" fill="#9b9588">
                {fmtCompact(v)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, i) => {
          const cx = PAD_L + barGroupW * i + barGroupW / 2;
          const hCot = (d.cotizado / max) * innerH;
          const hIng = (d.ingresos / max) * innerH;
          return (
            <g key={d.mes}>
              {/* cotizado bar (background) */}
              <rect
                x={cx - barW - 1}
                y={PAD_T + innerH - hCot}
                width={barW}
                height={hCot}
                rx={3}
                fill="#A48A60"
                opacity={0.55}
              >
                <title>{`${d.mes} · Cotizado: ${fmtCompact(d.cotizado)}`}</title>
              </rect>
              {/* ingresos bar */}
              <rect
                x={cx + 1}
                y={PAD_T + innerH - hIng}
                width={barW}
                height={hIng}
                rx={3}
                fill="#637735"
              >
                <title>{`${d.mes} · Ingresos: ${fmtCompact(d.ingresos)}`}</title>
              </rect>
              <text x={cx} y={H - 10} fontSize="10" textAnchor="middle" fill="#9b9588">
                {fmtMonth(d.mes)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center gap-4 mt-3 px-2 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-olive-600"></span>
          <span className="text-warmgray-600">Ingresos (aprobadas)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm" style={{ background: '#A48A60', opacity: 0.55 }}></span>
          <span className="text-warmgray-600">Cotizado total</span>
        </span>
      </div>
    </div>
  );
}

// Donut chart con SVG inline
function DonutChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-warmgray-500 py-12 text-center">Sin datos.</p>;
  }
  const total = data.reduce((s, d) => s + d.monto, 0);
  if (total === 0) return <p className="text-sm text-warmgray-500 py-12 text-center">Sin datos.</p>;

  const R = 70;
  const r = 45;
  const cx = 100;
  const cy = 100;

  let acc = 0;
  const segments = data.map((d, i) => {
    const start = (acc / total) * Math.PI * 2 - Math.PI / 2;
    acc += d.monto;
    const end = (acc / total) * Math.PI * 2 - Math.PI / 2;

    const x1 = cx + R * Math.cos(start);
    const y1 = cy + R * Math.sin(start);
    const x2 = cx + R * Math.cos(end);
    const y2 = cy + R * Math.sin(end);
    const x3 = cx + r * Math.cos(end);
    const y3 = cy + r * Math.sin(end);
    const x4 = cx + r * Math.cos(start);
    const y4 = cy + r * Math.sin(start);

    const largeArc = end - start > Math.PI ? 1 : 0;
    const path = [
      `M ${x1} ${y1}`,
      `A ${R} ${R} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${r} ${r} 0 ${largeArc} 0 ${x4} ${y4}`,
      'Z',
    ].join(' ');

    return { ...d, path, color: COLORS[i % COLORS.length], pct: (d.monto / total) * 100 };
  });

  const fmtCompact = (n) => {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
    return `$${n.toFixed(0)}`;
  };

  return (
    <div>
      <svg viewBox="0 0 200 200" className="w-full max-w-[200px] mx-auto">
        {segments.map((s, i) => (
          <path key={i} d={s.path} fill={s.color}>
            <title>{`${s.estado}: ${fmtCompact(s.monto)} (${s.pct.toFixed(1)}%)`}</title>
          </path>
        ))}
        <text x={cx} y={cy - 4} fontSize="12" textAnchor="middle" fill="#9b9588" fontWeight="600">
          Total
        </text>
        <text x={cx} y={cy + 12} fontSize="14" textAnchor="middle" fill="#2C3E50" fontWeight="700" fontFamily="monospace">
          {fmtCompact(total)}
        </text>
      </svg>
      <div className="space-y-1.5 mt-4">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: s.color }}></span>
              <span className="text-warmgray-700 capitalize">{s.estado}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-warmgray-600">{fmtCompact(s.monto)}</span>
              <span className="text-[10px] font-bold text-warmgray-500 w-10 text-right">{s.pct.toFixed(0)}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Lista ranqueada (barras horizontales)
function RankList({ data, accent = 'olive' }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-warmgray-500 py-4 text-center">Sin datos.</p>;
  }
  const max = Math.max(...data.map(d => d.value), 1);
  const barColor = accent === 'navy' ? 'bg-navy-600' : 'bg-olive-600';

  return (
    <div className="space-y-2.5">
      {data.map((d, i) => (
        <div key={i}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-warmgray-800 truncate">{d.label}</span>
            <span className="font-mono font-semibold text-navy-700 ml-2 flex-shrink-0">
              {fmtMoney(d.value).replace('MX$', '$')}
            </span>
          </div>
          <div className="h-2 bg-warmgray-100 rounded-full overflow-hidden">
            <div
              className={`h-full ${barColor} transition-all`}
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
