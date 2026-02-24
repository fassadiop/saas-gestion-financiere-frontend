"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";

export default function LoginPage() {
  const { user, ready, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* --------------------------------------
     REDIRECTION PAR RÔLE
  ---------------------------------------*/
  useEffect(() => {
    if (!ready || !user) return;

    switch (user.role) {
      case "SUPERADMIN":
        router.replace("/dashboard/admin");
        break;
      case "ADMIN_TENANT_FINANCE":
        router.replace("/dashboard");
        break;
      case "ADMIN_TENANT_STATION":
        router.replace("/dashboard/admin-tenant/station");
        break;
      default:
        router.replace("/dashboard/station");
        break;
    }
  }, [ready, user, router]);

  /* --------------------------------------
     LOGIN
  ---------------------------------------*/
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post("/auth/login/", {
        username: email,
        password,
      });

      const { access, refresh } = res.data;

      if (!access) {
        throw new Error("Token d’accès manquant.");
      }

      await login({ access, refresh });

    } catch (err: any) {
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.non_field_errors?.[0] ||
        err?.message ||
        "Erreur de connexion";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Chargement…
      </div>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#050E18] via-[#0B1F33] to-[#06263A] px-6">

      <div className="w-full max-w-md bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-10 border border-gray-100">

        <div className="flex justify-center mb-6">
          <Image
            src="/logo-fuelControl.png"
            alt="FuelControl"
            width={120}
            height={120}
            priority
          />
        </div>

        <h1 className="text-2xl font-extrabold text-center text-[#0F4C75]">
          Connexion à la plateforme
        </h1>

        <p className="mt-3 text-sm text-center text-gray-600">
          Accès sécurisé réservé aux organisations partenaires et
          aux utilisateurs autorisés.
        </p>

        {error && (
          <div className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
            {error}
          </div>
        )}

        {/* ✅ IMPORTANT : onSubmit */}
        <form onSubmit={submit} className="mt-8 space-y-6">

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nom d'utilisateur
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 bg-gray-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#F59E0B]/80 text-black py-4 rounded-xl font-semibold disabled:opacity-60"
          >
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-xs text-center text-gray-500">
          Pour toute demande d’accès, veuillez contacter l’administrateur
          de la plateforme.
        </p>

        <div className="mt-6 text-center">
          <a
            href="/"
            className="text-sm text-[#0F4C75] hover:underline"
          >
            ← Retour au site FuelControl
          </a>
        </div>
      </div>
    </main>
  );
}
