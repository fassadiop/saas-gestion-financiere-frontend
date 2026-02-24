// app/(backoffice)/dashboard/admin-tenant/station/components/StationCuvesTable.tsx

"use client";

import { Cuve } from "@/hooks/useStationCuves";

export default function StationCuvesTable({
  cuves,
}: {
  cuves: Cuve[];
}) {
  if (!cuves.length) {
    return (
      <p className="text-sm text-gray-500">
        Aucune cuve enregistrée pour cette station.
      </p>
    );
  }

  return (
    <div className="bg-white border rounded-lg overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-3 text-left">Produit</th>
            <th className="p-3 text-right">Stock actuel (L)</th>
            <th className="p-3 text-right">Capacité max (L)</th>
            <th className="p-3 text-right">Seuil alerte (L)</th>
            <th className="p-3 text-center">Statut</th>
          </tr>
        </thead>
        <tbody>
          {cuves.map((c) => {
            const sousSeuil =
              c.seuil_alerte > 0 &&
              c.stock_actuel <= c.seuil_alerte;

            return (
              <tr key={c.id} className="border-t">
                <td className="p-3 font-medium">
                  {c.produit === "ESSENCE"
                    ? "Essence"
                    : "Gasoil"}
                </td>

                <td
                  className={`p-3 text-right font-semibold ${
                    sousSeuil
                      ? "text-red-600"
                      : "text-green-700"
                  }`}
                >
                  {c.stock_actuel.toLocaleString()}
                </td>

                <td className="p-3 text-right">
                  {c.capacite_max.toLocaleString()}
                </td>

                <td className="p-3 text-right">
                  {c.seuil_alerte.toLocaleString()}
                </td>

                <td className="p-3 text-center">
                  <span
                    className={
                      c.actif
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {c.actif ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
