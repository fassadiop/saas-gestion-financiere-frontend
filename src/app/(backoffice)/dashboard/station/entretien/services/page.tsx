// src/app/(backoffice)/dashboard/station/entretien/services/page.tsx

"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";
import { UserRole } from "@/constants/UserRole";
import DataTable from "@/components/DataTable";

/* =========================
   TYPES
========================= */

type ServiceEntretien = {
  id: number;
  libelle: string;
  type_service: "lavage" | "entretien" | "autre";
  tarif: number;
  actif: boolean;
};

type ServiceEntretienForm = {
  libelle: string;
  type_service: "lavage" | "entretien" | "autre";
  tarif: number;
};

/* =========================
   PAGE
========================= */

export default function ServicesEntretienPage() {
  const { user } = useAuth();
  const isGerant = user?.role === UserRole.GERANT;
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingService, setEditingService] =
    useState<ServiceEntretien | null>(null);

  /* =========================
     GUARD
  ========================= */

  if (!isGerant) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded">
        Accès réservé au gérant.
      </div>
    );
  }

  /* =========================
     DATA FETCH
  ========================= */

  const {
    data: services = [],
    isLoading,
    refetch,
  } = useQuery<ServiceEntretien[]>({
    queryKey: ["entretien-admin-services"],
    queryFn: async () => {
      const res = await api.get(
        "/entretien/gerant/services/"
      );
      return res.data;
    },
  });

  /* =========================
     MUTATIONS
  ========================= */

  const saveMutation = useMutation({
    mutationFn: async (
      payload: Partial<ServiceEntretien>
    ) => {
      if (editingService) {
        return api.patch(
          `/entretien/gerant/services/${editingService.id}/`,
          payload
        );
      }
      return api.post(
        "/entretien/gerant/services/",
        payload
      );
    },
    onSuccess: () => {
      setEditingService(null);
      refetch();
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (service: ServiceEntretien) =>
      api.patch(
        `/entretien/gerant/services/${service.id}/`,
        { actif: !service.actif }
      ),
    onSuccess: () => refetch(),
  });

  /* =========================
     COLUMNS
  ========================= */

  const columns = [
    {
      key: "libelle",
      label: "Libellé",
    },
    {
      key: "type_service",
      label: "Type",
    },
    {
      key: "tarif",
      label: "Tarif (FCFA)",
      render: (s: ServiceEntretien) =>
        s.tarif.toLocaleString(),
    },
    {
      key: "actif",
      label: "Statut",
      render: (s: ServiceEntretien) => (
        <span
          className={`px-2 py-1 text-xs rounded ${
            s.actif
              ? "bg-green-100 text-green-700"
              : "bg-gray-200 text-gray-600"
          }`}
        >
          {s.actif ? "Actif" : "Inactif"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (s: ServiceEntretien) => (
        <div className="flex gap-2">
          <button
            className="text-blue-600 text-sm underline"
            onClick={() => startEdit(s)}
          >
            Modifier
          </button>
          <button
            className="text-sm underline"
            onClick={() => toggleMutation.mutate(s)}
          >
            {s.actif ? "Désactiver" : "Activer"}
          </button>
        </div>
      ),
    },
  ];

  /* =========================
     FORM
  ========================= */

  const [form, setForm] = useState<ServiceEntretienForm>({
    libelle: "",
    type_service: "lavage",
    tarif: 0,
  });

  const startCreate = () => {
  setEditingService(null);
  setForm({
    libelle: "",
    type_service: "lavage",
    tarif: 0,
  });
  setIsFormOpen(true);
};

const startEdit = (s: ServiceEntretien) => {
  setEditingService(s);
  setForm({
    libelle: s.libelle,
    type_service: s.type_service,
    tarif: s.tarif,
  });
  setIsFormOpen(true);
};

  /* =========================
     RENDER
  ========================= */

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold">
          Services d’entretien / lavage
        </h1>

        <button
          onClick={startCreate}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          Nouveau service
        </button>
      </div>

      {/* TABLE */}
      <DataTable<ServiceEntretien>
        columns={columns}
        data={services}
        loading={isLoading}
        page={1}
        pageSize={20}
        total={services.length}
        onPageChange={() => {}}
      />

      {/* FORM */}
      {isFormOpen && (
        <div className="bg-white p-6 rounded shadow space-y-4">
          <h2 className="font-semibold">
            {editingService
              ? "Modifier le service"
              : "Nouveau service"}
          </h2>

          <div className="grid grid-cols-3 gap-4">
            <input
              placeholder="Libellé"
              className="input input-bordered"
              value={form.libelle}
              onChange={(e) =>
                setForm({
                  ...form,
                  libelle: e.target
                  .value as ServiceEntretienForm["libelle"],
                })
              }
            />

            <select
              className="select select-bordered"
              value={form.type_service}
              onChange={(e) =>
                setForm({
                  ...form,
                  type_service: e.target
                  .value as ServiceEntretienForm["type_service"],
                })
              }
            >
              <option value="lavage">Lavage</option>
              <option value="entretien">Entretien</option>
              <option value="autre">Autre</option>
            </select>

            <input
              type="number"
              placeholder="Tarif"
              className="input input-bordered"
              value={form.tarif}
              onChange={(e) =>
                setForm({
                  ...form,
                  tarif: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
                className="px-4 py-2 bg-gray-200 rounded"
                onClick={() => {
                    setIsFormOpen(false);
                    setEditingService(null);
                }}
                >
                Annuler
            </button>

            <button
              className="px-4 py-2 bg-green-600 text-white rounded"
              onClick={() =>
                saveMutation.mutate(form)
              }
            >
              Enregistrer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
