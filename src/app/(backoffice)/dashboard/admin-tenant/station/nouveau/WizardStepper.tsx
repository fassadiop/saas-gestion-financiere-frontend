"use client";

import { useState } from "react";
import StepStation from "./steps/StepStation";
import StepGerant from "./steps/StepGerant";
import StepConfirm from "./steps/StepConfirm";
import { WizardFormData } from "./types";

interface Props {
  data: WizardFormData;
  setData: (data: WizardFormData) => void;
}

export default function WizardStepper({ data, setData }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  return (
    <div className="space-y-6">
      {step === 1 && (
        <StepStation
          data={data.station}
          onNext={(station) => {
            setData({ ...data, station });
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <StepGerant
          data={data.gerant}
          onPrev={() => setStep(1)}
          onNext={(gerant) => {
            setData({ ...data, gerant });
            setStep(3);
          }}
        />
      )}

      {step === 3 && (
        <StepConfirm
          data={data}
          onPrev={() => setStep(2)}
        />
      )}
    </div>
  );
}
