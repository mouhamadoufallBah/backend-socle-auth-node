import { Router } from "express";
import { asyncHandler } from "../../shared/async-handler.js";
import { LiveController } from "./live.controller.js";
import { authenticate, authorize } from "../../middlewares/authenticate.js";
import { validateBody, validateParams } from "../../middlewares/validate.js";
import { admitParticipantParamsSchema, createLiveSchema, joinLiveSchema, liveSessionIdParamsSchema, liveSlugParamsSchema, participantTokenSchema } from "./live.schema.js";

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

liveRoute.post(
  '/public/:slug/join',
  validateParams(liveSlugParamsSchema),
  validateBody(joinLiveSchema),
  asyncHandler(LiveController.joinPublic)
);

// Route pour que le prof admette (sécurisée)
liveRoute.post(
  '/:sessionId/participants/:participantId/admit',
  authenticate,
  authorize('teacher', 'admin'),
  validateParams(admitParticipantParamsSchema),
  asyncHandler(LiveController.admit)
);

// Route pour que l'invité récupère son token (publique)
liveRoute.post(
  '/participant/token',
  validateBody(participantTokenSchema),
  asyncHandler(LiveController.getParticipantToken)
);