// src/hooks/useStationCuves.ts

"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type Cuve = {
  id: number;
  produit: "ESSENCE" | "GASOIL";
  stock_actuel: number;
  capacite_max: number;
  seuil_alerte: number;
  actif: boolean;
};

export function useStationCuves(stationId: string) {
  return useQuery<Cuve[]>({
    queryKey: ["station-cuves", stationId],
    enabled: Boolean(stationId),
    queryFn: async () => {
      const res = await api.get("/station/cuves/", {
        params: { station_id: stationId },
      });
      return res.data;
    },
  });
}
