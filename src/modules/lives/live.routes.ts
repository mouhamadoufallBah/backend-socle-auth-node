import { Router } from "express";
import { asyncHandler } from "../../shared/async-handler.js";
import { LiveController } from "./live.controller.js";
import { authenticate, authorize } from "../../middlewares/authenticate.js";
import { validateBody, validateParams } from "../../middlewares/validate.js";
import { createLiveSchema, liveSessionIdParamsSchema } from "./live.schema.js";

export const liveRoute = Router();

liveRoute.post(
  '/',
  authenticate,
  authorize('teacher', 'admin'),
  validateBody(createLiveSchema),
  asyncHandler(LiveController.create)
);

liveRoute.post(
  '/:sessionId/start',
  authenticate,
  authorize('teacher', 'admin'),
  validateParams(liveSessionIdParamsSchema),
  asyncHandler(LiveController.start)
);