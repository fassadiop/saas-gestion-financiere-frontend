// src/app/(backoffice)/dashboard/station/parametrage/pompes/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";

type StationDTO = {
  id: number;
  nom: string;
  code_station: string;
};

type PompeDTO = {
  id: number;
  reference: string;
  actif: boolean;
};

export default function PompesPage() {
  useRequireAuth();
  const router = useRouter();

  /* =======================
     STATE
     ======================= */

  const [stations, setStations] = useState<StationDTO[]>([]);
  const [selectedStationId, setSelectedStationId] = useState<number | null>(null);

  const [pompes, setPompes] = useState<PompeDTO[]>([]);
  const [loadingPompes, setLoadingPompes] = useState(false);

  /* =======================
     LOAD STATIONS (1x)
     ======================= */

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const res = await api.get("/station/stations/");
        const data = Array.isArray(res.data)
          ? res.data
          : res.data.results ?? [];
        setStations(data);
      } catch (e) {
        console.error("Erreur chargement stations", e);
        setStations([]);
      }
    };

    fetchStations();
  }, []);

  /* =======================
     LOAD POMPES (station_id)
     ======================= */

  useEffect(() => {
    if (!selectedStationId) {
      setPompes([]);
      return;
    }

    const fetchPompes = async () => {
      setLoadingPompes(true);
      try {
        const res = await api.get("/station/pompes/", {
          params: { station_id: selectedStationId },
        });

        const data = Array.isArray(res.data)
        ? res.data
        : res.data.results ?? [];

        setPompes(data);

      } catch (e) {
        console.error("Erreur chargement pompes", e);
        setPompes([]);
      } finally {
        setLoadingPompes(false);
      }
    };

    fetchPompes();
  }, [selectedStationId]);

  /* =======================
     ACTIONS
     ======================= */

  const toggleActif = async (pompe: PompeDTO) => {
    try {
      await api.patch(`/station/pompes/${pompe.id}/`, {
        actif: !pompe.actif,
      });

      setPompes((prev) =>
        prev.map((p) =>
          p.id === pompe.id ? { ...p, actif: !p.actif } : p
        )
      );
    } catch (e) {
      console.error("Erreur changement statut pompe", e);
      alert("Impossible de modifier le statut de la pompe");
    }
  };

  /* =======================
     RENDER
     ======================= */

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">
          Gestion des pompes
        </h1>

        <button
          disabled={!selectedStationId}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          onClick={() =>
            router.push(
              "/dashboard/station/parametrage/pompes/nouveau"
            )
          }
        >
          + Nouvelle pompe
        </button>
      </div>

      <div className="max-w-sm">
        <label className="block text-sm font-medium mb-1">
            Station
        </label>
        <select
            value={selectedStationId ?? ""}
            onChange={(e) =>
            setSelectedStationId(
                e.target.value ? Number(e.target.value) : null
            )
            }
            className="select select-bordered w-full"
        >
            <option value="">
            -- Sélectionner une station --
            </option>
            {stations.map((s) => (
            <option key={s.id} value={s.id}>
                {s.code_station} – {s.nom}
            </option>
            ))}
        </select>
      </div>

      {/* Aucun station */}
      {!selectedStationId && (
        <div className="text-sm text-gray-500">
          Veuillez sélectionner une station pour afficher les pompes.
        </div>
      )}

      {/* Chargement */}
      {selectedStationId && loadingPompes && (
        <div className="text-sm text-gray-500">
          Chargement des pompes…
        </div>
      )}

      {/* Liste vide */}
      {selectedStationId &&
        !loadingPompes &&
        pompes.length === 0 && (
          <div className="text-sm text-gray-500">
            Aucune pompe configurée pour cette station.
          </div>
        )}

      {/* Tableau */}
      {pompes.length > 0 && (
        <table className="w-full border text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2 text-left">
                Référence
              </th>
              <th className="border px-3 py-2 text-center">
                Statut
              </th>
              <th className="border px-3 py-2 text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {pompes.map((pompe) => (
              <tr key={pompe.id}>
                <td className="border px-3 py-2">
                  {pompe.reference}
                </td>
                <td className="border px-3 py-2 text-center">
                  <span
                    className={
                      pompe.actif
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {pompe.actif ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="border px-3 py-2 text-center space-x-3">
                  <button
                    className="text-blue-600 underline"
                    onClick={() =>
                      router.push(
                        `/dashboard/station/parametrage/pompes/${pompe.id}/edit`
                      )
                    }
                  >
                    Modifier
                  </button>

                  <button
                    className="text-gray-600 underline"
                    onClick={() => toggleActif(pompe)}
                  >
                    {pompe.actif
                      ? "Désactiver"
                      : "Activer"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
