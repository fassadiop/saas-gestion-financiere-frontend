// src/app/(backoffice)/dashboard/station/parametrage/pompes/[id]/edit/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import PompeForm, {
  PompeFormData,
} from "../../components/PompeForm";

type PompeDTO = {
  id: number;
  reference: string;
  actif: boolean;
};

export default function EditPompePage() {
  useRequireAuth();
  const router = useRouter();
  const params = useParams();
  const pompeId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pompe, setPompe] = useState<PompeDTO | null>(null);

  /* =======================
     CHARGEMENT
     ======================= */

  useEffect(() => {
    const fetchPompe = async () => {
      try {
        const res = await api.get(
          `/station/pompes/${pompeId}/`
        );
        setPompe(res.data);
      } catch (e) {
        console.error("Erreur chargement pompe", e);
        alert("Pompe introuvable ou accès refusé");
        router.push(
          "/dashboard/station/parametrage/pompes"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPompe();
  }, [pompeId, router]);

  /* =======================
     SUBMIT
     ======================= */

  const updatePompe = async (data: PompeFormData) => {
    setSubmitting(true);

    try {
      await api.patch(
        `/station/pompes/${pompeId}/`,
        data
      );
      router.push(
        "/dashboard/station/parametrage/pompes"
      );
    } catch (e: any) {
      console.error("Erreur mise à jour pompe", e);
      alert(
        e?.response?.data?.detail ??
          "Erreur lors de la mise à jour"
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =======================
     RENDER
     ======================= */

  if (loading) {
    return <div>Chargement...</div>;
  }

  if (!pompe) {
    return null;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">
          Modifier la pompe
        </h1>

        <button
          className="text-sm underline"
          onClick={() =>
            router.push(
              "/dashboard/station/parametrage/pompes"
            )
          }
        >
          Retour à la liste
        </button>
      </div>

      <PompeForm
        initialData={{
          station_id: pompe.id,
          reference: pompe.reference,
          actif: pompe.actif,
        }}
        onSubmit={updatePompe}
        submitting={submitting}
      />
    </div>
  );
}
