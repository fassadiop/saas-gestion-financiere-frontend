// src/hooks/useLastStationOperations.ts
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { StationActivity } from "@/types/station";

export const useLastStationOperations = () => {
  return useQuery<StationActivity[]>({
    queryKey: ["station-last-operations"],
    queryFn: async () => {
      const res = await api.get("/station/operations/dernieres/");
      return res.data;
    },
  });
};
