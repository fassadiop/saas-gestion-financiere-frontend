"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthProvider";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";

/* =========================
   TYPES ALIGNÉS BACKEND
========================= */

type OperationEntretienDetail = {
  id: number;
  service: {
    libelle: string;
    type_service: "lavage" | "entretien" | "autre";
  };
  reference: string | null;
  status: "BROUILLON" | "SOUMIS" | "VALIDÉ" | "TRANSFÉRÉ";
  created_at: string;
  soumis_par?: string;
  valide_par?: string;
  confirme_par?: string;
};

/* =========================
   PAGE
========================= */

export default function EntretienDetailPage() {
  useRequireAuth();
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  /* =========================
     QUERY
  ========================= */

  const { data: operation, isLoading } = useQuery({
    queryKey: ["entretien-detail", id],
    queryFn: async () => {
      const res = await api.get(`/entretien/operations/${id}/`);
      return res.data as OperationEntretienDetail;
    },
  });

  /* =========================
     MUTATIONS
  ========================= */

  const submitMutation = useMutation({
    mutationFn: () =>
      api.patch(`/entretien/operations/${id}/soumettre/`),
    onSuccess: () => router.refresh(),
  });

  const validateMutation = useMutation({
    mutationFn: () =>
      api.post(`/entretien/operations/${id}/valider/`),
    onSuccess: () => router.refresh(),
  });

  const confirmMutation = useMutation({
    mutationFn: () =>
      api.post(`/entretien/operations/${id}/confirmer/`),
    onSuccess: () => router.refresh(),
  });

  /* =========================
     GUARDS
  ========================= */

  if (isLoading) return <div>Chargement…</div>;
  if (!operation) return <div>Opération introuvable</div>;

  /* =========================
     DROITS (ALIGNÉS MÉTIER)
  ========================= */

  const canSubmit =
    operation.status === "BROUILLON" &&
    user &&
    ["PERSONNEL_ENTRETIEN", "SUPERVISEUR"].includes(user.role);

  const canValidate =
    operation.status === "SOUMIS" &&
    user?.role === "SUPERVISEUR";

  const canConfirm =
    operation.status === "VALIDÉ" &&
    user?.role === "GERANT";

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="max-w-5xl space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">
          Opération entretien #{operation.id}
        </h1>
        <span
          className={`px-3 py-1 rounded text-xs font-medium ${
            operation.status === "BROUILLON"
              ? "bg-gray-200 text-gray-700"
              : operation.status === "SOUMIS"
              ? "bg-orange-100 text-orange-700"
              : operation.status === "VALIDÉ"
              ? "bg-blue-100 text-blue-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {operation.status}
        </span>
      </div>

      {/* INFOS GÉNÉRALES */}
      <div className="bg-white p-6 rounded shadow space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-gray-500">Service</span>
            <div className="font-medium">
              {operation.service.libelle}
            </div>
          </div>

          <div>
            <span className="text-gray-500">Type</span>
            <div className="font-medium">
              {operation.service.type_service}
            </div>
          </div>

          <div>
            <span className="text-gray-500">Référence</span>
            <div className="font-medium">
              {operation.reference ?? "—"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">Créée le</span>
            <div className="font-medium">
              {new Date(operation.created_at).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* HISTORIQUE */}
      <div className="bg-white p-6 rounded shadow text-sm space-y-2">
        <h2 className="font-semibold mb-2">Historique</h2>

        <div>Créée : {operation.created_at}</div>
        {operation.soumis_par && (
          <div>Soumise par : {operation.soumis_par}</div>
        )}
        {operation.valide_par && (
          <div>Validée par : {operation.valide_par}</div>
        )}
        {operation.confirme_par && (
          <div>Confirmée par : {operation.confirme_par}</div>
        )}
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-3">
        {canSubmit && (
          <button
            className="px-4 py-2 bg-green-600 text-white rounded"
            onClick={() => submitMutation.mutate()}
          >
            Soumettre
          </button>
        )}

        {canValidate && (
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded"
            onClick={() => validateMutation.mutate()}
          >
            Valider
          </button>
        )}

        {canConfirm && (
          <button
            className="px-4 py-2 bg-purple-600 text-white rounded"
            onClick={() => confirmMutation.mutate()}
          >
            Confirmer & Transférer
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
