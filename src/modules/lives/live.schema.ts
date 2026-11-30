import { z } from 'zod';

export const createLiveSchema = z.object({
  courseId: z.number().int().positive(),
  titre: z.string().min(3).max(150),
  scheduledAt: z.string().datetime(), // Format ISO 8601
});

export const liveSessionIdParamsSchema = z.object({
  sessionId: z.coerce.number().int().positive(),
});

export const liveSlugParamsSchema = z.object({
  slug: z.string().min(1),
});

export const joinLiveSchema = z.object({
  nom: z.string().min(2).max(100),
  email: z.string().email(),
});

export const admitParticipantParamsSchema = z.object({
  sessionId: z.coerce.number().int().positive(),
  participantId: z.coerce.number().int().positive(),
});

export const participantTokenSchema = z.object({
  ticket: z.string().uuid(),
});