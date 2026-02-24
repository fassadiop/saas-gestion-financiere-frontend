// src/app/(backoffice)/dashboard/admin/tenants/nouveau/page.tsx

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";

export default function CreateTenantPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [form, setForm] = useState({
    nom: "",
    type_structure: "",
    devise: "XOF",
  });

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "SUPERADMIN") {
      router.replace("/403");
    }
  }, [user, loading, router]);

  const createMutation = useMutation({
    mutationFn: async () => {
      return api.post("/tenants/", form);
    },
    onSuccess: () => {
      router.push("/dashboard/admin/tenants");
    },
  });

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">
        Nouvelle Organisation
      </h1>

      <div className="bg-white p-6 rounded shadow space-y-4">
        <input
          placeholder="Nom"
          className="input input-bordered w-full"
          value={form.nom}
          onChange={(e) =>
            setForm({ ...form, nom: e.target.value })
          }
        />

        <input
          placeholder="Type de structure"
          className="input input-bordered w-full"
          value={form.type_structure}
          onChange={(e) =>
            setForm({
              ...form,
              type_structure: e.target.value,
            })
          }
        />

        <select
          className="input input-bordered w-full"
          value={form.devise}
          onChange={(e) =>
            setForm({
              ...form,
              devise: e.target.value,
            })
          }
        >
          <option value="XOF">XOF</option>
          <option value="EUR">EUR</option>
          <option value="USD">USD</option>
        </select>

        <button
          onClick={() => createMutation.mutate()}
          className="px-4 py-2 bg-primary text-white rounded"
        >
          Créer
        </button>
      </div>
    </div>
  );
}
