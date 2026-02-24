export type LigneIndex = {
  pompe_id: number;
  pompe_reference: string;
  carburant: "ESSENCE" | "GASOIL";
  index_debut: number;
  index_fin: number | null;
};

export const isLigneIndexValide = (
  ligne: LigneIndex
): ligne is LigneIndex & { index_fin: number } => {
  if (ligne.index_fin === null) return false;
  if (ligne.index_fin < ligne.index_debut) return false;
  return true;
};
