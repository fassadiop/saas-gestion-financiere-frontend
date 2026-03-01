// src/app/(backoffice)/dashboard/admin-tenant/objectifs/page.tsx

"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import DataTable from "@/components/DataTable";

type Station = {
  id: number;
  nom: string;
};

type ObjectifRow = {
  id: number;
  produit: number;
  produit_code: string;
  volume_cible: number;
  ca_cible: number;
};

type Produit = {
  id: number;
  code: string;
};

export default function ObjectifsPage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [stationId, setStationId] = useState<number | null>(null);

  const [annee, setAnnee] = useState<number>(2026);
  const [mois, setMois] = useState<number>(1);

  const [data, setData] = useState<ObjectifRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [total, setTotal] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [newProduit, setNewProduit] = useState<number | null>(null);
  const [newVolume, setNewVolume] = useState<number>(0);
  const [newCa, setNewCa] = useState<number>(0);

  const [produits, setProduits] = useState<Produit[]>([]);

  // ===============================
  // INITIAL LOAD
  // ===============================

  useEffect(() => {
    fetchStations();
    fetchProduits();
  }, []);

  useEffect(() => {
    fetchStations();
  }, []);

  // ===============================
  // FETCH DATA
  // ===============================

  useEffect(() => {
    if (!stationId) return;
    fetchObjectifs();
  }, [stationId, annee, mois, page]);

  const fetchStations = async () => {
    const res = await api.get("/station/stations/");
    setStations(res.data.results ?? res.data);
  };

  const fetchObjectifs = async () => {
    try {
      setLoading(true);
      setError(false);

      const res = await api.get("/station/objectifs/", {
        params: {
          station: stationId,
          annee,
          mois,
          page,
          page_size: pageSize,
        },
      });

      setData(res.data.results);
      setTotal(res.data.count);
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchProduits = async () => {
    const res = await api.get("/station/produits-carburant/");
    setProduits(res.data.results ?? res.data);
  };

  // ===============================
  // ACTIONS CRUD
  // ===============================

  const handleEdit = async (row: ObjectifRow) => {
    const volume = prompt(
      "Nouveau volume cible",
      String(row.volume_cible)
    );

    const ca = prompt(
      "Nouveau CA cible",
      String(row.ca_cible)
    );

    if (volume && ca) {
      await api.put(`/station/objectifs/${row.id}/`, {
        station: stationId,
        produit: row.produit,
        annee,
        mois,
        volume_cible: Number(volume),
        ca_cible: Number(ca),
      });

      fetchObjectifs();
    }
  };

  const handleDelete = async (row: ObjectifRow) => {
    if (!confirm("Supprimer cet objectif ?")) return;

    await api.delete(`/station/objectifs/${row.id}/`);
    fetchObjectifs();
  };

  // ===============================
  // UI
  // ===============================

  return (
  <>
    <div className="space-y-6">

      <h1 className="text-2xl font-semibold">
        Objectifs mensuels
      </h1>

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">
          Objectifs
        </h2>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-red-600 transition"
          disabled={!stationId}
        >
          Nouveau
        </button>
      </div>

      {/* FILTRES */}
      <div className="flex gap-4 items-center">
        <input
          type="number"
          value={annee}
          onChange={(e) => setAnnee(Number(e.target.value))}
          className="input input-bordered"
          placeholder="Année"
        />

        <input
          type="number"
          min={1}
          max={12}
          value={mois}
          onChange={(e) => setMois(Number(e.target.value))}
          className="input input-bordered"
          placeholder="Mois"
        />

        <select
          className="select select-bordered"
          value={stationId ?? ""}
          onChange={(e) =>
            setStationId(
              e.target.value ? Number(e.target.value) : null
            )
          }
        >
          <option value="">Sélectionner une station</option>
          {stations.map((station) => (
            <option key={station.id} value={station.id}>
              {station.nom}
            </option>
          ))}
        </select>
      </div>

      {!stationId ? (
        <p className="text-gray-500">
          Sélectionnez une station.
        </p>
      ) : (
        <DataTable<ObjectifRow>
          title="Liste des objectifs"
          columns={[
            { key: "produit_code", label: "Produit" },
            { key: "volume_cible", label: "Volume cible" },
            { key: "ca_cible", label: "CA cible" },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(row)}
                    className="px-2 py-1 bg-blue-600 text-white rounded text-xs"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(row)}
                    className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                  >
                    Supprimer
                  </button>
                </div>
              ),
            },
          ]}
          data={data}
          loading={loading}
          error={error}
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
        />
      )}
    </div>

    {/* MODAL */}
    {showModal && stationId && (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
        <div className="bg-white p-6 rounded w-96 space-y-4">

          <h3 className="text-lg font-semibold">
            Nouvel objectif
          </h3>

          <select
            className="select select-bordered w-full"
            value={newProduit ?? ""}
            onChange={(e) =>
                setNewProduit(
                e.target.value ? Number(e.target.value) : null
                )
            }
            >
            <option value="">Sélectionner produit</option>

                {produits
                    .filter(
                        (p) => !data.some((o) => o.produit === p.id)
                    )
                    .map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.code}
                        </option>
                ))}
          </select>

          <input
            type="number"
            placeholder="Volume cible"
            className="input input-bordered w-full"
            value={newVolume}
            onChange={(e) =>
              setNewVolume(Number(e.target.value))
            }
          />

          <input
            type="number"
            placeholder="CA cible"
            className="input input-bordered w-full"
            value={newCa}
            onChange={(e) =>
              setNewCa(Number(e.target.value))
            }
          />

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setShowModal(false)}
              className="btn"
            >
              Annuler
            </button>

            <button
              onClick={async () => {
                if (!stationId || !newProduit) return;

                const exists = data.find(
                  (o) => o.produit === newProduit
                );

                if (exists) {
                  alert("Un objectif existe déjà pour ce produit.");
                  return;
                }

                await api.post("/station/objectifs/", {
                  station: stationId,
                  produit: newProduit,
                  annee,
                  mois,
                  volume_cible: newVolume,
                  ca_cible: newCa,
                });

                setShowModal(false);
                setNewProduit(null);
                setNewVolume(0);
                setNewCa(0);

                fetchObjectifs();
              }}
              className="btn btn-success"
            >
              Enregistrer
            </button>
          </div>

        </div>
      </div>
    )}
  </>
);
}