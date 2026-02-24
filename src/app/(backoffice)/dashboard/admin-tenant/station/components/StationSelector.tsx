// app/(backoffice)/dashboard/admin-tenant/station/components/StationSelector.tsx

"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useStations } from "../hooks/useStations";

export default function StationSelector() {
  const router = useRouter();
  const params = useParams<{ stationId?: string }>();
  const selectedStationId = params?.stationId;

  const { data: stations = [], isLoading } = useStations();

  // 🔁 redirection automatique vers la 1ère station
  useEffect(() => {
    if (!isLoading && stations.length > 0 && !selectedStationId) {
      router.replace(`/admin-tenant/station/${stations[0].id}`);
    }
  }, [isLoading, stations, selectedStationId, router]);

  if (isLoading || stations.length === 0) {
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.replace(`/admin-tenant/station/${e.target.value}`);
  };

  return (
    <select
      value={selectedStationId ?? ""}
      onChange={handleChange}
      className="border rounded px-3 py-1 text-sm"
    >
      {stations.map((station) => (
        <option key={station.id} value={station.id}>
          {station.nom}
        </option>
      ))}
    </select>
  );
}
