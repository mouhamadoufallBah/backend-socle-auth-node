import { z } from 'zod';

export const createCourseSchema = z.object({
    titre: z.string(),
    description: z.string(),
    imageUrl: z.string(),
    categoryId: z.number(),
    publishAt: z.nullable(z.date()).default(null),
    deletedAt: z.nullable(z.date()).default(null),
});

export const listCoursesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(8),
  search: z.string().trim().max(100).optional(),
  categoryId: z.coerce.number().int().min(1).max(100).optional()
});

export const updateCourseSchema = z.object({
  titre: z.string().min(1).max(120).optional(),
  description: z.string().min(1).optional(),
  imageUrl: z.string().url().optional(),
  categoryId: z.number().int().positive().optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: "Au moins un champ doit être fourni.",
});

export const courseIdParamsSchema = z.object({ id: z.coerce.number() })

export const createModuleSchema = z.object({
  titre: z.string().min(1).max(120),
})

export const createLessonSchema = z.object({
  titre: z.string().min(1).max(120),
  contenu: z.string().optional().nullable(),
  duree: z.number().int().positive().optional().nullable(),
})

export const moduleIdParamsSchema = z.object({ moduleId: z.coerce.number().int().positive() })

export const enrollmentIdParamsSchema = z.object({
  enrollmentId: z.coerce.number().int().positive()
});

export const updateProgressSchema = z.object({
  isCompleted: z.boolean()
});
