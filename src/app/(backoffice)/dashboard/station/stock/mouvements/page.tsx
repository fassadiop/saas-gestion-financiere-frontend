// src/app/(backoffice)/dashboard/station/stock/mouvements/page.tsx

"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import { useAuth } from "@/context/AuthProvider";

/* =======================
   TYPES
   ======================= */

type MouvementStock = {
  id: number;
  produit_code: "ESSENCE" | "GASOIL";
  type_mouvement: "ENTREE" | "SORTIE";
  quantite: number;
  source_type: string;
  source_id: number;
  date_mouvement: string;
};

type StationDTO = {
  id: number;
  nom: string;
};

/* =======================
   PAGE
   ======================= */

export default function MouvementsStockPage() {
  useRequireAuth();
  const { user } = useAuth();

  /* =======================
     STATE
     ======================= */

  const [stations, setStations] = useState<StationDTO[]>([]);
  const [selectedStationId, setSelectedStationId] = useState<number | null>(null);

  const [mouvements, setMouvements] = useState<MouvementStock[]>([]);
  const [loading, setLoading] = useState(false);

  const [produit, setProduit] = useState("");
  const [type, setType] = useState("");

  /* =======================
     INITIALISATION STATION
     ======================= */

    useEffect(() => {
        if (!user) return;

        if (user.role === "ADMIN_TENANT_STATION") {
            const fetchStations = async () => {
            try {
                const res = await api.get("/station/stations/");
                const data = Array.isArray(res.data)
                ? res.data
                : res.data.results ?? [];

                setStations(data);

                if (data.length === 1) {
                setSelectedStationId(data[0].id);
                }
            } catch (e) {
                console.error("Erreur chargement stations", e);
                setStations([]);
            }
            };

            fetchStations();
            return;
        }

        // ✅ GERANT / SUPERVISEUR : station imposée
        if (
            (user.role === "GERANT" || user.role === "SUPERVISEUR") &&
            user.station
        ) {
            setSelectedStationId(user.station.id);
        }
        }, [user]);

  /* =======================
     LOAD MOUVEMENTS
     ======================= */

  useEffect(() => {
    if (selectedStationId === null) {
      setMouvements([]);
      return;
    }

    const fetchMouvements = async () => {
        setLoading(true);
        try {
            const params: any = {
              page: 1,
              page_size: 10,
              ...(produit && { produit }),
              ...(type && { type_mouvement: type }),
            };

            // ✅ Seul l’ADMIN envoie station_id
            if (user?.role === "ADMIN_TENANT_STATION") {
            params.station_id = selectedStationId;
            }

            const res = await api.get("station/mouvements-stock/", { params });

            const data = res.data.results ?? [];
            setMouvements(data);
        } catch (e) {
            console.error("Erreur chargement mouvements", e);
            setMouvements([]);
        } finally {
            setLoading(false);
        }
        };

    fetchMouvements();
  }, [selectedStationId, produit, type]);

  /* =======================
     RENDER
     ======================= */

  return (
    <div className="space-y-6 max-w-5xl">
      <h1 className="text-xl font-semibold">
        Historique des mouvements de stock
      </h1>

      {/* =====================
          Sélecteur station (ADMIN)
          ===================== */}
      {user?.role === "ADMIN_TENANT_STATION" && (
        <div className="max-w-sm">
          <label className="block text-sm font-medium mb-1">
            Station
          </label>
          <select
            className="select select-bordered w-full"
            value={selectedStationId ?? ""}
            onChange={(e) =>
              setSelectedStationId(
                e.target.value ? Number(e.target.value) : null
              )
            }
          >
            <option value="">
              -- Sélectionner une station --
            </option>
            {stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* =====================
          Station imposée (GERANT / SUPERVISEUR)
          ===================== */}
      {(user?.role === "GERANT" || user?.role === "SUPERVISEUR") && (
        <div className="text-sm text-gray-600">
            Station : <strong>{user.station?.nom}</strong>
        </div>
      )}

      {/* =====================
          Filtres
          ===================== */}
      <div className="flex gap-4">
        <select
          className="input input-bordered"
          value={produit}
          onChange={(e) => setProduit(e.target.value)}
        >
          <option value="">Tous les produits</option>
          <option value="ESSENCE">Essence</option>
          <option value="GASOIL">Gasoil</option>
        </select>

        <select
          className="input input-bordered"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">Tous les mouvements</option>
          <option value="ENTREE">Entrée</option>
          <option value="SORTIE">Sortie</option>
        </select>
      </div>

      {/* =====================
          Table
          ===================== */}
      <div className="overflow-x-auto border rounded">
        <table className="table w-full">
          <thead>
            <tr>
              <th>Date</th>
              <th>Produit</th>
              <th>Type</th>
              <th>Quantité (L)</th>
              <th>Origine</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5}>Chargement…</td>
              </tr>
            )}

            {!loading && mouvements.length === 0 && (
              <tr>
                <td colSpan={5}>Aucun mouvement trouvé.</td>
              </tr>
            )}

            {mouvements.map((m) => (
              <tr key={m.id}>
                <td>{new Date(m.date_mouvement).toLocaleString()}</td>
                <td>{m.produit_code}</td>
                <td>{m.type_mouvement}</td>
                <td>
                  {m.type_mouvement === "SORTIE" ? "-" : "+"}
                  {Number(m.quantite).toLocaleString("fr-FR")}
                </td>
                <td>
                  {m.source_type} #{m.source_id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
