export interface StationFilters {
  page: number;
  pageSize: number;
  ordering?: string;
  region?: string;
  active?: boolean | "";
}

export type GerantForm = {
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  password: string;
  station_id: number | null;
};

export type Station = {
  id: number;
  nom: string;
};

export type StationActivity = {
  id: number;
  date: string;
  type: "RECETTE" | "DEPENSE";
  source_type: "DEPOTAGE" | "RELAIS_INDEX" | "ENTRETIEN" | "AUTRE";
  montant: number;
  finance_status: "BROUILLON" | "SOUMIS" | "PROVISOIRE" | "TRANSFERE" | "CONFIRMEE";

  station_nom?: string;
  station_departement?: string;
  station_region?: string;
};
