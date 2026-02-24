export default function CuveStatusBadge({
  statut,
  enAlerte,
}: {
  statut: string;
  enAlerte: boolean;
}) {
  const base = "px-3 py-1 rounded text-xs font-semibold";

  if (statut === "ACTIVE") {
    return (
      <span className={`${base} bg-green-100 text-green-700`}>
        ACTIVE
      </span>
    );
  }

  if (statut === "STANDBY") {
    return (
      <span className={`${base} bg-gray-100 text-gray-700`}>
        STANDBY
      </span>
    );
  }

  if (statut === "MAINTENANCE") {
    return (
      <span className={`${base} bg-yellow-100 text-yellow-700`}>
        MAINTENANCE
      </span>
    );
  }

  if (statut === "HORS_SERVICE") {
    return (
      <span className={`${base} bg-red-100 text-red-700`}>
        HORS SERVICE
      </span>
    );
  }

  if (statut === "EN_DEPOTAGE") {
    return (
      <span className={`${base} bg-blue-100 text-blue-700`}>
        EN DÉPOTAGE
      </span>
    );
  }

  return null;
}
