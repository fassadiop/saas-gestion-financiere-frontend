// dashboard/station/parametrage/index-pompes/components/IndexPompeForm.tsx

"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export type IndexPompeFormData = {
  pompe: number;
  produit: number;
  face: "A" | "B";
  index_initial: number;
  index_courant: number;
  actif: boolean;
};

type ProduitDTO = {
  id: number;
  code: string;
};

type Props = {
  initialData?: Partial<IndexPompeFormData>;
  onSubmit: (data: IndexPompeFormData) => Promise<void>;
  submitting?: boolean;
  pompeId: number;
};

export default function IndexPompeForm({
  initialData,
  onSubmit,
  submitting = false,
  pompeId,
}: Props) {

  /* =========================
     PRODUITS
  ========================= */

  const [produits, setProduits] = useState<ProduitDTO[]>([]);

  useEffect(() => {
    const fetchProduits = async () => {
      try {
        const res = await api.get("/station/produits-carburant/");
        const data = res.data.results ?? res.data;
        setProduits(data);
      } catch (e) {
        console.error("Erreur chargement produits", e);
        setProduits([]);
      }
    };

    fetchProduits();
  }, []);

  /* =========================
     FORM STATE
  ========================= */

  const [form, setForm] = useState<IndexPompeFormData>({
    pompe: pompeId,
    produit: initialData?.produit ?? 0,
    face: initialData?.face ?? "A",
    index_initial: initialData?.index_initial ?? 0,
    index_courant:
      initialData?.index_courant ??
      initialData?.index_initial ??
      0,
    actif: initialData?.actif ?? true,
  });

  /* =========================
     SUBMIT
  ========================= */

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.produit) {
      alert("Veuillez sélectionner un produit.");
      return;
    }

    if (form.index_courant < form.index_initial) {
      alert("Index courant inférieur à l’index initial.");
      return;
    }

    await onSubmit(form);
  };

  /* =========================
     RENDER
  ========================= */

  return (
    <form onSubmit={submit} className="space-y-6 max-w-xl">

      {/* PRODUIT */}
      <div>
        <label className="block text-sm mb-1">
          Produit
        </label>
        <select
          value={form.produit}
          onChange={(e) =>
            setForm({ ...form, produit: Number(e.target.value) })
          }
          className="select select-bordered w-full"
        >
          <option value="">
            -- Sélectionner produit --
          </option>
          {produits.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code}
            </option>
          ))}
        </select>
      </div>

      {/* FACE */}
      <div>
        <label className="block text-sm mb-1">
          Face du compteur
        </label>
        <select
          value={form.face}
          onChange={(e) =>
            setForm({
              ...form,
              face: e.target.value as "A" | "B",
            })
          }
          className="select select-bordered w-full"
        >
          <option value="A">Face A</option>
          <option value="B">Face B</option>
        </select>
      </div>

      {/* INDEX INITIAL */}
      <div>
        <label className="block text-sm mb-1">
          Index initial
        </label>
        <input
          type="number"
          value={form.index_initial}
          onChange={(e) =>
            setForm({
              ...form,
              index_initial: Number(e.target.value),
            })
          }
          className="input input-bordered w-full"
        />
      </div>

      {/* INDEX COURANT */}
      <div>
        <label className="block text-sm mb-1">
          Index courant
        </label>
        <input
          type="number"
          value={form.index_courant}
          onChange={(e) =>
            setForm({
              ...form,
              index_courant: Number(e.target.value),
            })
          }
          className="input input-bordered w-full"
        />
      </div>

      {/* ACTIF */}
      <div className="flex items-center gap-3">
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
        <span>Index actif</span>
      </div>

      {/* SUBMIT */}
      <div className="flex justify-end">
        <button
          disabled={submitting}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          {submitting ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>

    </form>
  );
}
