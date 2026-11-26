import { Router } from "express";
import { asyncHandler } from "../../shared/async-handler.js";
import { CourseController } from "./course.controller.js";
import { validateBody, validateParams, validateQuery } from "../../middlewares/validate.js";
import { courseIdParamsSchema, createCourseSchema, createLessonSchema, createModuleSchema, listCoursesSchema, moduleIdParamsSchema, updateCourseSchema } from "./course.schema.js";
import { authenticate, authorize } from "../../middlewares/authenticate.js";
import { createRateLimiter } from "../../middlewares/rate-limit.js";

const listCoursesLimiter = createRateLimiter({
  windowMs: 60_000,
  limit: 120,
})

const showCourseLimiter = createRateLimiter({
  windowMs: 60_000,
  limit: 120,
})

const createCourseLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  limit: 60,
})

const updateCourseLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  limit: 30,
})

const deleteCourseLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  limit: 20,
})

const publishCourseLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  limit: 10,
})

const addModuleLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  limit: 40,
})

const addLessonLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  limit: 60,
})

export const courseTestRoute = Router();

courseTestRoute.get(
  '/',
  listCoursesLimiter,
  validateQuery(listCoursesSchema),
  asyncHandler(CourseController.index),
)

