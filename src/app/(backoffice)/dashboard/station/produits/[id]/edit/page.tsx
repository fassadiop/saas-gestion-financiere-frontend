// src/app/(backoffice)/dashboard/station/produits/[id]/edit/page.tsx

"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import ProduitForm from "../../ProduitForm";

export default function EditProduitPage() {
  const { id } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["produit-detail", id],
    queryFn: async () => {
      const res = await api.get(
        `/station/produits-carburant/${id}/`
      );
      return res.data;
    },
  });

  if (isLoading || !data) {
    return <div>Chargement…</div>;
  }

  return (
    <ProduitForm
      initialData={data}
      isEdit
    />
  );
}
