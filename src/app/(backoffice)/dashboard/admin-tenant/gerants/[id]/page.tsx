"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditGerantPage() {
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/admin-tenant/gerants/${id}/`)
      .then((res) => res.json())
      .then(setForm);
  }, [id]);

  if (!form) return null;

  const save = async () => {
    await fetch(`/api/admin-tenant/gerants/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        is_active: form.is_active,
      }),
    });

    router.push("/admin-tenant/gerants");
  };

  return (
    <div className="space-y-4 max-w-lg">
      <h1 className="text-xl font-semibold">Modifier chef de station</h1>

      <input
        value={form.first_name}
        className="input"
        onChange={(e) => setForm({ ...form, first_name: e.target.value })}
      />
      <input
        value={form.last_name}
        className="input"
        onChange={(e) => setForm({ ...form, last_name: e.target.value })}
      />
      <input
        value={form.email}
        className="input"
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) =>
            setForm({ ...form, is_active: e.target.checked })
          }
        />
        Actif
      </label>

      <button onClick={save} className="btn-primary">
        Enregistrer
      </button>
    </div>
  );
}
