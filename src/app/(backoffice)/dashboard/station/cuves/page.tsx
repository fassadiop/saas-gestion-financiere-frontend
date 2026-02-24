// src/app/(backoffice)/dashboard/station/cuves/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import DataTable from "@/components/DataTable";
import CuveStatusBadge from "./CuveStatusBadge";

type Cuve = {
  id: number;
  station: number;
  produit_code: string;
  capacite_max: number;
  stock_actuel: number;
  seuil_alerte: number;
  statut: string;
  en_alerte: boolean;
};

type Paginated<T> = {
  count: number;
  results: T[];
};

export default function CuveListPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [page, setPage] = useState(1);

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "ADMIN_TENANT_STATION") {
      router.replace("/403");
    }
  }, [user, loading, router]);

  const { data, isLoading, isError } = useQuery<Paginated<Cuve>>({
    queryKey: ["cuves-list", page],
    queryFn: async () => {
      const res = await api.get(`/station/cuves/?page=${page}`);
      return res.data;
    },
  });

  const cuves = data?.results ?? [];
  const total = data?.count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Cuves</h1>
        <button
          onClick={() => router.push("/dashboard/station/cuves/nouveau")}
          className="px-4 py-2 bg-primary text-white rounded"
        >
          Nouvelle cuve
        </button>
      </div>

      <DataTable
        title="Liste des cuves"
        columns={[
          { key: "produit_code", label: "Produit" },
          { key: "capacite_max", label: "Capacité (L)" },
          { key: "stock_actuel", label: "Stock actuel (L)" },
          { key: "seuil_alerte", label: "Seuil alerte (L)" },
          {
            key: "statut",
            label: "Statut",
            render: (row: Cuve) => (
              <CuveStatusBadge
                statut={row.statut}
                enAlerte={row.en_alerte}
              />
            ),
          },
          {
            key: "actions",
            label: "",
            render: (row: Cuve) => (
              <ActionButtons cuve={row} />
            ),
          },
        ]}
        data={cuves}
        loading={isLoading}
        error={isError}
        page={page}
        pageSize={10}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
}

function ActionButtons({ cuve }: { cuve: Cuve }) {
  const activate = async () => {
    try {
      await api.post(`/station/cuves/${cuve.id}/changer_statut/`, {
        statut: "ACTIVE",
      });
      window.location.reload();
    } catch (e: any) {
      alert(
        e?.response?.data?.detail ||
          "Impossible d’activer la cuve."
      );
    }
  };

  if (cuve.statut !== "STANDBY" || cuve.stock_actuel <= 0) {
    return null;
  }

  return (
    <button
      onClick={activate}
      className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm"
    >
      Activer
    </button>
  );
}
