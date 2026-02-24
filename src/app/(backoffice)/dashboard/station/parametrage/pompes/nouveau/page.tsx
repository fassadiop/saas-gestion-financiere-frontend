// src/app/(backoffice)/dashboard/station/parametrage/pompes/nouveau/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import PompeForm, {
  PompeFormData,
} from "../components/PompeForm";

export default function NouvellePompePage() {
  useRequireAuth();
  const router = useRouter();

  const [submitting, setSubmitting] = useState(false);

  const createPompe = async (data: PompeFormData) => {
    setSubmitting(true);

    try {
        console.log("CREATE POMPE PAYLOAD", data);

        const res = await api.post("/station/pompes/", data);

        console.log("POMPE CRÉÉE", res.data);

        router.push("/dashboard/station/parametrage/pompes");
    } catch (e: any) {
        console.error("Erreur création pompe", e);
        alert(
        e?.response?.data?.detail ??
            "Erreur lors de la création de la pompe"
        );
    } finally {
        setSubmitting(false);
    }
 };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">
          Nouvelle pompe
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
        onSubmit={createPompe}
        submitting={submitting}
      />
    </div>
  );
}
