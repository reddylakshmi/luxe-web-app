import { z } from "zod";

export const CurrencyCodeSchema = z
  .string()
  .min(3)
  .max(3)
  .transform((s) => s.toUpperCase())
  .pipe(z.string().length(3));

export type CurrencyCode = z.infer<typeof CurrencyCodeSchema>;

export const MoneySchema = z.object({
  currency: CurrencyCodeSchema,
  amount: z.number().finite().nonnegative()
});

export type Money = z.infer<typeof MoneySchema>;

