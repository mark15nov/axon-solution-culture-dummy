import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Home, FileText, Package, Users, Plus, Sparkles, Truck, ClipboardList, TrendingUp } from 'lucide-react';
import Logo from './Logo';

const navItems = [
  { to: '/', icon: Home, label: 'Inicio' },
  { to: '/cotizaciones', icon: FileText, label: 'Cotizaciones' },
  { to: '/pedidos', icon: ClipboardList, label: 'Pedidos activos' },
  { to: '/productos', icon: Package, label: 'Productos' },
  { to: '/clientes', icon: Users, label: 'Clientes' },
  { to: '/proveedores', icon: Truck, label: 'Proveedores' },
  { to: '/finanzas', icon: TrendingUp, label: 'Finanzas' },
];

export default function Layout() {
  const location = useLocation();
  const isPDFView = location.pathname.includes('/pdf');

  if (isPDFView) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-warmgray-200/70 flex flex-col fixed h-screen no-print">
        <div className="px-6 py-6 border-b border-warmgray-200/50">
          <Logo size={36} />
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-olive-50 text-olive-700 shadow-soft'
                    : 'text-warmgray-600 hover:bg-warmgray-50 hover:text-warmgray-900'
                }`
              }
            >
              <Icon size={18} strokeWidth={2} />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="pt-4 mt-4 border-t border-warmgray-200/50">
            <NavLink
              to="/cotizaciones/nueva"
              className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 bg-navy-700 hover:bg-navy-800 text-white rounded-lg text-sm font-medium transition-all shadow-soft hover:shadow-medium active:scale-[0.98]"
            >
              <Plus size={18} strokeWidth={2.5} />
              <span>Nueva cotización</span>
            </NavLink>
          </div>
        </nav>

        <div className="px-4 py-4 border-t border-warmgray-200/50">
          <div className="px-3 py-3 rounded-lg bg-gradient-to-br from-olive-50 to-olive-100/50 border border-olive-200/50">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={14} className="text-olive-600" />
              <span className="text-xs font-bold text-olive-700 uppercase tracking-wider">AXON</span>
            </div>
            <p className="text-xs text-warmgray-600 leading-relaxed">
              Potenciado por inteligencia que conecta tu negocio.
            </p>
          </div>
          <div className="flex items-center gap-2.5 mt-3 px-2">
            <div className="w-8 h-8 rounded-full bg-olive-600 flex items-center justify-center text-white text-xs font-bold">
              S
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-warmgray-900 truncate">Shelly</p>
              <p className="text-[10px] text-warmgray-500 uppercase tracking-wider">Founder</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
