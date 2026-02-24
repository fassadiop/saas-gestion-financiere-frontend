
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

/* -------------------------------------------------
   Référentiel Région → Départements
--------------------------------------------------*/
const REGIONS_DEPARTEMENTS: Record<string, string[]> = {
  Dakar: ["Dakar", "Guédiawaye", "Keur Massar", "Pikine", "Rufisque"],
  Thiès: ["Thiès", "Mbour", "Tivaouane"],
  Diourbel: ["Diourbel", "Bambey", "Mbacké"],
  Fatick: ["Fatick", "Foundiougne", "Gossas"],
  Kaolack: ["Kaolack", "Nioro du Rip"],
  Kaffrine: ["Kaffrine", "Birkelane", "Koungheul", "Malem Hodar"],
  Tambacounda: ["Tambacounda", "Bakel", "Goudiry", "Vélingara"],
  Kédougou: ["Kédougou", "Salémata", "Saraya"],
  Sédhiou: ["Sédhiou", "Bignona", "Goudomp"],
  Kolda: ["Kolda", "Médina Yoro Foulah", "Vélingara"],
  Ziguinchor: ["Ziguinchor", "Bignona", "Oussouye"],
  Louga: ["Louga", "Linguère", "Kébémer"],
  Matam: ["Matam", "Kanel", "Ranérou-Ferlo"],
  "Saint-Louis": ["Saint-Louis", "Dagana", "Podor"],
};

type StationFormState = {
  nom: string;
  code_station: string;
  region: string;
  departement: string;
  adresse: string;
  statut: "BROUILLON" | "ACTIVE" | "SUSPENDUE";
  actif: boolean;
};

export default function StationCreateForm() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<StationFormState>({
    nom: "",
    code_station: "",
    region: "",
    departement: "",
    adresse: "",
    statut: "BROUILLON",
    actif: false,
  });

  /* -------------------------------------------------
     Validation frontend cohérente modèle
  --------------------------------------------------*/
  const validateForm = (): string | null => {
    if (!form.nom.trim()) return "Nom de station requis";
    if (!form.code_station.trim()) return "Code station requis";
    if (!form.region) return "Région requise";
    if (!form.departement) return "Département requis";
    if (!form.adresse.trim()) return "Adresse requise";
    return null;
  };

  /* -------------------------------------------------
     Soumission
  --------------------------------------------------*/
  const submit = async () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post("/station/stations/", form);
      router.push("/dashboard/admin-tenant/station");
    } catch (err: any) {
      const data = err?.response?.data;

      if (data?.code_station) {
        setError("Code station déjà utilisé pour ce tenant");
      } else {
        setError("Erreur lors de la création de la station");
      }
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------------------------------
     RENDER
  --------------------------------------------------*/
  return (
    <div className="bg-white rounded-lg border p-6 space-y-8">
      <fieldset className="space-y-4">
        <legend className="font-medium text-gray-700">
          Informations de la station
        </legend>

        <input
          className="input input-bordered w-full"
          placeholder="Nom de la station"
          value={form.nom}
          onChange={(e) =>
            setForm({ ...form, nom: e.target.value })
          }
        />

        <input
          className="input input-bordered w-full"
          placeholder="Code station (unique)"
          value={form.code_station}
          onChange={(e) =>
            setForm({ ...form, code_station: e.target.value })
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select
            className="select select-bordered w-full"
            value={form.region}
            onChange={(e) =>
              setForm({
                ...form,
                region: e.target.value,
                departement: "",
              })
            }
          >
            <option value="">— Sélectionner une région —</option>
            {Object.keys(REGIONS_DEPARTEMENTS).map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>

          <select
            className="select select-bordered w-full"
            value={form.departement}
            disabled={!form.region}
            onChange={(e) =>
              setForm({
                ...form,
                departement: e.target.value,
              })
            }
          >
            <option value="">— Sélectionner un département —</option>
            {form.region &&
              REGIONS_DEPARTEMENTS[form.region].map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
          </select>
        </div>

        <textarea
          className="textarea textarea-bordered w-full"
          placeholder="Adresse complète"
          value={form.adresse}
          onChange={(e) =>
            setForm({ ...form, adresse: e.target.value })
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <select
            className="select select-bordered w-full"
            value={form.statut}
            onChange={(e) =>
              setForm({
                ...form,
                statut: e.target.value as StationFormState["statut"],
              })
            }
          >
            <option value="BROUILLON">Brouillon</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDUE">Suspendue</option>
          </select>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="toggle toggle-primary"
              checked={form.actif}
              onChange={(e) =>
                setForm({ ...form, actif: e.target.checked })
              }
            />
            Station active
          </label>
        </div>
      </fieldset>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end gap-3">
        <button
          className="btn btn-outline"
          onClick={() =>
            router.push("/dashboard/admin-tenant/station")
          }
        >
          Annuler
        </button>

        <button
          className="btn btn-primary"
          onClick={submit}
          disabled={loading}
        >
          {loading ? "Création…" : "Créer la station"}
        </button>
      </div>
    </div>
  );
}
