"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

export type PompeFormData = {
  station_id: number;
  reference: string;
  actif: boolean;
};

type StationDTO = {
  id: number;
  nom: string;
  code_station: string;
};

type Props = {
  initialData?: PompeFormData;
  onSubmit: (data: PompeFormData) => Promise<void>;
  submitting?: boolean;
};

export default function PompeForm({
  initialData,
  onSubmit,
  submitting = false,
}: Props) {
  const [stations, setStations] = useState<StationDTO[]>([]);

  const [form, setForm] = useState<
    Omit<PompeFormData, "station_id"> & {
      station_id: number | null;
    }
  >({
    station_id: initialData?.station_id ?? null,
    reference: initialData?.reference ?? "",
    actif: initialData?.actif ?? true,
  });

  /* =========================
     LOAD STATIONS
     ========================= */

    useEffect(() => {
    const fetchStations = async () => {
        try {
        const res = await api.get("/station/stations/");

        const data = Array.isArray(res.data)
            ? res.data
            : res.data.results ?? [];

        setStations(data);
        } catch (e) {
        console.error("Erreur chargement stations", e);
        setStations([]);
        }
    };

    fetchStations();
    }, []);

  /* =========================
     HANDLERS
     ========================= */

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : name === "station_id"
          ? value === "" ? null : Number(value)
          : value,
    }));
  };
  console.log("SUBMIT POMPE FORM", form);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.station_id === null) {
        alert("Veuillez sélectionner une station");
        return;
    }

    if (!form.reference.trim()) {
      alert("La référence de la pompe est obligatoire");
      return;
    }

    await onSubmit(form as PompeFormData);
  };

  /* =========================
     RENDER
     ========================= */

  return (
    <form onSubmit={submit} className="space-y-6 max-w-xl">
      {/* Station */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Station
        </label>
        <select
          name="station_id"
          value={form.station_id ?? ""}
          onChange={handleChange}
          className="select select-bordered w-full"
        >
          <option value="">
            -- Sélectionner une station --
          </option>
          {stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code_station} – {s.nom}
            </option>
          ))}
        </select>
      </div>

      {/* Référence */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Référence de la pompe
        </label>
        <input
          type="text"
          name="reference"
          value={form.reference}
          onChange={handleChange}
          className="input input-bordered w-full"
          placeholder="Ex : P1, P2, Ilot A"
        />
      </div>

      {/* Type */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Type de pompe
        </label>
        <select
          name="type_pompe"
          onChange={handleChange}
          className="select select-bordered w-full"
        >
        </select>
      </div>

      {/* Actif */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          name="actif"
          checked={form.actif}
          onChange={handleChange}
        />
        <span className="text-sm">Pompe active</span>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          {submitting
            ? "Enregistrement..."
            : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
