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

export const courseRoute = Router();

courseRoute.get(
  '/',
  listCoursesLimiter,
  validateQuery(listCoursesSchema),
  asyncHandler(CourseController.index),
)

courseRoute.post(
  '/:id/enroll',
  authenticate,
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.enroll)
)

courseRoute.get(
  '/enrollments/me',
  authenticate,
  asyncHandler(CourseController.myEnrollments)
)

courseRoute.post(
  '/modules/:moduleId/lessons',
  authenticate,
  authorize('teacher'),
  addLessonLimiter,
  validateParams(moduleIdParamsSchema),
  validateBody(createLessonSchema),
  asyncHandler(CourseController.addLesson),
)

courseRoute.get(
  '/:id',
  showCourseLimiter,
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.show),
)

courseRoute.use(authenticate, authorize('teacher', 'admin'))

courseRoute.post(
  '/',
  createCourseLimiter,
  validateBody(createCourseSchema),
  asyncHandler(CourseController.create),
)

courseRoute.patch(
  '/:id',
  updateCourseLimiter,
  validateParams(courseIdParamsSchema),
  validateBody(updateCourseSchema),
  asyncHandler(CourseController.update),
)

courseRoute.delete(
  '/:id',
  deleteCourseLimiter,
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.softDelete),
)

courseRoute.post(
  '/:id/publish',
  publishCourseLimiter,
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.publish),
)

// courseRoute.post(
//   '/:id/modules',
//   addModuleLimiter,
//   validateParams(courseIdParamsSchema),
//   validateBody(createModuleSchema),
//   asyncHandler(CourseController.addModule),
// )
