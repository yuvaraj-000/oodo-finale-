import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { defaultData } from '../data/seedData';
import { loadData, saveData } from '../lib/storage';
import { generateId } from '../lib/csv';
import { api, isApiAvailable } from '../lib/api';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [data, setData] = useState(() => loadData() || defaultData);
  const [useApi, setUseApi] = useState(false);
  const [loading, setLoading] = useState(true);
  const saveTimer = useRef(null);

  // Load from SQL backend on startup
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const available = await isApiAvailable();
      if (cancelled) return;
      setUseApi(available);
      if (available) {
        try {
          const token = JSON.parse(localStorage.getItem('nexus_erp_auth') || '{}').token;
          if (token) {
            const remote = await api.getSync();
            if (!cancelled) setData(remote);
          }
        } catch {
          // fall back to localStorage data
        }
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  // Persist changes
  useEffect(() => {
    if (loading) return;
    saveData(data);
    if (useApi) {
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        const token = JSON.parse(localStorage.getItem('nexus_erp_auth') || '{}').token;
        if (token) api.saveSync(data).catch(() => {});
      }, 800);
    }
  }, [data, useApi, loading]);

  const resetData = useCallback(() => {
    setData(structuredClone(defaultData));
  }, []);

  const addAuditLog = useCallback((entry) => {
    setData((prev) => ({
      ...prev,
      auditLogs: [
        { id: generateId('LOG'), timestamp: new Date().toISOString(), ...entry },
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const updateProducts = useCallback((fn) => setData((p) => ({ ...p, products: fn(p.products) })), []);
  const updateSalesOrders = useCallback((fn) => setData((p) => ({ ...p, salesOrders: fn(p.salesOrders) })), []);
  const updatePurchaseOrders = useCallback((fn) => setData((p) => ({ ...p, purchaseOrders: fn(p.purchaseOrders) })), []);
  const updateManufacturingOrders = useCallback((fn) => setData((p) => ({ ...p, manufacturingOrders: fn(p.manufacturingOrders) })), []);
  const updateBomRecipes = useCallback((fn) => setData((p) => ({ ...p, bomRecipes: fn(p.bomRecipes) })), []);
  const updateUsers = useCallback((fn) => setData((p) => ({ ...p, users: fn(p.users) })), []);
  const updateNotifications = useCallback((fn) => setData((p) => ({ ...p, notifications: fn(p.notifications) })), []);

  return (
    <DataContext.Provider value={{
      data,
      setData,
      resetData,
      addAuditLog,
      updateProducts,
      updateSalesOrders,
      updatePurchaseOrders,
      updateManufacturingOrders,
      updateBomRecipes,
      updateUsers,
      updateNotifications,
      loading,
      useApi,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
