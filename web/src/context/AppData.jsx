import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api.js";

const AppDataContext = createContext({ stats: null, refresh: async () => {} });

export function AppDataProvider({ children }) {
  const [stats, setStats] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setStats(await api.get("/garden"));
    } catch {
      /* biarkan angka terakhir tetap tampil */
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <AppDataContext.Provider value={{ stats, refresh }}>{children}</AppDataContext.Provider>
  );
}

export function useAppData() {
  return useContext(AppDataContext);
}
