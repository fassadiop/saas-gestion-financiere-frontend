"use client";

import { useState } from "react";
import WizardStepper from "./WizardStepper";
import { WizardFormData } from "./types";

const INITIAL_DATA: WizardFormData = {
  station: {
    nom: "",
    region: "",
    departement: "",
    adresse: "",
  },
  gerant: {
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
  },
};

export default function WizardContainer() {
  const [data, setData] = useState<WizardFormData>(INITIAL_DATA);

  return (
    <WizardStepper
      data={data}
      setData={setData}
    />
  );
}
