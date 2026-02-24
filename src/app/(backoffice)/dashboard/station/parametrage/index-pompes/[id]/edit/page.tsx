// src/app/(backoffice)/dashboard/station/parametrage/index-pompes/[id]/edit/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import IndexPompeForm, {
  IndexPompeFormData,
} from "../../components/IndexPompeForm";

type IndexPompeDTO = {
  id: number;
  pompe: number;
  produit: number;
  face: "A" | "B";
  index_initial: number;
  index_courant: number;
  actif: boolean;
};

export default function EditIndexPompePage() {
  useRequireAuth();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [indexPompe, setIndexPompe] = useState<IndexPompeDTO | null>(null);

  useEffect(() => {
    const fetchIndex = async () => {
      try {
        const res = await api.get(`/station/index-pompes/${id}/`);
        setIndexPompe(res.data);
      } catch (e) {
        console.error("Erreur chargement index", e);
        alert("Index introuvable ou accès refusé");
        router.push("/dashboard/station/parametrage/index-pompes");
      } finally {
        setLoading(false);
      }
    };

    fetchIndex();
  }, [id, router]);

  const updateIndexPompe = async (data: IndexPompeFormData) => {
    setSubmitting(true);
    try {
      await api.patch(`/station/index-pompes/${id}/`, data);
      router.push("/dashboard/station/parametrage/index-pompes");
    } catch (e: any) {
      console.error("Erreur mise à jour index", e);
      alert(
        e?.response?.data?.detail ??
          "Erreur lors de la mise à jour de l’index"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Chargement…</div>;
  if (!indexPompe) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">
          Modifier l’index de pompe
        </h1>
        <button
          className="text-sm underline"
          onClick={() =>
            router.push("/dashboard/station/parametrage/index-pompes")
          }
        >
          Retour à la liste
        </button>
      </div>

      <IndexPompeForm
        pompeId={indexPompe.pompe}
        initialData={{
          produit: indexPompe.produit,
          face: indexPompe.face,          // ✅ CRITIQUE
          index_initial: indexPompe.index_initial,
          index_courant: indexPompe.index_courant,
          actif: indexPompe.actif,
        }}
        onSubmit={updateIndexPompe}
        submitting={submitting}
      />
    </div>
  );
}
