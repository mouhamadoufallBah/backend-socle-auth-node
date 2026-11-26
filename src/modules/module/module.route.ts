import { Router } from "express";
import { asyncHandler } from "../../shared/async-handler.js";
import { CourseController } from "../courses/course.controller.js";
import { authenticate, authorize } from "../../middlewares/authenticate.js";
import { createRateLimiter } from "../../middlewares/rate-limit.js";
import { validateBody, validateParams } from "../../middlewares/validate.js";
import { courseIdParamsSchema, createModuleSchema } from "../courses/course.schema.js";

const addModuleLimiter = createRateLimiter({
    windowMs: 15 * 60_000,
    limit: 40,
})

export const moduleRoute = Router();

moduleRoute.post('/',
    addModuleLimiter,
    validateParams(courseIdParamsSchema),
    validateBody(createModuleSchema),
    asyncHandler(CourseController.addModule)
)