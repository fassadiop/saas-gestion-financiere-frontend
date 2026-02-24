// src/app/(backoffice)/admin/admin-tenants/page.tsx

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

type AdminTenant = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  tenant?: {
    id: string;
    nom: string;
  };
  is_active: boolean;
};

type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export default function AdminTenantsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  /* 🔐 Guard */
  useEffect(() => {
    if (loading) return;

    if (!user || user.role !== "SUPERADMIN") {
      router.replace("/403");
    }
  }, [user, loading, router]);

  /* 📡 Fetch */
  const {
    data,
    isLoading,
    isError,
  } = useQuery<PaginatedResponse<AdminTenant>>({
    queryKey: ["admin-tenants", page, search],
    queryFn: async () => {
      const res = await api.get(
        `/superadmin/admin-tenant-station/?page=${page}&search=${search}`
      );
      return res.data;
    },
  });

  /* 🔄 Toggle Active */
  const toggleMutation = useMutation({
    mutationFn: async (row: AdminTenant) => {
      return api.patch(
        `/superadmin/admin-tenant-station/${row.id}/`,
        {
          is_active: !row.is_active,
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-tenants"],
      });
    },
  });

  if (loading || isLoading || !data) {
    return <div>Chargement…</div>;
  }

  const columns = [
    { key: "username", label: "Username" },
    { key: "email", label: "Email" },
    {
      key: "tenant",
      label: "Organisation",
      render: (row: AdminTenant) =>
        row.tenant?.nom ?? "-",
    },
    {
      key: "statut",
      label: "Statut",
      render: (row: AdminTenant) => (
        <span
          className={
            row.is_active
              ? "text-green-600 font-medium"
              : "text-red-600 font-medium"
          }
        >
          {row.is_active ? "Actif" : "Inactif"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (row: AdminTenant) => (
        <button
          onClick={() => toggleMutation.mutate(row)}
          className={`px-3 py-1 rounded text-sm ${
            row.is_active
              ? "bg-red-100 text-red-600"
              : "bg-green-100 text-green-600"
          }`}
        >
          {row.is_active
            ? "Désactiver"
            : "Réactiver"}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          Administrateurs de tenants
        </h1>

        <button
          onClick={() =>
            router.push("/dashboard/admin/admin-tenants/nouveau")
          }
          className="px-4 py-2 bg-primary text-white rounded"
        >
          Nouveau AdminTenant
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
