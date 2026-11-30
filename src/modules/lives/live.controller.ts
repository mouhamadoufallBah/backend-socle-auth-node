import { Request, Response } from 'express';
import { sendSuccess } from '../../shared/api-response.js';
import { LiveService } from './live.service.js';

const service = new LiveService();

export const LiveController = {
  async create(request: Request, response: Response) {
    const { courseId, titre, scheduledAt } = request.validated?.body as any;
    const teacherId = request.auth!.userId;

    const result = await service.createLive(courseId, teacherId, titre, new Date(scheduledAt));
    return sendSuccess(response, result, 201);
  },

  async start(request: Request, response: Response) {
    const { sessionId } = request.validated?.params as { sessionId: number };
    const teacherId = request.auth!.userId;

    const result = await service.startLive(sessionId, teacherId);
    return sendSuccess(response, result);
  }
};