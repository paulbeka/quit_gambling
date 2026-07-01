import { z } from "zod";

export const onboardingSchema = z.object({
  riskWindowId: z.string().min(1),
  customRiskLabel: z.string().optional(),
  activityId: z.string().min(1),
  customActivityName: z.string().optional(),
  approximateTime: z.string().min(1, "Add an approximate time."),
  locationOrPerson: z.string().optional(),
  amountRangeId: z.string().min(1),
  destinationIds: z.array(z.string()).min(1).max(2),
  anchorIds: z.array(z.string()).max(3),
  personalReason: z.string().optional(),
});

export type OnboardingFormValues = z.infer<typeof onboardingSchema>;

export const weeklySwapSchema = z.object({
  riskWindowId: z.string().min(1),
  activityId: z.string().min(1),
  customActivityName: z.string().optional(),
  approximateTime: z.string().min(1, "Add an approximate time."),
  locationOrPerson: z.string().optional(),
  amountRangeId: z.string().min(1),
  destinationIds: z.array(z.string()).min(1).max(2),
  personalReason: z.string().optional(),
});

export type WeeklySwapFormValues = z.infer<typeof weeklySwapSchema>;
