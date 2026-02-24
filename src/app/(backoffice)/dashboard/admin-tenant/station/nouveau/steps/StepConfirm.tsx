// src/app/(backoffice)/dashboard/admin-tenant/stations/nouveau/steps/StepConfirm.tsx

"use client";

import api from "@/lib/api";
import { WizardFormData } from "../types";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function StepConfirm({
  data,
  onPrev,
}: {
  data: WizardFormData;
  onPrev: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await api.post("/station/stations/", {
        nom: station.nom,
        region: station.region,
        departement: station.departement,
        adresse: station.adresse,
        gerant: {
          username: gerant.username,
          email: gerant.email,
          password: gerant.password,
          first_name: gerant.first_name,
          last_name: gerant.last_name,
        },
      });

      router.push("/dashboard/admin-tenant/station/stations");
    } finally {
      setLoading(false);
    }
  };

  const { station, gerant } = data;

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">
        Étape 3 — Vérification avant création
      </h2>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Station */}
        <div className="border rounded-lg p-4 bg-white">
          <h3 className="font-semibold text-base mb-3">
            📍 Informations de la station
          </h3>

          <ul className="space-y-2 text-sm">
            <li>
              <span className="text-gray-500">Nom :</span>{" "}
              <span className="font-medium">{station.nom}</span>
            </li>
            <li>
              <span className="text-gray-500">Région :</span>{" "}
              <span className="font-medium">{station.region}</span>
            </li>
            <li>
              <span className="text-gray-500">Département :</span>{" "}
              <span className="font-medium">{station.departement}</span>
            </li>
            <li>
              <span className="text-gray-500">Adresse :</span>{" "}
              <span className="font-medium">{station.adresse}</span>
            </li>
          </ul>
        </div>

        {/* Gérant */}
        <div className="border rounded-lg p-4 bg-white">
          <h3 className="font-semibold text-base mb-3">
            👤 Informations du chef de station
          </h3>

          <ul className="space-y-2 text-sm">
            <li>
              <span className="text-gray-500">Nom :</span>{" "}
              <span className="font-medium">
                {gerant.first_name} {gerant.last_name}
              </span>
            </li>
            <li>
              <span className="text-gray-500">Nom d’utilisateur :</span>{" "}
              <span className="font-medium">{gerant.username}</span>
            </li>
            <li>
              <span className="text-gray-500">Email :</span>{" "}
              <span className="font-medium">{gerant.email}</span>
            </li>
            <li>
              <span className="text-gray-500">Mot de passe :</span>{" "}
              <span className="italic text-gray-400">
                (non affiché pour des raisons de sécurité)
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-4">
        <button
          onClick={onPrev}
          className="btn-secondary"
          disabled={loading}
        >
          Retour
        </button>

        <button
          onClick={submit}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? "Création en cours…" : "Créer la station"}
        </button>
      </div>
    </div>
  );
}
