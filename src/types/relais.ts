export type RelaisIndexLigneV2 = {
  id?: number;
  index_pompe: number;
  pompe_reference?: string;
  carburant?: "ESSENCE" | "GASOIL";
  index_debut: number;
  index_fin: number;
};

export type RelaisIndexV2 = {
  id: number;
  debut_relais: string;
  fin_relais: string;
  equipe_sortante?: string;
  equipe_entrante?: string;

  lignes_detail: RelaisIndexLigneV2[];

  volume_total_vendu: number;
  montant_total_prevu: number;
  volumes_par_carburant: {
    ESSENCE?: number;
    GASOIL?: number;
  };

  created_at: string;
};
