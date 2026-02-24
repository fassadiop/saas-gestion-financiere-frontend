"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";


export default function DepotageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["depotage", id],
    queryFn: async () =>
      (await api.get(`/station/depotages/${id}/`)).data,
  });

  const submitMutation = useMutation({
    mutationFn: async () =>
      api.post(`/station/depotages/${id}/soumettre/`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["depotage", id] }),
  });

  const confirmMutation = useMutation({
    mutationFn: async () =>
      api.post(`/station/depotages/${id}/confirmer/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["depotage", id] });
      router.push("/dashboard/station/depotages");
    },
  });

  const transferMut = useMutation({
    mutationFn: async () =>
      (await api.post(`/station/depotages/${id}/transferer/`)).data,
    onSuccess: () => {
      // Rafraîchir le détail + la liste
      queryClient.invalidateQueries({ queryKey: ["depotage", id] });
      queryClient.invalidateQueries({ queryKey: ["depotages"] });
    },
  });

  if (isLoading) return <div>Chargement…</div>;
  if (!data) return <div>Dépotage introuvable.</div>;

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">
        Dépotage – {data.produit}
      </h1>

      <div className="bg-white border rounded-xl shadow-sm p-6 space-y-6">
      {/* ================= EN-TÊTE ================= */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Dépotage – {data.produit}
          </h3>
          <p className="text-sm text-gray-500">
            {new Date(data.date_depotage).toLocaleString()}
          </p>
        </div>

        <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
          {data.statut}
        </span>
      </div>

      {/* ================= KPI ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500">Volume livré</div>
          <div className="text-2xl font-bold">
            {data.quantite_livree} L
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500">Montant total</div>
          <div className="text-2xl font-bold">
            {data.montant_total.toLocaleString()} F
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <div className="text-sm text-gray-500">Fournisseur</div>
          <div className="text-base font-medium">
            {data.fournisseur || "—"}
          </div>
        </div>
      </div>

      {/* ================= DÉTAILS TECHNIQUES ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">
            Bon & Référence
          </h4>
          <p className="text-sm">
            <span className="text-gray-500">Bon de livraison :</span>{" "}
            <span className="font-medium">
              {data.bon_livraison_numero || "—"}
            </span>
          </p>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium text-gray-700">
            Jauges
          </h4>
          <p className="text-sm">
            <span className="text-gray-500">Avant :</span>{" "}
            <span className="font-medium">{data.jauge_avant}</span>
          </p>
          <p className="text-sm">
            <span className="text-gray-500">Après :</span>{" "}
            <span className="font-medium">{data.jauge_apres}</span>
          </p>
        </div>
      </div>

      {/* ================= ÉCART ================= */}
      {data.variation_cuve !== null && (
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              Écart de jauge
            </span>
            <span
              className={`text-sm font-semibold ${
                Math.abs(data.variation_cuve) > 50
                  ? "text-red-600"
                  : "text-green-600"
              }`}
            >
              {data.variation_cuve} L
            </span>
          </div>
        </div>
      )}
    </div>

      <div className="flex gap-3">
      {data.statut === "BROUILLON" &&
        (user?.role === "GERANT" || user?.role === "SUPERVISEUR") && (
          <>
            <button
              className="px-4 py-2 bg-blue-200 rounded btn btn-outline"
              onClick={() =>
                router.push(`/dashboard/station/depotages/${id}/edit`)
              }
            >
              Modifier
            </button>

            <button
              className="px-4 py-2 bg-green-200 rounded btn btn-primary"
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending}
            >
              Soumettre
            </button>
          </>
        )}
      <div className="flex gap-3"></div>
        {data.statut === "SOUMIS" &&
          (user?.role === "GERANT" || user?.role === "SUPERVISEUR") && (
            <button
              className="px-4 py-2 bg-green-200 rounded btn btn-success"
              onClick={() => confirmMutation.mutate()}
              disabled={confirmMutation.isPending}
            >
              Confirmer
            </button>
          )}

        {data.statut === "CONFIRME" &&
          (user?.role === "GERANT" || user?.role === "SUPERVISEUR") && (
            <button
              onClick={() => transferMut.mutate()}
              disabled={transferMut.isPending}
              className="px-4 py-2 bg-yellow-200 rounded btn btn-success"
            >
              {transferMut.isPending
                ? "Transfert en cours…"
                : "Transférer"}
            </button>
          )}
      </div>
    </div>
  );
}
