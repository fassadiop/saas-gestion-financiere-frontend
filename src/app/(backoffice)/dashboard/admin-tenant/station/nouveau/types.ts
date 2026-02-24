import { z } from "zod";
import {
  stationSchema,
  gerantSchema,
  wizardSchema,
} from "./schema";

export type StationFormData = z.infer<typeof stationSchema>;
export type GerantFormData = z.infer<typeof gerantSchema>;
export type WizardFormData = z.infer<typeof wizardSchema>;

