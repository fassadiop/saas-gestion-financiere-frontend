// src/app/(backoffice)/dashboard/admin-tenant/station/page.tsx

"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import Link from "next/link";

type StationResume = {
  station_id: number;
  station_nom: string;
  volume_total_reel: number;
  volume_total_cible: number;
  performance_volume_percent: number;
  ca_total_reel: number;
  ca_total_cible: number;
  performance_ca_percent: number;
  score_global: number;
};

type VolumeParProduit = {
  produit: string;
  volume: number;
};

type DashboardData = {
  totals: {
    total: number;
    active: number;
    inactive: number;
    total_recettes: number;
    total_depenses: number;
    solde: number;
    volume_total: number;
  };
  stations_resume: StationResume[];
  top_5: StationResume[];
  bottom_5: StationResume[];
  by_region: {
    region: string | null;
    total: number;
  }[];
  volume_par_produit: VolumeParProduit[];
};

export default function AdminTenantStationGlobalDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [annee, setAnnee] = useState<number>(2026);
  const [mois, setMois] = useState<number>(1);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get(
          "/station/dashboard/admin-tenant/",
          {
            params: {
              annee,
              mois,
            },
          }
        );
        setData(res.data);

      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [annee, mois]);

  if (loading) return <p>Chargement…</p>;
  if (!data) return null;

  return (
    <div className="space-y-10">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-semibold">
          Dashboard Réseau
        </h1>
        <p className="text-gray-500">
          Pilotage global des stations
        </p>
      </div>
      <div className="flex gap-4 items-center">
        <input
          type="number"
          value={annee}
          onChange={(e) => setAnnee(Number(e.target.value))}
          className="input input-bordered"
        />

        <input
          type="number"
          min={1}
          max={12}
          value={mois}
          onChange={(e) => setMois(Number(e.target.value))}
          className="input input-bordered"
        />
      </div>

      {/* KPI PRINCIPAUX */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KpiCard
          label="Stations"
          value={data.totals.total}
        />
        <KpiCard
          label="CA Total"
          value={data.totals.total_recettes}
        />
        <KpiCard
          label="Dépenses"
          value={data.totals.total_depenses}
        />
        <KpiCard
          label="Solde Réseau"
          value={data.totals.solde}
        />
      </div>

      {/* KPI VOLUME */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* <KpiCard
          label="Volume Total (L)"
          value={data.totals.volume_total}
        /> */}
        {data.volume_par_produit?.map(
          (item: VolumeParProduit) => (
            <KpiCard
              key={item.produit}
              label={`Volume ${item.produit} (L)`}
              value={item.volume}
            />
          )
        )}
        <KpiCard
          label="Stations Actives"
          value={data.totals.active}
        />
        <KpiCard
          label="Stations Inactives"
          value={data.totals.inactive}
        />
      </div>
      <div className="bg-white border rounded-lg p-6">
      <h2 className="text-lg font-semibold mb-4">
        Performance réseau
      </h2>

      {data.stations_resume.length === 0 ? (
        <p className="text-gray-500">
          Aucune donnée disponible.
        </p>
      ) : (
        <table className="table w-full">
          <thead>
            <tr>
              <th className="text-left">Station</th>
              <th className="text-left">Vol %</th>
              <th className="text-left">CA %</th>
              <th className="text-left">Score</th>
            </tr>
          </thead>
          <tbody>
            {data.stations_resume.map((item) => (
              <tr key={item.station_id}>
                <td>{item.station_nom}</td>

                <td className="text-left">
                  {Number(item.performance_volume_percent ?? 0).toFixed(2)}%
                </td>

                <td className="text-left">
                  {Number(item.performance_ca_percent ?? 0).toFixed(2)}%
                </td>

                <td
                  className={`text-left font-semibold ${
                    (item.score_global ?? 0) >= 100
                      ? "text-green-600"
                      : (item.score_global ?? 0) >= 90
                      ? "text-orange-500"
                      : "text-red-600"
                  }`}
                >
                  {Number(item.score_global ?? 0).toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>

      {/* TOP 5 */}
      <PerformanceTable
        title="Top 5 Stations"
        data={data.top_5}
      />

      {/* BOTTOM 5 */}
      <PerformanceTable
        title="Stations en difficulté"
        data={data.bottom_5}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <RankingCard title="Top 5 Stations" data={data.top_5} />

        <RankingCard title="Bottom 5 Stations" data={data.bottom_5} />

      </div>

      {/* RÉPARTITION RÉGION */}
      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">
          Répartition par région
        </h2>
        <table className="table w-full">
          <thead>
            <tr>
              <th className="text-left">Région</th>
              <th className="text-left">Stations</th>
            </tr>
          </thead>
          <tbody>
            {data.by_region.map((item) => (
              <tr key={item.region ?? "inconnu"}>
                <td>
                  {item.region ? (
                      <Link
                      href={`/dashboard/admin-tenant/station/region/${item.region}`}
                      className="text-primary hover:underline"
                      >
                      {item.region}
                      </Link>
                  ) : (
                      "Non renseignée"
                  )}
                </td>
                <td className="text-left font-semibold">
                  {item.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <Link
          href="/dashboard/admin-tenant/station/stations"
          className="btn btn-primary"
        >
          Voir les stations
        </Link>
      </div>
    </div>
  );
}

/* KPI */
function KpiCard({
  label,
  value,
}: {
  label: string;
  value?: number;
}) {
  const safeValue = Number(value ?? 0);

  return (
    <div className="bg-white border rounded-lg p-6">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-3xl font-bold mt-2">
        {safeValue.toLocaleString()}
      </div>
    </div>
  );
}

function RankingCard({
  title,
  data,
}: {
  title: string;
  data: StationResume[];
}) {
  return (
    <div className="bg-white border rounded-lg p-6">
      <h3 className="font-semibold mb-4">{title}</h3>

      {data.length === 0 ? (
        <p className="text-gray-500">Aucune donnée</p>
      ) : (
        <ul className="space-y-2">
          {data.map((item) => (
            <li
              key={item.station_id}
              className="flex justify-between"
            >
              <span>{item.station_nom}</span>
              <span className="font-semibold">
                {item.score_global.toFixed(2)}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* TABLE PERFORMANCE */
function PerformanceTable({
  title,
  data = [],
}: {
  title: string;
  data?: any[];
}) {
  return (
    <div className="bg-white border rounded-lg p-6">
      <h2 className="text-lg font-semibold mb-4">
        {title}
      </h2>

      {!data || data.length === 0 ? (
        <p className="text-gray-500">
          Aucune donnée disponible.
        </p>
      ) : (
        <table className="table w-full">
          <thead>
            <tr>
              <th className="text-left">Station</th>
              <th className="text-left">Vol %</th>
              <th className="text-left">CA %</th>
              <th className="text-left">Score</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item) => (
              <tr key={item.station_id}>
                <td>{item.station_nom}</td>

                <td className="text-left">
                  {Number(
                    item.performance_volume_percent ?? 0
                  ).toFixed(2)}%
                </td>

                <td className="text-left">
                  {Number(
                    item.performance_ca_percent ?? 0
                  ).toFixed(2)}%
                </td>

                <td
                  className={`text-left font-semibold ${
                    item.score_global >= 100
                      ? "text-green-600"
                      : item.score_global >= 90
                      ? "text-orange-500"
                      : "text-red-600"
                  }`}
                >
                  {Number(item.score_global ?? 0).toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}