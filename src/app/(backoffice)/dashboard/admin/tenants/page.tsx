// src/app/(backoffice)/dashboard/admin/tenants/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import DataTable from "@/components/DataTable";
import api from "@/lib/api";

type Tenant = {
  id: string;
  nom: string;
  type_structure: string;
  devise: string;
  actif: boolean;
  date_creation: string;
};

type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export default function TenantsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (loading) return;

    if (!user || user.role !== "SUPERADMIN") {
      router.replace("/403");
    }
  }, [user, loading, router]);

  const { data, isLoading, isError } =
    useQuery<PaginatedResponse<Tenant>>({
      queryKey: ["tenants", page, search],
      queryFn: async () => {
        const res = await api.get(
          `/tenants/?page=${page}&search=${search}`
        );
        return res.data;
      },
    });

  const toggleMutation = useMutation({
    mutationFn: async (tenant: Tenant) => {
      return api.patch(`/tenants/${tenant.id}/`, {
        actif: !tenant.actif,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tenants"],
      });
    },
  });

  if (loading || isLoading || !data) {
    return <div>Chargement…</div>;
  }

  const columns = [
    { key: "nom", label: "Organisation" },
    { key: "type_structure", label: "Type" },
    { key: "devise", label: "Devise" },
    {
      key: "actif",
      label: "Statut",
      render: (row: Tenant) => (
        <span
          className={
            row.actif
              ? "text-green-600 font-medium"
              : "text-red-600 font-medium"
          }
        >
          {row.actif ? "Actif" : "Inactif"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (row: Tenant) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/admin/tenants/${row.id}/edit`
              )
            }
            className="px-3 py-1 bg-blue-100 text-blue-600 rounded text-sm"
          >
            Modifier
          </button>

          <button
            onClick={() => toggleMutation.mutate(row)}
            className={`px-3 py-1 rounded text-sm ${
              row.actif
                ? "bg-red-100 text-red-600"
                : "bg-green-100 text-green-600"
            }`}
          >
            {row.actif
              ? "Désactiver"
              : "Réactiver"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          Organisations
        </h1>

        <button
          onClick={() =>
            router.push(
              "/dashboard/admin/tenants/nouveau"
            )
          }
          className="px-4 py-2 bg-primary text-white rounded"
        >
          Nouvelle organisation
        </button>
      </div>

      <DataTable
        columns={columns}
        data={data.results}
        loading={isLoading}
        error={isError}
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        page={page}
        pageSize={10}
        total={data.count}
        onPageChange={setPage}
      />
    </div>
  );
}
