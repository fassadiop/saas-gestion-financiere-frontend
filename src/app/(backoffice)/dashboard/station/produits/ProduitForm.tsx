// src/app/(backoffice)/dashboard/station/produits/ProduitForm.tsx

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

type Props = {
  initialData?: {
    id?: number;
    nom: string;
    code: string;
    seuil_critique_percent: number;
    actif: boolean;
  };
  isEdit?: boolean;
};

export default function ProduitForm({
  initialData,
  isEdit = false,
}: Props) {
  const router = useRouter();

  const [form, setForm] = useState({
    nom: initialData?.nom ?? "",
    code: initialData?.code ?? "",
    seuil_critique_percent:
      initialData?.seuil_critique_percent ?? 10,
    actif: initialData?.actif ?? true,
  });

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (submitting) return;

    if (!form.nom || !form.code) {
      alert("Nom et code obligatoires.");
      return;
    }

    if (
      form.seuil_critique_percent <= 0 ||
      form.seuil_critique_percent > 100
    ) {
      alert("Seuil critique invalide (1-100%).");
      return;
    }

    setSubmitting(true);

    try {
      if (isEdit && initialData?.id) {
        await api.patch(
          `/station/produits-carburant/${initialData.id}/`,
          form
        );
      } else {
        await api.post("/station/produits-carburant/", form);
      }

      router.push("/dashboard/station/produits");
    } catch (e: any) {
      alert(
        e?.response?.data?.detail ||
          "Erreur lors de l’enregistrement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">
        {isEdit
          ? "Modifier le produit"
          : "Créer un produit carburant"}
      </h1>

      <div className="bg-white p-6 rounded shadow space-y-4">

        <input
          type="text"
          placeholder="Nom du produit"
          className="input input-bordered w-full"
          value={form.nom}
          onChange={(e) =>
            setForm({ ...form, nom: e.target.value })
          }
        />

        <input
          type="text"
          placeholder="Code (ex: ESSENCE)"
          className="input input-bordered w-full"
          value={form.code}
          onChange={(e) =>
            setForm({ ...form, code: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Seuil critique (%)"
          className="input input-bordered w-full"
          value={form.seuil_critique_percent}
          onChange={(e) =>
            setForm({
              ...form,
              seuil_critique_percent: Number(e.target.value),
            })
          }
        />

        {isEdit && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.actif}
              onChange={(e) =>
                setForm({
                  ...form,
                  actif: e.target.checked,
                })
              }
            />
            Produit actif
          </label>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Annuler
        </button>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-4 py-2 bg-primary text-white rounded"
        >
          {submitting
            ? "Enregistrement..."
            : isEdit
            ? "Mettre à jour"
            : "Créer"}
        </button>
      </div>
    </div>
  );
}
