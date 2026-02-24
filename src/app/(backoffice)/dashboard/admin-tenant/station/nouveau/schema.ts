// src/app/stations/nouveau/schema.ts

import { z } from "zod";

/* ===============================
   STEP 1 — STATION
================================ */
export const stationSchema = z.object({
  nom: z.string().min(2, "Nom requis"),
  region: z.string().min(1, "Région requise"),
  departement: z.string().min(2, "Département requis"),
  adresse: z.string().min(5, "Adresse requise"),
});

/* ===============================
   STEP 2 — GÉRANT
================================ */
export const gerantSchema = z.object({
  username: z.string().min(3, "Nom d’utilisateur requis"),
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "6 caractères minimum"),
  first_name: z.string().min(2, "Prénom requis"),
  last_name: z.string().min(2, "Nom requis"),
});

/* ===============================
   WIZARD COMPLET (transactionnel)
================================ */
export const wizardSchema = z.object({
  station: stationSchema,
  gerant: gerantSchema,
});
