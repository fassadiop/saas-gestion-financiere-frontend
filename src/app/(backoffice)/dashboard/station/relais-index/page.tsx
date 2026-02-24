"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import DataTable from "@/components/DataTable";
import RelaisStatusBadge from "../components/station/RelaisStatusBadge";

/* ============================================================
   TYPES
   ============================================================ */

type RelaisIndex = {
  id: number;
  debut_relais: string;
  fin_relais: string;
  equipe_sortante: string;
  equipe_entrante: string;
  status: "BROUILLON" | "SOUMIS" | "VALIDE" | "TRANSFERE";
};

type PaginatedResponse<T> = {
  count: number;
  results: T[];
};

type RelaisStats = {
  BROUILLON: number;
  SOUMIS: number;
  VALIDE: number;
  TRANSFERE: number;
};

/* ============================================================
   PAGE
   ============================================================ */

export default function RelaisIndexListPage() {
  useRequireAuth();
  const router = useRouter();

  /* =============================
     STATE
     ============================= */

  const [data, setData] = useState<RelaisIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [stats, setStats] = useState<RelaisStats>({
    BROUILLON: 0,
    SOUMIS: 0,
    VALIDE: 0,
    TRANSFERE: 0,
  });

  /* =============================
     FETCH LIST
     ============================= */

  useEffect(() => {
    const fetchRelais = async () => {
      setLoading(true);
      setError(false);

      try {
        const params: any = {
          page,
          page_size: pageSize,
        };

        if (search.trim() !== "") {
          params.search = search.trim();
        }

        if (statusFilter !== "") {
          params.status = statusFilter;
        }

        const res = await api.get<PaginatedResponse<RelaisIndex>>(
          "/station/relais-equipes/",
          { params }
        );

        setData(res.data.results);
        setTotal(res.data.count);
      } catch (e) {
        console.error("Erreur chargement relais index", e);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchRelais();
  }, [page, search, statusFilter]);

  /* =============================
     FETCH STATS
     ============================= */

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get<RelaisStats>(
          "/station/relais-equipes/stats/"
        );
        setStats(res.data);
      } catch (e) {
        console.error("Erreur chargement stats relais", e);
      }
    };

    fetchStats();
  }, []);

  /* =============================
     COLUMNS
     ============================= */

  const columns = [
    {
      key: "debut_relais",
      label: "Début",
      render: (row: RelaisIndex) =>
        new Date(row.debut_relais).toLocaleString(),
    },
    {
      key: "fin_relais",
      label: "Fin",
      render: (row: RelaisIndex) =>
        new Date(row.fin_relais).toLocaleString(),
    },
    {
      key: "equipe_sortante",
      label: "Équipe sortante",
    },
    {
      key: "equipe_entrante",
      label: "Équipe entrante",
    },
    {
      key: "status",
      label: "Statut",
      render: (row: RelaisIndex) => (
        <RelaisStatusBadge status={row.status} />
      ),
    },
    {
      key: "actions",
      label: "",
      render: (row: RelaisIndex) => (
        <button
          className="text-blue-600 underline"
          onClick={() =>
            router.push(
              `/dashboard/station/relais-index/${row.id}`
            )
          }
        >
          Voir
        </button>
      ),
    },
  ];

  /* =============================
     RENDER
     ============================= */

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">
          Relais d’index
        </h1>

        <button
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() =>
            router.push(
              "/dashboard/station/relais-index/nouveau"
            )
          }
        >
          Nouveau relais
        </button>
      </div>

      {/* COMPTEURS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Brouillons"
          value={stats.BROUILLON}
          color="bg-gray-100 text-gray-800"
          onClick={() => {
            setStatusFilter("BROUILLON");
            setPage(1);
          }}
        />
        <StatCard
          label="Soumis"
          value={stats.SOUMIS}
          color="bg-blue-100 text-blue-800"
          onClick={() => {
            setStatusFilter("SOUMIS");
            setPage(1);
          }}
        />
        <StatCard
          label="Validés"
          value={stats.VALIDE}
          color="bg-yellow-100 text-yellow-800"
          onClick={() => {
            setStatusFilter("VALIDE");
            setPage(1);
          }}
        />
        <StatCard
          label="Transférés"
          value={stats.TRANSFERE}
          color="bg-green-100 text-green-800"
          onClick={() => {
            setStatusFilter("TRANSFERE");
            setPage(1);
          }}
        />
      </div>

      {/* FILTRE */}
      <div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="border rounded px-3 py-2 text-sm"
        >
          <option value="">Tous les statuts</option>
          <option value="BROUILLON">Brouillon</option>
          <option value="SOUMIS">Soumis</option>
          <option value="VALIDE">Validé</option>
          <option value="TRANSFERE">Transféré</option>
        </select>
      </div>

      {/* DATATABLE */}
      <DataTable<RelaisIndex>
        columns={columns}
        data={data}
        loading={loading}
        error={error}
        search={search}
        onSearchChange={(v) => {
          setPage(1);
          setSearch(v);
        }}
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={(p) => setPage(p)}
      />
    </div>
  );
}

/* ============================================================
   STAT CARD
   ============================================================ */

function StatCard({
  label,
  value,
  color,
  onClick,
}: {
  label: string;
  value: number;
  color: string;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer p-4 rounded shadow ${color}`}
    >
      <div className="text-sm">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
