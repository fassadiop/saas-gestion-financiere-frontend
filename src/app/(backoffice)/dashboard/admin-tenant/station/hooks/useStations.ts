// src/app/(backoffice)/dashboard/admin-tenant/station/hooks/useStations.ts

"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export type StationLite = {
  id: number;
  nom: string;
  adresse?: string;
  active: boolean;
};

export function useStations() {
  return useQuery<StationLite[]>({
    queryKey: ["admin-tenant-stations-lite"],
    queryFn: async () => {
      const res = await api.get(
        "/station/dashboard/admin-tenant/stations/"
      );

      // 🔎 extraction minimale pour selector
      return (res.data?.results || res.data || []).map((s: any) => ({
        id: s.id,
        nom: s.nom,
        adresse: s.adresse,
        active: s.active,
      }));
    },
    staleTime: 60_000,
  });
}
