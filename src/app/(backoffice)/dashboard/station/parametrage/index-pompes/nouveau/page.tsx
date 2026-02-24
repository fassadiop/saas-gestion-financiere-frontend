// src/app/(backoffice)/dashboard/station/parametrage/index-pompes/nouveau/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import IndexPompeForm, {
  IndexPompeFormData,
} from "../components/IndexPompeForm";

type PompeDTO = {
  id: number;
  reference: string;
};

export default function NouveauIndexPompePage() {
  useRequireAuth();

  const router = useRouter();
  const searchParams = useSearchParams();

  const pompeIdParam = searchParams.get("pompe");
  const pompeId = pompeIdParam ? Number(pompeIdParam) : null;

  const [pompe, setPompe] = useState<PompeDTO | null>(null);
  const [loadingPompe, setLoadingPompe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  /* =========================
     GUARD
     ========================= */

  if (!pompeId) {
    return (
      <div className="text-red-600">
        Pompe non spécifiée. Accès invalide.
      </div>
    );
  }

  /* =========================
     LOAD POMPE
     ========================= */

  useEffect(() => {
    const fetchPompe = async () => {
      try {
        const res = await api.get(`/station/pompes/${pompeId}/`);
        setPompe(res.data);
      } catch (e) {
        console.error("Erreur chargement pompe", e);
        alert("Impossible de charger la pompe.");
      } finally {
        setLoadingPompe(false);
      }
    };

    fetchPompe();
  }, [pompeId]);

  /* =========================
     CREATE INDEX
     ========================= */

  const createIndexPompe = async (
    data: IndexPompeFormData
  ) => {
    setSubmitting(true);

    try {
      await api.post("/station/index-pompes/", data);
      router.push(
        "/dashboard/station/parametrage/index-pompes"
      );
    } catch (e: any) {
      console.error("Erreur création index", e);
      alert(
        e?.response?.data?.detail ??
          "Erreur lors de la création de l’index"
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     RENDER
     ========================= */

  if (loadingPompe) {
    return <div>Chargement de la pompe…</div>;
  }

  if (!pompe) {
    return (
      <div className="text-red-600">
        Pompe introuvable.
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">
          Nouvel index de pompe – {pompe.reference}
        </h1>

        <button
          className="text-sm underline"
          onClick={() =>
            router.push(
              "/dashboard/station/parametrage/index-pompes"
            )
          }
        >
          Retour à la liste
        </button>
      </div>

      {/* ✅ FORMULAIRE UNIQUE, ALIGNÉ MÉTIER */}
      <IndexPompeForm
        pompeId={pompe.id}
        onSubmit={createIndexPompe}
        submitting={submitting}
      />
    </div>
  );
}
