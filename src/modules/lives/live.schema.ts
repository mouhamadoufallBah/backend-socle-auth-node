import { z } from 'zod';

export const createLiveSchema = z.object({
  courseId: z.number().int().positive(),
  titre: z.string().min(3).max(150),
  scheduledAt: z.string().datetime(), // Format ISO 8601
});

export const liveSessionIdParamsSchema = z.object({
  sessionId: z.coerce.number().int().positive(),
});