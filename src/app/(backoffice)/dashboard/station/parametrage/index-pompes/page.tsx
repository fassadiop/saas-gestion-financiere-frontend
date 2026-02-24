// src/app/(backoffice)/dashboard/station/parametrage/index-pompes/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";

/* =========================
   TYPES
========================= */

type StationDTO = {
  id: number;
  nom: string;
  code_station: string;
};

type IndexPompeDTO = {
  id: number;
  produit: number;
  produit_code: string;
  face: "A" | "B";
  index_initial: number;
  index_courant: number;
  actif: boolean;
};

type PompeDTO = {
  id: number;
  reference: string;
  index_pompes: IndexPompeDTO[];
};

/* =========================
   PAGE
========================= */

export default function IndexPompesPage() {
  useRequireAuth();
  const router = useRouter();

  const [stations, setStations] = useState<StationDTO[]>([]);
  const [selectedStation, setSelectedStation] = useState<number | null>(null);

  const [pompes, setPompes] = useState<PompeDTO[]>([]);
  const [loadingPompes, setLoadingPompes] = useState(false);

  /* =========================
     LOAD STATIONS
  ========================= */

  useEffect(() => {
    const fetchStations = async () => {
      try {
        const res = await api.get("/station/stations/");
        setStations(res.data.results ?? res.data);
      } catch (e) {
        console.error("Erreur chargement stations", e);
      }
    };

    fetchStations();
  }, []);

  /* =========================
     LOAD POMPES (PAR STATION)
  ========================= */

  useEffect(() => {
    if (!selectedStation) {
      setPompes([]);
      return;
    }

    const fetchPompes = async () => {
      setLoadingPompes(true);
      try {
        const res = await api.get("/station/pompes/", {
          params: { station_id: selectedStation },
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
  }, [selectedStation]);

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="text-xl font-semibold">
        Index des pompes
      </h1>

      {/* SELECT STATION */}
      <div className="max-w-md">
        <label className="block text-sm font-medium mb-1">
          Station
        </label>
        <select
          className="select select-bordered w-full"
          value={selectedStation ?? ""}
          onChange={(e) =>
            setSelectedStation(
              e.target.value ? Number(e.target.value) : null
            )
          }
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

      {/* AUCUNE STATION */}
      {!selectedStation && (
        <div className="text-sm text-gray-500">
          Veuillez sélectionner une station pour afficher ses pompes.
        </div>
      )}

      {/* LOADING */}
      {selectedStation && loadingPompes && (
        <div>Chargement des pompes…</div>
      )}

      {/* AUCUNE POMPE */}
      {selectedStation && !loadingPompes && pompes.length === 0 && (
        <div className="text-sm text-gray-500">
          Aucune pompe configurée pour cette station.
        </div>
      )}

      {/* LISTE DES POMPES */}
      {selectedStation && !loadingPompes && pompes.length > 0 && (
        <div className="space-y-6">
          {pompes.map((pompe) => (
            <div
              key={pompe.id}
              className="border rounded p-4 space-y-3"
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">
                    Pompe {pompe.reference}
                  </div>
                </div>

                <button
                  className="text-sm underline"
                  onClick={() =>
                    router.push(
                      `/dashboard/station/parametrage/index-pompes/nouveau?pompe=${pompe.id}`
                    )
                  }
                >
                  + Ajouter un index
                </button>
              </div>

              {pompe.index_pompes.length === 0 ? (
                <div className="text-sm text-gray-500">
                  Aucun index configuré pour cette pompe.
                </div>
              ) : (
                <table className="w-full text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border px-2 py-1">Code produit</th>
                      <th className="border px-2 py-1">Face</th>
                      <th className="border px-2 py-1">Index initial</th>
                      <th className="border px-2 py-1">Index courant</th>
                      <th className="border px-2 py-1">Statut</th>
                      <th className="border px-2 py-1">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pompe.index_pompes.map((idx) => (
                      <tr key={idx.id}>
                        <td className="border px-2 py-1 text-center">
                          {idx.produit_code}
                        </td>
                        <td className="border px-2 py-1 text-center">
                          {idx.face}
                        </td>
                        <td className="border px-2 py-1 text-right">
                          {idx.index_initial}
                        </td>
                        <td className="border px-2 py-1 text-right">
                          {idx.index_courant}
                        </td>
                        <td className="border px-2 py-1 text-center">
                          <span
                            className={
                              idx.actif
                                ? "text-green-600"
                                : "text-red-600"
                            }
                          >
                            {idx.actif ? "Actif" : "Inactif"}
                          </span>
                        </td>
                        <td className="border px-2 py-1 text-center">
                          <button
                            className="underline text-blue-600"
                            onClick={() =>
                              router.push(
                                `/dashboard/station/parametrage/index-pompes/${idx.id}/edit`
                              )
                            }
                          >
                            Modifier
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
