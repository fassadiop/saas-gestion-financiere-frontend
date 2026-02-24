// src/app/(backoffice)/dashboard/station/cuves/nouveau/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Station = {
  id: number;
  nom: string;
};

type Produit = {
  id: number;
  code: string;
};

export default function CreateCuvePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [form, setForm] = useState({
    station: "",
    produit: "",
    capacite_max: "",
    seuil_alerte: "",
  });

  const [submitting, setSubmitting] = useState(false);

  // 🔒 Guard strict role
  useEffect(() => {
    if (loading) return;

    if (!user || user.role !== "ADMIN_TENANT_STATION") {
      router.replace("/403");
    }
  }, [user, loading, router]);

  // 📥 Charger stations
  const { data: stationsData, isLoading: loadingStations } = useQuery({
    queryKey: ["stations-admin-tenant"],
    queryFn: async () => {
      const res = await api.get("/station/stations/");
      return res.data;
    },
  });

  // 📥 Charger produits
  const { data: produitsData, isLoading: loadingProduits } = useQuery({
    queryKey: ["produits-admin-tenant"],
    queryFn: async () => {
      const res = await api.get("/station/produits-carburant/");
      return res.data;
    },
  });

  const stations: Station[] = stationsData?.results || stationsData || [];
  const produits: Produit[] = produitsData?.results || produitsData || [];

  const handleSubmit = async () => {
    if (submitting) return;

    if (
      !form.station ||
      !form.produit ||
      !form.capacite_max ||
      !form.seuil_alerte
    ) {
      alert("Tous les champs sont obligatoires.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/station/cuves/", {
        station: Number(form.station),
        produit: Number(form.produit),
        capacite_max: Number(form.capacite_max),
        seuil_alerte: Number(form.seuil_alerte),
      });

      router.push("/dashboard/station/cuves");
    } catch (e: any) {
      alert(
        e?.response?.data?.detail ||
          "Erreur lors de la création de la cuve."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || loadingStations || loadingProduits) {
    return <div>Chargement…</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">
        Créer une cuve
      </h1>

      <div className="bg-white p-6 rounded shadow space-y-4">

        {/* Station */}
        <select
          className="input input-bordered w-full"
          value={form.station}
          onChange={(e) =>
            setForm({ ...form, station: e.target.value })
          }
        >
          <option value="">-- Sélectionner une station --</option>
          {stations.map((station) => (
            <option key={station.id} value={station.id}>
              {station.nom}
            </option>
          ))}
        </select>

        {/* Produit */}
        <select
          className="input input-bordered w-full"
          value={form.produit}
          onChange={(e) =>
            setForm({ ...form, produit: e.target.value })
          }
        >
          <option value="">-- Sélectionner un produit --</option>
          {produits.map((produit) => (
            <option key={produit.id} value={produit.id}>
              {produit.code}
            </option>
          ))}
        </select>

        {/* Capacité */}
        <input
          type="number"
          placeholder="Capacité maximale (L)"
          className="input input-bordered w-full"
          value={form.capacite_max}
          onChange={(e) =>
            setForm({ ...form, capacite_max: e.target.value })
          }
        />

        {/* Seuil */}
        <input
          type="number"
          placeholder="Seuil d'alerte (L)"
          className="input input-bordered w-full"
          value={form.seuil_alerte}
          onChange={(e) =>
            setForm({ ...form, seuil_alerte: e.target.value })
          }
        />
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
          {submitting ? "Création..." : "Créer la cuve"}
        </button>
      </div>
    </div>
  );
}
