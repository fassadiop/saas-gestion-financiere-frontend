// src/app/(backoffice)/dashboard/station/relais-index/nouveau/page.tsx

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import { useAuth } from "@/context/AuthProvider";

/* ============================================================
   TYPES
============================================================ */

type ProduitCarburant = {
  id: number;
  produit_code: "ESSENCE" | "GASOIL";
};

type ProduitForm = {
  index_id: number;
  produit_id: number;
  prix_unitaire: number;
  code: string;
  index_debut: number;
  index_fin: number | null;
};

type RelaisLockResponse = {
  has_open_relais: boolean;
};

type NextIndexesResponse = {
  indexes: {
    index_pompe: number;
    dernier_index_fin: number;
  }[];
  equipe_sortante: string | null;
};

/* ============================================================
   HELPERS
============================================================ */

const ligneValide = (l: ProduitForm) =>
  l.index_fin !== null && l.index_fin >= l.index_debut;

/* ============================================================
   PAGE
============================================================ */

export default function NouveauRelaisEquipePage() {
  useRequireAuth();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const [form, setForm] = useState({
    debut_relais: "",
    fin_relais: "",
    equipe_sortante: "",
    equipe_entrante: "",
  });

  const [produits, setProduits] = useState<ProduitForm[]>([]);

  const [encaisseLiquide, setEncaisseLiquide] = useState(0);
  const [encaisseCarte, setEncaisseCarte] = useState(0);
  const [encaisseTicket, setEncaisseTicket] = useState(0);

  const totalEncaisse = encaisseLiquide + encaisseCarte + encaisseTicket;

  /* ============================================================
     INIT
  ============================================================ */

  // useEffect(() => {
  //   const init = async () => {
  //     try {
  //       // Vérifier s’il existe déjà un BROUILLON
  //       const res = await api.get(
  //         "/station/relais-equipes/?status=BROUILLON"
  //       );

  //       if (res.data.results?.length > 0) {
  //         const brouillon = res.data.results[0];
  //         router.push(
  //           `/dashboard/station/relais-index/${brouillon.id}`
  //         );
  //         return;
  //       }

  //       const lastIndexesRes = await api.get(
  //         "/station/relais-equipes/next-indexes/"
  //       );

  //       const lastIndexes = lastIndexesRes.data;
        
  //       // Charger produits carburant actifs
  //       const produitsRes = await api.get(
  //         "/station/index-pompes/actifs/"
  //       );

  //       const data =
  //         produitsRes.data.results ?? produitsRes.data;

  //       setProduits(
  //         data.map((p: any) => {
  //           const found = lastIndexes.find(
  //             (x: any) => x.index_pompe === p.id
  //           );

  //           return {
  //             index_id: p.id,
  //             produit_id: p.produit_id,
  //             prix_unitaire: Number(p.prix_unitaire),
  //             code: p.produit_code,
  //             index_debut: found
  //               ? Number(found.dernier_index_fin)
  //               : Number(p.index_actuel),
  //             index_fin: null,
  //           };
  //         })
  //       );
  //     } catch (e) {
  //       console.error(e);
  //       alert("Erreur d’initialisation du relais.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   init();
  // }, []);
    useEffect(() => {
      const init = async () => {
        try {
          // 🔒 Vérifier brouillon
          const res = await api.get(
            "/station/relais-equipes/?status=BROUILLON"
          );

          if (res.data.results?.length > 0) {
            const brouillon = res.data.results[0];
            router.push(
              `/dashboard/station/relais-index/${brouillon.id}`
            );
            return;
          }

          // 🔎 Récupérer continuité
          const nextRes = await api.get(
            "/station/relais-equipes/next-indexes/"
          );

          const lastData: NextIndexesResponse = nextRes.data;

          // 🔄 Pré-remplir équipe sortante
          setForm(prev => ({
            ...prev,
            equipe_sortante: lastData.equipe_sortante ?? "",
          }));

          // 🔄 Charger index actifs
          const produitsRes = await api.get(
            "/station/index-pompes/actifs/"
          );

          const data =
            produitsRes.data.results ?? produitsRes.data;

          setProduits(
            data.map((p: any) => {
              const found = lastData.indexes.find(
                (x) => x.index_pompe === p.id
              );

              return {
                index_id: p.id,
                produit_id: p.produit_id,
                prix_unitaire: Number(p.prix_unitaire),
                code: p.produit_code,
                index_debut: found
                  ? Number(found.dernier_index_fin)
                  : Number(p.index_actuel),
                index_fin: null,
              };
            })
          );

        } catch (e) {
          console.error(e);
          alert("Erreur d’initialisation du relais.");
        } finally {
          setLoading(false);
        }
      };

      init();
    }, []);
  /* ============================================================
     CALCUL MONTANT PREVU - ECART
  ============================================================ */

    const statsParProduit = useMemo(() => {
    const stats: Record<
      string,
      {
        volume: number;
        montant: number;
      }
    > = {};

    produits.forEach((p) => {
      if (p.index_fin === null) return;

      const volume = p.index_fin - p.index_debut;
      const montant = volume * p.prix_unitaire;

      if (!stats[p.code]) {
        stats[p.code] = {
          volume: 0,
          montant: 0,
        };
      }

      stats[p.code].volume += volume;
      stats[p.code].montant += montant;
    });

    return stats;
  }, [produits]);

  const totalVolume = Object.values(statsParProduit)
    .reduce((acc, s) => acc + s.volume, 0);

  const totalTheorique = Object.values(statsParProduit)
    .reduce((acc, s) => acc + s.montant, 0);

  const ecart = totalEncaisse - totalTheorique;


  /* ============================================================
     VALIDATION
  ============================================================ */

  const toutesLignesValides = useMemo(
    () =>
      produits.length > 0 &&
      produits.every(ligneValide),
    [produits]
  );

  const ecartEncaissement = totalEncaisse; // Le théorique sera calculé backend au VALIDE

  /* ============================================================
     SUBMIT
  ============================================================ */

  const submit = async () => {
    if (submitting) return;

    if (!form.debut_relais || !form.fin_relais) {
      alert("Dates obligatoires.");
      return;
    }

    if (!toutesLignesValides) {
      alert("Index invalides.");
      return;
    }

    if (totalEncaisse <= 0) {
      alert("Le total encaissé doit être > 0.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/station/relais-equipes/", {
        ...form,
        encaisse_liquide: encaisseLiquide,
        encaisse_carte: encaisseCarte,
        encaisse_ticket: encaisseTicket,
        indexes: produits.map(p => ({
          index_pompe: p.index_id,
          index_debut: p.index_debut,
          index_fin: p.index_fin,
        })),
      });

      router.push("/dashboard/station/relais-index");

    } catch (e: any) {
      console.log(e.response?.data);
      alert(
        e?.response?.data?.detail ||
        "Erreur création relais."
      );
    } finally {
      setSubmitting(false);
    }
  };
  
  /* ============================================================
     RENDER
  ============================================================ */

  if (loading) return <div>Chargement…</div>;

  if (blocked)
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 p-4 rounded">
          Un relais non transféré existe déjà.
          Impossible d’en créer un nouveau.
        </div>
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 space-y-8">

      <h1 className="text-xl font-semibold">
        Nouveau relais
      </h1>

      {/* INFOS RELAIS */}
      <section className="bg-white border rounded p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <input
            type="datetime-local"
            value={form.debut_relais}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                debut_relais: e.target.value,
              }))
            }
            className="input input-bordered"
          />
          <input
            type="datetime-local"
            value={form.fin_relais}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                fin_relais: e.target.value,
              }))
            }
            className="input input-bordered"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <input
            placeholder="Équipe sortante"
            value={form.equipe_sortante}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                equipe_sortante: e.target.value,
              }))
            }
            className="input input-bordered"
          />
          <input
            placeholder="Équipe entrante"
            value={form.equipe_entrante}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                equipe_entrante: e.target.value,
              }))
            }
            className="input input-bordered"
          />
        </div>
      </section>

      {/* INDEX PRODUITS */}
      <section className="bg-white border rounded p-5 space-y-4">
        {produits.map((p, idx) => (
          <div
            key={`${p.index_id}-${idx}`}
            className="grid grid-cols-4 gap-4 border p-3 rounded"
          >
            <div className="flex items-center gap-2">
              <span>{p.code}</span>
            </div>

            <input
              type="number"
              value={p.index_debut}
              onChange={(e) => {
                const val = Number(e.target.value);
                setProduits((prev) =>
                  prev.map((x, i) =>
                    i === idx
                      ? { ...x, index_debut: val }
                      : x
                  )
                );
              }}
              className="input input-bordered"
            />

            <input
              type="number"
              min={p.index_debut}
              value={p.index_fin ?? ""}
              onChange={(e) => {
                const val =
                  e.target.value === ""
                    ? null
                    : Number(e.target.value);
                setProduits((prev) =>
                  prev.map((x, i) =>
                    i === idx
                      ? { ...x, index_fin: val }
                      : x
                  )
                );
              }}
              className="input input-bordered"
            />

            <div>
              {p.index_fin !== null
                ? p.index_fin - p.index_debut
                : "-"}
            </div>
          </div>
        ))}
      </section>

      {/* ENCAISSEMENTS */}
      <section className="bg-white border rounded p-5 space-y-6">

      {/* PAR PRODUIT */}
      {Object.entries(statsParProduit).map(
        ([code, data]) => (
          <div
            key={code}
            className="p-4 border rounded bg-gray-50"
          >
            <div className="font-semibold mb-2">
              {code}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                Volume vendu :
                <div className="font-medium">
                  {data.volume.toLocaleString()} L
                </div>
              </div>

              <div>
                Montant théorique :
                <div className="font-medium">
                  {data.montant.toLocaleString()} FCFA
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* GLOBAL */}
      <div className="border-t pt-4 grid grid-cols-2 gap-6">

        <div>
          <div className="text-gray-500">
            Volume total global
          </div>
          <div className="text-lg font-semibold">
            {totalVolume.toLocaleString()} L
          </div>
        </div>

        <div>
          <div className="text-gray-500">
            Montant théorique global
          </div>
          <div className="text-lg font-semibold">
            {totalTheorique.toLocaleString()} FCFA
          </div>
        </div>

        <div>
          <div className="text-gray-500">
            Total encaissé
          </div>
          <div className="text-lg font-semibold">
            {totalEncaisse.toLocaleString()} FCFA
          </div>
        </div>

        <div>
          <div className="text-gray-500">
            Écart
          </div>
          <div
            className={`text-lg font-semibold ${
              ecart === 0
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {ecart.toLocaleString()} FCFA
          </div>
        </div>

      </div>

    </section>
      <section className="bg-white border rounded p-5 space-y-6">

        <div className="grid grid-cols-3 gap-6">

          {/* LIQUIDE */}
          <div className="space-y-1">
            <label className="text-sm text-gray-600">
              Encaissement en liquide
            </label>
            <input
              type="number"
              placeholder="Montant en FCFA"
              value={encaisseLiquide}
              onChange={(e) =>
                setEncaisseLiquide(Number(e.target.value))
              }
              className="input input-bordered w-full"
            />
          </div>

          {/* CARTE */}
          <div className="space-y-1">
            <label className="text-sm text-gray-600">
              Encaissement par carte
            </label>
            <input
              type="number"
              placeholder="Montant en FCFA"
              value={encaisseCarte}
              onChange={(e) =>
                setEncaisseCarte(Number(e.target.value))
              }
              className="input input-bordered w-full"
            />
          </div>

          {/* TICKET */}
          <div className="space-y-1">
            <label className="text-sm text-gray-600">
              Encaissement par ticket
            </label>
            <input
              type="number"
              placeholder="Montant en FCFA"
              value={encaisseTicket}
              onChange={(e) =>
                setEncaisseTicket(Number(e.target.value))
              }
              className="input input-bordered w-full"
            />
          </div>

        </div>

        {/* TOTAL */}
        <div className="bg-gray-50 border rounded p-4 flex justify-between items-center">
          <span className="text-gray-600">
            Total encaissé
          </span>
          <span className="text-lg font-semibold">
            {totalEncaisse.toLocaleString()} FCFA
          </span>
        </div>

      </section>

      {/* ACTION */}
      <div className="flex justify-end">
        <button
          disabled={
            submitting ||
            !toutesLignesValides ||
            totalEncaisse <= 0
          }
          onClick={submit}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          {submitting
            ? "Enregistrement…"
            : "Créer le relais"}
        </button>
      </div>
    </div>
  );
}
