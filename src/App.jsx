import { Routes, Route, Navigate } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { CotizacionProvider } from './context/CotizacionContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Productos from './pages/Productos';
import Clientes from './pages/Clientes';
import CotizacionesList from './pages/CotizacionesList';
import NuevaCotizacion from './pages/NuevaCotizacion';
import VistaPDF from './pages/VistaPDF';
import Proveedores from './pages/Proveedores';
import Pedidos from './pages/Pedidos';
import Finanzas from './pages/Finanzas';

export default function App() {
  return (
    <DataProvider>
      <CotizacionProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cotizaciones" element={<CotizacionesList />} />
          <Route path="/cotizaciones/nueva" element={<NuevaCotizacion />} />
          <Route path="/cotizaciones/:id/editar" element={<NuevaCotizacion />} />
          <Route path="/cotizaciones/:id/pdf" element={<VistaPDF />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/proveedores" element={<Proveedores />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/finanzas" element={<Finanzas />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      </CotizacionProvider>
    </DataProvider>
  );
}
