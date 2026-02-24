"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import DataTable from "@/components/DataTable";
import useRequireAuth from "@/hooks/useRequireAuth";
import { useAuth } from "@/context/AuthProvider";

/* =========================
   TYPES
   ========================= */

type OperationEntretien = {
  id: number;
  service: {
    libelle: string;
    type_service: string;
  };
  reference: string | null;
  status: "BROUILLON" | "SOUMIS" | "VALIDÉ" | "TRANSFÉRÉ";
  created_at: string;
};

/* =========================
   PAGE
   ========================= */

export default function EntretienPage() {
  useRequireAuth();
  const { user } = useAuth();

  const [page, setPage] = useState(1);
  const pageSize = 10;

  /* =========================
     DATA FETCH
     ========================= */

  const { data, isLoading, isError } = useQuery({
    queryKey: ["entretien-operations", page],
    queryFn: async () => {
      const res = await api.get("/entretien/operations/", {
        params: {
          page,
          page_size: pageSize,
        },
      });
      return res.data;
    },
  });

  /* =========================
     GUARD CRÉATION
     ========================= */

  const canCreate =
    user &&
    ["PERSONNEL_ENTRETIEN", "SUPERVISEUR"].includes(user.role);

  /* =========================
     COLUMNS
     ========================= */

  const columns = [
    {
      key: "created_at",
      label: "Date",
      render: (o: OperationEntretien) =>
        new Date(o.created_at).toLocaleString(),
    },
    {
      key: "service",
      label: "Service",
      render: (o: OperationEntretien) => o.service?.libelle ?? "—",
    },
    {
      key: "reference",
      label: "Référence",
      render: (o: OperationEntretien) => o.reference ?? "—",
    },
    {
      key: "status",
      label: "Statut",
      render: (o: OperationEntretien) => {
        const colors: Record<string, string> = {
          BROUILLON: "bg-gray-200 text-gray-700",
          SOUMIS: "bg-orange-100 text-orange-700",
          VALIDÉ: "bg-blue-100 text-blue-700",
          TRANSFÉRÉ: "bg-green-100 text-green-700",
        };

        return (
          <span
            className={`px-2 py-1 text-xs rounded font-medium ${
              colors[o.status] ?? ""
            }`}
          >
            {o.status}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "",
      render: (o: OperationEntretien) => (
        <Link
          href={`/dashboard/station/entretien/${o.id}`}
          className="text-blue-600 text-sm underline"
        >
          Voir
        </Link>
      ),
    },
  ];

  /* =========================
     RENDER
     ========================= */

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">
          Entretien / Lavage
        </h1>

        {canCreate && (
          <Link
            href="/dashboard/station/entretien/nouveau"
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Nouvelle opération
          </Link>
        )}
      </div>

      {/* Table */}
      <DataTable<OperationEntretien>
        columns={columns}
        data={Array.isArray(data) ? data : []}
        loading={isLoading}
        error={isError}
        page={page}
        pageSize={pageSize}
        total={Array.isArray(data) ? data.length : 0}
        onPageChange={setPage}
      />
    </div>
  );
}
