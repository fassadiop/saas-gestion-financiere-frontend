// src/app/stations/nouveau/steps/StepStation.tsx

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { stationSchema } from "../schema";
import { StationFormData } from "../types";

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

interface Props {
  data: StationFormData;
  onNext: (data: StationFormData) => void;
}

export default function StepStation({ data, onNext }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<StationFormData>({
    resolver: zodResolver(stationSchema),
    defaultValues: data,
  });

  const selectedRegion = watch("region");
  const departements = selectedRegion
    ? REGIONS_DEPARTEMENTS[selectedRegion] || []
    : [];

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <h2 className="text-lg font-semibold">
        Étape 1 — Informations de la station
      </h2>

      {/* Nom */}
      <input
        className="w-full border p-2 rounded"
        placeholder="Nom de la station"
        {...register("nom")}
      />
      {errors.nom && (
        <p className="text-sm text-red-600">
          {errors.nom.message}
        </p>
      )}

      {/* Région */}
      <select
        className="w-full border p-2 rounded"
        {...register("region", {
          onChange: () => {
            // reset département quand la région change
            setValue("departement", "");
          },
        })}
      >
        <option value="">— Région —</option>
        {Object.keys(REGIONS_DEPARTEMENTS).map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </select>
      {errors.region && (
        <p className="text-sm text-red-600">
          {errors.region.message}
        </p>
      )}

      {/* Département (dépendant de la région) */}
      <select
        className="w-full border p-2 rounded"
        {...register("departement")}
        disabled={!selectedRegion}
      >
        <option value="">
          {selectedRegion
            ? "— Département —"
            : "Sélectionnez d’abord une région"}
        </option>
        {departements.map((dep) => (
          <option key={dep} value={dep}>
            {dep}
          </option>
        ))}
      </select>
      {errors.departement && (
        <p className="text-sm text-red-600">
          {errors.departement.message}
        </p>
      )}

      {/* Adresse */}
      <textarea
        className="w-full border p-2 rounded"
        placeholder="Adresse complète"
        rows={3}
        {...register("adresse")}
      />
      {errors.adresse && (
        <p className="text-sm text-red-600">
          {errors.adresse.message}
        </p>
      )}

      <div className="flex justify-end">
        <button type="submit" className="btn-primary">
          Suivant
        </button>
      </div>
    </form>
  );
}
