import { z } from 'zod';

export enum StepPrettyHTMLStatus {
  NOT_STARTED = 'NOT_STARTED',
  PENDING = 'PENDING',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS',
}

export enum StepPrettyHTMLType {
  Original = 'Original',
  Tailwind = 'Tailwind',
}

export const PrettyHTMLStepSchema = z.object({
  stepId: z.string(),
  index: z.number(),
  status: z.nativeEnum(StepPrettyHTMLStatus),
  url: z.string().nullable(),
  tailwindUrl: z.string().nullable(),
});

export type PrettyHTMLStepSchema = z.infer<typeof PrettyHTMLStepSchema>;
