// src/app/(backoffice)/dashboard/station/relais-index/[id]/edit/page.tsx

"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import RelaisStatusBadge from "../../../components/station/RelaisStatusBadge";
import { useAuth } from "@/context/AuthProvider";
import { Role } from "@/types/user";

/* =========================
   TYPES
========================= */

type LigneIndexForm = {
  index_pompe: number;
  pompe_reference: string;
  carburant: "ESSENCE" | "GASOIL";
  index_debut: number | null;
  index_fin: number | null;
};

type RelaisIndexForm = {
  debut_relais: string;
  fin_relais: string;
  equipe_sortante: string;
  equipe_entrante: string;

  lignes_detail: {
    index_pompe: number;
    index_debut: number | null;
    index_fin: number | null;
  }[];

  encaisse_liquide: number;
  encaisse_carte: number;
  encaisse_ticket: number;
};

type RelaisIndexDetail = {
  id: number;
  debut_relais: string;
  fin_relais: string;
  equipe_sortante: string;
  equipe_entrante: string;
  status: "BROUILLON" | "SOUMIS" | "VALIDE" | "TRANSFERE";

  lignes_detail: LigneIndexForm[];

  encaisse_liquide: number;
  encaisse_carte: number;
  encaisse_ticket: number;

  volume_total_vendu: number;
  montant_total_prevu: number;
  total_encaisse: number;
  ecart_encaissement: number;
};

/* =========================
   HELPERS
========================= */

const toDateInput = (v?: string) =>
  v ? v.slice(0, 16) : "";

function mapRelaisToForm(
  r: RelaisIndexDetail
): RelaisIndexForm {
  return {
    debut_relais: toDateInput(r.debut_relais),
    fin_relais: toDateInput(r.fin_relais),
    equipe_sortante: r.equipe_sortante ?? "",
    equipe_entrante: r.equipe_entrante ?? "",
    lignes_detail: r.lignes_detail.map((l) => ({
      index_pompe: l.index_pompe,
      index_debut: l.index_debut ?? null,
      index_fin: l.index_fin ?? null,
    })),
    encaisse_liquide: r.encaisse_liquide ?? 0,
    encaisse_carte: r.encaisse_carte ?? 0,
    encaisse_ticket: r.encaisse_ticket ?? 0,
  };
}

function buildPreviewPayload(
  form: RelaisIndexForm
) {
  return {
    lignes: form.lignes_detail.map((l) => ({
      index_pompe: l.index_pompe,
      index_debut: l.index_debut,
      index_fin: l.index_fin,
    })),
  };
}

/* =========================
   PAGE
========================= */

