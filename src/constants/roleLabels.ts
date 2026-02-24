// src/constants/roleLabels.ts
import { Role } from "@/types/user";

export const ROLE_LABELS: Record<Role, string> = {
  SUPERADMIN: "Super Admin",
  ADMIN_TENANT_FINANCE: "Admin Finance",
  ADMIN_TENANT_STATION: "Admin Station",
  GERANT: "Chef de station",
  SUPERVISEUR: "Superviseur",
  POMPISTE: "Pompiste",
  CAISSIER: "Caissier",
  PERSONNEL_ENTRETIEN: "Personnel entretien",
  SECURITE: "Agent de sécurité",
  TRESORIER: "Trésorier",
  COLLECTEUR: "Collecteur",
};