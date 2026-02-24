// src/app/(backoffice)/dashboard/admin-tenant/stations/nouveau/page.tsx

"use client";

import WizardContainer from "./WizardContainer";

export default function NouvelleStationPage() {
  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-2xl font-semibold mb-6">
        Création d’une nouvelle station
      </h1>

      <WizardContainer />
    </div>
  );
}
