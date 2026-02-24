// src/app/(backoffice)/dashboard/station/relais-index/[id]/page.tsx

"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthProvider";
import api from "@/lib/api";
import RelaisStatusBadge from "../../components/station/RelaisStatusBadge";
import { Role } from "@/types/user";

/* =========================
   TYPES
========================= */

type LigneIndex = {
  index_pompe: number;
  pompe_reference: string;
  carburant: "ESSENCE" | "GASOIL";
  index_debut: number;
  index_fin: number;
};

type RelaisIndexDetail = {
  id: number;
  debut_relais: string;
  fin_relais: string;
  equipe_sortante: string;
  equipe_entrante: string;
  status: "BROUILLON" | "SOUMIS" | "VALIDE" | "TRANSFERE";
  lignes_detail: LigneIndex[];

  volume_total_vendu: number;
  montant_total_prevu: number;
  total_encaisse: number;
  ecart_encaissement: number;
};

/* =========================
   PAGE
========================= */

export default function RelaisIndexDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const { data: relais, isLoading } = useQuery({
    queryKey: ["relais-index-detail", id],
    queryFn: async () => {
      const res = await api.get(
        `/station/relais-equipes/${id}/`
      );
      return res.data as RelaisIndexDetail;
    },
  });

  /* =========================
     MUTATIONS
  ========================= */

  const submitMutation = useMutation({
    mutationFn: () =>
      api.post(
        `/station/relais-equipes/${id}/soumettre/`
      ),
    onSuccess: () => router.refresh(),
  });

  const validateMutation = useMutation({
    mutationFn: () =>
      api.post(
        `/station/relais-equipes/${id}/valider/`
      ),
    onSuccess: () => router.refresh(),
  });

  const deleteMutation = useMutation({
    mutationFn: () =>
      api.delete(
        `/station/relais-equipes/${id}/supprimer/`
      ),
    onSuccess: () => {
      router.push(
        "/dashboard/station/relais-index"
      );
    },
  });

  const annulerMutation = useMutation({
    mutationFn: () =>
      api.post(
        `/station/relais-equipes/${id}/annuler/`
      ),
    onSuccess: () => router.refresh(),
  });

  const transferMutation = useMutation({
    mutationFn: () =>
      api.post(
        `/station/relais-equipes/${id}/transferer/`
      ),
    onSuccess: () => router.refresh(),
  });

  if (isLoading) return <div>Chargement…</div>;
  if (!relais) return <div>Relais introuvable</div>;

  /* =========================
     DROITS CORRIGÉS
  ========================= */

  const canEdit =
    relais.status === "BROUILLON" &&
    user &&
    ["POMPISTE", "SUPERVISEUR"].includes(
      user.role
  );

  const canSubmit =
    relais.status === "BROUILLON" &&
    user &&
    ["POMPISTE", "SUPERVISEUR"].includes(
      user.role
  );

  const canValidate =
    relais.status === "SOUMIS" &&
    user?.role === "SUPERVISEUR";

  const canAnnuler =
    ["BROUILLON", "SOUMIS"].includes(
      relais.status
    ) &&
    user &&
    ["GERANT", "SUPERVISEUR"].includes(
      user.role
  );

  const canTransfer =
    relais.status === "VALIDE" &&
    user?.role === "GERANT";

  const formatMoney = (
    value?: number | string | null
  ) =>
    value !== null && value !== undefined
      ? Number(value).toLocaleString("fr-FR")
      : "—";


  /* =========================
     RENDER
  ========================= */

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">
          Relais d’index #{relais.id}
        </h1>
        <RelaisStatusBadge status={relais.status} />
      </div>

      {/* INFOS */}
      <div className="bg-white p-6 rounded shadow">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-gray-500">
              Début
            </div>
            <div className="font-medium">
              {new Date(
                relais.debut_relais
              ).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-gray-500">
              Fin
            </div>
            <div className="font-medium">
              {new Date(
                relais.fin_relais
              ).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-3">
        {canEdit && (
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded"
            onClick={() =>
              router.push(
                `/dashboard/station/relais-index/${relais.id}/edit`
              )
            }
          >
            Modifier
          </button>
        )}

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

        {canValidate && (
          <button
            className="px-4 py-2 bg-green-500 text-white rounded"
            disabled={validateMutation.isPending}
            onClick={() =>
              validateMutation.mutate()
            }
          >
            Valider le relais
          </button>
        )}

        {canTransfer && (
          <button
            className="px-4 py-2 bg-green-500 text-white rounded"
            disabled={transferMutation.isPending}
            onClick={() =>
              transferMutation.mutate()
            }
          >
            Transférer le relais
          </button>
        )}

        {canAnnuler && (
          <button
            className="px-4 py-2 bg-red-500 text-white rounded"
            disabled={annulerMutation.isPending}
            onClick={() =>
              annulerMutation.mutate()
            }
          >
            Annuler
          </button>
        )}

        {relais.status === "BROUILLON" && (
          <button
            className="px-4 py-2 bg-red-500 text-white rounded"
            disabled={deleteMutation.isPending}
            onClick={() =>
              deleteMutation.mutate()
            }
          >
            Supprimer
          </button>
        )}

        <button
          className="px-4 py-2 bg-gray-200 rounded"
          onClick={() => router.back()}
        >
          Retour
        </button>
      </div>
    </div>
  );
}
