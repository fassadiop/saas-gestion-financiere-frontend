"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import DataTable from "@/components/DataTable";
import Link from "next/link";

type Gerant = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  is_active: boolean;
  station: {
    id: number;
    nom: string;
  } | null;
};

export default function GerantsPage() {
  const [data, setData] = useState<Gerant[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  const fetchGerants = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await api.get("/admin-tenant/gerants/");

      const gerants = Array.isArray(res.data)
        ? res.data
        : [];

      setData(gerants);
      setTotal(gerants.length);
    } catch (err) {
      setData([]);
      setTotal(0);
      setError("Impossible de charger la liste des chefs de station.");
    } finally {
      setLoading(false);
    }
  };

  fetchGerants();
}, []);

  return (
    <div className="space-y-6">
      {/* EN-TÊTE */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">
            Gestion des chefs de station
          </h1>
          <p className="text-gray-500">
            Administration des gérants par station
          </p>
        </div>

        <Link
          href="/dashboard/admin-tenant/gerants/nouveau"
          className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-red-600 transition"
        >
          Ajouter un chef de station
        </Link>
      </div>

      {/* ERREUR */}
      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      {/* TABLE */}
      <DataTable
        title="Chefs de station"
        columns={[
          {
            key: "nom",
            label: "Nom",
            render: (g: Gerant) =>
              `${g.last_name} ${g.first_name}`,
          },
          {
            key: "email",
            label: "Email",
          },
          {
            key: "station",
            label: "Station",
            render: (g: Gerant) =>
              g.station ? g.station.nom : "—",
          },
          {
            key: "statut",
            label: "Statut",
            render: (g: Gerant) => (
              <span
                className={
                  g.is_active
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {g.is_active ? "Actif" : "Inactif"}
              </span>
            ),
          },
          {
            key: "actions",
            label: "Actions",
            render: (g: Gerant) => (
              <Link
                href={`/dashboard/admin-tenant/gerants/${g.id}`}
                className="text-primary hover:underline"
              >
                Modifier
              </Link>
            ),
          },
        ]}
        data={data}
        loading={loading}
        error={!!error}
        page={page}
        pageSize={10}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
}
