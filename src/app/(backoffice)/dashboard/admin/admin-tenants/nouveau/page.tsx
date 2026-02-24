"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Tenant = {
  id: string;
  nom: string;
};

type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export default function CreateAdminTenantPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    tenant_id: "",
  });

  const [submitting, setSubmitting] = useState(false);

  /* 🔐 Guard SuperAdmin */
  useEffect(() => {
    if (loading) return;

    if (!user || user.role !== "SUPERADMIN") {
      router.replace("/403");
    }
  }, [user, loading, router]);

  /* 📥 Charger tenants actifs */

    const { data } = useQuery<PaginatedResponse<Tenant>>({
    queryKey: ["tenants-list"],
    queryFn: async () => {
        const res = await api.get("/tenants/");
        return res.data;
    },
    });

  const handleSubmit = async () => {
    if (submitting) return;

    if (
      !form.username ||
      !form.email ||
      !form.first_name ||
      !form.last_name ||
      !form.password ||
      !form.tenant_id
    ) {
      alert("Tous les champs obligatoires doivent être remplis.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/superadmin/admin-tenant-station/", {
        username: form.username,
        email: form.email,
        first_name: form.first_name,
        last_name: form.last_name,
        password: form.password,
        tenant_id: form.tenant_id,
      });

      router.push("/dashboard/admin/admin-tenants");
    } catch (e: any) {
      alert(
        e?.response?.data?.detail ||
        "Erreur lors de la création."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div>Chargement…</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">
        Créer un Administrateur de Tenant (Station)
      </h1>

      <div className="bg-white p-6 rounded shadow space-y-4">
        <input
          type="text"
          placeholder="Username *"
          className="input input-bordered w-full"
          value={form.username}
          onChange={(e) =>
            setForm({ ...form, username: e.target.value })
          }
        />

        <input
          type="email"
          placeholder="Email"
          className="input input-bordered w-full"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Prénom"
            className="input input-bordered w-full"
            value={form.first_name}
            onChange={(e) =>
              setForm({ ...form, first_name: e.target.value })
            }
          />
          <input
            type="text"
            placeholder="Nom"
            className="input input-bordered w-full"
            value={form.last_name}
            onChange={(e) =>
              setForm({ ...form, last_name: e.target.value })
            }
          />
        </div>

        <input
          type="password"
          placeholder="Mot de passe *"
          className="input input-bordered w-full"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        {/* SELECT TENANT */}
        <select
            className="input input-bordered w-full"
            value={form.tenant_id}
            onChange={(e) =>
                setForm({
                ...form,
                tenant_id: e.target.value,
                })
            }
            >
            <option value="">-- Sélectionner un tenant --</option>
            {data?.results?.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                {tenant.nom}
                </option>
            ))}
            </select>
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
          className="px-4 py-2 bg-primary text-white rounded disabled:opacity-50"
        >
          {submitting ? "Création..." : "Créer"}
        </button>
      </div>
    </div>
  );
}
