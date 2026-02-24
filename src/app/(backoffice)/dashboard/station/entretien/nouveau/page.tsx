"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import useRequireAuth from "@/hooks/useRequireAuth";
import { useAuth } from "@/context/AuthProvider";

/* ============================================================
   TYPES
   ============================================================ */

type ServiceEntretien = {
  id: number;
  libelle: string;
  type_service: "lavage" | "entretien" | "autre";
};

/* ============================================================
   PAGE
   ============================================================ */

export default function NouveauEntretienPage() {
  useRequireAuth();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<ServiceEntretien[]>([]);

  /* =======================
     FORM
     ======================= */

  const [form, setForm] = useState({
    service: "",
    reference: "",
  });

  /* =======================
     INIT DATA
     ======================= */

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await api.get("/entretien/services");
        setServices(res.data || []);
      } catch (e) {
        console.error("Erreur chargement services entretien", e);
        alert("Impossible de charger les services d’entretien.");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  /* =======================
     GUARD RÔLES
     ======================= */

  const canCreate =
    user &&
    ["PERSONNEL_ENTRETIEN", "SUPERVISEUR"].includes(user.role);

  /* =======================
     SUBMIT (BROUILLON)
     ======================= */

  const submit = async () => {
    if (!form.service) {
      alert("Veuillez sélectionner un service.");
      return;
    }

    try {
      const res = await api.post("/entretien/operations/", {
        service: Number(form.service),
        reference: form.reference,
      });

      // Redirection vers la page détail (BROUILLON)
      router.push(
        `/dashboard/station/entretien/${res.data.id}`
      );
    } catch (e) {
      console.error("Erreur création opération entretien", e);
      alert("Erreur lors de la création de l’opération.");
    }
  };

  /* =======================
     RENDER
     ======================= */

  if (!canCreate) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="p-4 bg-red-50 border border-red-200 rounded">
          Vous n’êtes pas autorisé à créer une opération d’entretien.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 space-y-8">
      <h1 className="text-xl font-semibold">
        Nouvelle opération d’entretien / lavage
      </h1>

      {/* FORM */}
      <section className="bg-white border rounded-lg p-5 space-y-4">
        <div>
          <label className="text-sm text-gray-600">
            Service
          </label>
          <select
            className="select select-bordered w-full"
            value={form.service}
            onChange={(e) =>
              setForm({ ...form, service: e.target.value })
            }
          >
            <option value="">— Sélectionner un service —</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.libelle}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm text-gray-600">
            Référence (plaque, ticket…)
          </label>
          <input
            type="text"
            className="input input-bordered w-full"
            value={form.reference}
            onChange={(e) =>
              setForm({ ...form, reference: e.target.value })
            }
          />
        </div>
      </section>

      {/* ACTIONS */}
      <div className="flex justify-end">
        <button
          disabled={loading || !form.service}
          onClick={submit}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          Enregistrer (brouillon)
        </button>
      </div>
    </div>
  );
}
