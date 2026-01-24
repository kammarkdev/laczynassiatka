import { z } from "zod";

// common query validation
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
});

export const uuidSchema = z.string().uuid();

export const countryCodeSchema = z.string().length(2);

export const seasonFormatSchema = z
  .string()
  .regex(/^[0-9]{4}\/[0-9]{4}$/)
  .refine((val) => {
    const [year1, year2] = val.split("/").map((x) => Number(x));
    return Number.isFinite(year1) && Number.isFinite(year2) && year2 === year1 + 1;
  }, "Season must be in format YYYY/YYYY+1");

export function getRange(page: number, pageSize: number): { from: number; to: number } {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { from, to };
}
