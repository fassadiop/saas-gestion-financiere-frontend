// "use client";

// import { useEffect, useState } from "react";
// import api from "@/lib/api";
// import useRequireAuth from "@/hooks/useRequireAuth";

// export default function ParametrageStationPage() {
//   useRequireAuth();

//   const [form, setForm] = useState({
//     prix_essence: "",
//     prix_gasoil: "",
//     seuil_tolerance: "",
//   });

//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     const fetchParametrage = async () => {
//       const res = await api.get(
//         "/station/admin-tenant/parametrage/"
//       );
//       setForm(res.data);
//     };
//     fetchParametrage();
//   }, []);

//   const submit = async () => {
//     setLoading(true);
//     try {
//       await api.put(
//         "/station/admin-tenant/parametrage/",
//         {
//           prix_essence: Number(form.prix_essence),
//           prix_gasoil: Number(form.prix_gasoil),
//           seuil_tolerance: Number(form.seuil_tolerance),
//         }
//       );
//       alert("Paramétrage enregistré avec succès");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-xl space-y-6">
//       <h1 className="text-xl font-semibold">
//         Paramétrage carburant
//       </h1>

//       <div className="space-y-4">
//         <div>
//           <label className="block text-sm mb-1">
//             Prix Essence (FCFA / litre)
//           </label>
//           <input
//             type="number"
//             className="input input-bordered w-full"
//             value={form.prix_essence}
//             onChange={(e) =>
//               setForm({ ...form, prix_essence: e.target.value })
//             }
//           />
//         </div>

//         <div>
//           <label className="block text-sm mb-1">
//             Prix Gasoil (FCFA / litre)
//           </label>
//           <input
//             type="number"
//             className="input input-bordered w-full"
//             value={form.prix_gasoil}
//             onChange={(e) =>
//               setForm({ ...form, prix_gasoil: e.target.value })
//             }
//           />
//         </div>

//         <div>
//           <label className="block text-sm mb-1">
//             Seuil de tolérance (FCFA)
//           </label>
//           <input
//             type="number"
//             className="input input-bordered w-full"
//             value={form.seuil_tolerance}
//             onChange={(e) =>
//               setForm({
//                 ...form,
//                 seuil_tolerance: e.target.value,
//               })
//             }
//           />
//         </div>
//       </div>

//       <button
//         disabled={loading}
//         onClick={submit}
//         className="px-4 py-2 bg-blue-500 text-white rounded"
//       >
//         Enregistrer
//       </button>
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";

/* ===============================
   TYPES
================================= */

interface Produit {
  id: number;
  code: string;
}

interface Station {
  id: number;
  nom: string;
}

interface PrixActif {
  produit: number;
  prix_unitaire: number;
}

/* ===============================
   COMPONENT
================================= */

export default function PrixCarburantPage() {
  useRequireAuth();

  const [stations, setStations] = useState<Station[]>([]);
  const [selectedStation, setSelectedStation] = useState<number | null>(null);

  const [produits, setProduits] = useState<Produit[]>([]);
  const [prixActifs, setPrixActifs] = useState<Record<number, number>>({});

  const [loading, setLoading] = useState(false);

  const [historiquePrix, setHistoriquePrix] = useState<any[]>([]);
  const [loadingHistorique, setLoadingHistorique] = useState(false);

  /* ===============================
     LOAD STATIONS
  ================================= */

  useEffect(() => {
    const fetchStations = async () => {
      const res = await api.get("/station/stations/");
      const data = res.data;

      setStations(
        Array.isArray(data)
          ? data
          : data.results ?? []
      );
    };

    fetchStations();
  }, []);

  /* ===============================
     LOAD PRODUITS + PRIX PAR STATION
  ================================= */

  useEffect(() => {
    if (!selectedStation) return;

    const fetchData = async () => {
      const resProduits = await api.get("/station/produits-carburant/");
      const resPrix = await api.get(
        `/station/prix/?station_id=${selectedStation}&actif=true`
      );
      const resHistorique = await api.get(
        `/station/prix/?station_id=${selectedStation}`
      );

      const produitsData = resProduits.data.results ?? resProduits.data;
      const prixData = resPrix.data.results ?? resPrix.data;
      const historiqueData =
        resHistorique.data.results ?? resHistorique.data;

      setProduits(produitsData);

      const prixMap: Record<number, number> = {};
      prixData.forEach((p: any) => {
        prixMap[p.produit] = p.prix_unitaire;
      });

      setPrixActifs(prixMap);
      setHistoriquePrix(historiqueData);
    };

    fetchData();

  }, [selectedStation]);

  /* ===============================
     HANDLE CHANGE
  ================================= */

  const handleChange = (produitId: number, value: string) => {
    setPrixActifs((prev) => ({
      ...prev,
      [produitId]: Number(value),
    }));
  };

  /* ===============================
     SUBMIT
  ================================= */

  const submit = async () => {
    if (!selectedStation) return;

    setLoading(true);

    for (const produitId in prixActifs) {
      await api.post("/station/prix/", {
        station: selectedStation,
        produit: Number(produitId),
        prix_unitaire: prixActifs[Number(produitId)],
      });
    }

    alert("Prix mis à jour");
    setLoading(false);
  };

  /* ===============================
     RENDER
  ================================= */

  return (
    <div className="space-y-6 max-w-xl">

      <h1 className="text-xl font-semibold">
        Prix carburant par station
      </h1>

      {/* Sélection station */}
      <div>
        <label className="block mb-1">Station</label>
        <select
          value={selectedStation ?? ""}
          onChange={(e) =>
            setSelectedStation(Number(e.target.value))
          }
          className="input input-bordered w-full"
        >
          <option value="">-- Sélectionner une station --</option>
          {stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nom}
            </option>
          ))}
        </select>
      </div>

      {/* Liste produits */}
      {selectedStation && produits.map((p) => (
        <div key={p.id} className="flex gap-4 items-center">
          <div className="w-40 font-medium">{p.code}</div>
          <input
            type="number"
            value={prixActifs[p.id] ?? ""}
            onChange={(e) =>
              handleChange(p.id, e.target.value)
            }
            className="input input-bordered w-full"
          />
        </div>
      ))}

      {selectedStation && (
        <button
          onClick={submit}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 rounded"
        >
          Enregistrer
        </button>
      )}

      {selectedStation && (
      <div className="mt-8">

        <h2 className="text-lg font-semibold mb-4">
          Historique des prix
        </h2>

        <div className="overflow-x-auto border rounded">
          <table className="table w-full">
            <thead>
              <tr>
                <th>Code</th>
                <th>Produit</th>
                <th>Prix</th>
                <th>Date début</th>
                <th>Date fin</th>
                <th>Statut</th>
              </tr>
            </thead>

            <tbody>
              {historiquePrix.map((p) => (
                <tr key={p.id}>
                  <td>{p.produit_code}</td>
                  <td>{p.produit}</td>
                  <td>{p.prix_unitaire} FCFA</td>
                  <td>
                    {new Date(p.date_debut).toLocaleString()}
                  </td>
                  <td>
                    {p.date_fin
                      ? new Date(p.date_fin).toLocaleString()
                      : "-"}
                  </td>
                  <td>
                    {p.actif ? (
                      <span className="badge badge-success">
                        ACTIF
                      </span>
                    ) : (
                      <span className="badge badge-ghost">
                        Historique
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </div>
    )}

    </div>
  );
}
