"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { GerantForm } from "@/types/station";
import { useAdminTenantStations } from "../../station/hooks/useAdminTenantStations";
import type { Station } from "@/types/station";

export default function NouveauGerantPage() {
  const router = useRouter();

  const [form, setForm] = useState<GerantForm>({
    first_name: "",
    last_name: "",
    email: "",
    username: "",
    password: "",
    station_id: null,
  });

  const { data: stationsData, isLoading } =
    useAdminTenantStations({
      page: 1,
      pageSize: 1000,
      ordering: "nom",
      region: "",
      active: "",
    });

const stations: Station[] = stationsData?.results ?? [];
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await api.post("/admin-tenant/gerants/", form);
      router.push("/dashboard/admin-tenant/gerants");
    } catch (error) {
      console.error("Erreur création gérant", error);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="
        max-w-2xl 
        mx-auto 
        bg-white 
        border 
        rounded-xl 
        shadow-sm 
        p-8 
        space-y-8
      "
    >
      {/* EN-TÊTE */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-800">
          Créer un chef de station
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Renseignez les informations du gérant et affectez-le à une station.
        </p>
      </div>

       {/* ================= INFOS PERSONNELLES ================= */}
      <div>
        <h2 className="text-sm font-medium text-gray-700 mb-4 uppercase tracking-wide">
          Informations personnelles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">
              <span className="label-text">Prénom</span>
            </label>
            <input
              placeholder="Ex : Moussa"
              className="input input-bordered w-full"
              onChange={(e) =>
                setForm({ ...form, first_name: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label">
              <span className="label-text">Nom</span>
            </label>
            <input
              placeholder="Ex : Diop"
              className="input input-bordered w-full"
              onChange={(e) =>
                setForm({ ...form, last_name: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label">
              <span className="label-text">Email</span>
            </label>
            <input
              type="email"
              placeholder="exemple@station.sn"
              className="input input-bordered w-full"
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label">
              <span className="label-text">Nom d’utilisateur</span>
            </label>
            <input
              placeholder="gerant_yoff"
              className="input input-bordered w-full"
              onChange={(e) =>
                setForm({ ...form, username: e.target.value })
              }
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">
              <span className="label-text">Mot de passe</span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered w-full"
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* AFFECTATION */}
      <div>
        <label className="label">
          <span className="label-text">Station</span>
        </label>
        <select
          className="select select-bordered w-full"
          value={form.station_id ?? ""}
          onChange={(e) =>
            setForm({
              ...form,
              station_id: e.target.value
                ? Number(e.target.value)
                : null,
            })
          }
          required
          disabled={isLoading}
        >
          <option value="">
            {isLoading
              ? "Chargement des stations…"
              : "— Sélectionner une station —"}
          </option>

          {stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nom}
            </option>
          ))}
        </select>
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <button
          type="button"
          className="px-4 py-2 text-sm bg-red-500 text-white rounded"
          onClick={() => window.history.back()}
        >
          Annuler
        </button>

        <button
          type="submit"
          className="px-4 py-2 text-sm bg-blue-500 text-white rounded"
        >
          Créer le chef de station
        </button>
      </div>
    </form>
  );
}
