import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  PROVEEDORES_SEED,
  MACETAS_SEED,
  PLANTAS_SEED,
  SUSTRATOS_SEED,
  ACABADOS_SEED,
  CLIENTES_SEED,
  COTIZACIONES_HISTORIAL_SEED,
} from '../data/catalog';

const DataContext = createContext();

const KEYS = {
  proveedores: 'sc_data_proveedores',
  macetas: 'sc_data_macetas',
  plantas: 'sc_data_plantas',
  sustratos: 'sc_data_sustratos',
  acabados: 'sc_data_acabados',
  clientes: 'sc_data_clientes',
  cotizacionesHistorial: 'sc_data_cot_historial_v2',
};

const loadOrSeed = (key, seed) => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore corrupted localStorage
  }
  return seed;
};

const nextId = (prefix, list) => {
  const max = list.reduce((m, item) => {
    const num = parseInt(String(item.id || '').replace(prefix, ''), 10);
    return isNaN(num) ? m : Math.max(m, num);
  }, 0);
  return `${prefix}${max + 1}`;
};

const nextSku = (list) => {
  const max = list.reduce((m, x) => Math.max(m, x.sku || 0), 0);
  return max + 1;
};

export function DataProvider({ children }) {
  const [proveedores, setProveedores] = useState(() => loadOrSeed(KEYS.proveedores, PROVEEDORES_SEED));
  const [macetas, setMacetas] = useState(() => loadOrSeed(KEYS.macetas, MACETAS_SEED));
  const [plantas, setPlantas] = useState(() => loadOrSeed(KEYS.plantas, PLANTAS_SEED));
  const [sustratos, setSustratos] = useState(() => loadOrSeed(KEYS.sustratos, SUSTRATOS_SEED));
  const [acabados, setAcabados] = useState(() => loadOrSeed(KEYS.acabados, ACABADOS_SEED));
  const [clientes, setClientes] = useState(() => loadOrSeed(KEYS.clientes, CLIENTES_SEED));
  const [cotizacionesHistorial, setCotizacionesHistorial] = useState(() =>
    loadOrSeed(KEYS.cotizacionesHistorial, COTIZACIONES_HISTORIAL_SEED)
  );

  useEffect(() => { localStorage.setItem(KEYS.proveedores, JSON.stringify(proveedores)); }, [proveedores]);
  useEffect(() => { localStorage.setItem(KEYS.macetas, JSON.stringify(macetas)); }, [macetas]);
  useEffect(() => { localStorage.setItem(KEYS.plantas, JSON.stringify(plantas)); }, [plantas]);
  useEffect(() => { localStorage.setItem(KEYS.sustratos, JSON.stringify(sustratos)); }, [sustratos]);
  useEffect(() => { localStorage.setItem(KEYS.acabados, JSON.stringify(acabados)); }, [acabados]);
  useEffect(() => { localStorage.setItem(KEYS.clientes, JSON.stringify(clientes)); }, [clientes]);
  useEffect(() => { localStorage.setItem(KEYS.cotizacionesHistorial, JSON.stringify(cotizacionesHistorial)); }, [cotizacionesHistorial]);

  // ===== PROVEEDORES =====
  const addProveedor = useCallback((p) => {
    setProveedores(prev => [...prev, { ...p, id: p.id || nextId('p', prev) }]);
  }, []);
  const updateProveedor = useCallback((id, partial) => {
    setProveedores(prev => prev.map(p => p.id === id ? { ...p, ...partial } : p));
  }, []);
  const removeProveedor = useCallback((id) => {
    setProveedores(prev => prev.filter(p => p.id !== id));
  }, []);

  // ===== MACETAS =====
  const addMaceta = useCallback((m) => {
    setMacetas(prev => [{ ...m, id: m.id || nextId('m', prev), sku: m.sku || nextSku(prev) }, ...prev]);
  }, []);
  const updateMaceta = useCallback((id, partial) => {
    setMacetas(prev => prev.map(m => m.id === id ? { ...m, ...partial } : m));
  }, []);
  const removeMaceta = useCallback((id) => {
    setMacetas(prev => prev.filter(m => m.id !== id));
  }, []);

  // ===== PLANTAS =====
  const addPlanta = useCallback((p) => {
    setPlantas(prev => [{ ...p, id: p.id || nextId('pl', prev) }, ...prev]);
  }, []);
  const updatePlanta = useCallback((id, partial) => {
    setPlantas(prev => prev.map(p => p.id === id ? { ...p, ...partial } : p));
  }, []);
  const removePlanta = useCallback((id) => {
    setPlantas(prev => prev.filter(p => p.id !== id));
  }, []);

  // ===== SUSTRATOS =====
  const addSustrato = useCallback((s) => {
    setSustratos(prev => [{ ...s, id: s.id || nextId('s', prev), sku: s.sku || nextSku(prev) }, ...prev]);
  }, []);
  const updateSustrato = useCallback((id, partial) => {
    setSustratos(prev => prev.map(s => s.id === id ? { ...s, ...partial } : s));
  }, []);
  const removeSustrato = useCallback((id) => {
    setSustratos(prev => prev.filter(s => s.id !== id));
  }, []);

  // ===== ACABADOS =====
  const addAcabado = useCallback((a) => {
    setAcabados(prev => [{ ...a, id: a.id || nextId('a', prev), sku: a.sku || nextSku(prev) }, ...prev]);
  }, []);
  const updateAcabado = useCallback((id, partial) => {
    setAcabados(prev => prev.map(a => a.id === id ? { ...a, ...partial } : a));
  }, []);
  const removeAcabado = useCallback((id) => {
    setAcabados(prev => prev.filter(a => a.id !== id));
  }, []);

  // ===== CLIENTES =====
  const addCliente = useCallback((c) => {
    const today = new Date().toISOString().slice(0, 10);
    setClientes(prev => [{ ...c, id: c.id || nextId('c', prev), creacion: c.creacion || today }, ...prev]);
  }, []);
  const updateCliente = useCallback((id, partial) => {
    setClientes(prev => prev.map(c => c.id === id ? { ...c, ...partial } : c));
  }, []);
  const removeCliente = useCallback((id) => {
    setClientes(prev => prev.filter(c => c.id !== id));
  }, []);

  // ===== COTIZACIONES HISTORIAL =====
  const addCotizacionHistorial = useCallback((c) => {
    setCotizacionesHistorial(prev => [c, ...prev]);
  }, []);
  const updateCotizacionEstado = useCallback((id, estado) => {
    setCotizacionesHistorial(prev => prev.map(c => c.id === id ? { ...c, estado } : c));
  }, []);

  // ===== Helpers =====
  const getProveedor = useCallback((id) => proveedores.find(p => p.id === id), [proveedores]);
  const getCliente = useCallback((id) => clientes.find(c => c.id === id), [clientes]);
  const getMaceta = useCallback((id) => macetas.find(m => m.id === id), [macetas]);
  const getPlanta = useCallback((id) => plantas.find(p => p.id === id), [plantas]);
  const getSustrato = useCallback((id) => sustratos.find(s => s.id === id), [sustratos]);
  const getAcabado = useCallback((id) => acabados.find(a => a.id === id), [acabados]);

  return (
    <DataContext.Provider
      value={{
        // listas reactivas
        proveedores,
        macetas,
        plantas,
        sustratos,
        acabados,
        clientes,
        cotizacionesHistorial,
        // CRUD proveedores
        addProveedor,
        updateProveedor,
        removeProveedor,
        // CRUD macetas
        addMaceta,
        updateMaceta,
        removeMaceta,
        // CRUD plantas
        addPlanta,
        updatePlanta,
        removePlanta,
        // CRUD sustratos
        addSustrato,
        updateSustrato,
        removeSustrato,
        // CRUD acabados
        addAcabado,
        updateAcabado,
        removeAcabado,
        // CRUD clientes
        addCliente,
        updateCliente,
        removeCliente,
        // historial
        addCotizacionHistorial,
        updateCotizacionEstado,
        // helpers
        getProveedor,
        getCliente,
        getMaceta,
        getPlanta,
        getSustrato,
        getAcabado,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
};
