// app/(backoffice)/dashboard/station/page.tsx

"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";
import { UserRole } from "@/constants/UserRole";

import KpiCard from "@/components/dashboard/KpiCard";
import RelaisTable from "./components/station/RelaisTable";
import AutonomieCards from "./components/dashboard/AutonomieCards";

import { useLastStationOperations } from "@/hooks/useLastStationOperations";
import StationLastActivitiesTable from "./components/dashboard/StationLastActivitiesTable";
import StationLastOperationsTable from "./components/dashboard/StationLastOperationsTable";

/* ============================================================
   TYPES
============================================================ */

type AutonomieProduit = {
  stock_actuel: number;
  consommation_jour: number;
  jours_autonomie: number | null;
};

type StationDashboardResponse = {
  jour: {
    recettes: number;
    depenses: number;
    solde: number;
  };
  mois: {
    recettes: number;
    depenses: number;
    solde: number;
  };
  relais: {
    relais_effectues: number;
    total_encaisse: number;
  };
  alerts: {
    relais_en_attente: number;
  };
  depotage: {
    volume_today: number;
    volume_month: number;
  };
  autonomie?: Record<"ESSENCE" | "GASOIL", AutonomieProduit>;
};

/* ============================================================
   COMPONENT
============================================================ */

export default function StationDashboardPage() {
  const { user } = useAuth();
  const stationId = user?.station?.id;

  /* =========================
     ROLES
  ========================= */

  const isGerant = user?.role === UserRole.GERANT;
  const isSuperviseur = user?.role === UserRole.SUPERVISEUR;
  const isPompiste = user?.role === UserRole.POMPISTE;
  const isPersonnelEntretien =
    user?.role === UserRole.PERSONNEL_ENTRETIEN;

  const canSeeKpiJour = isGerant || isSuperviseur;
  const canSeeKpiMois = isGerant || isSuperviseur;
  const canSeeDepotage = isGerant || isSuperviseur;
  const canSeeAutonomie = isGerant || isSuperviseur || isPompiste;
  const canSeeRelais = isGerant || isSuperviseur || isPompiste;
  const canSeeEntretien =
    isGerant || isSuperviseur || isPersonnelEntretien;
  const canSeeLastOperations = isGerant;

  /* =========================
     DASHBOARD DATA
  ========================= */

  const {
    data: dashboardData,
    isLoading,
    isError,
  } = useQuery<StationDashboardResponse>({
    queryKey: ["station-dashboard"],
    queryFn: async () =>
      (await api.get("/station/dashboard/operationnel/")).data,
  });

  /* =========================
     DERNIÈRES OPÉRATIONS
  ========================= */

  const { data: operations = [] } =
    useLastStationOperations();

  const entretienActivities = operations.filter(
    (a) => a.source_type === "ENTRETIEN"
  );

  /* =========================
     RELAIS
  ========================= */

  const {
    data: relais = [],
    isLoading: isRelaisLoading,
    isError: isRelaisError,
  } = useQuery({
    queryKey: ["relais-equipes", stationId],
    queryFn: async () => {
      const res = await api.get(
        "/station/relais-equipes/",
        {
          params: { page: 1, page_size: 5 },
        }
      );
      return res.data?.results ?? [];
    },
    enabled: !!stationId,
  });

  /* =========================
     STATES
  ========================= */

  if (isLoading)
    return <div>Chargement du dashboard…</div>;

  if (isError || !dashboardData)
    return (
      <div className="text-red-600">
        Impossible de charger le dashboard station.
      </div>
    );

  const { jour, mois } = dashboardData;

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <div className="space-y-10">
      <h1 className="text-xl font-bold">
        Dashboard Station
      </h1>

      {/* ================= KPI JOUR ================= */}
      {canSeeKpiJour && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Performance du jour
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <KpiCard
              label="Recettes jour"
              value={jour.recettes}
            />
            <KpiCard
              label="Dépenses jour"
              value={jour.depenses}
            />
            <KpiCard
              label="Solde jour"
              value={jour.solde}
              highlight={
                jour.solde >= 0
                  ? "positive"
                  : "negative"
              }
            />
          </div>
        </section>
      )}

      {/* ================= KPI MOIS ================= */}
      {canSeeKpiMois && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Performance du mois
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <KpiCard
              label="Recettes mois"
              value={mois.recettes}
            />
            <KpiCard
              label="Dépenses mois"
              value={mois.depenses}
            />
            <KpiCard
              label="Solde mois"
              value={mois.solde}
              highlight={
                mois.solde >= 0
                  ? "positive"
                  : "negative"
              }
            />
          </div>
        </section>
      )}

      {/* ================= DEPOTAGE + RELAIS ================= */}
      {canSeeDepotage && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Activité opérationnelle
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Volume dépoté (jour)"
              value={`${dashboardData.depotage.volume_today} L`}
            />
            <KpiCard
              label="Volume dépoté (mois)"
              value={`${dashboardData.depotage.volume_month} L`}
            />
            <KpiCard
              label="Relais effectués"
              value={
                dashboardData.relais.relais_effectues
              }
            />
            <KpiCard
              label="Encaisse relais"
              value={`${dashboardData.relais.total_encaisse.toLocaleString()} F`}
            />
          </div>
        </section>
      )}

      {/* ================= AUTONOMIE ================= */}
      {canSeeAutonomie && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Autonomie carburant
          </h2>

          {dashboardData.autonomie &&
          Object.keys(
            dashboardData.autonomie
          ).length > 0 ? (
            <AutonomieCards
              autonomie={dashboardData.autonomie}
            />
          ) : (
            <div className="text-gray-500 italic">
              Données d’autonomie indisponibles.
            </div>
          )}
        </section>
      )}

      {/* ================= ENTRETIEN ================= */}
      {canSeeEntretien && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Activité Entretien / Lavage
          </h2>

          <KpiCard
            label="Opérations entretien"
            value={entretienActivities.length}
          />

          <StationLastActivitiesTable
            items={entretienActivities}
          />
        </section>
      )}

      {/* ================= DERNIÈRES OPÉRATIONS ================= */}
      {canSeeLastOperations && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Dernières opérations
          </h2>

          <StationLastOperationsTable
            items={operations}
          />
        </section>
      )}

      {/* ================= RELAIS ================= */}
      {canSeeRelais && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Relais d’équipe
          </h2>

          {isRelaisLoading && (
            <div className="text-gray-500">
              Chargement des relais…
            </div>
          )}

          {!isRelaisLoading &&
            relais.length > 0 && (
              <RelaisTable data={relais} />
            )}

          {!isRelaisLoading &&
            relais.length === 0 && (
              <div className="text-gray-500 italic">
                Aucun relais enregistré.
              </div>
            )}

          {isRelaisError && (
            <div className="text-red-600">
              Impossible de charger les relais.
            </div>
          )}
        </section>
      )}

      {/* ================= EMPTY STATE ================= */}
      {jour.recettes === 0 && (
        <div className="text-gray-500 italic">
          Aucune activité confirmée enregistrée
          aujourd’hui.
        </div>
      )}
    </div>
  );
}