import { z } from 'zod';


export const querySchema = z.object({
  name: z.string().optional(),
  price: z.string().transform((val) => parseFloat(val)).pipe(z.number().positive()).optional(),
  minPrice: z.string().transform((val) => parseFloat(val)).pipe(z.number()).optional().default(0),
  maxPrice: z.string().transform((val) => parseFloat(val)).pipe(z.number()).optional().default(Number.POSITIVE_INFINITY),
  category: z.string().optional(),
  page: z.string().optional().transform((val) => parseInt(val || '1')).pipe(z.number().int().positive()).default(1),
  limit: z.string().optional().transform((val) => parseInt(val || '10')).pipe(z.number().int().positive().max(100)).default(10)
})


// --- MIDDLEWARES ---


