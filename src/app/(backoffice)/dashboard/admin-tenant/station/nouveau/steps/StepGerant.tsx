// src/app/stations/nouveau/steps/StepGerant.tsx

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { gerantSchema } from "../schema";
import { GerantFormData } from "../types";

interface Props {
  data: GerantFormData;
  onNext: (data: GerantFormData) => void;
  onPrev: () => void;
}

export default function StepGerant({
  data,
  onNext,
  onPrev,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GerantFormData>({
    resolver: zodResolver(gerantSchema),
    defaultValues: data,
  });

  return (
    <form
      onSubmit={handleSubmit(onNext)}
      className="space-y-4"
    >
      <h2 className="text-lg font-semibold">
        Étape 2 — Informations du gérant
      </h2>

      <input
        className="w-full border p-2 rounded"
        placeholder="Nom d’utilisateur"
        {...register("username")}
      />
      {errors.username && (
        <p className="text-sm text-red-600">
          {errors.username.message}
        </p>
      )}

      <input
        type="email"
        className="w-full border p-2 rounded"
        placeholder="Email"
        {...register("email")}
      />
      {errors.email && (
        <p className="text-sm text-red-600">
          {errors.email.message}
        </p>
      )}

      <input
        type="password"
        className="w-full border p-2 rounded"
        placeholder="Mot de passe"
        {...register("password")}
      />
      {errors.password && (
        <p className="text-sm text-red-600">
          {errors.password.message}
        </p>
      )}

      <input
        className="w-full border p-2 rounded"
        placeholder="Prénom"
        {...register("first_name")}
      />
      {errors.first_name && (
        <p className="text-sm text-red-600">
          {errors.first_name.message}
        </p>
      )}

      <input
        className="w-full border p-2 rounded"
        placeholder="Nom"
        {...register("last_name")}
      />
      {errors.last_name && (
        <p className="text-sm text-red-600">
          {errors.last_name.message}
        </p>
      )}

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="btn-secondary"
        >
          Retour
        </button>

        <button type="submit" className="btn-primary">
          Suivant
        </button>
      </div>
    </form>
  );
}
