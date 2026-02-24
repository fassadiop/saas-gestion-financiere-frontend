// src/app/(backoffice)/dashboard/station/produits/page.tsx

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import DataTable from "@/components/DataTable";

type Produit = {
  id: number;
  nom: string;
  code: string;
  stock_global: number;
  seuil_critique_percent: number;
  actif: boolean;
};

type Paginated<T> = {
  count: number;
  results: T[];
};

export default function ProduitListPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "ADMIN_TENANT_STATION") {
      router.replace("/403");
    }
  }, [user, loading, router]);

  const { data, isLoading, isError, refetch } =
    useQuery<Paginated<Produit>>({
      queryKey: ["produits", page],
      queryFn: async () => {
        const res = await api.get(
          `/station/produits-carburant/?page=${page}`
        );
        return res.data;
      },
    });

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">
          Produits carburant
        </h1>

        <button
          onClick={() =>
            router.push(
              "/dashboard/station/produits/nouveau"
            )
          }
          className="px-4 py-2 bg-primary text-white rounded"
        >
          Nouveau produit
        </button>
      </div>

      <DataTable
        columns={[
          { key: "code", label: "Code" },
          { key: "nom", label: "Nom" },
          {
            key: "stock_global",
            label: "Stock global",
            render: (row: Produit) =>
              row.stock_global
                ? Number(row.stock_global).toLocaleString("fr-FR")
                : "0",
          },
          {
            key: "seuil_critique_percent",
            label: "Seuil critique (%)",
          },
          {
            key: "actif",
            label: "Actif",
            render: (row: Produit) =>
              row.actif ? "Oui" : "Non",
          },
          {
            key: "actions",
            label: "Actions",
            render: (row: Produit) => (
              <div className="flex gap-2">
                {/* Modifier */}
                <button
                  onClick={() =>
                    router.push(
                      `/dashboard/station/produits/${row.id}/edit`
                    )
                  }
                  className="px-2 py-1 text-xs bg-blue-500 text-white rounded"
                >
                  Modifier
                </button>

                {/* Désactiver */}
                {row.actif && (
                  <button
                    onClick={async () => {
                      if (
                        !confirm(
                          "Désactiver ce produit ?"
                        )
                      )
                        return;

                      try {
                        await api.post(
                          `/station/produits-carburant/${row.id}/desactiver/`
                        );
                        refetch();
                      } catch (e: any) {
                        alert(
                          e?.response?.data?.detail ||
                            "Erreur lors de la désactivation"
                        );
                      }
                    }}
                    className="px-2 py-1 text-xs bg-red-500 text-white rounded"
                  >
                    Désactiver
                  </button>
                )}
              </div>
            ),
          },
        ]}
        data={data?.results ?? []}
        loading={isLoading}
        error={isError}
        page={page}
        pageSize={10}
        total={data?.count ?? 0}
        onPageChange={setPage}
      />
    </div>
  );
}