export default function RelaisIndexEditPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [form, setForm] =
    useState<RelaisIndexForm | null>(null);

  /* =========================
     QUERY
  ========================= */

  const { data: relais, isLoading } = useQuery({
    queryKey: ["relais-index-edit", id],
    queryFn: async () => {
      const res = await api.get(
        `/station/relais-equipes/${id}/`
      );
      return res.data as RelaisIndexDetail;
    },
  });

  /* =========================
     EFFECT
  ========================= */

  useEffect(() => {
    if (relais) {
      setForm(mapRelaisToForm(relais));
    }
  }, [relais]);

  /* =========================
     GUARDS
  ========================= */

  if (isLoading) return <div>Chargement…</div>;
  if (!relais || !form)
    return <div>Relais introuvable</div>;

  // 🔒 Blocage total si pas BROUILLON
  if (relais.status !== "BROUILLON") {
    return (
      <div className="max-w-5xl mx-auto p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">
            Relais d’index #{relais.id}
          </h1>
          <RelaisStatusBadge
            status={relais.status}
          />
        </div>

        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded">
          Ce relais ne peut plus être modifié
          car il n’est plus en brouillon.
        </div>

        <button
          className="px-4 py-2 bg-gray-200 rounded"
          onClick={() => router.back()}
        >
          Retour
        </button>
      </div>
    );
  }

  /* =========================
     PERMISSIONS
  ========================= */

  const STAFF_CAN_SUBMIT: Role[] = [
    "POMPISTE",
    "SUPERVISEUR",
  ];

  const canSubmit =
    user &&
    STAFF_CAN_SUBMIT.includes(user.role);

  /* =========================
     MUTATIONS
  ========================= */

  const updateMutation = useMutation({
    mutationFn: async () =>
      api.put(
        `/station/relais-equipes/${id}/`,
        form
      ),
    onSuccess: () => {
      router.push(
        `/dashboard/station/relais-index/${id}`
      );
    },
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      api.post(
        `/station/relais-equipes/${id}/soumettre/`
      ),
    onSuccess: () =>
      router.push(
        `/dashboard/station/relais-index/${id}`
      ),
  });

  const previewMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(
        "/station/relais-equipes/preview/",
        buildPreviewPayload(form)
      );
      return res.data as {
        montant_total_prevu: number;
      };
    },
  });

  /* =========================
     CALCULS
  ========================= */

  const totalEncaisse =
    form.encaisse_liquide +
    form.encaisse_carte +
    form.encaisse_ticket;

  const ecart =
    previewMutation.data
      ? totalEncaisse -
        previewMutation.data
          .montant_total_prevu
      : null;

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">
          Édition relais index #{relais.id}
        </h1>
        <RelaisStatusBadge
          status={relais.status}
        />
      </div>

      {/* FORM */}
      <div className="bg-white p-6 rounded shadow space-y-6">
        {/* DATES */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="datetime-local"
            value={form.debut_relais}
            onChange={(e) =>
              setForm({
                ...form,
                debut_relais:
                  e.target.value,
              })
            }
          />
          <input
            type="datetime-local"
            value={form.fin_relais}
            onChange={(e) =>
              setForm({
                ...form,
                fin_relais:
                  e.target.value,
              })
            }
          />
        </div>

        {/* ÉQUIPES */}
        <div className="grid grid-cols-2 gap-4">
          <input
            value={form.equipe_sortante}
            onChange={(e) =>
              setForm({
                ...form,
                equipe_sortante:
                  e.target.value,
              })
            }
            placeholder="Équipe sortante"
          />
          <input
            value={form.equipe_entrante}
            onChange={(e) =>
              setForm({
                ...form,
                equipe_entrante:
                  e.target.value,
              })
            }
            placeholder="Équipe entrante"
          />
        </div>

        {/* INDEX */}
        <div className="space-y-4">
          {form.lignes_detail.map(
            (l, i) => (
              <div
                key={l.index_pompe}
                className="grid grid-cols-3 gap-4"
              >
                <input
                  type="number"
                  value={
                    l.index_debut ?? ""
                  }
                  onChange={(e) => {
                    const copy = [
                      ...form.lignes_detail,
                    ];
                    copy[i].index_debut =
                      e.target.value === ""
                        ? null
                        : Number(
                            e.target.value
                          );
                    setForm({
                      ...form,
                      lignes_detail:
                        copy,
                    });
                  }}
                />
                <input
                  type="number"
                  value={
                    l.index_fin ?? ""
                  }
                  onChange={(e) => {
                    const copy = [
                      ...form.lignes_detail,
                    ];
                    copy[i].index_fin =
                      e.target.value === ""
                        ? null
                        : Number(
                            e.target.value
                          );
                    setForm({
                      ...form,
                      lignes_detail:
                        copy,
                    });
                  }}
                />
              </div>
            )
          )}
        </div>

        {/* ENCAISSEMENTS */}
        <div className="grid grid-cols-3 gap-4 border-t pt-4">
          <input
            type="number"
            value={form.encaisse_liquide}
            onChange={(e) =>
              setForm({
                ...form,
                encaisse_liquide:
                  Number(
                    e.target.value
                  ),
              })
            }
          />
          <input
            type="number"
            value={form.encaisse_carte}
            onChange={(e) =>
              setForm({
                ...form,
                encaisse_carte:
                  Number(
                    e.target.value
                  ),
              })
            }
          />
          <input
            type="number"
            value={form.encaisse_ticket}
            onChange={(e) =>
              setForm({
                ...form,
                encaisse_ticket:
                  Number(
                    e.target.value
                  ),
              })
            }
          />
        </div>
      </div>

      {/* PREVIEW */}
      {previewMutation.data && (
        <div className="bg-blue-50 border border-blue-200 p-4 rounded text-sm">
          <div>
            Montant total prévu :{" "}
            <strong>
              {previewMutation.data.montant_total_prevu.toLocaleString()}{" "}
              FCFA
            </strong>
          </div>
          <div>
            Écart estimé :{" "}
            <strong>
              {ecart?.toLocaleString()}{" "}
              FCFA
            </strong>
          </div>
        </div>
      )}

      {/* ACTIONS */}
      <div className="flex justify-end gap-3">
        <button
          className="px-4 py-2 bg-blue-400 text-white rounded"
          onClick={() =>
            previewMutation.mutate()
          }
        >
          Voir impact financier
        </button>

        <button
          className="px-4 py-2 bg-blue-500 text-white rounded"
          disabled={updateMutation.isPending}
          onClick={() =>
            updateMutation.mutate()
          }
        >
          Enregistrer
        </button>

        {canSubmit && (
          <button
            className="px-4 py-2 bg-green-500 text-white rounded"
            disabled={submitMutation.isPending}
            onClick={() =>
              submitMutation.mutate()
            }
          >
            Soumettre
          </button>
        )}

        <button
          className="px-4 py-2 bg-gray-200 rounded"
          onClick={() =>
            router.back()
          }
        >
          Retour
        </button>
      </div>
    </div>
  );
}
