import { z } from 'zod'

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (YYYY-MM-DD)')

export const analyzeBodySchema = z.object({ checkin_id: z.string().uuid() })

export const catchupBodySchema = z
  .object({ date_from: isoDate, date_to: isoDate, refresh: z.boolean().optional() })
  .refine((v) => v.date_from <= v.date_to, 'date_from debe ser anterior o igual a date_to')
  .refine(
    (v) => (Date.parse(v.date_to) - Date.parse(v.date_from)) / 86400000 <= 60,
    'El rango máximo es de 60 días',
  )

export const alertBodySchema = z.object({ status: z.enum(['confirmed', 'false_positive']) })

export const alertIdSchema = z.string().uuid()

export const duplicateVerdictSchema = z.object({
  is_duplicate: z.boolean(),
  explanation: z.string().min(1),
})

export const decisionsSchema = z.object({
  decisions: z.array(z.object({ summary: z.string().min(1) })),
})

export const catchupResultSchema = z.object({
  highlights: z.array(z.string()).default([]),
  decisions: z.array(z.string()).default([]),
  open_blockers: z.array(z.object({ who: z.string(), what: z.string() })).default([]),
  mentions_you: z.array(z.string()).default([]),
  suggested_first_actions: z.array(z.string()).default([]),
})
