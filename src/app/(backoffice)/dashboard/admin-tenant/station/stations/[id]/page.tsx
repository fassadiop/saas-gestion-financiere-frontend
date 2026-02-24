// app/(backoffice)/dashboard/admin-tenant/station/stations/[id]/page.tsx

"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import Link from "next/link";
import { useStationCuves } from "@/hooks/useStationCuves";
import StationCuvesTable from "../../components/StationCuvesTable";

export default function AdminTenantStationDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["station-detail", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await api.get(`/station/stations/${id}/`);
      return res.data;
    },
  });

  const { id: stationId } = useParams<{ id: string }>();
  const { data: cuves, isLoading: loadingCuves } =
    useStationCuves(stationId); 

  if (isLoading) return <p>Chargement…</p>;
  if (isError || !data)
    return <p>Impossible de charger la station.</p>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">
          {data.nom}
        </h1>

        <Link
          href="/dashboard/admin-tenant/station/stations"
          className="btn btn-sm btn-outline"
        >
          Retour
        </Link>
      </div>

      <div className="bg-white border rounded-lg p-6 space-y-4">
        <Info label="Nom" value={data.nom} />
        <Info label="Région" value={data.region} />
        <Info label="Département" value={data.departement} />
        <Info label="Adresse" value={data.adresse} />
        <Info
          label="Statut"
          value={data.actif ? "Active" : "Inactive"}
          highlight={data.actif}
        />
      </div>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
            Cuves de la station
        </h2>

        {loadingCuves ? (
            <p>Chargement des cuves…</p>
        ) : (
            <StationCuvesTable cuves={cuves ?? []} />
        )}
      </section>
    </div>
  );
}

function Info({
  label,
  value,
  highlight,
}: {
  label: string;
  value?: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span
        className={
          highlight === undefined
            ? "font-medium"
            : highlight
            ? "font-medium text-green-600"
            : "font-medium text-red-600"
        }
      >
        {value ?? "—"}
      </span>
    </div>
  );
}
