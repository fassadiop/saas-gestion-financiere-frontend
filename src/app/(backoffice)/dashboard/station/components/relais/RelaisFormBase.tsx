"use client";

import { LigneIndex } from "./types";

type Props = {
  debutRelais: string;
  finRelais: string;
  equipeSortante: string;
  equipeEntrante: string;

  lignesIndex: LigneIndex[];
  setLignesIndex: React.Dispatch<React.SetStateAction<LigneIndex[]>>;

  onChangeDebut: (v: string) => void;
  onChangeFin: (v: string) => void;
  onChangeEquipeEntrante: (v: string) => void;
};

export default function RelaisFormBase({
  debutRelais,
  finRelais,
  equipeSortante,
  equipeEntrante,
  lignesIndex,
  setLignesIndex,
  onChangeDebut,
  onChangeFin,
  onChangeEquipeEntrante,
}: Props) {
  return (
    <>
      {/* INFOS RELAIS */}
      <section>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="datetime-local"
            value={debutRelais}
            className="input input-bordered"
            onChange={(e) => onChangeDebut(e.target.value)}
          />

          <input
            type="datetime-local"
            value={finRelais}
            className="input input-bordered"
            onChange={(e) => onChangeFin(e.target.value)}
          />
        </div>
      </section>

      {/* ÉQUIPES */}
      <section>
        <h2 className="font-medium mb-2">Équipes</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="text"
            value={equipeSortante}
            readOnly
            className="input input-bordered bg-gray-100"
          />

          <input
            type="text"
            placeholder="Équipe entrante"
            value={equipeEntrante}
            className="input input-bordered"
            onChange={(e) => onChangeEquipeEntrante(e.target.value)}
          />
        </div>
      </section>

      {/* INDEX PAR POMPE */}
      <section>
        <h2 className="font-medium mb-2">Index par pompe</h2>

        {lignesIndex.map((ligne, idx) => (
          <div
            key={`${ligne.pompe_id}-${ligne.carburant}`}
            className="grid grid-cols-6 gap-3 items-end border p-3 rounded mb-2"
          >
            <div className="col-span-2 font-medium">
              {ligne.pompe_reference}
            </div>

            <div>{ligne.carburant}</div>

            <input
              readOnly
              value={ligne.index_debut}
              className="input input-bordered bg-gray-100"
            />

            <input
              type="number"
              value={ligne.index_fin ?? ""}
              onChange={(e) =>
                setLignesIndex((prev) =>
                  prev.map((l, i) =>
                    i === idx
                      ? { ...l, index_fin: Number(e.target.value) }
                      : l
                  )
                )
              }
              className="input input-bordered"
            />

            <div>
              {ligne.index_fin !== null
                ? ligne.index_fin - ligne.index_debut
                : "-"}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
